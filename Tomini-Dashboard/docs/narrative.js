/* Teks dashboard Kelompok 15 (Teluk Tomini).
   Angka TIDAK diketik di sini. Setiap {…} diisi otomatis:
     {c.x.y:1}  -> data/derived/dashboard/calc.json   (scripts/buat_data_dashboard.py)
     {h.x.y:1}  -> data/derived/B3_hitungan/hasil_B3.json (notebooks/Tomini_B3_hitungan.ipynb)
   Awalan: pct: (persen), bulan: (nama bulan), musim: (nama musim), sci: (notasi ilmiah).
   Kalau angkanya belum ada, dashboard menulis "menunggu hasil notebook". */
window.NARR = {
  repo: "rahmadhannns/Tomini-Dashboard",

  summary: `
<p>Teluk ini sangat dalam, rata-rata {c.geom.kedalaman_rata2_m:0} m dan sampai {c.geom.kedalaman_maks_m:0} m. Pasang surutnya lemah dibanding kedalaman itu, sehingga hanya {pct:h.hu3.frac_teraduk_spring:0} luas teluk yang teraduk sampai dasar oleh pasut. Sisanya berlapis: air hangat di atas, air dingin di bawah. Lapisan hangat di atas hanya setebal {h.strat.mld_min_m:0}–{h.strat.mld_maks_m:0} m.</p>
<p>Meski begitu, lewat mulut teluk di timur masuk sekitar {c.flush.seluruh|tahunan.Q_masuk_Sv:1} juta m³ air per detik, dan jumlah yang sama keluar lagi. Air 100 m teratas tergantikan dalam sekitar {c.flush.0-100m|tahunan.T_hari:0} hari (paling cepat {c.flush.0-100m|min.T_hari:0} hari pada {musim:c.flush.0-100m|min.musim}). Air masuk lewat lapisan atas dan keluar lewat lapisan dalam, setiap tahun dari {c.netto_tahunan.tahun_awal:0} sampai {c.netto_tahunan.tahun_akhir:0}.</p>
<p><b>Kapan paling berisiko?</b> Angin di atas teluk umumnya lemah, rata-rata {c.angin.rata2_ms:1} m/s. Masa angin lemah lebih dari seminggu paling sering terjadi pada bulan {bulan:c.angin.top1} dan {bulan:c.angin.top2}, saat peralihan musim, dan paling jarang pada bulan {bulan:c.angin.bulan_min}. {c.angin.kalimat_ketahanan} Lapisan atas paling tipis pada bulan {bulan:h.strat.bulan_mld_min}. {opt:d.kalimat_pendek} Saat angin lemah, panas menumpuk di permukaan dan oksigen lambat sampai ke bawah.</p>
<p><b>Di mana lebih aman?</b> Di perairan yang masih teraduk pasut (warna merah pada peta h/U³): paparan dangkal di pinggir teluk dan di sekitar Kepulauan Togean, tempat sekitar {pct:c.togean.frac_teraduk_spring:0} perairannya teraduk saat pasut purnama dan bulan baru. Pilih sisi pulau yang terbuka ke teluk, bukan teluk kecil yang tertutup. Saat pasut perbani tidak ada bagian teluk yang teraduk pasut ({pct:h.hu3.frac_teraduk_neap:0}), jadi waspadai angin lemah yang datang bersamaan dengan pasut perbani.</p>
<p><b>Saran:</b> pada bulan {bulan:c.angin.top1} dan {bulan:c.angin.top2}, kurangi kepadatan ikan dan pakan, dan ukur suhu serta oksigen di keramba setiap hari saat angin tenang.</p>`,

  /* klaim dipecah per bagian; statusnya dihitung dari data di app.js */
  claimParts: [
    {k: "tenang", t: "Air Teluk Tomini tenang"},
    {k: "berganti", t: "dan hampir tidak berganti,"},
    {k: "rawan", t: "sehingga rawan pemanasan dan pencemaran."},
  ],
  verdict: {badge: "BENAR SEBAGIAN", color: "#b26b00",
    text: `Bagian <b>"tenang"</b>: hanya {pct:h.hu3.frac_teraduk_spring:0} luas teluk yang teraduk pasut saat spring, dan lapisan campuran di tengah teluk hanya {h.strat.mld_min_m:0}–{h.strat.mld_maks_m:0} m. Bagian <b>"hampir tidak berganti"</b> tidak didukung: lewat mulut teluk keluar-masuk {c.flush.seluruh|tahunan.Q_masuk_Sv:1} Sv air, dan 100 m teratas tergantikan dalam sekitar {c.flush.0-100m|tahunan.T_hari:0} hari. Bagian <b>"rawan pemanasan dan pencemaran"</b>: {d.klaim_rawan.kalimat} Pencemaran tidak bisa diuji karena tidak ada data kualitas air. Lapisan atas yang tipis dan angin yang sering lemah membuat risiko panas paling besar di teluk-teluk kecil yang tertutup saat angin lemah.`},

  evidence: [
    {k: "berganti", t: "Airnya berganti, tidak diam", go: ["stasiun", "mulut"],
     b: `Aliran masuk di mulut teluk (123,0° BT): {c.flush.seluruh|tahunan.Q_masuk_Sv:2} Sv, keluar {c.flush.seluruh|tahunan.Q_keluar_Sv:2} Sv (rata-rata {c.netto_tahunan.tahun_awal:0}–{c.netto_tahunan.tahun_akhir:0}). Waktu ganti air 0–100 m: {c.flush.0-100m|min.T_hari:0}–{c.flush.0-100m|maks.T_hari:0} hari; seluruh kolom: {c.flush.seluruh|tahunan.T_hari:0} hari.`},
    {k: "tenang", t: "Tenang: pasut terlalu lemah untuk mengaduk", go: ["peta", "hu3s"],
     b: `Median log₁₀(h/U³) saat spring: {h.hu3.S_spring_median:1} (ambang teraduk ≈ 2,7). Luas teluk yang teraduk: {pct:h.hu3.frac_teraduk_spring:1} saat spring dan {pct:h.hu3.frac_teraduk_neap:1} saat neap. Tunggang pasut di Bitung saat spring ≈ {c.pasut.tunggang_spring_cm:0} cm.`},
    {k: "tenang", t: "Berlapis dan tipis di atas", go: ["peta", "mld"],
     b: `Lapisan campuran di tengah teluk {h.strat.mld_min_m:0}–{h.strat.mld_maks_m:0} m; termoklin rata-rata di {h.strat.termoklin_rata2_m:0} m dengan N² maksimum ≈ {sci:h.strat.N2_maks_rata2_s2} s⁻². Lapisan atas yang tipis cepat panas saat angin lemah.`},
    {k: "berganti", t: "Pertukaran terjadi di lapisan atas", go: ["klaim", null],
     b: `Setiap tahun, 200 m teratas netto <b>masuk</b> teluk ({abs:c.netto_tahunan.atas200_maks_Sv:2}–{abs:c.netto_tahunan.atas200_min_Sv:2} Sv) dan lapisan di bawahnya netto <b>keluar</b> (rata-rata {c.netto_tahunan.bawah200_rata2_Sv:2} Sv). Netto seluruh kolom hampir nol ({c.netto_tahunan.seluruh_rata2_Sv:3} Sv).`},
    {k: "rawan", t: "Angin lemah adalah risiko utama", go: ["ringkasan", null],
     b: `Angin rata-rata harian di atas teluk {c.angin.rata2_ms:1} m/s. Masa angin &lt; 3 m/s selama ≥ 7 hari terjadi {h.ekman.n_kejadian_angin_lemah:0} kali dalam {h.ekman.n_tahun:0} tahun, paling sering bulan {bulan:c.angin.top1} dan {bulan:c.angin.top2}. {c.angin.kalimat_ketahanan} Tegangan angin musiman maksimum hanya {h.ekman.tau_maks_musim_Nm2:3} N/m².`},
    {k: "rawan", need: "d", t: "Teluk dibanding laut di luarnya", go: ["stasiun", "suhu"],
     b: `Rata-rata permukaan 2015–2024: teluk {d.sst.teluk_rata2_C:1} °C, Laut Maluku {d.sst.pembanding_rata2_C:1} °C. Selisihnya {d.sst.selisih_rata2_C:2} °C, dan {d.sst.selisih_bulan_hangat_C:2} °C pada bulan-bulan terhangat. Teluk lebih hangat pada {pct:d.sst.frac_bulan_teluk_lebih_hangat:0} bulan.`},
    {k: "rawan", need: "d", t: "Bulan stres panas", go: ["peta", "panas"],
     b: `Ambang stres panas {d.sst.ambang_C:1} °C: rata-rata bulan terhangat 1991–2020 di teluk ({d.sst.mmm_C:1} °C) ditambah 1 °C. Rata-rata bulanan teluk melewatinya {d.sst.n_bulan_lewat_ambang:0} kali dalam 2015–2024; bulan terpanas {ym:d.sst.teluk_maks_bulan} ({d.sst.teluk_maks_C:1} °C). Tren sejak 1982: {d.sst.tren_1982_C_per_dekade:2} °C per dekade. Aturan uji yang ditetapkan sebelum hasil dilihat: {d.klaim_rawan.aturan}.`},
    {k: "rawan", need: "!d", t: "Suhu permukaan dan klorofil", go: ["stasiun", "suhu"],
     b: `SST (D4) dan klorofil (D5) belum diolah, jadi "rawan pemanasan" belum diuji langsung. Jalankan <code>notebooks/Tomini_D4_D5_SST_klorofil.ipynb</code> di Colab dan unggah hasilnya ke <code>data/derived/D4_D5_D9_stratifikasi/</code>; bagian ini akan terisi sendiri.`},
    {k: "rawan", need: "d", t: "Klorofil: subur di pesisir, miskin di tengah", go: ["peta", "chl"],
     b: `Median klorofil-a 2015–2024: tengah teluk {d.chl.teluk_tengah_median_mgm3:2} mg/m³, pesisir teluk {d.chl.teluk_pesisir_median_mgm3:2} mg/m³, Laut Maluku {d.chl.pembanding_median_mgm3:2} mg/m³. Klorofil menunjukkan kesuburan, bukan pencemaran.`},
    {k: "rawan", t: "Batas klaim", go: ["metode", null],
     b: `Model GLORYS (≈ 8 km), OISST (≈ 28 km) dan VIIRS (4 km) tidak bisa melihat teluk-teluk kecil di Togean; di sana air bisa jauh lebih lama tertahan dan lebih panas. Fluks panas dan oksigen terlarut belum dianalisis.`},
  ],

  presetA: [["Tengah teluk", "c.geom.kedalaman_rata2_m"], ["Paparan 50 m", 50], ["Selat dangkal 15 m", 15], ["Pinggir pantai 5 m", 5]],
  presetB: [["Teluk Tomini, 0,5°", 0.5], ["Tepi selatan teluk, 1,4°", 1.4], ["Laut Banda, 5°", 5], ["Selatan Jawa, 8°", 8]],
  calc: {
    A: `U ≈ a·√(g/h) (pendekatan gelombang panjang progresif, a = amplitudo elevasi pasut). Ambang Simpson–Hunter dipakai 2,7 (rentang 2,5–3).`,
    B: `f = 2Ω sin φ; τ = ρ_udara·C_D·U₁₀² dengan C_D = 1,2×10⁻³; M_Ek = τ/(ρ₀|f|); D_E = π√(2A_z/|f|); R = c/|f|; R_eq = √(c/β).`,
    C: `T = V/Q_masuk. V dari GEBCO, Q_masuk dari GLORYS harian di penampang 123,0° BT (0,7° LS–0,55° LU), 2015–2024.`,
    src: `Nilai awal slider diambil dari data (calc.json dan hasil_B3.json). Kalau hasil notebook belum ada, nilai awal memakai asumsi yang ditandai "asumsi".`,
  },

  h8: {
    soal: `Skenario H8 dari dosen: <i>(tulis di sini skenario yang diberikan dosen pada H8, lalu isi jawabannya di bawah)</i>`,
    jawab: `<p><i>Jawaban kuantitatif skenario H8 belum diisi.</i></p>`,
  },

  datasets: [
    ["D1", "Stasiun pasut", "UHSLC, stasiun 33 Bitung (1,433° LU; 125,2° BT), data per jam", "2015–2024", "Ada, di luar teluk"],
    ["D2", "Model pasut", "EOT20 (Hart-Davis dkk., 2021), DOI 10.17882/79489", "konstanta harmonik", "Ada"],
    ["D3", "Altimetri", "CMEMS SEALEVEL_GLO_PHY_L4_MY_008_047, cmems_obs-sl_glo_phy-ssh_my_allsat-l4-duacs-0.125deg_P1D", "2015–2024 harian", "Ada"],
    ["D4", "SST", "NOAA OISST v2.1 bulanan 0,25° (NOAA PSL, OPeNDAP); pengganti OSTIA CMEMS yang hasilnya tidak ada di repo", "1982–2024 bulanan (klimatologi 1991–2020)", "{d.status_data}"],
    ["D5", "Klorofil-a", "NOAA S-NPP VIIRS science quality, bulanan 4 km (NOAA CoastWatch ERDDAP); pengganti klorofil CMEMS", "2015–2024 bulanan", "{d.status_data}"],
    ["D6", "Reanalisis laut", "CMEMS GLOBAL_MULTIYEAR_PHY_001_030, cmems_mod_glo_phy_my_0.083deg_P1D-m, versi 202311", "2015–2024 harian, 0–500 m + penampang sampai dasar", "Ada"],
    ["D7", "Angin", "ERA5 reanalysis-era5-single-levels (u10, v10, msl), 0,25°", "2015–2024 tiap 6 jam", "Ada"],
    ["D8", "Batimetri", "GEBCO_2026 Grid 15″, DOI 10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa", "–", "Ada"],
    ["D9", "Profil Argo", "Argo GDAC lewat argopy, kotak 122–127° BT, 2° LS–2° LU", "2016–2022 (sebagian tahun gagal)", "Diunduh, 0 profil di dalam teluk"],
  ],
  steps: [
    "Unduh data D1–D9 untuk kotak 120–123,5° BT, 1° LS–1° LU (domain kartu kasus), periode 2015–2024. Metadata unduhan dicatat di tiap notebook.",
    "QC stasiun Bitung (celah, sensor macet, lonjakan) dan validasi EOT20 terhadap analisis harmonik stasiun (notebook D1_D2).",
    "Arus permukaan musiman, deret waktu di kotak tengah teluk, dan transpor di mulut teluk dari GLORYS harian (notebooks/tomini_sirkulasi.ipynb).",
    "Hitungan wajib B3 (notebooks/Tomini_B3_hitungan.ipynb): geometri teluk, N² dan lapisan campuran, radius deformasi, transpor Ekman dan w_E, angin lemah, h/U³, dan waktu ganti air.",
    "SST dan klorofil (notebooks/Tomini_D4_D5_SST_klorofil.ipynb): rata-rata wilayah, klimatologi 1991–2020, ambang stres panas, tren sejak 1982, dan peta musiman. Notebook ini mengunduh data NOAA sendiri tanpa akun.",
    "scripts/buat_data_dashboard.py mengubah data turunan menjadi JSON untuk dashboard. Dashboard membaca JSON dan CSV itu langsung dari repositori.",
  ],
  limits: [
    "Stasiun pasut terdekat yang datanya lengkap (Bitung) berada di Laut Maluku, di luar teluk; EOT20 dipakai untuk pasut di dalam teluk.",
    "Arus pasut untuk h/U³ didekati dari elevasi EOT20 dengan U ≈ a√(g/h), bukan dari model arus; di selat sempit nilai sebenarnya bisa beberapa kali lebih besar.",
    "Tidak ada profil Argo di dalam teluk; N² dan lapisan campuran memakai GLORYS (reanalisis), yang belum divalidasi dengan pengukuran di Togean.",
    "Rumus Coriolis biasa (R = c/f, transpor Ekman, arus geostrofik) tidak berlaku di dekat ekuator; angkanya ditampilkan untuk menunjukkan kegagalan itu.",
    "Aliran masuk di penampang mulut teluk termasuk pusaran yang memotong penampang dua kali, sehingga waktu ganti air adalah batas bawah.",
    "Teluk-teluk kecil di Togean lebih kecil dari grid GLORYS (≈ 8 km) dan OISST (≈ 28 km) dan tidak terwakili.",
    "Ambang stres panas dipakai pada rata-rata bulanan wilayah, sehingga lebih ketat daripada produk harian NOAA Coral Reef Watch; gelombang panas beberapa hari bisa terlewat.",
    "ERA5 (0,25°) bisa meremehkan angin lokal di teluk yang dikelilingi daratan; karena angin rata-rata hanya sekitar 2,4 m/s, ambang angin lemah diuji pada 2, 2,5, dan 3 m/s.",
    "Pengukuran lapangan yang diperlukan: CTD dan oksigen terlarut di lokasi keramba, dan ADCP di selat-selat Togean.",
  ],
  team: [
    ["Catur Anggoro (12924072)", "D1–D2 pasut, validasi EOT20"],
    ["Anisa Yulinar Putri (12924063)", "D3, D6 GLORYS, sirkulasi dan transpor"],
    ["Najna Janr Mardeya L. B. (12924066)", "D4, D5, D9 SST, klorofil, Argo"],
    ["Lexa Alexandra Az Zukhruf (12924019)", "D7, D8 ERA5 dan batimetri"],
    ["M. Rahmadhany Ajie Saputra (12923081)", "Hitungan B3, analisis B4, rekomendasi B5, dashboard"],
  ],
};
