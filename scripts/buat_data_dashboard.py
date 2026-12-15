"""Buat data JSON untuk dashboard (docs/) dari data turunan di repo.

Jalankan dari akar repo:  python scripts/buat_data_dashboard.py
Masukan : data/derived/**  dan  data/raw_small/gebco_tomini.nc
Keluaran: data/derived/dashboard/*.json

Tidak ada angka yang diketik tangan di dashboard: semua angka di teks dan tabel
diambil dari calc.json (dibuat di sini) dan dari hasil notebook B3
(data/derived/B3_hitungan/hasil_B3.json dan CSV lainnya), yang dibaca langsung oleh docs/app.js.
"""
import json, os, re, datetime
import numpy as np, pandas as pd, xarray as xr
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "data", "derived")
OUT = os.path.join(D, "dashboard")
os.makedirs(OUT, exist_ok=True)
G, OMEGA, R_EARTH, RHO0 = 9.81, 7.2921e-5, 6.371e6, 1025.0


def p(*a): return os.path.join(D, *a)
def ada(f): return os.path.exists(f)
def r(x, n=3):
    if x is None or (isinstance(x, float) and not np.isfinite(x)): return None
    return round(float(x), n)
def simpan(nama, obj):
    with open(os.path.join(OUT, nama), "w") as fh:
        json.dump(obj, fh, separators=(",", ":"), allow_nan=False)
    print(f"  {nama:22s} {os.path.getsize(os.path.join(OUT, nama))/1e3:8.1f} kB")
def bersih(a, n):
    a = np.asarray(a, float)
    return [None if not np.isfinite(v) else round(float(v), n) for v in a]

calc = {"dibuat_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M")}

# ---------------- batimetri (GEBCO) ----------------
geb = xr.open_dataset(os.path.join(ROOT, "data", "raw_small", "gebco_tomini.nc"))
calc["gebco"] = {"judul": geb.attrs.get("title", ""), "referensi": geb.attrs.get("references", "")}
el = geb["elevation"].astype(float)
dep = (-el).where(el < 0)
dc = dep.coarsen(lat=12, lon=12, boundary="trim").mean()          # 15" x 12 = 0,05 derajat
simpan("bathy.json", {"lon": bersih(dc.lon, 3), "lat": bersih(dc.lat, 3), "z": [bersih(row, 0) for row in dc.values],
                      "satuan": "m", "sumber": "GEBCO_2026 (dirata-rata ke 0,05°)"})

# ---------------- geometri & waktu ganti air ----------------
geo = pd.read_csv(p("B3_hitungan", "geometri_teluk.csv"), index_col=0)["nilai"]
calc["geom"] = {k: r(v, 1) for k, v in geo.items()}
leb = pd.read_csv(p("B3_hitungan", "lebar_teluk_per_bujur.csv"))
leb = leb.iloc[::4]
simpan("lebar.json", {"lon": bersih(leb.lon, 3), "lebar_km": bersih(leb.lebar_pantai_ke_pantai_km, 1),
                      "lebar_air_km": bersih(leb.lebar_air_km, 1), "hmax_m": bersih(leb.kedalaman_maks_m, 0)})
fl = pd.read_csv(p("B3_hitungan", "waktu_ganti_air.csv"))
calc["flush"] = {f"{row.lapisan}|{row.musim}": {"T_hari": r(row.T_ganti_hari, 1), "Q_masuk_Sv": r(row.Q_masuk_Sv, 3),
                                                 "Q_keluar_Sv": r(row.Q_keluar_Sv, 3), "netto_Sv": r(row.netto_Sv, 3),
                                                 "volume_km3": r(row.volume_km3, 0)} for row in fl.itertuples()}
t = fl[fl.musim != "tahunan"]
for lap in ["0-50m", "0-100m", "seluruh"]:
    tt = t[t.lapisan == lap].set_index("musim").T_ganti_hari
    calc["flush"][f"{lap}|min"] = {"T_hari": r(tt.min(), 1), "musim": tt.idxmin()}
    calc["flush"][f"{lap}|maks"] = {"T_hari": r(tt.max(), 1), "musim": tt.idxmax()}
pt = pd.read_csv(p("B3_hitungan", "transpor_netto_per_tahun.csv"), index_col=0)
calc["netto_tahunan"] = {
    "tahun_awal": int(pt.index.min()), "tahun_akhir": int(pt.index.max()), "n_tahun": int(len(pt)),
    "atas200_min_Sv": r(pt["0-200m"].min(), 2), "atas200_maks_Sv": r(pt["0-200m"].max(), 2),
    "atas200_semua_masuk": bool((pt["0-200m"] < 0).all()),
    "bawah200_rata2_Sv": r((pt["seluruh"] - pt["0-200m"]).mean(), 2),
    "seluruh_rata2_Sv": r(pt["seluruh"].mean(), 3),
}
mulut = {"tahun": [int(x) for x in pt.index], **{c: bersih(pt[c], 3) for c in pt.columns}}
if ada(p("B3_hitungan", "transpor_harian_mulut.csv")):
    th = pd.read_csv(p("B3_hitungan", "transpor_harian_mulut.csv"), parse_dates=["tanggal"]).set_index("tanggal")
    mulut["harian"] = {"t0": str(th.index[0].date()), "tanggal": [str(x.date()) for x in th.index],
                       **{c: bersih(th[c], 3) for c in ["netto_0-200m_Sv", "netto_seluruh_Sv", "masuk_seluruh_Sv", "masuk_0-100m_Sv"]}}
simpan("mulut.json", mulut)

# ---------------- arus permukaan musiman (GLORYS) ----------------
ar = pd.read_csv(p("D6_D3_glorys_sirkulasi", "arus_musiman_permukaan.csv"))
cl = xr.open_dataset(p("D6_D3_glorys_sirkulasi", "clim_musiman_permukaan.nc"))
lon, lat = cl.longitude.values, cl.latitude.values
mus = ["DJF", "MAM", "JJA", "SON"]
arus = {"lon": bersih(lon, 4), "lat": bersih(lat, 4), "musim": mus, "u": {}, "v": {}, "spd": {}, "zos": {}}
for m in mus:
    u = cl.uo.sel(musim=m).values; v = cl.vo.sel(musim=m).values
    arus["u"][m] = [bersih(row, 3) for row in u]; arus["v"][m] = [bersih(row, 3) for row in v]
    arus["spd"][m] = [bersih(row, 3) for row in np.hypot(u, v)]
    z = cl.zos.sel(musim=m).values
    arus["zos"][m] = [bersih(row, 3) for row in (z - np.nanmean(cl.zos.values))]   # relatif rata-rata domain
simpan("arus.json", arus)
box = ar[(ar.lon >= 120.5) & (ar.lon <= 122.5) & (ar.lat >= -0.4) & (ar.lat <= 0.4)]
calc["arus"] = {m: {"laju_rata2_ms": r(box[box.musim == m].laju_ms.mean(), 3),
                    "u_rata2_ms": r(box[box.musim == m].u_ms.mean(), 3), "v_rata2_ms": r(box[box.musim == m].v_ms.mean(), 3)} for m in mus}
calc["arus"]["laju_maks_kotak_ms"] = r(box.laju_ms.max(), 2)
dw = pd.read_csv(p("D6_D3_glorys_sirkulasi", "deret_waktu_kotak_teluk.csv"), parse_dates=["tanggal"])
simpan("kotak.json", {"tanggal": [str(x.date()) for x in dw.tanggal],
                      **{c: bersih(dw[c], 3) for c in ["u_harian_ms", "v_harian_ms", "u_15hari_ms", "v_15hari_ms"]}})
calc["kotak"] = {"laju_harian_median_ms": r(np.hypot(dw.u_harian_ms, dw.v_harian_ms).median(), 3),
                 "laju_harian_p95_ms": r(np.hypot(dw.u_harian_ms, dw.v_harian_ms).quantile(0.95), 3)}
sv = pd.read_csv(p("D6_D3_glorys_sirkulasi", "sla_vs_glorys.csv")).set_index("musim")
sla_spd = np.hypot(sv.sla_ugos_ms, sv.sla_vgos_ms); gl_spd = np.hypot(sv.glorys_u_ms, sv.glorys_v_ms)
calc["sla_vs_glorys"] = {"sla_min_ms": r(sla_spd.min(), 2), "sla_maks_ms": r(sla_spd.max(), 2),
                         "glorys_min_ms": r(gl_spd.min(), 2), "glorys_maks_ms": r(gl_spd.max(), 2),
                         "rasio_median": r((sla_spd / gl_spd.replace(0, np.nan)).median(), 0),
                         "tabel": {m: {"sla": r(sla_spd[m], 3), "glorys": r(gl_spd[m], 3)} for m in sv.index}}

# ---------------- pasut Bitung (D1, D2) ----------------
ob = pd.read_csv(p("D1_D2_pasut", "D1_bitung_uhslc033_hourly_QC.csv"), parse_dates=["time_utc"]).set_index("time_utc").sea_level_m
md = pd.read_csv(p("D1_D2_pasut", "D2_EOT20_bitung_uhslc033_pred_2015_2024.csv"), parse_dates=["time_utc"]).set_index("time_utc").tide_height_m
idx = pd.date_range(min(ob.index.min(), md.index.min()), max(ob.index.max(), md.index.max()), freq="h")
ob = ob.reindex(idx); md = md.reindex(idx)
oba = ob - ob.mean()
res = oba - md
both = oba.notna() & md.notna()
res_d = res.resample("D").mean().where(res.resample("D").count() >= 18)
hs = pd.read_csv(p("D1_D2_pasut", "harmonik_stasiun_bitung_uhslc033.csv")).set_index("konstituen")
hm = pd.read_csv(p("D1_D2_pasut", "harmonik_model_bitung_uhslc033.csv")).set_index("konstituen")
va = pd.read_csv(p("D1_D2_pasut", "validasi_harmonik_bitung_uhslc033.csv")).set_index("konstituen")
F = lambda h: (h.A_m["K1"] + h.A_m["O1"]) / (h.A_m["M2"] + h.A_m["S2"])
meta_txt = open(p("D1_D2_pasut", "metadata_D1_D2.txt")).read()
m_st = re.search(r"Stasiun: (.+?), lat ([\d\.\-]+), lon ([\d\.\-]+)", meta_txt)
calc["pasut"] = {
    "stasiun": m_st.group(1) if m_st else "Bitung", "lat": float(m_st.group(2)) if m_st else None, "lon": float(m_st.group(3)) if m_st else None,
    "kelengkapan_pct": r(100 * ob.notna().mean(), 1), "korelasi": r(np.corrcoef(oba[both], md[both])[0, 1], 3),
    "rmse_cm": r(100 * np.sqrt(np.mean((oba[both] - md[both]) ** 2)), 1),
    "rss_cm": r(np.sqrt(0.5 * (va.selisih_vektor_cm ** 2).sum()), 2),
    "F_stasiun": r(F(hs), 2), "F_model": r(F(hm), 2),
    "M2_cm": r(100 * hs.A_m["M2"], 1), "K1_cm": r(100 * hs.A_m["K1"], 1), "S2_cm": r(100 * hs.A_m["S2"], 1), "O1_cm": r(100 * hs.A_m["O1"], 1),
    "tunggang_spring_cm": r(2 * 100 * (hs.A_m["M2"] + hs.A_m["S2"] + hs.A_m["K1"] + hs.A_m["O1"]), 0),
    "residu_harian_sd_cm": r(100 * res_d.std(), 1),
}
cm = lambda s: [None if not np.isfinite(v) else int(round(v * 100)) for v in s.values]
pasut_json = {"t0": str(idx[0]), "langkah_jam": 1, "obs_cm": cm(oba), "model_cm": cm(md),
              "residu_harian": {"t0": str(res_d.index[0].date()), "cm": bersih(100 * res_d.values, 1)},
              "harmonik": {"konstituen": list(va.index), "A_obs_cm": bersih(va.A_obs_cm, 2), "A_mod_cm": bersih(va.A_mod_cm, 2),
                           "beda_fase_deg": bersih(va.beda_fase_deg_mod_minus_obs, 1), "selisih_vektor_cm": bersih(va.selisih_vektor_cm, 2)}}

# ---- TPXO9 (model pasut utama sejak 10 Des 2026; notebooks/Tomini_D1_D2_TPXO9.ipynb). EOT20 di atas disimpan sebagai pembanding. ----
if ada(p("D1_D2_pasut", "D1_vs_D2_konstituen.csv")):
    d1m = json.load(open(p("D1_D2_pasut", "D1_metadata.json")))
    kon = pd.read_csv(p("D1_D2_pasut", "D1_vs_D2_konstituen.csv")).set_index("konstituen")
    ut = pd.read_csv(p("D1_D2_pasut", "D1_harmonic_constants_UTide.csv")).set_index("konstituen")
    tp = pd.read_csv(p("D1_D2_pasut", "D1_vs_D2_TPXO9_elevation.csv"))
    tp["t"] = pd.to_datetime(tp.time_utc.str.slice(0, 19))
    tp = tp.set_index("t").reindex(pd.date_range(tp.t.min(), tp.t.max(), freq="h")).rename_axis("t").reset_index()   # isi jam yang hilang dengan kosong
    lag = pd.read_csv(p("D1_D2_pasut", "D1_vs_D2_lag_korelasi.csv"))
    spk = pd.read_csv(p("D1_D2_pasut", "D1_spektrum.csv"))
    vec = np.abs(kon.amp_obs_m * np.exp(1j * np.deg2rad(kon.fase_obs_deg)) - kon.amp_tpxo_m * np.exp(1j * np.deg2rad(kon.fase_tpxo_deg)))
    Fk = lambda A: (A["K1"] + A["O1"]) / (A["M2"] + A["S2"])
    calc["pasut_eot20"] = {k: calc["pasut"][k] for k in ["korelasi", "rmse_cm", "rss_cm", "F_model"]}
    calc["pasut"].update({
        "stasiun": f"{d1m['station_name']} (UHSLC {d1m['station_code']}, GESLA)", "lat": d1m["latitude_deg_n"], "lon": d1m["longitude_deg_e"],
        "kelengkapan_pct": r(d1m["estimated_completeness_percent"], 1), "model": "TPXO9-atlas-v5",
        "korelasi": r(float(lag.set_index("lag_jam").korelasi[0]), 3), "lag_maks_jam": int(lag.loc[lag.korelasi.idxmax(), "lag_jam"]),
        "rmse_cm": r(100 * np.sqrt(np.nanmean(tp.residual_demean_m ** 2)), 1),
        "rss_cm": r(100 * np.sqrt(0.5 * (vec ** 2).sum()), 2), "rasio_M2": r(kon.rasio_amp_tpxo_obs["M2"], 2),
        "F_stasiun": r(Fk(ut.amplitudo_m), 2), "F_model": r(Fk(kon.amp_tpxo_m), 2),
        "M2_cm": r(100 * ut.amplitudo_m["M2"], 1), "K1_cm": r(100 * ut.amplitudo_m["K1"], 1), "S2_cm": r(100 * ut.amplitudo_m["S2"], 1), "O1_cm": r(100 * ut.amplitudo_m["O1"], 1),
        "tunggang_spring_cm": r(2 * 100 * ut.amplitudo_m[["M2", "S2", "K1", "O1"]].sum(), 0),
        "jarak_km": r(float(pd.read_csv(p("D1_D2_pasut", "D1_selected_station_metadata.csv"), index_col=0).loc["distance_from_tomini_center_km", "value"]), 0),
        "jendela_tpxo": [str(tp.t.iloc[0])[:16], str(tp.t.iloc[-1])[:16]], "n_jam_tpxo": int(tp.residual_demean_m.notna().sum()),
    })
    ea = va.A_mod_cm.reindex(kon.index)
    pasut_json["tpxo"] = {"t0": str(tp.t.iloc[0]), "cm": cm(tp.model_demean_m), "obs_cm": cm(tp.observed_demean_m), "res_cm": cm(tp.residual_demean_m)}
    pasut_json["harmonik"] = {"konstituen": list(kon.index), "A_obs_cm": bersih(100 * ut.amplitudo_m.reindex(kon.index), 2),
                              "A_tpxo_cm": bersih(100 * kon.amp_tpxo_m, 2), "A_eot20_cm": bersih(ea, 2),
                              "beda_fase_deg": bersih(kon.beda_fase_deg, 1), "selisih_vektor_cm": bersih(100 * vec, 2)}
    pasut_json["lag"] = {"jam": [int(v) for v in lag.lag_jam], "r": bersih(lag.korelasi, 3)}
    pasut_json["spektrum"] = {"cpd": bersih(spk.frekuensi_siklus_per_hari, 4), "psd": [float(f"{v:.4g}") for v in spk.PSD_m2_per_cpd]}
    print("  pasut TPXO9:", {k: calc["pasut"][k] for k in ["korelasi", "rmse_cm", "rss_cm", "rasio_M2", "F_model"]})
simpan("pasut.json", pasut_json)

# ---------------- fisika dasar (tidak bergantung data) ----------------
def f_(la): return 2 * OMEGA * np.sin(np.deg2rad(la))
def b_(la): return 2 * OMEGA * np.cos(np.deg2rad(la)) / R_EARTH
calc["fisika"] = {"f_05": f_(0.5), "f_8": f_(8.0), "beta_05": b_(0.5), "rasio_f_8_05": r(f_(8.0) / f_(0.5), 1),
                  "inersia_05_hari": r(2 * np.pi / f_(0.5) / 86400, 0), "inersia_8_hari": r(2 * np.pi / f_(8.0) / 86400, 1)}

# ---------------- hasil notebook B3 (jika ada): angin lemah, pasut di teluk ----------------
if ada(p("B3_hitungan", "angin_harian_teluk.csv")):
    w = pd.read_csv(p("B3_hitungan", "angin_harian_teluk.csv"), parse_dates=["tanggal"]).set_index("tanggal").iloc[:, 0]
    w = w.reindex(pd.date_range(w.index.min(), w.index.max(), freq="D"))
    ang = {"ambang": [2.0, 2.5, 3.0], "hari_min": 7, "bulan": list(range(1, 13)), "frac": {}, "n_kejadian": {}, "top": {}}
    for thr in ang["ambang"]:
        weak = (w < thr).fillna(False); g = (weak != weak.shift()).cumsum()
        inev = pd.Series(False, index=w.index); n = 0
        for _, x in weak.groupby(g):
            if x.iloc[0] and len(x) >= ang["hari_min"]:
                inev[x.index] = True; n += 1
        m = inev[w.notna()].groupby(inev[w.notna()].index.month).mean()
        ang["frac"][str(thr)] = bersih(m.reindex(range(1, 13)).values, 3); ang["n_kejadian"][str(thr)] = n
        ang["top"][str(thr)] = [int(x) for x in m.sort_values(ascending=False).index[:2]]
    ang["kecepatan_bulanan_ms"] = bersih(w.groupby(w.index.month).mean().reindex(range(1, 13)).values, 2)
    simpan("angin.json", ang)
    tops = [tuple(sorted(v)) for v in ang["top"].values()]
    BL = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
    t2 = ang["top"]["3.0"]
    calc["angin"] = {"rata2_ms": r(w.mean(), 1), "median_ms": r(w.median(), 1), "p90_ms": r(w.quantile(0.9), 1),
                     "top1": t2[0], "top2": t2[1], "bulan_min": int(np.nanargmin(ang["frac"]["3.0"]) + 1),
                     "stabil": len(set(tops)) == 1,
                     "kalimat_ketahanan": (f"Dua bulan teratas ini sama untuk batas angin lemah 2, 2,5, dan 3 m/s." if len(set(tops)) == 1
                                           else "Urutan bulan berubah bila batas angin lemah diubah dari 2 ke 3 m/s; lihat kalender risiko.")}
    print("  angin:", calc["angin"])
if ada(p("B3_hitungan", "hu3_peta.csv")):
    # hu3_peta.csv kini dari TPXO9 (U = amplitudo arus M2, lihat notebooks/Tomini_D1_D2_TPXO9.ipynb)
    hp = pd.read_csv(p("B3_hitungan", "hu3_peta.csv"))
    t = hp[(hp.lon < 123.0) & hp.lat.between(-1.0, 0.55) & hp.S_spring.notna()]          # badan teluk di barat mulut
    k = t.loc[t.S_spring.idxmin()]
    tog = t[t.lon.between(121.3, 122.4) & t.lat.between(-0.7, -0.1)]                      # kawasan Kepulauan Togean (kotak kasar)
    calc["pasut_teluk"] = {"sumber": "TPXO9-atlas-v5, amplitudo arus M2; batimetri GEBCO_2026", "n_titik": int(len(t)),
                           "U_median_ms": r(t.U_M2_ms.median(), 4), "U_maks_ms": r(t.U_M2_ms.max(), 3), "h_median_m": r(t.h_m.median(), 0),
                           "S_median": r(t.S_spring.median(), 2), "S_min": r(k.S_spring, 2),
                           "titik_S_min": {"lon": r(k.lon, 3), "lat": r(k.lat, 3), "h_m": r(k.h_m, 0), "U_ms": r(k.U_M2_ms, 3)}}
    calc["togean"] = {"kotak": "121,3–122,4° BT; 0,1–0,7° LS", "frac_teraduk_spring": r((tog.S_spring < 2.7).mean(), 3),
                      "S_median": r(tog.S_spring.median(), 2), "S_min": r(tog.S_spring.min(), 2), "U_median_ms": r(tog.U_M2_ms.median(), 4),
                      "U_maks_ms": r(tog.U_M2_ms.max(), 3), "frac_dangkal_50m": r((tog.h_m < 50).mean(), 3)}
    if "pasut" in calc and calc["pasut"].get("M2_cm"):
        # pembanding: pendekatan gelombang panjang progresif U ≈ a√(g/h), a = amplitudo M2 Bitung (UTide)
        aM2 = calc["pasut"]["M2_cm"] / 100; Ug = aM2 * np.sqrt(9.81 / t.h_m.clip(lower=1)); Sg = np.log10(t.h_m.clip(lower=1) / Ug ** 3)
        calc["pasut_teluk"]["gelombang_progresif"] = {"a_m": r(aM2, 3), "U_median_ms": r(Ug.median(), 3), "S_median": r(Sg.median(), 2),
                                                      "frac_teraduk": r((Sg < 2.7).mean(), 3), "h_ambang_m": r((10 ** 2.7 * aM2 ** 3 * 9.81 ** 1.5) ** 0.4, 1)}   # h yang memberi S = 2,7
    print("  pasut teluk:", calc["pasut_teluk"], "togean:", calc["togean"])

# ---------------- B4 analisis kunci: Teluk Tomini vs teluk dangkal berpasut kuat ----------------
# Kolom Tomini: semua dari data (GEBCO, TPXO9, UTide Bitung, GLORYS, ERA5). Kolom pembanding: nilai contoh yang DIPILIH
# (bukan data lokasi tertentu), dihitung dengan rumus yang sama supaya perbedaannya datang dari h, U, a, dan lintang saja.
if ada(p("B3_hitungan", "hasil_B3.json")) and "pasut_teluk" in calc:
    HB = json.load(open(p("B3_hitungan", "hasil_B3.json")))["hasil"]
    G, RHO0, TM2 = 9.81, 1025.0, 12.42 * 3600
    f = lambda la: 2 * OMEGA * np.sin(np.deg2rad(la))
    def kolom(h, U, a, lebar_km, lat, c, tau, T_obs=None):
        S = np.log10(h / U ** 3); R = c / f(lat) / 1e3
        return {"h_m": r(h, 0), "U_ms": r(U, 4), "S": r(S, 2), "teraduk": bool(S < 2.7), "a_spring_m": r(a, 2),
                "prisma_per_siklus_pct": r(100 * 2 * a / h, 2), "T_prisma_hari": r(h / (2 * a) * TM2 / 86400, 1), "T_ganti_teramati_hari": r(T_obs, 0) if T_obs else None,
                "lintang": lat, "f_s": f(lat), "c_ms": r(c, 2), "R_km": r(R, 0), "lebar_km": r(lebar_km, 0), "R_per_lebar": r(R / lebar_km, 2),
                "inersia_hari": r(2 * np.pi / f(lat) / 86400, 1), "M_Ek_m2s": r(tau / (RHO0 * f(lat)), 2)}
    tau = HB["ekman"]["tau_maks_musim_Nm2"]
    a_tom = calc["pasut"]["M2_cm"] / 100 + calc["pasut"]["S2_cm"] / 100        # amplitudo purnama M2+S2 di Bitung (UTide)
    gp = G * 3.0 / RHO0; c_dangkal = np.sqrt(gp * 5 * 15 / 20)                  # dua lapis 5 m + 15 m, Δρ = 3 kg/m³
    calc["b4"] = {
        "tomini": kolom(calc["geom"]["kedalaman_rata2_m"], calc["pasut_teluk"]["U_median_ms"], a_tom, calc["geom"]["lebar_median_km"], 0.5, HB["R"]["c_ms"], tau,
                        HB["flush"]["T_seluruh_hari"]),
        "dangkal": kolom(20.0, 1.0, 1.5, 20.0, 8.0, c_dangkal, tau),
        "asumsi_dangkal": "h = 20 m, U = 1,0 m/s, a = 1,5 m, lebar 20 km, lintang 8°, dua lapis 5 m + 15 m dengan Δρ = 3 kg/m³, τ sama dengan Tomini",
        "Q_masuk_Sv": calc["flush"]["seluruh|tahunan"]["Q_masuk_Sv"] if "seluruh|tahunan" in calc.get("flush", {}) else None,
        "Q_prisma_Sv": r(calc["geom"]["luas_km2"] * 1e6 * 2 * a_tom / TM2 / 1e6, 2),
    }
    print("  B4:", {k: calc["b4"][k] for k in ["Q_masuk_Sv", "Q_prisma_Sv"]}, calc["b4"]["tomini"]["T_prisma_hari"], calc["b4"]["dangkal"]["T_prisma_hari"])

# ---------------- daftar dataset ----------------
mg = json.load(open(p("D6_D3_glorys_sirkulasi", "metadata_glorys.json")))
calc["glorys_meta"] = mg
simpan("calc.json", calc)
print("selesai:", OUT)
