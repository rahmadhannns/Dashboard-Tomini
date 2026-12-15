# Dashboard Kelompok 15: Teluk Tomini

Dashboard ada di `docs/` dan dibuka lewat GitHub Pages: https://rahmadhannns.github.io/Dashboard-Tomini/
Semua angka di dashboard dibaca dari file di `data/derived/`; tidak ada angka hasil yang diketik tangan di kode tampilan.
Ringkasan teknis (≤ 5 halaman): `Ringkasan_Teknis_Kelompok15_Teluk_Tomini.pdf`.

## Struktur repo (semua langsung di akar repo, tanpa folder pembungkus)
```
index.html                     mengarahkan ke docs/
Ringkasan_Teknis_Kelompok15_Teluk_Tomini.pdf
DASHBOARD.md                   file ini
docs/                          dashboard: index.html, app.js, skenario.js (asisten H8), narrative.js, style.css
data/derived/                  semua data turunan yang dibaca dashboard (lihat data/derived/README.md)
  B3_hitungan/                 hasil notebook B3: h/U³, N², MLD, R, Ekman/w_E, waktu ganti air
  D1_D2_pasut/                 stasiun Bitung (GESLA, UTide) dan TPXO9-atlas-v5: elevasi, h/U³, spektrum, lag
  D4_D5_D9_stratifikasi/       SST NASA MUR v4.1 dan klorofil-a CMEMS GlobColour
  D6_D3_glorys_sirkulasi/      GLORYS12: arus, MLD, profil N² dan c mode-1 sampai dasar
  D7_fluks_panas/              fluks panas ERA5, budget panas lapisan campuran, komposit angin
  dashboard/                   JSON dan peta dasar yang dibuat scripts/buat_data_dashboard.py
  prediksi_H3.csv              prediksi proposal H3 (panel 4)
notebooks/                     notebook Colab yang membuat data turunan
scripts/                       skrip Python yang mengolah data turunan menjadi data dashboard
```

## Dari data mentah ke dashboard
| Notebook / skrip | Keluaran |
|---|---|
| `notebooks/tomini_sirkulasi.ipynb` | unduhan GLORYS12 harian (D6, D3) |
| `notebooks/Tomini_D6_GLORYS_penuh.ipynb` | profil N², c mode-1, R dari GLORYS bulanan sampai dasar (D6) |
| `scripts/hitung_R_mode1.py` | cek ulang c mode-1 dan R dari `N2_profil_penuh_bulanan.csv` → `cek_R_mode1.json` |
| `notebooks/Tomini_B3_hitungan.ipynb` | `data/derived/B3_hitungan/` (keempat hitungan B3 plus arus residu) |
| `notebooks/Tomini_D1_D2_TPXO9.ipynb` | `data/derived/D1_D2_pasut/` (QC GESLA, UTide, TPXO9 lewat pyTMD, h/U³) |
| `notebooks/Tomini_D4_SST_MUR.ipynb` | `data/derived/D4_D5_D9_stratifikasi/sst_*`, `hasil_sst_mur.json` |
| `notebooks/Tomini_D5_klorofil.ipynb` | `data/derived/D4_D5_D9_stratifikasi/chl_*`, `hasil_chl.json` |
| `notebooks/Tomini_D7_fluks_panas_ERA5.ipynb` | `data/derived/D7_fluks_panas/` (fluks ERA5) |
| `scripts/budget_panas_mur.py` | budget panas dan komposit angin dihitung ulang dengan SST MUR dari repo |
| `scripts/gabung_D4_D5.py` | `hasil_D4_D5.json` gabungan SST dan klorofil |
| `scripts/buat_peta_dasar.py` | peta dasar GEBCO di `data/derived/dashboard/` |
| `scripts/buat_data_dashboard.py` | `data/derived/dashboard/*.json`, termasuk blok B4 (Tomini vs teluk dangkal) |
| `scripts/buat_ringkasan_pdf.py` | `Ringkasan_Teknis_Kelompok15_Teluk_Tomini.pdf`, semua angkanya dibaca dari `data/derived/` |

Urutan menjalankan ulang setelah data turunan berubah (butuh numpy, pandas, scipy, xarray, netCDF4, Pillow):
```
python scripts/hitung_R_mode1.py
python scripts/gabung_D4_D5.py
python scripts/budget_panas_mur.py
python scripts/buat_data_dashboard.py
python scripts/buat_ringkasan_pdf.py      # butuh reportlab
```
Kredensial (token Box untuk TPXO9, login Copernicus) diminta saat notebook dijalankan dan tidak disimpan di repo.

## Hitungan wajib B3 dan analisis kunci B4 di dashboard
- h/U³ di seluruh teluk: panel 2 (lapisan "Teraduk atau berlapis"), kalkulator A.
- N² dan MLD musiman: panel 3 "Tengah teluk", lapisan peta MLD.
- R di 0,5° LS vs lebar teluk: kalkulator B, kartu klaim.
- Transpor Ekman dan w_E dari angin musiman: lapisan peta w_E, kalkulator.
- Arus residu dan sirkulasi musiman GLORYS: lapisan arus, panel 3 "Mulut teluk", grafik waktu ganti air.
- B4, Tomini dibanding teluk dangkal berpasut kuat: panel 5 (Uji klaim), bagian paling bawah.

## Skenario H8
Panel 7 berisi asisten skenario (`docs/skenario.js`). Asisten ini tidak memakai AI generatif: kalimat dikenali dari kata kunci dan angka
(termoklin, angin, suhu, pasut, limbah, sirkulasi, lintang, kedalaman), lalu dihitung dengan rumus B3 dan data di `data/derived/`, dan setiap
jawaban menyebut file sumbernya. Jawaban resmi kelompok untuk skenario dari dosen ditulis di `docs/narrative.js` bagian `h8` (`soal` dan `jawab`);
bagian itu otomatis tampil di atas asisten begitu diisi. Tombol "Salin jawaban" memudahkan menyalin hasil asisten ke sana.

## Menyalakan GitHub Pages (sekali saja)
Repo → Settings → Pages → Deploy from a branch → `main`, folder `/ (root)` → Save. Tunggu 1–2 menit.

## Membekukan versi yang dinilai (H14 23.59)
Releases → Draft a new release → Choose a tag: ketik `v1.0-final` → Create new tag → Publish release.
Hanya versi bertag itu yang dinilai; perubahan sesudahnya tidak dihitung.

## Yang belum lengkap
- `notebooks/Tomini_D6_GLORYS_penuh.ipynb` ditulis ulang dari metode yang dipakai (unduhan asli tidak tersimpan di Drive). Notebook ini belum dijalankan ulang; angka c dan R sudah dicek dari `N2_profil_penuh_bulanan.csv` dengan `scripts/hitung_R_mode1.py` dan hasilnya sama persis (c = 2,33 m/s, R = 1831 km).
- Notebook D7 membaca file ERA5 mentah dari Google Drive pembuatnya (`MyDrive/OSPAN_Tomini/era5`); file mentah itu tidak ikut di repo karena besar. Hasil turunannya ada di `data/derived/D7_fluks_panas/`.
- Data Argo (D9) dan oksigen tidak dipakai.
