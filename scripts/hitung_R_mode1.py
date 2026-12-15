"""Menghitung ulang c mode-1 dan radius deformasi R dari profil N² GLORYS sampai dasar yang ada di repo.

Masukan : data/derived/D6_D3_glorys_sirkulasi/N2_profil_penuh_bulanan.csv  (bulan, z_m, N2_s2; dibuat notebooks/Tomini_D6_GLORYS_penuh.ipynb)
Keluaran: data/derived/D6_D3_glorys_sirkulasi/cek_R_mode1.json  (pembanding untuk c_mode1_penuh.csv dan ringkasan_glorys_penuh.json)

Mode-1: w'' + (N²/c²) w = 0, w(0) = w(-H) = 0, diselesaikan sebagai masalah eigen beda hingga.
c_WKB = (1/π) ∫ N dz.  R = c/|f| di 0,5° LS; R_eq = √(c/β).
"""
import json, os
import numpy as np, pandas as pd
from scipy.linalg import eig

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(AKAR, "data", "derived", "D6_D3_glorys_sirkulasi")
n2 = pd.read_csv(os.path.join(DIR, "N2_profil_penuh_bulanan.csv"))
OM, RE, lat = 7.2921e-5, 6.371e6, 0.5
f = 2 * OM * np.sin(np.deg2rad(lat)); beta = 2 * OM * np.cos(np.deg2rad(lat)) / RE


def mode1(z, N2, dz=5.0):
    H = z.max()
    zz = np.arange(dz, H, dz)                                   # titik dalam (w = 0 di 0 dan H)
    N2i = np.clip(np.interp(zz, z, N2), 1e-9, None)
    n = len(zz)
    D = (np.diag(-2 * np.ones(n)) + np.diag(np.ones(n - 1), 1) + np.diag(np.ones(n - 1), -1)) / dz ** 2
    lam = eig(-D, np.diag(N2i), right=False).real             # -w'' = (1/c²) N² w  ->  lam = 1/c²
    lam = np.sort(lam[lam > 0])
    c_eig = 1 / np.sqrt(lam[0])
    zf = np.concatenate([[0], zz, [H]]); Nf = np.sqrt(np.clip(np.interp(zf, z, N2), 0, None))
    c_wkb = np.trapezoid(Nf, zf) / np.pi
    return c_eig, c_wkb, H


rows = []
for b, g in n2.groupby("bulan"):
    g = g.sort_values("z_m")
    ce, cw, H = mode1(g.z_m.values, g.N2_s2.values)
    rows.append({"bulan": int(b), "c_mode1_eigen_ms": round(ce, 3), "c_WKB_0_dasar_ms": round(cw, 3), "H_profil_m": H})
t = pd.DataFrame(rows)
c = t.c_mode1_eigen_ms.mean()
pemb = pd.read_csv(os.path.join(DIR, "c_mode1_penuh.csv"))
hasil = {"c_mode1_eigen_rata2_ms": round(c, 2), "c_WKB_rata2_ms": round(t.c_WKB_0_dasar_ms.mean(), 3),
         "R_05_km": round(c / f / 1e3, 0), "R_eq_km": round(np.sqrt(c / beta) / 1e3, 0),
         "selisih_maks_vs_c_mode1_penuh_ms": round(float((t.c_mode1_eigen_ms - pemb.c_mode1_eigen_ms).abs().max()), 3),
         "per_bulan": rows}
json.dump(hasil, open(os.path.join(DIR, "cek_R_mode1.json"), "w"), indent=1, ensure_ascii=False)
print({k: v for k, v in hasil.items() if k != "per_bulan"})
