# D4 (SST), D5 (klorofil-a), D9 (Argo)

Hasil SST dan klorofil dibuat oleh `notebooks/Tomini_D4_D5_SST_klorofil.ipynb`. Notebook itu mengunduh sendiri data NOAA tanpa akun:

- D4: NOAA OISST v2.1, rata-rata bulanan 0,25° (NOAA PSL, OPeNDAP), 1982–2024
- D5: NOAA S-NPP VIIRS science quality, klorofil-a bulanan 4 km (NOAA CoastWatch ERDDAP), 2015–2024

Cara mengisi folder ini: jalankan notebook di Colab (*Run all*), ekstrak `turunan_D4_D5.zip` yang terunduh, lalu unggah **isinya** ke sini (*Add file → Upload files*).

Isi yang dibaca dashboard:

| File | Isi |
|---|---|
| `hasil_D4_D5.json` | angka ringkas, status uji klaim "rawan pemanasan", dan kalimat untuk dashboard |
| `sst_bulanan_wilayah.csv` | SST bulanan rata-rata tiap wilayah, 1982–2024 |
| `sst_klimatologi.csv` | siklus tahunan SST 1991–2020 dan 2015–2024 |
| `sst_anomali_tahunan.csv` | anomali tahunan terhadap 1991–2020 |
| `sst_peta_musim.json` | peta SST musiman dan jumlah bulan stres panas per piksel |
| `chl_bulanan_wilayah.csv`, `chl_klimatologi.csv` | klorofil-a median tiap wilayah |
| `chl_peta_musim.json` | peta klorofil-a musiman (log₁₀) |
| `metadata.json`, `gambar/` | sumber data, batas wilayah, dan gambar cek |

D9 (Argo): tidak ada profil di dalam teluk, jadi stratifikasi memakai GLORYS (lihat `B3_hitungan/`).
