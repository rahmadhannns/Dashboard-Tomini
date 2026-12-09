# Dashboard Kelompok 15: Teluk Tomini

Dashboard ada di folder `docs/` dan dibuka lewat GitHub Pages. Semua angka dibaca dari `data/derived/`.

Fitur interaktif: penampang mulut teluk per tahun (panel 1), kalender risiko 12 bulan, klik peta untuk "cek lokasi keramba", lapisan peta dengan animasi waktu dan transparansi, tombol rentang waktu grafik pasut, filter tabel prediksi, klaim yang bisa diklik per bagian, tombol contoh di kalkulator, dan tombol 1–8 di keyboard untuk pindah panel.

## Menyalakan GitHub Pages (sekali saja)
1. Repo → **Settings** → **Pages**.
2. *Source*: **Deploy from a branch**. *Branch*: `main`, folder **`/ (root)`** → **Save**.
3. Tunggu 1–2 menit. Link dashboard: `https://<nama-akun>.github.io/<nama-repo>/` (otomatis diarahkan ke `docs/`). Link repo di panel 8 menyesuaikan sendiri.

## Mengisi panel yang masih "menunggu hasil notebook"
1. Jalankan `notebooks/Tomini_B3_hitungan.ipynb` di Colab (Run all; data terunduh sendiri).
2. Ekstrak `turunan_B3.zip`, lalu unggah **semua isinya** ke `data/derived/B3_hitungan/` (timpa file lama).
3. Dashboard langsung memakai file baru itu; tidak perlu mengubah kode.

## Yang perlu diisi kelompok
- `data/derived/prediksi_H3.csv`: kolom `prediksi_H3` dari proposal H3 (panel 4).
- `docs/narrative.js`: nama anggota (`team`), skenario dan jawaban H8 (`h8`), dan bila perlu teks ringkasan dan putusan klaim.

## Struktur repo (penting: harus begini di akar repo)
```
index.html            <- mengarahkan ke docs/
docs/                 <- dashboard (index.html, app.js, narrative.js, style.css)
data/derived/         <- semua data yang dibaca dashboard
data/raw_small/       <- gebco_tomini.nc
notebooks/  scripts/
```
`docs/`, `data/`, dan `index.html` harus langsung di akar repo, bukan di dalam folder lain. Kalau tidak, GitHub Pages tidak menemukan `index.html` dan dashboard tidak tampil.

Folder `data/derived/D4_D5_D9_stratifikasi/` harus berisi file hasil notebook D4/D5 **langsung di dalamnya** (`hasil_D4_D5.json`, `sst_*.csv`, `chl_*`), bukan di subfolder `turunan_D4_D5/`.

## Membuat ulang data dashboard
- `python scripts/buat_data_dashboard.py` (butuh numpy, pandas, xarray, scipy, netCDF4) membuat `data/derived/dashboard/*.json` dari data turunan di repo.
- `python scripts/buat_peta_dasar.py` (butuh numpy, scipy, Pillow) membuat peta dasar dari GEBCO: `isobat.png`, `darat.png`, `pantai.png`, `peta_dasar.json` di `data/derived/dashboard/`.
