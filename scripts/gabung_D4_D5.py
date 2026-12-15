"""Gabungkan hasil SST (NASA MUR) dan klorofil-a (CMEMS) menjadi satu berkas yang dibaca dashboard.

Jalankan dari akar repo:  python scripts/gabung_D4_D5.py
Masukan : data/derived/D4_D5_D9_stratifikasi/hasil_sst_mur.json  (notebooks/Tomini_D4_SST_MUR.ipynb)
          data/derived/D4_D5_D9_stratifikasi/hasil_chl.json      (notebooks/Tomini_D5_klorofil.ipynb)
          data/derived/D4_D5_D9_stratifikasi/sst_bulanan_wilayah.csv
Keluaran: data/derived/D4_D5_D9_stratifikasi/hasil_D4_D5.json dan metadata.json
Tidak ada angka baru yang dihitung di sini selain kalimat ringkas dan cakupan bulan; semua angka disalin dari dua berkas masukan.
"""
import json, os
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "data", "derived", "D4_D5_D9_stratifikasi")
S = json.load(open(os.path.join(D, "hasil_sst_mur.json")))
C = json.load(open(os.path.join(D, "hasil_chl.json")))
BULAN = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
koma = lambda x, d=1: f"{x:.{d}f}".replace(".", ",")
ym = lambda s: f"{BULAN[int(s[5:7])]} {s[:4]}"

sst = S["hasil"]["sst"]; chl = C["hasil"]["chl"]; kl = S["hasil"]["klaim_rawan"]
ser = pd.read_csv(os.path.join(D, "sst_bulanan_wilayah.csv"))
penuh = pd.period_range(f"{sst['periode'][0]}-01", f"{sst['periode'][1]}-12", freq="M").astype(str)
hilang = sorted(set(penuh) - set(ser.bulan))
sst["n_bulan"] = int(len(ser)); sst["bulan_hilang"] = hilang

a_ok, b_ok = kl["a_teluk_lebih_hangat"], kl["b_ada_bulan_stres_panas"]
sel = sst["selisih_rata2_C"]
pendek = ((f"Permukaan teluk rata-rata {koma(abs(sel), 1)} °C lebih hangat daripada Laut Maluku" if a_ok else
           "Suhu permukaan teluk tidak lebih hangat dari Laut Maluku")
          + (f" dan melewati ambang stres panas pada {sst['n_bulan_lewat_ambang']} bulan." if b_ok else
             f", tetapi tidak pernah melewati ambang stres panas; suhu harian tertinggi {koma(sst['harian']['teluk_maks_harian_C'], 1)} °C."))
kl["kalimat"] = kl["kalimat"].replace(f"Bulan terpanas {sst['teluk_maks_bulan']}", f"Bulan terpanas {ym(sst['teluk_maks_bulan'])}")
ringkas = (f"{kl['kalimat']} Rata-rata harian teluk tertinggi {koma(sst['harian']['teluk_maks_harian_C'], 2)} °C "
           f"({sst['harian']['tanggal_maks']}). Klorofil-a di tengah teluk rendah (median {koma(chl['teluk_tengah_median_mgm3'], 2)} mg/m³) "
           f"dan sedikit lebih tinggi di pesisir ({koma(chl['teluk_pesisir_median_mgm3'], 2)} mg/m³); klorofil menunjukkan kesuburan, bukan pencemaran.")

meta = {"dibuat_utc": S["metadata"]["dibuat_utc"],
        "notebook": ["notebooks/Tomini_D4_SST_MUR.ipynb", "notebooks/Tomini_D5_klorofil.ipynb"],
        "sst_sumber": S["metadata"]["sst_sumber"], "sst_url_contoh": S["metadata"]["url_contoh"],
        "chl_sumber": C["metadata"]["produk_cmems"], "chl_cadangan": C["metadata"]["produk_nasa"],
        "domain_unduh": S["metadata"]["domain_unduh"], "tanggal_unduh": S["metadata"]["tanggal_unduh"],
        "wilayah": S["metadata"]["wilayah"], "klimatologi": S["metadata"]["klimatologi"], "periode": S["metadata"]["periode"],
        "catatan": S["metadata"]["catatan"] + (f" Bulan tanpa data MUR: {', '.join(hilang)}." if hilang else "") + " " + C["metadata"]["catatan"]}
out = {"metadata": meta, "hasil": {"sst": sst, "chl": chl, "klaim_rawan": kl, "kalimat_pendek": pendek, "kalimat_ringkas": ringkas}}
json.dump(out, open(os.path.join(D, "hasil_D4_D5.json"), "w"), ensure_ascii=False, indent=1)
json.dump(meta, open(os.path.join(D, "metadata.json"), "w"), ensure_ascii=False, indent=1)
print(pendek); print(ringkas)
