# Data turunan, Kelompok 15, Teluk Tomini

Semua file di folder ini adalah hasil olahan dari data publik yang diunduh kelompok (D1–D9). Dashboard membaca data dari folder ini, bukan angka yang diketik tangan. Data mentah (NetCDF besar) tidak disimpan di repo; lokasinya ada di folder Drive kelompok dan ID filenya tercatat di `notebooks/Tomini_B3_hitungan.ipynb` (variabel `DRIVE_ID`).

Konvensi: waktu dalam UTC, satuan SI kecuali disebut lain, arah transpor penampang: positif = ke timur (keluar teluk), negatif = ke barat (masuk teluk).

## `D1_D2_pasut/`: stasiun pasut dan model pasut

Dibuat oleh `D1_D2.ipynb`.

| File | Isi |
|---|---|
| `D1_bitung_uhslc033_hourly_QC.csv` | Muka laut per jam Bitung (UHSLC 33), 2015–2024, sesudah QC (m) |
| `D2_EOT20_bitung_uhslc033_pred_2015_2024.csv` | Prediksi pasut EOT20 per jam di titik Bitung (m) |
| `harmonik_stasiun_bitung_uhslc033.csv`, `harmonik_model_bitung_uhslc033.csv` | Konstanta harmonik stasiun dan model |
| `validasi_harmonik_bitung_uhslc033.csv` | Selisih per konstituen stasiun vs EOT20 |
| `metadata_D1_D2.txt` | Sumber, periode, QC, versi pustaka (tanggal unduh masih perlu diisi) |
| `fig_*.png` | Gambar QC, validasi, dan peta amplitudo M2/K1 EOT20 |

Catatan: Bitung berada di luar Teluk Tomini (Laut Maluku). Alasan memakai stasiun ini perlu ditulis di ringkasan teknis.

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
| `hu3_peta.csv`, `hu3_titik_teraduk_h10m.csv` | log₁₀(h/U³) spring dan neap (EOT20 + GEBCO) |
| `waktu_ganti_air.csv`, `transpor_netto_per_tahun.csv`, `transpor_harian_mulut.csv` | Transpor di mulut teluk 123,0° BT (0,7° LS–0,55° LU) dan waktu ganti air |
| `gambar/` | Gambar ringkas tiap hitungan |

## `D4_D5_D9_stratifikasi/`: SST, klorofil-a, Argo

Belum ada. Lihat README di folder itu.
