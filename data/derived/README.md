# Data turunan, Kelompok 15, Teluk Tomini

Semua file di folder ini adalah hasil olahan dari data publik yang diunduh kelompok (D1–D9). Dashboard membaca data dari folder ini, bukan angka yang diketik tangan. Data mentah (NetCDF besar) tidak disimpan di repo; lokasinya ada di folder Drive kelompok dan ID filenya tercatat di `notebooks/Tomini_B3_hitungan.ipynb` (variabel `DRIVE_ID`).

Konvensi: waktu dalam UTC, satuan SI kecuali disebut lain, arah transpor penampang: positif = ke timur (keluar teluk), negatif = ke barat (masuk teluk).

## `D1_D2_pasut/`: stasiun pasut dan model pasut

Model utama: **TPXO9-atlas-v5** (`notebooks/Tomini_D1_D2_TPXO9.ipynb`, diunduh 2026-12-10). Data stasiun: UHSLC ERDDAP / GESLA `global_hourly_gesla`, Bitung 033. EOT20 (file lama, `D1_D2.ipynb`) tetap disimpan sebagai pembanding elevasi.

| File | Isi |
|---|---|
| `D1_metadata.json`, `D1_selected_station_metadata.csv`, `D1_candidate_stations.csv` | Sumber, QC, kelengkapan, dan alasan memilih Bitung (stasiun terdekat, 415 km) |
| `D1_harmonic_constants_UTide.csv` | Konstanta harmonik stasiun (UTide) |
| `D1_vs_D2_konstituen.csv`, `D1_vs_D2_lag_korelasi.csv`, `D1_vs_D2_TPXO9_elevation.csv` | Validasi TPXO9 di Bitung: per konstituen, korelasi silang, deret per jam (jendela Januari 2024) |
| `D1_spektrum.csv`, `D1_ringkasan_tahunan.csv`, `D1_gaps.csv` | Spektrum daya, kelengkapan per tahun, daftar celah data |
| `D2_metadata.json`, `D2_TPXO9_Umax_Tomini.csv`, `D2_h_over_U3.csv` | Arus pasut TPXO9 di teluk dan log₁₀(h/U³) (sama dengan `B3_hitungan/hu3_peta.csv`) |
| `D1_bitung_uhslc033_hourly_QC.csv` | Muka laut per jam Bitung 2015–2024 sesudah QC (dipakai untuk deret waktu dashboard) |
| `D2_EOT20_*.csv`, `harmonik_*.csv`, `validasi_harmonik_*.csv`, `metadata_D1_D2.txt` | Pembanding EOT20 |
| `*.png`, `fig_*.png` | Gambar cek |

## `D6_D3_glorys_sirkulasi/`: arus, transpor, dan altimetri

Dibuat oleh `notebooks/tomini_sirkulasi.ipynb`. Produk GLORYS: `GLOBAL_MULTIYEAR_PHY_001_030`, dataset `cmems_mod_glo_phy_my_0.083deg_P1D-m`, versi 202311 (lihat `metadata_glorys.json`).

| File | Isi |
|---|---|
| `arus_musiman_permukaan.csv` | Arus permukaan GLORYS rata-rata per musim (u, v, laju, arah) per titik grid |
| `deret_waktu_kotak_teluk.csv` | Arus permukaan harian dan rata-rata 15 hari di kotak tengah teluk (120,5–122,5° BT; 0,4° LS–0,4° LU) |
| `transpor_penampang.csv` | Transpor netto, keluar, masuk per musim pada penampang 123,0° dan 123,5° BT (Sv). **Perhatian:** penampang 123,0° di file ini memakai lintang 1,5° LS–0,5° LU, yang ikut menghitung perairan 0,9–1,2° LS yang bukan bagian Teluk Tomini (sekitar 10% aliran masuk). Untuk 123,0° pakai `B3_hitungan/waktu_ganti_air.csv` |
| `transpor_harian_*.csv`, `transpor_penuh_*.csv` | Ringkasan transpor per musim di tiap penampang (Sv) |
| `transpor_mulut_teluk_123.5.csv` | Deret waktu transpor harian penampang 123,5° BT |
| `sla_vs_glorys.csv` | Arus geostrofik altimetri (CMEMS DUACS) vs arus GLORYS per musim di kotak tengah teluk |
| `prediksi_vs_hasil.csv` | Tabel awal prediksi vs hasil (baru 3 baris; lengkapi dengan prediksi proposal H3) |
| `N2_profil_penuh_bulanan.csv`, `c_mode1_penuh.csv`, `ringkasan_glorys_penuh.json`, `cek_R_mode1.json` | Stratifikasi GLORYS bulanan sampai dasar (profil 1568 m) di kotak tengah: N², c mode-1, R (notebooks/Tomini_D6_GLORYS_penuh.ipynb; dicek ulang oleh scripts/hitung_R_mode1.py). Dipakai di `B3_hitungan/hasil_B3.json` (bagian R) |
| `gambar/` | Peta arus permukaan musiman |

## `B3_hitungan/`: hitungan wajib B3

Dibuat oleh `notebooks/Tomini_B3_hitungan.ipynb`.

Semua file di folder ini dihitung dari data asli (GEBCO_2026, GLORYS12 2015–2024, ERA5 2015–2024, EOT20). Ringkasannya ada di `ringkasan_B3.csv` (rumus, satuan, masukan, hasil) dan `hasil_B3.json` (semua angka + metadata, termasuk ID file Drive yang dipakai).

| File | Isi |
|---|---|
| `geometri_teluk.csv`, `lebar_teluk_per_bujur.csv` | Luas, volume per lapisan, kedalaman, lebar teluk (GEBCO_2026, DOI 10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa) |
| `stratifikasi_bulanan.csv`, `stratifikasi_klimatologi.csv`, `N2_profil_klimatologi.csv`, `mld_peta_klimatologi.csv` | N², lapisan campuran, termoklin, φ (GLORYS12) |
| `radius_deformasi.csv` | c, f, R, R_eq untuk beberapa lintang |
| `angin_*.csv`, `ekman_*.csv` | Angin harian di atas teluk, kejadian angin lemah, τ, transpor Ekman, w_E (ERA5) |
| `hu3_peta.csv` | log₁₀(h/U³) dengan U = amplitudo arus M2 TPXO9-atlas-v5 dan batimetri GEBCO (diimpor dari `D1_D2_pasut/D2_h_over_U3.csv`) |
| `hu3_titik_teraduk_h10m.csv` | Pembanding metode lama (U ≈ a√(g/h) dari EOT20) |
| `waktu_ganti_air.csv`, `transpor_netto_per_tahun.csv`, `transpor_harian_mulut.csv` | Transpor di mulut teluk 123,0° BT (0,7° LS–0,55° LU) dan waktu ganti air |
| `gambar/` | Gambar ringkas tiap hitungan |

## `D4_D5_D9_stratifikasi/`: SST dan klorofil-a

SST: NASA JPL MUR v4.1 (`notebooks/Tomini_D4_SST_MUR.ipynb`). Klorofil-a: CMEMS `cmems_obs-oc_glo_bgc-plankton_my_l4-multi-4km_P1M` (`notebooks/Tomini_D5_klorofil.ipynb`). `scripts/gabung_D4_D5.py` menggabungkan keduanya menjadi `hasil_D4_D5.json` yang dibaca dashboard. Rincian di `README.md` folder itu.

## `D7_fluks_panas/`: fluks panas ERA5 dan budget panas

`notebooks/Tomini_D7_fluks_panas_ERA5.ipynb` (ERA5 bulanan ssr, str, slhf, sshf → W/m², Qnet, laju pemanasan lapisan campuran). Budget panas dan komposit angin lemah dihitung ulang dengan SST MUR oleh `scripts/budget_panas_mur.py`.

| File | Isi |
|---|---|
| `hasil_fluks.json` | Angka ringkas dan metadata |
| `fluks_bulanan_wilayah.csv`, `fluks_klimatologi.csv` | Qnet dan komponennya per bulan, kotak tengah, Togean, Laut Maluku (W/m²); `mld_m` dan laju pemanasan per minggu |
| `budget_panas_bulanan.csv`, `budget_panas_klimatologi.csv` | ∂T/∂t teramati (SST MUR), dari fluks, dan sisa (adveksi + pengadukan), °C per bulan |
| `komposit_angin_lemah.csv` | Rata-rata bulan angin lemah, sedang, dan kuat (kuartil angin ERA5) |
| `cek_fluks.png` | Gambar cek dari notebook |

## Argo (D9)

Tidak ada profil Argo di dalam teluk (263 profil regional di 122–127° BT, 2016–2022). Stratifikasi memakai GLORYS.
