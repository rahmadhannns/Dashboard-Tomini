"""Membuat peta dasar dashboard dari GEBCO (tanpa layanan peta luar, tanpa API key).

Masukan : data/raw_small/gebco_tomini.nc
Keluaran: data/derived/dashboard/isobat.png   (warna kedalaman laut + garis isobat)
          data/derived/dashboard/darat.png    (daratan berbayang relief, laut transparan)
          data/derived/dashboard/pantai.png   (garis pantai, dipakai di peta animasi arus)
          data/derived/dashboard/peta_dasar.json (batas gambar untuk Leaflet: [[lintang_S, bujur_B], [lintang_U, bujur_T]])

Butuh numpy, scipy, Pillow. File GEBCO berformat NetCDF3, jadi cukup dibaca dengan scipy.io (tanpa xarray/netCDF4).
Jalankan dari akar repo:  python scripts/buat_peta_dasar.py
"""
import json
import os

import numpy as np
from PIL import Image
from scipy.io import netcdf_file
from scipy.ndimage import binary_dilation, binary_erosion, gaussian_filter, zoom

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "raw_small", "gebco_tomini.nc")
OUT = os.path.join(ROOT, "data", "derived", "dashboard")
os.makedirs(OUT, exist_ok=True)

# ---------- baca GEBCO ----------
f = netcdf_file(SRC, mmap=False)
lat = np.array(f.variables["lat"][:], dtype="float64")
lon = np.array(f.variables["lon"][:], dtype="float64")
z = np.array(f.variables["elevation"][:], dtype="float32")   # m, positif = darat
f.close()
if lat[0] < lat[-1]:          # baris pertama gambar = utara
    z = z[::-1]
dlat, dlon = abs(lat[1] - lat[0]), abs(lon[1] - lon[0])
S, N = lat.min() - dlat / 2, lat.max() + dlat / 2
W, E = lon.min() - dlon / 2, lon.max() + dlon / 2
BOUNDS = [[round(float(S), 4), round(float(W), 4)], [round(float(N), 4), round(float(E), 4)]]


def ramp(v, stops, cols):
    cols = np.array(cols, dtype="float32")
    return np.stack([np.interp(v, stops, cols[:, k]) for k in range(3)], axis=-1)


# ---------- isobat.png: warna kedalaman + garis isobat (resolusi asli) ----------
depth = np.where(z < 0, -z, 0.0)
rgb = ramp(depth, [0, 50, 200, 500, 1000, 2000, 3000, 4000, 5000],
           [(220, 236, 245), (205, 226, 240), (188, 214, 233), (166, 200, 224), (143, 184, 213),
            (120, 166, 202), (103, 150, 190), (90, 134, 176), (78, 118, 162)])
lv = np.digitize(depth, [200, 1000, 2000, 3000, 4000])
edge = np.zeros(z.shape, bool)
edge[:, :-1] |= lv[:, :-1] != lv[:, 1:]
edge[:-1, :] |= lv[:-1, :] != lv[1:, :]
edge &= z < 0
edge = gaussian_filter(edge.astype("float32"), 0.6)
edge = np.clip(edge * 1.6, 0, 1)[..., None] * 0.38
rgb = rgb * (1 - edge) + np.array([52, 92, 134], dtype="float32") * edge
Image.fromarray(np.clip(rgb, 0, 255).astype("uint8"), "RGB").save(os.path.join(OUT, "isobat.png"), optimize=True)

# ---------- darat.png dan pantai.png (resolusi 2x agar tepi pantai halus) ----------
z2 = zoom(z, 2, order=1)
land = z2 > 0
alpha = np.clip((gaussian_filter(land.astype("float32"), 0.7) - 0.25) / 0.5, 0, 1)

# bayangan relief (cahaya dari barat laut, relief dilebihkan 2x)
zs = gaussian_filter(np.where(land, z2, 0), 0.8)
px_m = dlat / 2 * 111320.0
gy, gx = np.gradient(zs, px_m)
dz_e, dz_n = gx, -gy
ez, az, alt = 2.0, np.deg2rad(315), np.deg2rad(45)
nrm = np.sqrt((ez * dz_e) ** 2 + (ez * dz_n) ** 2 + 1)
shade = ((-ez * dz_e) * np.cos(alt) * np.sin(az) + (-ez * dz_n) * np.cos(alt) * np.cos(az) + np.sin(alt)) / nrm
fac = np.clip(0.62 + 0.55 * np.clip(shade, 0, 1), 0.55, 1.15)[..., None]
base = ramp(np.where(land, z2, 0), [0, 100, 500, 1000, 1800, 2800],
            [(226, 221, 198), (214, 208, 180), (190, 180, 150), (165, 155, 128), (140, 130, 108), (120, 112, 95)])
land_rgba = np.dstack([np.clip(base * fac, 0, 255), alpha * 255]).astype("uint8")
Image.fromarray(land_rgba, "RGBA").save(os.path.join(OUT, "darat.png"), optimize=True)

coast = binary_dilation(land ^ binary_erosion(land, iterations=1), iterations=1)
ca = np.clip(gaussian_filter(coast.astype("float32"), 0.6) * 1.8, 0, 1)
coast_rgba = np.dstack([np.full(ca.shape, 255), np.full(ca.shape, 255), np.full(ca.shape, 255), ca * 255]).astype("uint8")
Image.fromarray(coast_rgba, "RGBA").save(os.path.join(OUT, "pantai.png"), optimize=True)

with open(os.path.join(OUT, "peta_dasar.json"), "w", encoding="utf-8") as fh:
    json.dump({"isobat": BOUNDS, "darat": BOUNDS, "pantai": BOUNDS,
               "sumber": "GEBCO (data/raw_small/gebco_tomini.nc)", "dibuat_oleh": "scripts/buat_peta_dasar.py"}, fh, ensure_ascii=False)
print("selesai:", BOUNDS, {n: os.path.getsize(os.path.join(OUT, n)) // 1024 for n in ("isobat.png", "darat.png", "pantai.png")}, "KB")
