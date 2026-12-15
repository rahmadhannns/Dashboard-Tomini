/* Asisten skenario H8 ("bagaimana jika").
   Tidak memakai AI generatif: pertanyaan dikenali dari kata kunci dan angka, lalu dijawab dengan rumus yang sama dengan B3
   dan masukan dari file data di repo (calc.json, hasil_B3.json, hasil_D4_D5.json, hasil_fluks.json, CSV turunan).
   Dengan begitu setiap angka jawaban bisa ditelusuri ke data dan kode, sesuai aturan kartu kasus. */
(() => {
  const G = 9.81, RHO = 1025, CP = 3990, RHOA = 1.22, CD = 1.2e-3, OM = 7.2921e-5, RE = 6.371e6, TM2 = 12.42 * 3600;
  const fK = lat => 2 * OM * Math.sin(Math.abs(lat) * Math.PI / 180), betaK = lat => 2 * OM * Math.cos(lat * Math.PI / 180) / RE;
  const F = (v, d = 1) => fmt(v, d), SG = (v, d = 1) => { const r = +v.toFixed(d); return (r > 0 ? "+" : "") + F(r === 0 ? 0 : r, d); };
  const NB = i => BULAN[i];
  const BLN = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
  const MUSIMB = {1: "DJF", 2: "DJF", 12: "DJF", 3: "MAM", 4: "MAM", 5: "MAM", 6: "JJA", 7: "JJA", 8: "JJA", 9: "SON", 10: "SON", 11: "SON"};
  const SRC = {c: "dashboard/calc.json", h: "B3_hitungan/hasil_B3.json", d: "D4_D5_D9_stratifikasi/hasil_D4_D5.json", f: "D7_fluks_panas/hasil_fluks.json",
    fk: "D7_fluks_panas/fluks_klimatologi.csv", sb: "D4_D5_D9_stratifikasi/sst_bulanan_wilayah.csv", sh: "D4_D5_D9_stratifikasi/sst_harian_wilayah.csv"};

  /* ---------- membaca angka dari kalimat ---------- */
  const num = s => parseFloat(String(s).replace(/\s/g, "").replace(",", "."));
  function cari(q, re) { const m = q.match(re); return m ? num(m[1]) : null; }
  function parse(q0) {
    const q = " " + q0.toLowerCase().replace(/[“”"]/g, " ") + " ";
    const N = "(-?\\d+(?:[.,]\\d+)?)";
    const o = {q,
      ms: cari(q, new RegExp(N + "\\s*(?:m\\/s|m\\/det|meter per detik|m s-1)")),
      cms: cari(q, new RegExp(N + "\\s*(?:cm\\/s)")),
      degC: cari(q, new RegExp(N + "\\s*(?:°\\s*c|derajat\\s*c(?:elsius)?|derajat|oc\\b)")),
      lat: cari(q, new RegExp("(?:lintang|latitude)\\D{0,12}" + N)) ?? cari(q, new RegExp(N + "\\s*°\\s*(?:ls|lu|lintang)")),
      m: cari(q, new RegExp(N + "\\s*(?:m|meter)(?![\\/a-z²³])")),
      pct: cari(q, new RegExp(N + "\\s*(?:%|persen)")),
      kali: cari(q, new RegExp(N + "\\s*(?:x|kali)(?:\\s|lipat)")),
      hari: cari(q, new RegExp(N + "\\s*hari")), minggu: cari(q, new RegExp(N + "\\s*minggu")), bulanN: cari(q, new RegExp(N + "\\s*bulan")),
      bulan: null, musim: null};
    BLN.forEach((b, i) => { if (q.includes(b)) o.bulan = o.bulan ?? i + 1; });
    const ms = q.match(/\b(djf|mam|jja|son)\b/); o.musim = ms ? ms[1].toUpperCase() : (o.bulan ? MUSIMB[o.bulan] : null);
    if (/musim barat/.test(q)) o.musim = o.musim ?? "DJF"; if (/musim timur/.test(q)) o.musim = o.musim ?? "JJA";
    o.durasi = o.hari ?? (o.minggu != null ? o.minggu * 7 : (o.bulanN != null ? o.bulanN * 30.4 : null));
    return o;
  }
  const ada = (q, re) => re.test(q);

  /* ---------- jenis skenario ---------- */
  const JENIS = [
    {k: "termoklin", re: /termoklin|lapisan campuran|mld|stratifikasi|lapisan atas/, f: sTermoklin},
    {k: "suhu", re: /suhu|panas|el ?ni[ñn]o|la ?ni[ñn]a|gelombang panas|heatwave|menghangat|pemanasan|sst/, f: sSuhu},
    {k: "angin", re: /angin|monsun|badai|kalm|tenang berminggu/, f: sAngin},
    {k: "pasut", re: /pasut|pasang|purnama|perbani|arus pasut|tidal/, f: sPasut},
    {k: "limbah", re: /limbah|cemar|tumpah|minyak|polutan|sampah|nutrien|eutrof|buang/, f: sLimbah},
    {k: "sirkulasi", re: /sirkulasi|aliran masuk|pertukaran|arus masuk|mulut teluk|transpor|melemah|menguat/, f: sSirkulasi},
    {k: "lintang", re: /lintang|ekuator|coriolis|garis khatulistiwa/, f: sLintang},
    {k: "dangkal", re: /dangkal|kedalaman|lebih dalam|pengerukan|reklamasi|sedimentasi/, f: sDangkal},
  ];

  /* ---------- skenario: termoklin / lapisan campuran ---------- */
  async function sTermoklin(o) {
    const H = CTX.h, ci = H.c_input, cr = H.R, w = CTX.c.geom.lebar_median_km;
    const h1 = o.m ?? 30, h2 = Math.max(CTX.c.geom.kedalaman_rata2_m - h1, 1);
    const c2 = h => Math.sqrt(ci.gprime_ms2 * h * (ci.h1_m + ci.h2_m - h) / (ci.h1_m + ci.h2_m));
    const cNew = cr.c_ms * c2(h1) / c2(ci.h1_m), R = cNew / fK(0.5) / 1e3, Req = Math.sqrt(cNew / betaK(0.5)) / 1e3;
    const fk = await d7("fluks_klimatologi.csv"); let grafik = null, warmD = null, warmS = null, bln = o.bulan ?? CTX.f.bulan_dTdt_maks;
    if (fk) {
      const per = r => r.Qnet_kotak_tengah * 7 * 86400 / (RHO * CP);
      warmD = fk.map(r => per(r) / r.mld_m); warmS = fk.map(r => per(r) / Math.min(h1, r.mld_m));
      if (h1 < Math.max(...fk.map(r => r.mld_m))) grafik = {data: [{x: BLN3.slice(1), y: warmD, type: "bar", name: "MLD data (GLORYS)", marker: {color: COL.deep}},
        {x: BLN3.slice(1), y: warmS, type: "bar", name: `skenario ${F(h1, 0)} m`, marker: {color: COL.amber}}],
        lay: {barmode: "group", yaxis: AX({title: "°C per minggu (batas atas)"})}};
    }
    const mldBl = fk ? fk[bln - 1].mld_m : null;
    return {judul: `Lapisan atas / termoklin ${F(h1, 0)} m`,
      asumsi: [`Tebal lapisan atas diubah menjadi ${F(h1, 0)} m (data: termoklin ≈ ${F(ci.h1_m, 0)} m, MLD ${F(H.strat.mld_min_m, 0)}–${F(H.strat.mld_maks_m, 1)} m). Beda kerapatan dan kedalaman teluk tetap.`],
      rumus: ["c ∝ √(g′h₁h₂/(h₁+h₂)), diskalakan ke c mode-1 eigen dari GLORYS", "R = c/f, R_eq = √(c/β) di 0,5° LS", "dT/dt = Q_net/(ρ c_p h)"],
      masukan: [["g′", `${F(ci.gprime_ms2, 4)} m/s²`, SRC.h], ["c mode-1 data", `${F(cr.c_ms, 2)} m/s`, SRC.h], ["lebar teluk", `${F(w, 0)} km`, SRC.c],
        ["Q_net bulanan dan MLD bulanan", "per bulan", SRC.fk]],
      hasil: [["c baru", `${F(cNew, 2)} m/s (data ${F(cr.c_ms, 2)})`], ["R di 0,5° LS", `${F(R, 0)} km = ${F(R / w, 1)} × lebar teluk (data ${F(cr.R_km, 0)} km)`],
        ["R_eq", `${F(Req, 0)} km (data ${F(cr.R_eq_km, 0)} km)`],
        ...(warmD ? [[`Laju pemanasan batas atas, ${NB(bln)}`, `${F(warmS[bln - 1], 2)} °C/minggu (dengan MLD data ${F(mldBl, 1)} m: ${F(warmD[bln - 1], 2)} °C/minggu)`]] : [])],
      arah: (h1 < CTX.h.strat.mld_maks_m
          ? `Lapisan atas setipis ini lebih tipis daripada lapisan campuran sekarang, jadi panas dari atmosfer dibagi ke volume air yang lebih kecil: permukaan lebih cepat hangat dan oksigen di kedalaman keramba lebih cepat habis. `
          : `Termoklin ${F(h1, 0)} m masih lebih dalam daripada lapisan campuran (${F(CTX.h.strat.mld_min_m, 0)}–${F(CTX.h.strat.mld_maks_m, 0)} m), jadi laju pemanasan permukaan hampir tidak berubah. `) +
        (h1 < ci.h1_m ? `Termoklin yang lebih dangkal memperlambat gelombang internal: c turun dari ${F(cr.c_ms, 2)} ke ${F(cNew, 2)} m/s dan R menjadi ${F(R, 0)} km, tetapi R tetap ${F(R / w, 0)} kali lebar teluk, sehingga Coriolis tetap tidak mengatur sirkulasi teluk. Air dalam yang lebih dingin juga lebih dekat ke permukaan, sehingga angin atau arus yang sama lebih mudah mengaduknya ke atas.`
          : `Termoklin yang lebih dalam mempercepat gelombang internal (c ${F(cNew, 2)} m/s, R ${F(R, 0)} km); kesimpulan soal Coriolis tidak berubah.`),
      batas: ["Model dua lapis menyederhanakan profil N² yang sebenarnya.", "Laju pemanasan adalah batas atas: data menunjukkan laut membuang hampir semua panas lewat adveksi dan pengadukan."],
      grafik};
  }

  /* ---------- skenario: angin ---------- */
  async function sAngin(o) {
    const K = CTX.f.komposit, A = CTX.c.angin, fk = await d7("fluks_klimatologi.csv");
    const slope = (K.lemah.Qnet_anom_Wm2 - K.kuat.Qnet_anom_Wm2) / (K.lemah.angin_ms - K.kuat.angin_ms);       // W/m² per m/s
    const balik = ada(o.q, /berbalik|terbalik|arah.*(berubah|sebaliknya)/);
    const U = o.ms ?? (o.cms != null ? o.cms / 100 : (ada(o.q, /lemah|kalm|tenang/) ? K.lemah.angin_ms : (ada(o.q, /kuat|kencang|badai/) ? K.kuat.angin_ms : A.rata2_ms)));
    const hari = o.durasi ?? (ada(o.q, /berminggu/) ? 21 : 7), bln = o.bulan ?? A.top1;
    const tau = RHOA * CD * U * U, tau0 = RHOA * CD * A.rata2_ms ** 2, M = tau / (RHO * fK(0.5)), M8 = tau / (RHO * fK(8));
    const dQ = slope * (U - A.rata2_ms), mld = fk ? fk[bln - 1].mld_m : CTX.h.strat.mld_min_m, Qb = fk ? fk[bln - 1].Qnet_kotak_tengah : CTX.f.Qnet_rata2_Wm2;
    const dTanom = dQ * hari * 86400 / (RHO * CP * mld), dTtot = Qb * hari * 86400 / (RHO * CP * mld);
    const S = CTX.d.sst, marg = S.ambang_C - S.teluk_maks_C, margT = S.ambang_C - (S.harian?.togean_maks_harian_C ?? NaN);
    const hasil = [["Tegangan angin τ", `${F(tau, 4)} N/m² (rata-rata ${F(A.rata2_ms, 1)} m/s: ${F(tau0, 4)})`],
      ["Transpor Ekman di 0,5° vs 8°", `${F(M, 2)} vs ${F(M8, 3)} m²/s${balik ? ", arahnya ikut berbalik" : ""}`],
      ["Perubahan Q_net dari angin", `${SG(dQ, 1)} W/m² (kemiringan data ${F(slope, 1)} W/m² per m/s)`],
      [`Pemanasan tambahan ${F(hari, 0)} hari, ${NB(bln)}`, `${SG(dTanom, 2)} °C (MLD ${F(mld, 1)} m)`],
      ["Batas atas bila tidak ada panas yang dibuang laut", `+${F(dTtot, 1)} °C dalam ${F(hari, 0)} hari`],
      ["Teramati pada bulan angin lemah", `SST ${F(K.lemah.SST_anom_C, 2)} °C di atas normal (angin ${F(K.lemah.angin_ms, 1)} m/s)`],
      ["Sisa ruang sampai ambang stres panas", `${F(marg, 2)} °C untuk rata-rata teluk; Togean harian sudah ${F(-margT, 2)} °C di atas ambang`]];
    return {judul: balik ? "Angin berbalik arah" : `Angin ${F(U, 1)} m/s selama ${F(hari, 0)} hari (${NB(bln)})`,
      asumsi: [`Kecepatan angin ${F(U, 1)} m/s${balik ? ", arah berbalik" : ""}, lama ${F(hari, 0)} hari, bulan ${NB(bln)}.`, "Hubungan angin dan fluks panas diambil dari komposit bulan angin lemah vs kuat (ERA5)."],
      rumus: ["τ = ρ_a C_D U²", "M = τ/(ρ₀ f)", "ΔQ ≈ (dQ/dU)·ΔU dari komposit", "ΔT = ΔQ·t/(ρ c_p h)"],
      masukan: [["angin rata-rata", `${F(A.rata2_ms, 1)} m/s`, SRC.c], ["komposit angin lemah/kuat", `${F(K.lemah.angin_ms, 2)} / ${F(K.kuat.angin_ms, 2)} m/s; Q_net ${F(K.lemah.Qnet_anom_Wm2, 1)} / ${F(K.kuat.Qnet_anom_Wm2, 1)} W/m²`, SRC.f],
        ["Q_net dan MLD bulan itu", `${F(Qb, 1)} W/m², ${F(mld, 1)} m`, SRC.fk], ["ambang stres panas", `${F(S.ambang_C, 2)} °C`, SRC.d]],
      hasil,
      arah: balik
        ? `Arah transpor Ekman dan tanda w_E ikut berbalik, tetapi di 0,5° LS rumus Ekman bidang-f tidak berlaku (f sangat kecil), jadi yang lebih penting adalah besarnya angin, bukan arahnya: angin yang sama kuat memberi penguapan dan pendinginan yang sama.`
        : (U < A.rata2_ms
          ? `Angin lebih lemah mengurangi penguapan, sehingga laut menerima panas lebih banyak dan lapisan atas makin hangat dan makin berlapis. Risiko bagi keramba naik, paling besar di ${NB(A.top1)} dan ${NB(A.top2)}. Rata-rata teluk kemungkinan masih di bawah ambang, tetapi Togean yang dangkal bisa melewatinya.`
          : `Angin lebih kuat menambah penguapan dan pengadukan, sehingga permukaan lebih dingin dan risiko panas turun.`),
      batas: ["Kemiringan dQ/dU dari dua komposit saja (linier).", "Batas atas mengabaikan adveksi dan pengadukan yang di data membuang hampir semua panas.", "Oksigen tidak dimodelkan."]};
  }

  /* ---------- skenario: pasut ---------- */
  async function sPasut(o) {
    const PT = CTX.c.pasut_teluk, P = CTX.c.pasut, geo = CTX.c.geom;
    const k = o.kali ?? (o.pct != null ? 1 + o.pct / 100 : (ada(o.q, /purnama|spring/) ? (P.M2_cm + P.S2_cm) / P.M2_cm : (ada(o.q, /perbani|neap/) ? Math.max(P.M2_cm - P.S2_cm, 1) / P.M2_cm : 2)));
    const U = o.ms ?? PT.U_median_ms * k, h = o.m ?? PT.h_median_m, S = Math.log10(h / U ** 3), hmix = 10 ** 2.7 * U ** 3, Uperlu = (h / 10 ** 2.7) ** (1 / 3);
    const a = (P.M2_cm + P.S2_cm) / 100 * (o.ms ? U / PT.U_median_ms : k), Tp = geo.kedalaman_rata2_m / (2 * a) * TM2 / 86400;
    const Smin = Math.log10(PT.titik_S_min.h_m / (PT.titik_S_min.U_ms * (o.ms ? U / PT.U_median_ms : k)) ** 3);
    return {judul: o.ms ? `Arus pasut ${F(U, 3)} m/s` : `Pasut ${F(k, 2)} kali lebih kuat`,
      asumsi: [o.ms ? `Arus pasut ${F(U, 3)} m/s di kedalaman ${F(h, 0)} m.` : `Arus dan amplitudo pasut dikalikan ${F(k, 2)} (data median U ${F(PT.U_median_ms, 4)} m/s).`],
      rumus: ["S = log₁₀(h/U³), teraduk bila S < 2,7", "h teraduk maksimum = 10^2,7·U³", "waktu ganti oleh prisma = h/(2a)·T_M2"],
      masukan: [["U median teluk (TPXO9)", `${F(PT.U_median_ms, 4)} m/s`, SRC.c], ["h median", `${F(PT.h_median_m, 0)} m`, SRC.c], ["a = M2+S2 Bitung", `${F((P.M2_cm + P.S2_cm) / 100, 2)} m`, SRC.c],
        ["titik paling teraduk", `h ${F(PT.titik_S_min.h_m, 0)} m, U ${F(PT.titik_S_min.U_ms, 3)} m/s`, SRC.c]],
      hasil: [["S di h median", `${F(S, 1)} (data ${F(PT.S_median, 1)})`], ["Kedalaman maksimum yang masih teraduk", hmix < 1 ? `${F(hmix * 100, 1)} cm` : `${F(hmix, 1)} m`],
        ["Arus yang perlu untuk mengaduk h median", `${F(Uperlu, 2)} m/s`], ["S di titik paling teraduk (mulut)", `${F(Smin, 1)}`],
        ["Waktu ganti seluruh teluk bila hanya pasut", `${F(Tp, 0)} hari (teramati ${F(CTX.h.flush.T_seluruh_hari, 0)} hari)`]],
      arah: S < 2.7 ? "Pada skenario ini kolom air menjadi teraduk sampai dasar." :
        `Teluk tetap berlapis: arus pasut harus sekitar ${F(Uperlu / PT.U_median_ms, 0)} kali lebih kuat agar air sedalam ${F(h, 0)} m teraduk. Pasut yang lebih kuat sedikit menambah pertukaran lewat prisma, tetapi penukar utama tetap sirkulasi dua lapis di mulut teluk.`,
      batas: ["Arus pasut di selat Togean bisa lebih kuat daripada sel TPXO9 (≈ 3,7 km)."]};
  }

  /* ---------- skenario: suhu naik ---------- */
  async function sSuhu(o) {
    const S = CTX.d.sst, x = o.degC ?? (ada(o.q, /el ?ni/) ? 0.5 : 1.0);
    const sb = await d4("sst_bulanan_wilayah.csv"), sh = await d4("sst_harian_wilayah.csv");
    const ok = r => r && r.teluk != null && isFinite(r.teluk);
    const bul = (sb || []).filter(ok), har = (sh || []).filter(ok);
    const nB = bul.filter(r => r.teluk + x > S.ambang_C).length, nH = har.filter(r => r.teluk + x > S.ambang_C).length;
    const nT = har.filter(r => r.togean != null && r.togean + x > S.ambang_C).length, nT0 = har.filter(r => r.togean != null && r.togean > S.ambang_C).length;
    const grafik = bul.length ? {data: [{x: bul.map(r => r.bulan), y: bul.map(r => r.teluk), name: "teluk (data MUR)", type: "scatter", mode: "lines", line: {color: COL.deep}},
      {x: bul.map(r => r.bulan), y: bul.map(r => r.teluk + x), name: `teluk + ${F(x, 1)} °C`, type: "scatter", mode: "lines", line: {color: COL.red}},
      {x: [bul[0].bulan, bul[bul.length - 1].bulan], y: [S.ambang_C, S.ambang_C], name: "ambang stres panas", mode: "lines", line: {color: COL.amber, dash: "dash"}}],
      lay: {yaxis: AX({title: "SST bulanan (°C)"})}} : null;
    return {judul: `Permukaan laut ${F(x, 1)} °C lebih hangat`,
      asumsi: [`Seluruh deret SST 2015–2024 dinaikkan ${F(x, 1)} °C${/el ?ni/.test(o.q) ? " (perkiraan kasar dampak El Niño; tanda dan besarnya perlu dicek dengan data tahun El Niño)" : ""}; ambang tetap MMM + 1 °C = ${F(S.ambang_C, 2)} °C.`],
      rumus: ["bulan atau hari stres panas: SST + ΔT > MMM + 1 °C"],
      masukan: [["SST bulanan per wilayah", `${bul.length} bulan`, SRC.sb], ["SST harian per wilayah", `${har.length} hari`, SRC.sh], ["MMM, ambang", `${F(S.mmm_C, 2)}, ${F(S.ambang_C, 2)} °C`, SRC.d]],
      hasil: [["Bulan di atas ambang (rata-rata teluk)", `${nB} dari ${bul.length} (data: ${S.n_bulan_lewat_ambang})`], ["Hari di atas ambang (rata-rata teluk)", `${nH} dari ${har.length}`],
        ["Hari di atas ambang (Togean)", `${nT} (data: ${nT0})`], ["SST bulanan tertinggi", `${F(S.teluk_maks_C + x, 2)} °C (data ${F(S.teluk_maks_C, 2)})`]],
      arah: nB > 0 ? `Dengan tambahan ${F(x, 1)} °C, rata-rata teluk melewati ambang pada ${nB} bulan, terutama bulan-bulan terpanas (April–Mei dan November). Togean paling cepat terkena.`
        : `Rata-rata teluk masih di bawah ambang, tetapi Togean melewati ambang pada ${nT} hari. Risiko panas tetap lokal di perairan dangkal.`,
      batas: ["Kenaikan seragam mengabaikan perubahan pola musiman.", "Ambang 1 °C di atas MMM adalah ambang karang; batas toleransi ikan keramba bisa berbeda."], grafik};
  }

  /* ---------- skenario: limbah / pencemaran ---------- */
  async function sLimbah(o) {
    const FL = CTX.c.flush, lap = o.m != null ? (o.m <= 50 ? "0-50m" : o.m <= 100 ? "0-100m" : o.m <= 200 ? "0-200m" : "seluruh") :
      (ada(o.q, /dasar|dalam|seluruh/) ? "seluruh" : "0-50m");
    const mus = o.musim, kunci = `${lap}|${mus ?? "tahunan"}`, r = FL[kunci] || FL[`${lap}|tahunan`];
    const T = r.T_hari, t10 = T * Math.log(10), t1 = T * Math.log(100);
    const mm = ["DJF", "MAM", "JJA", "SON"].map(m => [m, FL[`${lap}|${m}`]?.T_hari]);
    return {judul: `Zat terlarut masuk lapisan ${lap.replace("seluruh", "seluruh kolom").replace("m", " m")}${mus ? ", " + mus : ""}`,
      asumsi: ["Zat tercampur rata di lapisan itu dan hanya hilang karena tergantikan air dari luar teluk (tidak terurai, tidak mengendap)."],
      rumus: ["T = V/Q_masuk", "C(t) = C₀·e^(−t/T); turun ke 10% setelah T·ln 10"],
      masukan: [[`T lapisan ${lap}${mus ? " " + mus : ""}`, `${F(T, 0)} hari (Q masuk ${F(r.Q_masuk_Sv, 2)} Sv)`, SRC.c]],
      hasil: [["Turun ke 37% (1/e)", `${F(T, 0)} hari`], ["Turun ke 10%", `${F(t10, 0)} hari`], ["Turun ke 1%", `${F(t1, 0)} hari`],
        ["T per musim", mm.filter(x => x[1]).map(([m, t]) => `${m} ${F(t, 0)} hari`).join("; ")]],
      arah: `Air memang berganti, tetapi pelan: zat di lapisan ${lap.replace("m", " m")} baru tinggal 10% setelah sekitar ${F(t10 / 30.4, 0)} bulan. Musim dengan pergantian paling lambat (${mm.filter(x => x[1]).sort((a, b) => b[1] - a[1])[0][0]}) paling rawan. Di teluk kecil tertutup di Togean waktunya bisa jauh lebih lama karena tidak terwakili GLORYS.`,
      batas: ["T adalah batas bawah: aliran masuk ikut menghitung pusaran yang memotong penampang dua kali.", "Pengenceran lokal di dekat sumber tidak dihitung."]};
  }

  /* ---------- skenario: sirkulasi melemah ---------- */
  async function sSirkulasi(o) {
    const FL = CTX.c.flush, frac = o.pct != null ? o.pct / 100 : (o.kali != null ? 1 - 1 / o.kali : 0.5), naik = ada(o.q, /menguat|bertambah|naik|meningkat/);
    const fak = naik ? 1 + frac : 1 - frac, lap = ["0-50m", "0-100m", "seluruh"];
    return {judul: `Aliran masuk di mulut teluk ${naik ? "naik" : "turun"} ${F(frac * 100, 0)}%`,
      asumsi: [`Q_masuk dikalikan ${F(fak, 2)}; volume tetap.`], rumus: ["T = V/Q_masuk"],
      masukan: lap.map(l => [`T dan Q ${l}`, `${F(FL[l + "|tahunan"].T_hari, 0)} hari, ${F(FL[l + "|tahunan"].Q_masuk_Sv, 2)} Sv`, SRC.c]),
      hasil: lap.map(l => [`Waktu ganti ${l}`, `${F(FL[l + "|tahunan"].T_hari / fak, 0)} hari (data ${F(FL[l + "|tahunan"].T_hari, 0)})`]),
      arah: naik ? "Pergantian air lebih cepat; panas dan zat terlarut lebih cepat terbuang." :
        "Karena sirkulasi dua lapis di mulut adalah penukar utama, pelemahannya langsung memperpanjang waktu ganti air; pasut tidak bisa menggantikannya.",
      batas: ["Linier: mengabaikan perubahan stratifikasi yang ikut terjadi."]};
  }

  /* ---------- skenario: lintang ---------- */
  async function sLintang(o) {
    const lat = o.lat ?? 8, c = CTX.h.R.c_ms, w = CTX.c.geom.lebar_median_km, tau = CTX.h.ekman.tau_maks_musim_Nm2;
    const f = fK(lat), R = c / f / 1e3, inr = 2 * Math.PI / f / 86400, M = tau / (RHO * f);
    return {judul: `Teluk yang sama di lintang ${F(lat, 1)}°`,
      asumsi: [`Stratifikasi (c) dan angin sama dengan Tomini; hanya lintang yang diubah.`],
      rumus: ["f = 2Ω sin φ", "R = c/f", "periode inersia = 2π/f", "M = τ/(ρ₀ f)"],
      masukan: [["c mode-1", `${F(c, 2)} m/s`, SRC.h], ["lebar teluk", `${F(w, 0)} km`, SRC.c], ["τ musiman maksimum", `${F(tau, 4)} N/m²`, SRC.h]],
      hasil: [["f", `${sci(f)} s⁻¹ (Tomini 0,5°: ${sci(fK(0.5))})`], ["R", `${F(R, 0)} km = ${F(R / w, 2)} × lebar`], ["Periode inersia", `${F(inr, 1)} hari`], ["Transpor Ekman", `${F(M, 2)} m²/s`]],
      arah: R / w > 1 ? `R masih lebih besar dari lebar teluk, jadi Coriolis belum menentukan pola sirkulasi di dalam teluk.` :
        `R lebih kecil dari lebar teluk: Coriolis mulai mengatur, misalnya aliran masuk menempel di satu sisi pantai dan keluar di sisi lain, dan rumus Ekman bisa dipakai.`,
      batas: ["Di bawah sekitar 2–3° skala yang benar adalah radius ekuator √(c/β), bukan c/f."]};
  }

  /* ---------- skenario: kedalaman ---------- */
  async function sDangkal(o) {
    const PT = CTX.c.pasut_teluk, P = CTX.c.pasut, geo = CTX.c.geom, h = o.m ?? 20;
    const aM2 = P.M2_cm / 100, Ug = aM2 * Math.sqrt(G / h), Ud = PT.U_median_ms * Math.sqrt(PT.h_median_m / h);
    const T0 = 4 * geo.panjang_barat_timur_km * 1e3 / Math.sqrt(G * h) / 3600, a = (P.M2_cm + P.S2_cm) / 100;
    return {judul: `Teluk dengan kedalaman ${F(h, 0)} m`,
      asumsi: [`Kedalaman rata-rata diubah menjadi ${F(h, 0)} m; panjang teluk dan amplitudo pasut di mulut tetap.`],
      rumus: ["U ≈ a√(g/h) (gelombang progresif) sebagai batas atas", "S = log₁₀(h/U³)", "T₀ = 4l/√(gh)", "waktu ganti prisma = h/(2a)·T_M2"],
      masukan: [["amplitudo M2 Bitung", `${F(aM2, 3)} m`, SRC.c], ["panjang teluk", `${F(geo.panjang_barat_timur_km, 0)} km`, SRC.c], ["U median dan h median data", `${F(PT.U_median_ms, 4)} m/s, ${F(PT.h_median_m, 0)} m`, SRC.c]],
      hasil: [["U (gelombang progresif)", `${F(Ug, 3)} m/s → S = ${F(Math.log10(h / Ug ** 3), 1)}`], ["U (fluks tetap, U ∝ 1/√h)", `${F(Ud, 3)} m/s → S = ${F(Math.log10(h / Ud ** 3), 1)}`],
        ["Periode alami T₀", `${F(T0, 1)} jam = ${F(T0 / 12.42, 2)} T(M2)${Math.abs(T0 / 12.42 - 1) < 0.25 ? " (dekat resonansi!)" : ""}`],
        ["Waktu ganti oleh prisma", `${F(h / (2 * a) * TM2 / 86400, 1)} hari (Tomini ${F(geo.kedalaman_rata2_m / (2 * a) * TM2 / 86400, 0)} hari)`]],
      arah: `Makin dangkal, arus pasut makin kuat dan prisma pasut makin besar dibanding volume, sehingga pasut mulai menjadi penukar air. ${Math.log10(h / Ug ** 3) < 2.7 ? "Pada kedalaman ini pasut kemungkinan mengaduk sampai dasar." : "Pada kedalaman ini kolom masih berlapis."}`,
      batas: ["Dua perkiraan U memberi rentang; nilai sebenarnya perlu model pasut untuk geometri baru."]};
  }

  /* ---------- tampilan ---------- */
  const CONTOH = ["Bagaimana jika termoklin dangkal 30 m?", "Angin lemah 1,5 m/s selama 3 minggu di bulan November", "Bagaimana jika angin berbalik arah?",
    "Suhu permukaan naik 1 °C karena gelombang panas", "Pasut 3 kali lebih kuat", "Limbah keramba masuk lapisan 0–50 m saat musim MAM",
    "Aliran masuk di mulut teluk melemah 40%", "Teluk yang sama di lintang 8°", "Kalau kedalaman teluk hanya 20 m?"];

  function teks(r) {
    const L = [`Skenario: ${r.judul}`, "", "Asumsi:", ...r.asumsi.map(x => "- " + x), "", "Rumus:", ...r.rumus.map(x => "- " + x), "", "Masukan (sumber di repo):",
      ...r.masukan.map(([a, b, s]) => `- ${a}: ${b} [data/derived/${s}]`), "", "Hasil:", ...r.hasil.map(([a, b]) => `- ${a}: ${b}`), "", "Arah perubahan: " + r.arah, "", "Keterbatasan:", ...r.batas.map(x => "- " + x)];
    return L.join("\n").replace(/<[^>]+>/g, "");
  }
  function render(r, box) {
    box.innerHTML = `<h3 class="sk-judul">${r.judul}</h3>
      <div class="sk-grid">
        <section><h4>Asumsi yang diubah</h4><ul>${r.asumsi.map(x => `<li>${x}</li>`).join("")}</ul>
          <h4>Rumus (kerangka B3)</h4><ul class="sk-rumus">${r.rumus.map(x => `<li>${x}</li>`).join("")}</ul>
          <h4>Masukan dari data</h4><table class="sk-tab">${r.masukan.map(([a, b, s]) => `<tr><th>${a}</th><td>${b}<br><small>data/derived/${s}</small></td></tr>`).join("")}</table></section>
        <section><h4>Hasil</h4><table class="sk-tab hasil">${r.hasil.map(([a, b]) => `<tr><th>${a}</th><td><b>${b}</b></td></tr>`).join("")}</table>
          <h4>Arah perubahan dan artinya untuk keramba</h4><p>${r.arah}</p>
          <h4>Keterbatasan</h4><ul>${r.batas.map(x => `<li>${x}</li>`).join("")}</ul>
          <button class="sk-salin" type="button">Salin jawaban</button></section>
      </div>${r.grafik ? '<div id="sk-chart" class="chart"></div>' : ""}`;
    if (r.grafik) Plotly.newPlot("sk-chart", r.grafik.data, LAY(Object.assign({legend: {orientation: "h", y: 1.12}, margin: {l: 58, r: 20, t: 30, b: 42}}, r.grafik.lay)), PL);
    box.querySelector(".sk-salin").onclick = e => { navigator.clipboard?.writeText(teks(r)).then(() => { e.target.textContent = "Tersalin"; setTimeout(() => e.target.textContent = "Salin jawaban", 1500); }); };
  }
  async function jawab(q, box) {
    const o = parse(q); const j = JENIS.find(x => x.re.test(o.q));
    if (!q.trim()) return;
    if (!j) {
      box.innerHTML = `<p>Pertanyaan ini belum dikenali. Asisten bisa menghitung skenario tentang <b>termoklin/lapisan campuran, angin, suhu permukaan, pasut, limbah, kekuatan sirkulasi, lintang, dan kedalaman teluk</b>. Sebutkan besarnya bila ada (mis. “30 m”, “2 m/s”, “1 °C”, “40%”, “3 minggu”, “November”).</p>`;
      return;
    }
    try { render(await j.f(o), box); }
    catch (e) { console.error(e); box.innerHTML = `<p>Data untuk skenario ini belum lengkap di repo (${e.message}).</p>`; }
  }
  window.jawabSkenario = jawab;
  window.initAsisten = function () {
    const host = $("#asisten"); if (!host) return;
    host.innerHTML = `<form class="sk-form"><label for="sk-q">Tulis skenario “bagaimana jika”</label>
      <div class="sk-row"><input id="sk-q" type="text" autocomplete="off" placeholder="mis. Bagaimana jika termoklin dangkal 30 m?"><button type="submit">Hitung</button></div></form>
      <div class="sk-chips">${CONTOH.map(c => `<button type="button" class="chip">${c}</button>`).join("")}</div>
      <div id="sk-out" class="sk-out" aria-live="polite"></div>
      <p class="note">Asisten ini tidak memakai AI generatif. Kalimat dikenali dari kata kunci dan angka, lalu dihitung dengan rumus B3 dan data di repo, sehingga setiap angka bisa ditelusuri. Kodenya ada di <code>docs/skenario.js</code>.</p>`;
    const inp = $("#sk-q"), out = $("#sk-out");
    host.querySelector("form").onsubmit = e => { e.preventDefault(); jawab(inp.value, out); };
    host.querySelectorAll(".chip").forEach(b => b.onclick = () => { inp.value = b.textContent; jawab(inp.value, out); });
  };
})();
