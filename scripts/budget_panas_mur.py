"""Hitung ulang budget panas lapisan campuran (D7) memakai SST NASA MUR.

Sama dengan bagian 8–10 notebooks/Tomini_D7_fluks_panas_ERA5.ipynb, tetapi membaca berkas di repo,
sehingga hasilnya selalu memakai SST yang sedang dipakai dashboard (D4_D5_D9_stratifikasi/sst_bulanan_wilayah.csv).

Jalankan dari akar repo:  python scripts/budget_panas_mur.py [--sst berkas.csv]
Masukan : data/derived/D7_fluks_panas/fluks_bulanan_wilayah.csv, fluks_klimatologi.csv (keluaran notebook D7)
          data/derived/D4_D5_D9_stratifikasi/sst_bulanan_wilayah.csv (SST bulanan, kolom kotak_tengah)
          data/derived/B3_hitungan/angin_harian_teluk.csv (angin ERA5 harian di atas teluk)
Keluaran: budget_panas_bulanan.csv, budget_panas_klimatologi.csv, komposit_angin_lemah.csv, hasil_fluks.json (diperbarui)
"""
import json, os, sys
import numpy as np, pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda *a: os.path.join(ROOT, "data", "derived", *a)
OUT = D("D7_fluks_panas")
SST = sys.argv[sys.argv.index("--sst") + 1] if "--sst" in sys.argv else D("D4_D5_D9_stratifikasi", "sst_bulanan_wilayah.csv")
RHO, CP = 1025.0, 3990.0

bul = pd.read_csv(os.path.join(OUT, "fluks_bulanan_wilayah.csv"), parse_dates=["bulan"]).set_index("bulan")
klim = pd.read_csv(os.path.join(OUT, "fluks_klimatologi.csv")).set_index("bulan")
bul["Qnet_anom_kotak_tengah"] = bul["Qnet_kotak_tengah"] - klim["Qnet_kotak_tengah"].reindex(bul.index.month).values

# --- bagian 8: budget panas lapisan campuran ---
sst = pd.read_csv(SST); sst.index = pd.to_datetime(sst.bulan)
T = sst["kotak_tengah"].reindex(bul.index)
hari = (bul.index.to_series().shift(-1) - bul.index.to_series().shift(1)).dt.days
dTdt_obs = (T.shift(-1) - T.shift(1)) / hari * 30.44                                   # °C per bulan, beda tengah
h = klim["mld_m"].reindex(bul.index.month).values
dTdt_Q = bul["Qnet_kotak_tengah"].values / (RHO * CP * h) * 30.44 * 86400               # °C per bulan
budget = pd.DataFrame({"dTdt_teramati_C_bln": dTdt_obs.values, "dTdt_fluks_C_bln": dTdt_Q}, index=bul.index)
budget["sisa_laut_C_bln"] = budget["dTdt_teramati_C_bln"] - budget["dTdt_fluks_C_bln"]
bk = budget.groupby(budget.index.month).mean(); bk.index.name = "bulan"

# --- bagian 9: komposit bulan angin lemah vs kuat ---
an = pd.read_csv(D("B3_hitungan", "angin_harian_teluk.csv"), parse_dates=["tanggal"]).set_index("tanggal").iloc[:, 0]
an_b = an.resample("MS").mean().reindex(bul.index)
q25, q75 = an_b.quantile(0.25), an_b.quantile(0.75)
grup = np.where(an_b <= q25, "angin lemah (25% bulan terlemah)", np.where(an_b >= q75, "angin kuat (25% bulan terkuat)", "sedang"))
kom = pd.DataFrame({"angin_ms": an_b.values, "Qnet_anom_Wm2": bul["Qnet_anom_kotak_tengah"].values,
                    "slhf_Wm2": bul["slhf_kotak_tengah"].values, "dTdt_teramati_C_bln": budget["dTdt_teramati_C_bln"].values,
                    "SST_anom_C": (T - T.groupby(T.index.month).transform("mean")).values, "grup": grup}, index=bul.index)
komposit = kom.groupby("grup").mean(numeric_only=True).round(3)

# --- bagian 10: simpan ---
H = json.load(open(os.path.join(OUT, "hasil_fluks.json")))
r = H["hasil"]
r["budget"] = {"dTdt_teramati_rata2_abs_C_bln": round(float(budget["dTdt_teramati_C_bln"].abs().mean()), 2),
               "dTdt_fluks_rata2_C_bln": round(float(budget["dTdt_fluks_C_bln"].mean()), 2),
               "sisa_laut_rata2_C_bln": round(float(budget["sisa_laut_C_bln"].mean()), 2),
               "korelasi_teramati_vs_fluks": round(float(budget[["dTdt_teramati_C_bln", "dTdt_fluks_C_bln"]].corr().iloc[0, 1]), 2),
               "n_bulan": int(budget["dTdt_teramati_C_bln"].notna().sum())}
r["komposit_angin"] = {g: {k: (None if pd.isna(v) else float(v)) for k, v in row.items()} for g, row in komposit.iterrows()}
r["komposit_angin"]["ambang_ms"] = {"lemah_maks": round(float(q25), 2), "kuat_min": round(float(q75), 2)}
nm = {"angin lemah (25% bulan terlemah)": "lemah", "angin kuat (25% bulan terkuat)": "kuat", "sedang": "sedang"}
r["komposit"] = {nm[g]: {k: (None if pd.isna(v) else round(float(v), 3)) for k, v in row.items()} for g, row in komposit.iterrows()}   # kunci pendek untuk dashboard
r["Qnet_anom_sd_Wm2"] = round(float(bul["Qnet_anom_kotak_tengah"].std()), 1)
r["Qnet_anom_maks_Wm2"] = round(float(bul["Qnet_anom_kotak_tengah"].max()), 1)
r["Qnet_anom_maks_bulan"] = bul["Qnet_anom_kotak_tengah"].idxmax().strftime("%Y-%m")
H["metadata"]["sst_untuk_budget"] = ("SST bulanan NASA MUR v4.1, kotak tengah teluk "
                                     "(D4_D5_D9_stratifikasi/sst_bulanan_wilayah.csv); dihitung ulang oleh scripts/budget_panas_mur.py")
budget.round(3).to_csv(os.path.join(OUT, "budget_panas_bulanan.csv"), index_label="bulan")
bk.round(3).to_csv(os.path.join(OUT, "budget_panas_klimatologi.csv"))
komposit.to_csv(os.path.join(OUT, "komposit_angin_lemah.csv"))
json.dump(H, open(os.path.join(OUT, "hasil_fluks.json"), "w"), ensure_ascii=False, indent=1)
print(bk.round(2)); print(r["budget"]); print(komposit)
