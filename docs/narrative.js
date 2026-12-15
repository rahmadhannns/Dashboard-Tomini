/* Teks dashboard Kelompok 15 (Teluk Tomini).
   Angka TIDAK diketik di sini. Setiap {…} diisi otomatis:
     {c.x.y:1}  -> data/derived/dashboard/calc.json   (scripts/buat_data_dashboard.py)
     {h.x.y:1}  -> data/derived/B3_hitungan/hasil_B3.json (notebooks/Tomini_B3_hitungan.ipynb)
     {d.x.y:1}  -> data/derived/D4_D5_D9_stratifikasi/hasil_D4_D5.json (notebooks/Tomini_D4_SST_MUR.ipynb, Tomini_D5_klorofil.ipynb, scripts/gabung_D4_D5.py)
     {f.x.y:1}  -> data/derived/D7_fluks_panas/hasil_fluks.json (notebooks/Tomini_D7_fluks_panas_ERA5.ipynb, scripts/budget_panas_mur.py)
   Awalan: pct: (persen), bulan: (nama bulan), musim: (nama musim), sci: (notasi ilmiah).
   Kalau angkanya belum ada, dashboard menulis "menunggu hasil notebook". */
window.NARR = {
  repo: "rahmadhannns/Dashboard-Tomini",

  summary: `
<p>Teluk ini sangat dalam, rata-rata {c.geom.kedalaman_rata2_m:0} m dan sampai {c.geom.kedalaman_maks_m:0} m. Arus pasutnya sangat lemah, median hanya {h.hu3.U_spring_median_ms:3} m/s, sehingga tidak ada satu pun bagian teluk yang teraduk sampai dasar oleh pasut. Seluruh teluk berlapis: air hangat di atas, air dingin di bawah. Lapisan hangat di atas hanya setebal {h.strat.mld_min_m:0}–{h.strat.mld_maks_m:0} m.</p>
<p>Meski begitu, lewat mulut teluk di timur masuk sekitar {c.flush.seluruh|tahunan.Q_masuk_Sv:1} juta m³ air per detik, dan jumlah yang sama keluar lagi. Air 100 m teratas tergantikan dalam sekitar {c.flush.0-100m|tahunan.T_hari:0} hari. Air masuk lewat lapisan atas dan keluar lewat lapisan dalam, setiap tahun dari {c.netto_tahunan.tahun_awal:0} sampai {c.netto_tahunan.tahun_akhir:0}. Jadi airnya berganti, tetapi lewat sirkulasi teluk, bukan lewat pengadukan pasut.</p>
<p><b>Kapan paling berisiko?</b> Angin di atas teluk umumnya lemah, rata-rata {c.angin.rata2_ms:1} m/s. Masa angin lemah lebih dari seminggu paling sering terjadi pada bulan {bulan:c.angin.top1} dan {bulan:c.angin.top2}, saat peralihan musim. Bulan {bulan:c.angin.top2} paling rawan karena bertepatan dengan arus permukaan terlemah sepanjang tahun ({c.arus.MAM.laju_rata2_ms:3} m/s) dan pergantian air lapisan 0–50 m terlambat ({c.flush.0-50m|maks.T_hari:0} hari). Lapisan atas paling tipis pada bulan {bulan:h.strat.bulan_mld_min}. {opt:d.kalimat_pendek} Saat itu panas menumpuk di permukaan dan oksigen lambat turun.</p>
<p><b>Di mana lebih aman?</b> Karena pengadukan pasut tidak terjadi di mana pun, lokasi keramba tidak bisa dipilih dari peta pengadukan pasut. Yang membedakan adalah seberapa terbuka suatu titik terhadap sirkulasi teluk: pilih sisi pulau yang menghadap perairan terbuka, hindari teluk kecil yang tertutup. Batasnya jelas: sel model sirkulasi kami sekitar 8 km, terlalu kasar untuk membedakan antar-teluk kecil di Togean. Penentuan titik keramba menuntut pengukuran suhu dan oksigen di lapangan.</p>
<p><b>Saran:</b> pada bulan {bulan:c.angin.top1} dan {bulan:c.angin.top2}, kurangi kepadatan ikan dan pakan, dan ukur suhu serta oksigen di keramba setiap hari saat angin tenang.</p>`,

  /* klaim dipecah per bagian; statusnya dihitung dari data di app.js */
  claimParts: [
    {k: "tenang", t: "Air Teluk Tomini tenang"},
    {k: "berganti", t: "dan hampir tidak berganti,"},
    {k: "rawan", t: "sehingga rawan pemanasan dan pencemaran."},
  ],
  verdict: {badge: "BENAR SEBAGIAN", color: "#b26b00",
    text: `Bagian <b>"tenang"</b> didukung penuh: dengan arus pasut TPXO9, median log₁₀(h/U³) = {h.hu3.S_spring_median:1} jauh di atas ambang teraduk 2,7, dan tidak ada satu pun titik teluk yang teraduk pasut sampai dasar. Lapisan campuran di tengah teluk hanya {h.strat.mld_min_m:0}–{h.strat.mld_maks_m:0} m. Bagian <b>"hampir tidak berganti"</b> tidak didukung: lewat mulut teluk keluar-masuk {c.flush.seluruh|tahunan.Q_masuk_Sv:1} Sv air, dan 100 m teratas tergantikan dalam sekitar {c.flush.0-100m|tahunan.T_hari:0} hari. Bagian <b>"rawan pemanasan dan pencemaran"</b>: {d.klaim_rawan.kalimat} Pencemaran tidak bisa diuji karena tidak ada data kualitas air. Lapisan atas yang tipis dan angin yang sering lemah membuat risiko panas paling besar di teluk-teluk kecil yang tertutup saat angin lemah.`},

  evidence: [
    {k: "berganti", t: "Airnya berganti, tidak diam", go: ["stasiun", "mulut"],
     b: `Aliran masuk di mulut teluk (123,0° BT): {c.flush.seluruh|tahunan.Q_masuk_Sv:2} Sv, keluar {c.flush.seluruh|tahunan.Q_keluar_Sv:2} Sv (rata-rata {c.netto_tahunan.tahun_awal:0}–{c.netto_tahunan.tahun_akhir:0}). Waktu ganti air 0–100 m: {c.flush.0-100m|min.T_hari:0}–{c.flush.0-100m|maks.T_hari:0} hari; seluruh kolom: {c.flush.seluruh|tahunan.T_hari:0} hari.`},
    {k: "tenang", t: "Tenang: pasut terlalu lemah untuk mengaduk", go: ["peta", "hu3s"],
     b: `Median log₁₀(h/U³): {h.hu3.S_spring_median:1}, nilai terendah di seluruh teluk {h.hu3.S_spring_min:1}; ambang teraduk 2,7. Tidak ada titik yang teraduk ({pct:h.hu3.frac_teraduk_spring:1}). Arus pasut M2 median {h.hu3.U_spring_median_ms:3} m/s, paling kencang {h.hu3.U_spring_maks_ms:2} m/s di tepian dangkal. Dengan definisi U maksimum 29,53 hari hasilnya sama ({pct:h.hu3.frac_teraduk_Umax:1}). Tunggang pasut di Bitung saat purnama ≈ {c.pasut.tunggang_spring_cm:0} cm.`},
    {k: "tenang", t: "Berlapis dan tipis di atas", go: ["peta", "mld"],
     b: `Lapisan campuran di tengah teluk {h.strat.mld_min_m:0}–{h.strat.mld_maks_m:0} m; termoklin rata-rata di {h.strat.termoklin_rata2_m:0} m dengan N² maksimum ≈ {sci:h.strat.N2_maks_rata2_s2} s⁻². Lapisan atas yang tipis cepat panas saat angin lemah.`},
    {k: "berganti", t: "Pertukaran terjadi di lapisan atas", go: ["klaim", null],
     b: `Setiap tahun, 200 m teratas netto <b>masuk</b> teluk ({abs:c.netto_tahunan.atas200_maks_Sv:2}–{abs:c.netto_tahunan.atas200_min_Sv:2} Sv) dan lapisan di bawahnya netto <b>keluar</b> (rata-rata {c.netto_tahunan.bawah200_rata2_Sv:2} Sv). Netto seluruh kolom hampir nol ({c.netto_tahunan.seluruh_rata2_Sv:3} Sv).`},
    {k: "rawan", t: "Angin lemah adalah risiko utama", go: ["ringkasan", null],
     b: `Angin rata-rata harian di atas teluk {c.angin.rata2_ms:1} m/s. Masa angin &lt; 3 m/s selama ≥ 7 hari terjadi {h.ekman.n_kejadian_angin_lemah:0} kali dalam {h.ekman.n_tahun:0} tahun, paling sering bulan {bulan:c.angin.top1} dan {bulan:c.angin.top2}. {c.angin.kalimat_ketahanan} Tegangan angin musiman maksimum hanya {h.ekman.tau_maks_musim_Nm2:3} N/m².`},
    {k: "rawan", need: "d", t: "Teluk dibanding laut di luarnya", go: ["stasiun", "suhu"],
     b: `Rata-rata permukaan 2015–2024: teluk {d.sst.teluk_rata2_C:1} °C, Laut Maluku {d.sst.pembanding_rata2_C:1} °C. Selisihnya {d.sst.selisih_rata2_C:2} °C, dan {d.sst.selisih_bulan_hangat_C:2} °C pada bulan-bulan terhangat. Teluk lebih hangat pada {pct:d.sst.frac_bulan_teluk_lebih_hangat:0} bulan.`},
    {k: "rawan", need: "d", t: "Bulan stres panas", go: ["peta", "panas"],
     b: `Ambang stres panas {d.sst.ambang_C:1} °C: rata-rata bulan terhangat {d.sst.mmm_acuan} di teluk ({d.sst.mmm_C:1} °C) ditambah 1 °C. Rata-rata bulanan teluk melewatinya {d.sst.n_bulan_lewat_ambang:0} kali dalam 2015–2024; bulan terpanas {ym:d.sst.teluk_maks_bulan} ({d.sst.teluk_maks_C:1} °C). Data harian juga tidak pernah melewatinya; rata-rata harian tertinggi {d.sst.harian.teluk_maks_harian_C:2} °C. Aturan uji yang ditetapkan sebelum hasil dilihat: {d.klaim_rawan.aturan}.`},
    {k: "rawan", t: "Angin lemah menghangatkan permukaan", go: ["stasiun", "fluks"],
     b: `Pada seperempat bulan dengan angin terlemah (≤ {f.komposit_angin.ambang_ms.lemah_maks:1} m/s), penguapan mengecil sehingga laut menerima {f.komposit.lemah.Qnet_anom_Wm2:1} W/m² lebih banyak dari biasanya, dan SST rata-rata {f.komposit.lemah.SST_anom_C:2} °C di atas normal. Pada bulan angin terkuat SST {f.komposit.kuat.SST_anom_C:2} °C di bawah normal. Bila semua panas tertahan, lapisan campuran bisa memanas sampai {f.dTdt_maks_C_per_minggu:2} °C per minggu pada bulan {bulan:f.bulan_dTdt_maks}.`},
    {k: "rawan", need: "!d", t: "Suhu permukaan dan klorofil", go: ["stasiun", "suhu"],
     b: `Hasil SST (D4) dan klorofil (D5) tidak terbaca dari <code>data/derived/D4_D5_D9_stratifikasi/</code>.`},
    {k: "rawan", need: "d", t: "Klorofil: subur di pesisir, miskin di tengah", go: ["peta", "chl"],
     b: `Median klorofil-a 2015–2024: tengah teluk {d.chl.teluk_tengah_median_mgm3:2} mg/m³, pesisir teluk {d.chl.teluk_pesisir_median_mgm3:2} mg/m³, Laut Maluku {d.chl.pembanding_median_mgm3:2} mg/m³. Klorofil menunjukkan kesuburan, bukan pencemaran.`},
    {k: "berganti", t: "Laut membuang panas yang masuk", go: ["stasiun", "fluks"],
     b: `Atmosfer memberi teluk rata-rata {f.Qnet_rata2_Wm2:1} W/m². Kalau panas itu tertahan di lapisan campuran, suhunya naik {f.budget.dTdt_fluks_rata2_C_bln:1} °C per bulan; SST teramati hanya berubah {f.budget.dTdt_teramati_rata2_abs_C_bln:2} °C per bulan. Sisanya, {abs:f.budget.sisa_laut_rata2_C_bln:1} °C per bulan, dibawa pergi oleh arus dan pengadukan dari bawah. Ini bukti lain bahwa air teluk tidak diam.`},
    {k: "rawan", t: "Batas klaim", go: ["metode", null],
     b: `Model GLORYS (≈ 8 km), TPXO9 (≈ 3,7 km), SST MUR (≈ 1 km) dan klorofil 4 km tidak bisa melihat teluk-teluk kecil di Togean; di sana air bisa jauh lebih lama tertahan dan lebih panas. Oksigen terlarut belum dianalisis, sehingga rantai dari angin lemah sampai kematian ikan belum tertutup.`},
  ],

  b4: `<p><b>Apa yang menukar air di teluk dangkal.</b> Di teluk dangkal berpasut kuat, log₁₀(h/U³) ≈ {c.b4.dangkal.S:1}, jauh di bawah ambang 2,7: pasut mengaduk kolom air sampai dasar, dan satu siklus pasut saja memindahkan sekitar {c.b4.dangkal.prisma_per_siklus_pct:0}% volume. Air bisa berganti dalam hitungan hari ({c.b4.dangkal.T_prisma_hari:1} hari bila hanya prisma pasut).</p>
<p><b>Apa yang tetap menukar air di Teluk Tomini.</b> Di sini log₁₀(h/U³) ≈ {c.b4.tomini.S:1} dan prisma pasut hanya {c.b4.tomini.prisma_per_siklus_pct:2}% volume per siklus; dengan prisma saja air baru berganti dalam sekitar {c.b4.tomini.T_prisma_hari:0} hari. Kenyataannya seluruh kolom berganti dalam {c.b4.tomini.T_ganti_teramati_hari:0} hari, karena yang menukar air adalah sirkulasi dua lapis di mulut teluk: {c.flush.seluruh|tahunan.Q_masuk_Sv:1} Sv masuk, 200 m teratas netto masuk dan lapisan dalam netto keluar. Budget panas menunjukkan hal yang sama dari sisi lain: laut membuang sekitar {abs:f.budget.sisa_laut_rata2_C_bln:1} °C per bulan dari panas yang diberikan atmosfer, lewat arus dan pengadukan dari bawah, bukan lewat pasut.</p>
<p><b>Mengapa pendekatan Coriolis biasa harus hati-hati.</b> Pada 0,5° LS, f hanya {sci:c.b4.tomini.f_s} s⁻¹, sekitar {c.fisika.rasio_f_8_05:0} kali lebih kecil daripada di 8°. Radius deformasi menjadi {c.b4.tomini.R_km:0} km, {c.b4.tomini.R_per_lebar:0} kali lebar teluk, sehingga gaya Coriolis tidak membentuk arus pantai atau keseimbangan geostrofik seperti di teluk lintang menengah (di contoh 8°, R hanya {c.b4.dangkal.R_km:0} km, lebih kecil dari lebar teluk). Periode inersia {c.b4.tomini.inersia_hari:0} hari, lebih lama dari satu musim, dan transpor Ekman τ/(ρ₀f) membengkak menjadi {c.b4.tomini.M_Ek_m2s:1} m²/s karena f → 0. Angka-angka itu tanda rumusnya tidak berlaku, bukan arus sungguhan; di dekat ekuator dipakai skala ekuator √(c/β) = {h.R.R_eq_km:0} km.</p>`,

  presetA: [["Teluk Tomini, median (TPXO9)", {h: "c.pasut_teluk.h_median_m", U: "c.pasut_teluk.U_median_ms"}],
            ["Titik paling teraduk di teluk (TPXO9)", {h: "c.pasut_teluk.titik_S_min.h_m", U: "c.pasut_teluk.titik_S_min.U_ms"}],
            ["Teluk dangkal berpasut kuat (contoh: h 20 m, U 1 m/s)", {h: 20, U: 1.0}],
            ["Paparan berpasut sedang (contoh: h 50 m, U 0,5 m/s)", {h: 50, U: 0.5}]],
  presetB: [["Teluk Tomini, 0,5°", 0.5], ["Tepi selatan teluk, 1,4°", 1.4], ["Laut Banda, 5°", 5], ["Selatan Jawa, 8°", 8]],
  calc: {
    A: `S = log₁₀(h/U³) dengan U = amplitudo arus pasut M2 (nilai awal: median teluk dari TPXO9-atlas-v5). Ambang Simpson–Hunter 2,7 (rentang 2,5–3). Dua contoh teluk dangkal memakai nilai khas yang dipilih, bukan data lokasi.`,
    B: `f = 2Ω sin φ; τ = ρ_udara·C_D·U₁₀² dengan C_D = 1,2×10⁻³; M_Ek = τ/(ρ₀|f|); D_E = π√(2A_z/|f|); R = c/|f|; R_eq = √(c/β).`,
    C: `T = V/Q_masuk. V dari GEBCO, Q_masuk dari GLORYS harian di penampang 123,0° BT (0,7° LS–0,55° LU), 2015–2024.`,
    src: `Nilai awal slider diambil dari data (calc.json dan hasil_B3.json). Kalau hasil notebook belum ada, nilai awal memakai asumsi yang ditandai "asumsi".`,
  },

  h8: {
    soal: `<b>Skenario tambahan yang dipilih kelompok.</b> Pada H8 tidak ada skenario dari dosen, jadi kelompok memakai kekhawatiran pemangku kepentingan sendiri: <i>“Bagaimana jika angin lemah bertahan tiga minggu pada {bulan:c.angin.top1}, bulan yang paling sering mengalami angin lemah?”</i>`,
    jawab: `<p>Kecepatan angin diambil dari rata-rata bulan angin lemah ({f.komposit.lemah.angin_ms:1} m/s) dan bulannya dari data angin ERA5. Jawaban di bawah dihitung langsung oleh asisten skenario dengan rumus B3 dan data repo, jadi setiap angkanya bisa ditelusuri ke file sumbernya.</p>`,
    query: "Angin lemah selama 3 minggu di bulan November",
  },

  datasets: [
    ["D1", "Stasiun pasut", "UHSLC ERDDAP / GESLA global_hourly_gesla, stasiun 33 Bitung (1,438° LU; 125,19° BT), per jam. Stasiun terdekat berikutnya lebih jauh: Bajor 488 km, Lungsurannaga 502 km (lihat D1_candidate_stations.csv)", "2015–2024, kelengkapan 83,2%", "Ada, 415 km di luar teluk"],
    ["D2", "Model pasut", "TPXO9-atlas-v5-nc (elevasi dan arus, 15 konstituen, sel 1/30°) lewat pyTMD 3.1.0; EOT20 (DOI 10.17882/79489) sebagai pembanding elevasi", "konstanta harmonik; arus direkonstruksi per jam", "Ada"],
    ["D3", "Altimetri", "CMEMS SEALEVEL_GLO_PHY_L4_MY_008_047, cmems_obs-sl_glo_phy-ssh_my_allsat-l4-duacs-0.125deg_P1D", "2015–2024 harian", "Ada"],
    ["D4", "SST", "NASA JPL MUR SST v4.1 (GHRSST L4), lewat NOAA CoastWatch ERDDAP: jplMURSST41mday (bulanan, 0,01°) dan jplMURSST41 (harian, tiap 5 piksel); diunduh 2026-12-10", "2015–2024 (Juni 2023 kosong di produk bulanan)", "{d.status_data}"],
    ["D5", "Klorofil-a", "CMEMS OCEANCOLOUR_GLO_BGC_L4_MY_009_104, cmems_obs-oc_glo_bgc-plankton_my_l4-multi-4km_P1M; diunduh 2026-12-10", "2015–2024 bulanan", "{d.status_data}"],
    ["D6", "Reanalisis laut", "CMEMS GLOBAL_MULTIYEAR_PHY_001_030, cmems_mod_glo_phy_my_0.083deg_P1D-m, versi 202311", "2015–2024 harian, 0–500 m + penampang sampai dasar", "Ada"],
    ["D7", "Angin dan fluks panas", "ERA5 reanalysis-era5-single-levels (u10, v10, msl), 0,25°; fluks ssr, str, slhf, sshf dari reanalysis-era5-single-levels-monthly-means", "angin 2015–2024 tiap 6 jam; fluks bulanan 2015–2024", "Ada"],
    ["D8", "Batimetri", "GEBCO_2026 Grid 15″, DOI 10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa", "–", "Ada"],
    ["D9", "Profil Argo", "Argo GDAC lewat argopy, kotak 122–127° BT, 2° LS–2° LU", "2016–2022 (sebagian tahun gagal)", "Diunduh, 0 profil di dalam teluk"],
  ],
  steps: [
    "Unduh data D1–D9 untuk kotak 120–123,5° BT, 1° LS–1° LU (domain kartu kasus), periode 2015–2024. Metadata unduhan dicatat di tiap notebook.",
    "QC stasiun Bitung (celah, lonjakan, flag GESLA) dan validasi TPXO9 terhadap analisis harmonik UTide stasiun: korelasi per jam {c.pasut.korelasi:3} pada lag nol, RMSE {c.pasut.rmse_cm:1} cm, rasio amplitudo M2 {c.pasut.rasio_M2:2} (notebooks/Tomini_D1_D2_TPXO9.ipynb).",
    "Arus permukaan musiman, deret waktu di kotak tengah teluk, dan transpor di mulut teluk dari GLORYS harian (notebooks/tomini_sirkulasi.ipynb).",
    "Hitungan wajib B3 (notebooks/Tomini_B3_hitungan.ipynb): geometri teluk, N² dan lapisan campuran, radius deformasi, transpor Ekman dan w_E, angin lemah, h/U³, dan waktu ganti air.",
    "SST (notebooks/Tomini_D4_SST_MUR.ipynb) dan klorofil (notebooks/Tomini_D5_klorofil.ipynb): rata-rata wilayah, klimatologi 2015–2024, ambang stres panas, dan peta musiman; scripts/gabung_D4_D5.py menggabungkan keduanya untuk dashboard.",
    "Fluks panas (notebooks/Tomini_D7_fluks_panas_ERA5.ipynb): konversi J/m² per hari ke W/m², Qnet, laju pemanasan lapisan campuran, dan komposit bulan angin lemah; budget panas dihitung ulang dengan SST MUR oleh scripts/budget_panas_mur.py.",
    "Stratifikasi sampai dasar (GLORYS bulanan P1M-m, kotak tengah teluk, profil sampai 1568 m): N², c mode-1, dan radius deformasi; dibuat notebooks/Tomini_D6_GLORYS_penuh.ipynb, hasil di data/derived/D6_D3_glorys_sirkulasi/ringkasan_glorys_penuh.json; c dan R dicek ulang dari profil N² dengan scripts/hitung_R_mode1.py.",
    "scripts/buat_data_dashboard.py mengubah data turunan menjadi JSON untuk dashboard. Dashboard membaca JSON dan CSV itu langsung dari repositori.",
  ],
  limits: [
    "Stasiun pasut terdekat yang datanya lengkap (Bitung) berada {c.pasut.jarak_km:0} km dari tengah teluk, di luar teluk, di Laut Maluku; alternatif terdekat lebih jauh lagi (Bajor 488 km, Lungsurannaga 502 km). Pasut di dalam teluk memakai TPXO9, divalidasi di Bitung.",
    "Arus pasut untuk h/U³ memakai amplitudo M2 dari TPXO9-atlas-v5 (sel ≈ 1/30°, sekitar 3,7 km) dengan batimetri GEBCO_2026. Selat sempit di Togean lebih kecil daripada sel model, sehingga arus di situ kemungkinan diremehkan.",
    "Purnama dan perbani belum dipisahkan. U dihitung dari satu amplitudo M2, jadi kontras purnama–perbani belum diuji.",
    "Pendekatan lama U ≈ a√(g/h) memberi 10,8% luas teluk teraduk; arus model memberi 0%. Selisih ini dibahas di B4 sebagai batas pendekatan gelombang panjang progresif di teluk dalam.",
    "Tidak ada profil Argo di dalam teluk; N² dan lapisan campuran memakai GLORYS (reanalisis), yang belum divalidasi dengan pengukuran di Togean.",
    "Rumus Coriolis biasa (R = c/f, transpor Ekman, arus geostrofik) tidak berlaku di dekat ekuator; angkanya ditampilkan untuk menunjukkan kegagalan itu.",
    "Aliran masuk di penampang mulut teluk termasuk pusaran yang memotong penampang dua kali, sehingga waktu ganti air adalah batas bawah.",
    "Teluk-teluk kecil di Togean lebih kecil dari grid GLORYS (≈ 8 km) dan tidak terwakili; SST MUR (≈ 1 km) lebih halus tetapi tetap analisis interpolasi, bukan pengukuran langsung di keramba.",
    "MUR baru tersedia sejak 2002, jadi acuan stres panas memakai 2015–2024 (bukan 1991–2020); Juni 2023 kosong di produk bulanan MUR.",
    "Budget panas mengabaikan adveksi dan pengadukan dalam suku fluks, sehingga laju pemanasan Qnet/(ρc_p h) adalah batas atas; sisa budget menggabungkan adveksi, pengadukan, dan galat data.",
    "Ambang stres panas dipakai pada rata-rata bulanan wilayah, sehingga lebih ketat daripada produk harian NOAA Coral Reef Watch; deret harian MUR (0,05°) dipakai sebagai pemeriksaan.",
    "ERA5 (0,25°) bisa meremehkan angin lokal di teluk yang dikelilingi daratan; karena angin rata-rata hanya sekitar 2,4 m/s, ambang angin lemah diuji pada 2, 2,5, dan 3 m/s.",
    "Pengukuran lapangan yang diperlukan: CTD dan oksigen terlarut di lokasi keramba, dan ADCP di selat-selat Togean.",
  ],
  team: [
    ["Catur Anggoro (12924072)", "D1–D2 pasut, TPXO9, validasi harmonik, h/U³"],
    ["Anisa Yulinar Putri (12924063)", "D3, D6 GLORYS, sirkulasi dan transpor"],
    ["Najna Janr Mardeya L. B. (12924066)", "D4, D5, D9 SST, klorofil, Argo"],
    ["Lexa Alexandra Az Zukhruf (12924019)", "D7, D8 ERA5 dan batimetri"],
    ["M. Rahmadhany Ajie Saputra (12923081)", "Hitungan B3, analisis B4, rekomendasi B5, dashboard"],
  ],
};
