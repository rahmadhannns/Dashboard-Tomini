# D4 (SST) dan D5 (klorofil-a)

| Data | Produk | Notebook |
|---|---|---|
| D4 SST | NASA JPL MUR SST v4.1 (GHRSST L4) lewat NOAA CoastWatch ERDDAP: `jplMURSST41mday` (bulanan, 0,01°) dan `jplMURSST41` (harian, tiap 5 piksel ≈ 0,05°). Diunduh 2026-12-10. | `notebooks/Tomini_D4_SST_MUR.ipynb` |
| D5 klorofil-a | CMEMS `OCEANCOLOUR_GLO_BGC_L4_MY_009_104`, dataset `cmems_obs-oc_glo_bgc-plankton_my_l4-multi-4km_P1M`. Diunduh 2026-12-10. | `notebooks/Tomini_D5_klorofil.ipynb` |

Domain unduh 119,5–125,5° BT; 1,5° LS–3,0° LU; periode 2015–2024. Wilayah rata-rata (teluk, kotak tengah, Togean, Laut Maluku, Laut Sulawesi) tercatat di `metadata.json`.

| File | Isi |
|---|---|
| `hasil_sst_mur.json`, `hasil_chl.json` | Keluaran asli kedua notebook |
| `hasil_D4_D5.json`, `metadata.json` | Gabungan untuk dashboard, dibuat `scripts/gabung_D4_D5.py` (tidak menghitung angka baru) |
| `sst_bulanan_wilayah.csv`, `sst_harian_wilayah.csv`, `sst_klimatologi.csv`, `sst_anomali_tahunan.csv`, `sst_peta_musim.json` | SST per wilayah dan peta musiman |
| `chl_bulanan_wilayah.csv`, `chl_klimatologi.csv`, `chl_peta_musim.json` | Klorofil-a median per wilayah dan peta musiman (log₁₀) |

Catatan: MUR mulai 2002, jadi acuan ambang stres panas memakai klimatologi 2015–2024. Juni 2023 kosong di produk bulanan MUR. Klorofil menunjukkan kesuburan, bukan pencemaran. D9 (Argo): tidak ada profil di dalam teluk.
