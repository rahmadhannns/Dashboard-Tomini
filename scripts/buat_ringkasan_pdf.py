"""Membuat Ringkasan_Teknis_Kelompok15_Teluk_Tomini.pdf (≤ 5 halaman) dari data turunan di repo.

Semua angka hasil di PDF dibaca dari:
  data/derived/dashboard/calc.json           (c)  dibuat scripts/buat_data_dashboard.py
  data/derived/B3_hitungan/hasil_B3.json     (h)  dibuat notebooks/Tomini_B3_hitungan.ipynb
  data/derived/D4_D5_D9_stratifikasi/hasil_D4_D5.json (d)  dibuat scripts/gabung_D4_D5.py
  data/derived/D7_fluks_panas/hasil_fluks.json (f) dibuat notebooks/Tomini_D7... + scripts/budget_panas_mur.py
Angka "prediksi" (B1) adalah masukan dan hasil analisis skala yang ditulis di teks, sesuai data/derived/prediksi_H3.csv.

Jalankan dari akar repo:  python scripts/buat_ringkasan_pdf.py
Butuh: reportlab, dan font Liberation Serif (metrik sama dengan Times New Roman).
"""
import json, math, os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda *a: os.path.join(AKAR, "data", "derived", *a)
c = json.load(open(D("dashboard", "calc.json")))
h = json.load(open(D("B3_hitungan", "hasil_B3.json")))["hasil"]
d = json.load(open(D("D4_D5_D9_stratifikasi", "hasil_D4_D5.json")))["hasil"]
f = json.load(open(D("D7_fluks_panas", "hasil_fluks.json")))["hasil"]

BULAN = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]


def F(x, n=1):
    """Angka gaya Indonesia: koma desimal, titik ribuan."""
    s = f"{x:,.{n}f}"
    return s.replace(",", "_").replace(".", ",").replace("_", ".")


def SCI(x, n=2):
    e = int(math.floor(math.log10(abs(x))))
    return f"{F(x / 10 ** e, n)}×10<super>{e}</super>"


def ym(s):
    y, m = s.split("-")[:2]
    return f"{BULAN[int(m)]} {y}"


# ---- angka turunan yang dipakai berulang ----
g, geo, P, PT, B4 = 9.81, c["geom"], c["pasut"], c["pasut_teluk"], c["b4"]
T0 = 4 * geo["panjang_barat_timur_km"] * 1e3 / math.sqrt(g * geo["kedalaman_rata2_m"]) / 3600   # periode alami teluk, jam
T0_rasio = T0 / 12.42
sst, chl, bud, kom = d["sst"], d["chl"], f["budget"], f["komposit"]
gp = PT["gelombang_progresif"]
tm, dg = B4["tomini"], B4["dangkal"]

pdfmetrics.registerFont(TTFont("Serif", "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"))
pdfmetrics.registerFont(TTFont("Serif-B", "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"))
pdfmetrics.registerFont(TTFont("Serif-I", "/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf"))
pdfmetrics.registerFont(TTFont("Serif-BI", "/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf"))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily("Serif", normal="Serif", bold="Serif-B", italic="Serif-I", boldItalic="Serif-BI")

FS = 12
st = dict(
    judul=ParagraphStyle("j", fontName="Serif-B", fontSize=15, leading=18, spaceAfter=3),
    meta=ParagraphStyle("m", fontName="Serif", fontSize=10, leading=12.5, spaceAfter=1),
    h1=ParagraphStyle("h1", fontName="Serif-B", fontSize=12.5, leading=15, spaceBefore=7, spaceAfter=2, keepWithNext=1),
    h2=ParagraphStyle("h2", fontName="Serif-B", fontSize=FS, leading=13.5, spaceBefore=4, spaceAfter=1, keepWithNext=1),
    p=ParagraphStyle("p", fontName="Serif", fontSize=FS, leading=14.6, alignment=TA_JUSTIFY, spaceAfter=3.5),
    li=ParagraphStyle("li", fontName="Serif", fontSize=FS, leading=14.6, alignment=TA_LEFT, leftIndent=12, bulletIndent=2, spaceAfter=1.5),
    tab=ParagraphStyle("t", fontName="Serif", fontSize=10.5, leading=13.2),
    tabb=ParagraphStyle("tb", fontName="Serif-B", fontSize=10.5, leading=13.2),
)
S = []
J = lambda t: S.append(Paragraph(t, st["judul"]))
M = lambda t: S.append(Paragraph(t, st["meta"]))
H1 = lambda t: S.append(Paragraph(t, st["h1"]))
H2 = lambda t: S.append(Paragraph(t, st["h2"]))
Pp = lambda t: S.append(Paragraph(t, st["p"]))
LI = lambda t: S.append(Paragraph(t, st["li"], bulletText="–"))

# ======================= judul =======================
J("Ringkasan Teknis: Teluk Tomini, teluk dalam yang jarang teraduk")
M("Kelompok 15, OSPAN (Oseanografi Pantai), FITB ITB")
M("Catur Anggoro (12924072), Anisa Yulinar Putri (12924063), Najna Janr Mardeya L. B. (12924066), "
  "Lexa Alexandra Az Zukhruf (12924019), M. Rahmadhany Ajie Saputra (12923081)")
M("Domain 120–123,5° BT; 1° LS–1° LU; periode 2015–2024. Dashboard: rahmadhannns.github.io/Dashboard-Tomini. "
  "Repositori (kode dan data turunan): github.com/rahmadhannns/Dashboard-Tomini, versi bertag v1.0-final.")
S.append(Spacer(1, 4))
Pp("<b>Pertanyaan pemangku kepentingan.</b> DKP Gorontalo dan Sulawesi Tengah bertanya kapan angin lemah berminggu-minggu paling mungkin "
   "terjadi, dan di mana lokasi keramba di Kepulauan Togean lebih aman. <b>Klaim yang diuji:</b> “Air Teluk Tomini tenang dan hampir "
   "tidak berganti, sehingga rawan pemanasan dan pencemaran.”")

# ======================= B1 =======================
H1("B1. Konsep dan prediksi")
Pp(f"Teluk Tomini dalam dan lebar: kedalaman rata-rata {F(geo['kedalaman_rata2_m'],0)} m (maksimum {F(geo['kedalaman_maks_m'],0)} m), "
   f"lebar median {F(geo['lebar_median_km'],0)} km, panjang {F(geo['panjang_barat_timur_km'],0)} km, dan terletak di ekuator. Tiga hal "
   "mengikuti dari bentuk dan letak itu. (1) Pasut terlalu lemah untuk mengaduk, karena daya aduk sebanding dengan U³/h dan h sangat besar. "
   "(2) Teluk tidak beresonansi, karena periode alaminya jauh lebih pendek daripada periode M2, sehingga pasut tidak diperkuat. "
   "(3) Gaya Coriolis hampir hilang: radius deformasi jauh melebihi lebar teluk dan rumus Ekman bidang-f kehilangan arti. Karena itu "
   "pertukaran air tidak mungkin bergantung pada pengadukan pasut atau keseimbangan geostrofik biasa; yang tersisa adalah sirkulasi "
   "dua lapis lewat mulut teluk di 123° BT.")
Pp("<b>Rumus.</b> S = log<sub>10</sub>(h/U³) dengan ambang Simpson–Hunter 2,7; T<sub>0</sub> = 4l/√(gh) dibanding T(M2) = 12,42 jam; "
   "R = c/|f| dan R<sub>eq</sub> = √(c/β) dibanding lebar teluk; M<sub>Ek</sub> = τ/(ρ<sub>0</sub>f); T = V/Q<sub>masuk</sub>.")
Pp("<b>Catatan kejujuran.</b> Kelompok tidak menyusun proposal H3, sehingga prediksi ini tidak dikunci sebelum data diolah dan "
   "perbandingan di B4 bukan uji buta. Prediksi diturunkan dari analisis skala pada 16 Desember 2026, dengan masukan dari peta laut dan "
   "nilai khas perairan tropis, bukan dari hasil olahan sendiri: h = 1000 m, l = 330 km, A = 50.000 km², amplitudo pasut a = 0,30 m, "
   "Δρ = 3 kg/m³ dengan lapisan atas 50 m, angin monsun 4 m/s, C<sub>D</sub> = 1,2×10<super>-3</super>, A<sub>z</sub> = 0,01 m²/s.")
Pp("<b>Hasil penurunan.</b> U ≈ a√(g/h) = 0,030 m/s sehingga S = 7,6; ambang 2,7 baru tercapai bila h &lt; 11 m, jadi luas teraduk "
   "diperkirakan &lt; 5%. g′ = 0,0287 m/s² memberi c = 1,17 m/s, R = 918 km, R<sub>eq</sub> = 226 km. τ = 0,023 N/m² memberi "
   "M<sub>Ek</sub> = 17,7 m²/s dan D<sub>E</sub> = 394 m. T<sub>0</sub> = 3,70 jam (0,30 T(M2)). Prisma pasut A·2a per siklus memberi "
   "Q = 0,67 Sv, sehingga 100 m teratas berganti dalam sekitar 86 hari. Kedalaman dan lebar teluk tidak diprediksi karena diukur dari batimetri.")

# ======================= B2 =======================
H1("B2. Data dan pengolahan")
gm = c["glorys_meta"]
data = [
    ("D1", "Stasiun pasut", f"UHSLC/GESLA stasiun 033 Bitung ({F(P['lat'],3)}° LU; {F(P['lon'],2)}° BT), per jam 2015–2024, kelengkapan {F(P['kelengkapan_pct'],1)}%; diunduh 2026-12-10"),
    ("D2", "Model pasut", "TPXO9-atlas-v5-nc (elevasi dan arus, 15 konstituen, 1/30°) lewat pyTMD 3.1.0; EOT20 (DOI 10.17882/79489) sebagai pembanding; diunduh 2026-12-10"),
    ("D3", "Altimetri", "CMEMS SEALEVEL_GLO_PHY_L4_MY_008_047, harian 2015–2024, 119–124,5° BT; 2° LS–2° LU; diunduh 2026-12-06"),
    ("D4", "Suhu permukaan", f"NASA JPL MUR SST v4.1 (GHRSST L4, 0,01°) lewat ERDDAP jplMURSST41mday dan jplMURSST41 (harian); 2015–2024, {sst['n_bulan']} bulan (tanpa {', '.join(ym(b) for b in sst['bulan_hilang'])}); diunduh 2026-12-10"),
    ("D5", "Klorofil-a", "CMEMS OCEANCOLOUR_GLO_BGC_L4_MY_009_104 (cmems_obs-oc_glo_bgc-plankton_my_l4-multi-4km_P1M), bulanan 2015–2024; diunduh 2026-12-10"),
    ("D6", "Reanalisis laut", f"CMEMS {gm['produk']} versi {gm['versi']}: harian P1D-m 0–500 m dan penampang mulut sampai dasar (diunduh {gm['tanggal_unduh']}); bulanan P1M-m sampai dasar di kotak tengah (diunduh {h['sumber']['glorys_penuh']['tanggal_unduh']})"),
    ("D7", "Angin dan fluks", "ERA5 single levels: u10, v10 tiap 6 jam; ERA5 monthly means ssr, str, slhf, sshf; 0,25°; 2015–2024"),
    ("D8", "Batimetri", "GEBCO_2026, 15 detik busur, DOI 10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa"),
    ("D9", "Profil Argo", "Argo GDAC lewat argopy, kotak 122–127° BT; 2° LS–2° LU, 2016–2022: tidak ada profil di dalam teluk, jadi stratifikasi memakai GLORYS (D6)"),
]
rows = [[Paragraph(a, st["tabb"]), Paragraph(b, st["tabb"]), Paragraph(t, st["tab"])] for a, b, t in data]
tb = Table(rows, colWidths=[0.9 * cm, 2.6 * cm, 13.5 * cm])
tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.3, colors.HexColor("#BBBBBB")),
                        ("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]))
S.append(tb); S.append(Spacer(1, 4))
Pp(f"<b>Kendali mutu pasut.</b> Data Bitung disaring dengan flag GESLA (flag1 dan flag2 = 1). Harmonik stasiun dihitung dengan UTide dan "
   f"dibandingkan dengan TPXO9 pada jendela {P['jendela_tpxo'][0][:10]} sampai {P['jendela_tpxo'][1][:10]} ({F(P['n_jam_tpxo'],0)} jam): korelasi per jam "
   f"{F(P['korelasi'],3)} pada lag {P['lag_maks_jam']} jam, RMSE {F(P['rmse_cm'],1)} cm, RSS delapan konstituen utama {F(P['rss_cm'],2)} cm, rasio amplitudo "
   f"M2 model/stasiun {F(P['rasio_M2'],2)}. EOT20 sebagai pembanding memberi korelasi {F(c['pasut_eot20']['korelasi'],3)} dan RMSE {F(c['pasut_eot20']['rmse_cm'],1)} cm. "
   f"Formzahl stasiun {F(P['F_stasiun'],2)} (campuran condong ganda). Bitung berjarak {F(P['jarak_km'],0)} km dari tengah teluk; tidak ada stasiun terbuka "
   "di dalam teluk, jadi stasiun hanya dipakai menguji model, sedangkan pasut di dalam teluk diambil dari TPXO9.")
Pp("<b>Pengolahan.</b> Arus M2 TPXO9 digabung dengan GEBCO pada grid yang sama. N² dan MLD dari profil GLORYS bulanan sampai dasar "
   f"({F(h['strat']['kedalaman_profil_maks_m'],0)} m); MLD memakai Δσ<sub>θ</sub> = 0,03 kg/m³ terhadap 10 m. Transpor dihitung pada penampang 123,0° BT, "
   "dipisah menjadi masuk dan keluar per lapisan. SST dirata-ratakan per wilayah (median) dan dibandingkan dengan Laut Maluku; ambang stres "
   "panas = rata-rata bulan terpanas (MMM) + 1 °C. Budget panas lapisan campuran dT/dt = Q<sub>net</sub>/(ρc<sub>p</sub>h) dengan h = MLD GLORYS "
   "dibandingkan dengan laju perubahan SST MUR.")

# ======================= B3 =======================
H1("B3. Hitungan")
Pp("Hitungan wajib kartu kasus adalah nomor 1–5; nomor 6 sampai 8 adalah pelengkap.")
hu, stt, R_, ek, fl = h["hu3"], h["strat"], h["R"], h["ekman"], h["flush"]
ar = c["arus"]
B3 = [
    ("1. h/U³ di seluruh teluk", "S = log<sub>10</sub>(h/U³), U = amplitudo arus M2 TPXO9, h dari GEBCO.",
     f"Seluruh domain: median S = {F(hu['S_spring_median'],1)}, terendah {F(hu['S_spring_min'],1)}, luas teraduk {F(100*hu['frac_teraduk_spring'],1)}%. "
     f"Badan teluk barat 123° BT: U median {F(PT['U_median_ms'],4)} m/s, S median {F(PT['S_median'],1)}, terendah {F(PT['S_min'],1)} di mulut "
     f"({F(PT['titik_S_min']['h_m'],0)} m). Dengan arus maksimum 29,53 hari pun luas teraduk {F(100*hu['frac_teraduk_Umax'],2)}%."),
    ("2. N² dan MLD musiman", "N² = −(g/ρ)∂ρ/∂z; MLD dari Δσ<sub>θ</sub> = 0,03 kg/m³.",
     f"MLD {F(stt['mld_min_m'],0)}–{F(stt['mld_maks_m'],1)} m (tipis {BULAN[stt['bulan_mld_min']]}, tebal {BULAN[stt['bulan_mld_maks']]}); termoklin ≈ "
     f"{F(stt['termoklin_rata2_m'],0)} m; N² maksimum {SCI(stt['N2_maks_rata2_s2'],1)} s<super>-2</super>."),
    ("3. R di 0,5° LS vs lebar", "R = c/|f|, R<sub>eq</sub> = √(c/β); c = eigen mode-1 dari profil N² GLORYS sampai dasar (scripts/hitung_R_mode1.py).",
     f"c = {F(R_['c_ms'],2)} m/s; R = {F(R_['R_km'],0)} km; R<sub>eq</sub> = {F(R_['R_eq_km'],0)} km; lebar {F(R_['lebar_median_km'],0)} km, jadi R ≈ "
     f"{F(R_['rasio_R_lebar'],1)} kali lebar teluk."),
    ("4. Ekman dan w<sub>E</sub>", "τ = ρ<sub>a</sub>C<sub>D</sub>|U|U dari ERA5; M = τ/(ρ<sub>0</sub>f); w<sub>E</sub> = curl(τ/f)/ρ<sub>0</sub>.",
     f"τ musiman maksimum {F(ek['tau_maks_musim_Nm2'],3)} N/m² ({ek['musim_tau_maks']}); M = {F(ek['M_05_m2s'],1)} m²/s di 0,5° vs {F(ek['M_8_m2s'],2)} m²/s di 8°; "
     f"D<sub>E</sub> ≈ {F(ek['DE_05_m'],0)} m; w<sub>E</sub> median {F(ek['wE_median_m_hari'],2)} m/hari, tetapi |w<sub>E</sub>| p90 {F(ek['wE_p90_abs_m_hari'],0)} m/hari karena f → 0."),
    ("5. Arus residu dan sirkulasi musiman", "Rata-rata vektor arus permukaan GLORYS (sub-pasut) per musim, kotak tengah teluk.",
     "Laju rata-rata musiman: " + "; ".join(f"{m} {F(100*ar[m]['laju_rata2_ms'],1)} cm/s" for m in ["DJF", "MAM", "JJA", "SON"]) +
     f". Median laju harian {F(100*c['kotak']['laju_harian_median_ms'],1)} cm/s. Penampang mulut: masuk {F(c['flush']['seluruh|tahunan']['Q_masuk_Sv'],2)} Sv, "
     f"keluar {F(c['flush']['seluruh|tahunan']['Q_keluar_Sv'],2)} Sv; 200 m teratas netto masuk {F(-c['netto_tahunan']['atas200_maks_Sv'],2)}–"
     f"{F(-c['netto_tahunan']['atas200_min_Sv'],2)} Sv tiap tahun, lapisan bawah netto keluar {F(c['netto_tahunan']['bawah200_rata2_Sv'],2)} Sv."),
    ("6. Periode alami teluk", "T<sub>0</sub> = 4l/√(gh) dari panjang dan kedalaman rata-rata GEBCO.",
     f"T<sub>0</sub> = {F(T0,1)} jam = {F(T0_rasio,2)} T(M2): teluk tidak beresonansi."),
    ("7. Waktu ganti air", "T = V/Q<sub>masuk</sub>; V dari GEBCO, Q dari GLORYS di 123,0° BT.",
     f"0–100 m: {F(fl['T_0_100m_hari'],0)} hari (musiman {F(c['flush']['0-100m|min']['T_hari'],0)}–{F(c['flush']['0-100m|maks']['T_hari'],0)} hari); "
     f"seluruh kolom: {F(fl['T_seluruh_hari'],0)} hari. Batas bawah, karena pusaran ikut terhitung."),
    ("8. Fluks dan budget panas", "Q<sub>net</sub> = ssr + str + slhf + sshf (ERA5); dT/dt = Q<sub>net</sub>/(ρc<sub>p</sub>h).",
     f"Q<sub>net</sub> rata-rata {F(f['Qnet_rata2_Wm2'],1)} W/m² ke laut (terbesar {BULAN[f['Qnet_bulan_maks']]}, terkecil {BULAN[f['Qnet_bulan_min']]}). Bila semuanya "
     f"tertahan, lapisan campuran memanas {F(bud['dTdt_fluks_rata2_C_bln'],2)} °C/bulan, padahal SST hanya berubah {F(bud['dTdt_teramati_rata2_abs_C_bln'],2)} °C/bulan "
     f"(korelasi {F(bud['korelasi_teramati_vs_fluks'],2)}, n = {bud['n_bulan']}). Sisanya, {F(bud['sisa_laut_rata2_C_bln'],2)} °C/bulan, dibuang oleh adveksi dan pengadukan."),
]
rows = [[Paragraph("Hitungan", st["tabb"]), Paragraph("Rumus dan masukan", st["tabb"]), Paragraph("Hasil", st["tabb"])]]
rows += [[Paragraph(a, st["tabb"]), Paragraph(b, st["tab"]), Paragraph(t, st["tab"])] for a, b, t in B3]
tb = Table(rows, colWidths=[2.9 * cm, 5.0 * cm, 9.1 * cm], repeatRows=1)
tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.3, colors.HexColor("#BBBBBB")),
                        ("LINEBELOW", (0, 0), (-1, 0), 0.8, colors.black), ("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.8)]))
S.append(tb)

# ======================= B4 =======================
H1("B4. Analisis")
H2("(a) Prediksi dibanding hasil")
Pp(f"Perbandingan lengkap ada di panel 4 dashboard. Waktu ganti 100 m teratas diprediksi 86 hari dan hasilnya {F(fl['T_0_100m_hari'],0)} hari. "
   f"S diprediksi 7,6 dan hasilnya {F(hu['S_spring_median'],1)}: arus pasut nyata lebih kecil daripada rumus gelombang progresif (lihat d). "
   f"Sebagian besar selisih lain berasal dari satu asumsi: lapisan atas 50 m dengan N² ≈ 1×10<super>-4</super> s<super>-2</super>, padahal MLD hanya "
   f"{F(stt['mld_min_m'],0)}–{F(stt['mld_maks_m'],0)} m dan N² maksimum {SCI(stt['N2_maks_rata2_s2'],1)} s<super>-2</super>. Karena c bergantung pada stratifikasi, "
   f"c meleset dua kali (1,17 vs {F(R_['c_ms'],2)} m/s) dan R ikut meleset (918 vs {F(R_['R_km'],0)} km). Transpor Ekman ditebak dua kali terlalu besar karena "
   f"angin nyata hanya {F(c['angin']['rata2_ms'],1)} m/s. Aliran masuk ditebak 0,67 Sv dari prisma pasut, padahal GLORYS memberi "
   f"{F(c['flush']['seluruh|tahunan']['Q_masuk_Sv'],2)} Sv. Arah arus DJF diprediksi ke barat, hasilnya ke timur (u = {F(100*ar['DJF']['u_rata2_ms'],1)} cm/s).")
H2("(b) Penggerak dan putusan klaim: benar sebagian")
Pp(f"<b>“Tenang”</b> didukung penuh: tidak ada sel yang teraduk pasut, dan angin harian rata-rata hanya {F(c['angin']['rata2_ms'],1)} m/s. "
   f"<b>“Hampir tidak berganti”</b> tidak didukung: 100 m teratas berganti dalam {F(fl['T_0_100m_hari'],0)} hari dan seluruh kolom dalam {F(fl['T_seluruh_hari'],0)} hari, "
   f"digerakkan sirkulasi dua lapis di mulut, bukan pasut atau angin. <b>“Rawan pemanasan”</b> didukung sebagian: permukaan teluk rata-rata "
   f"{F(sst['teluk_rata2_C'],2)} °C, {F(sst['selisih_rata2_C'],2)} °C lebih hangat daripada Laut Maluku pada {F(100*sst['frac_bulan_teluk_lebih_hangat'],0)}% bulan, "
   f"tetapi rata-rata bulanan tertinggi {F(sst['teluk_maks_C'],2)} °C ({ym(sst['teluk_maks_bulan'])}) dan suhu harian tertinggi {F(sst['harian']['teluk_maks_harian_C'],2)} °C "
   f"tidak pernah melewati ambang {F(sst['ambang_C'],2)} °C (MMM {F(sst['mmm_C'],2)} + 1). Hanya di sekitar Togean suhu harian sempat {F(sst['harian']['togean_maks_harian_C'],2)} °C, di atas ambang, jadi risiko panas bersifat lokal dan singkat. "
   f"Budget panas menunjukkan mengapa: laut membuang hampir semua panas yang masuk. Pada bulan angin lemah ({F(kom['lemah']['angin_ms'],1)} m/s) penguapan berkurang, "
   f"Q<sub>net</sub> naik {F(kom['lemah']['Qnet_anom_Wm2'],1)} W/m² dan SST {F(kom['lemah']['SST_anom_C'],2)} °C di atas normal; pada angin kuat SST {F(kom['kuat']['SST_anom_C'],2)} °C. "
   f"<b>“Pencemaran”</b> tidak dapat diuji karena tidak ada data kualitas air; klorofil-a hanya menunjukkan kesuburan ({F(chl['teluk_tengah_median_mgm3'],2)} mg/m³ "
   f"di tengah, {F(chl['teluk_pesisir_median_mgm3'],2)} mg/m³ di pesisir, {F(chl['pembanding_median_mgm3'],2)} mg/m³ di Laut Maluku).")

H2("(c) Analisis kunci: Teluk Tomini dibanding teluk dangkal berpasut kuat")
Pp(f"Kolom Tomini dari data; kolom pembanding adalah contoh khas yang dipilih, bukan lokasi tertentu ({B4['asumsi_dangkal']}). "
   f"Keduanya dihitung dengan rumus yang sama oleh scripts/buat_data_dashboard.py; a Tomini = M2 + S2 Bitung = {F(tm['a_spring_m'],2)} m.")
rr = [("", "Teluk Tomini (data)", "Teluk dangkal (contoh)"),
      ("h; U (M2)", f"{F(tm['h_m'],0)} m; {F(tm['U_ms'],4)} m/s", f"{F(dg['h_m'],0)} m; {F(dg['U_ms'],1)} m/s"),
      ("log<sub>10</sub>(h/U³)", f"{F(tm['S'],1)}, berlapis", f"{F(dg['S'],1)}, teraduk"),
      ("prisma pasut 2a/h per siklus", f"{F(tm['prisma_per_siklus_pct'],2)}% volume", f"{F(dg['prisma_per_siklus_pct'],0)}% volume"),
      ("waktu ganti oleh prisma saja", f"{F(tm['T_prisma_hari'],0)} hari (teramati {F(tm['T_ganti_teramati_hari'],0)} hari)", f"{F(dg['T_prisma_hari'],1)} hari"),
      ("f; periode inersia", f"{SCI(tm['f_s'])} s<super>-1</super>; {F(tm['inersia_hari'],0)} hari", f"{SCI(dg['f_s'])} s<super>-1</super>; {F(dg['inersia_hari'],1)} hari"),
      ("R = c/f; R/lebar", f"{F(tm['R_km'],0)} km; {F(tm['R_per_lebar'],1)}×", f"{F(dg['R_km'],0)} km; {F(dg['R_per_lebar'],1)}×"),
      ("M<sub>Ek</sub> = τ/(ρ<sub>0</sub>f)", f"{F(tm['M_Ek_m2s'],1)} m²/s", f"{F(dg['M_Ek_m2s'],2)} m²/s")]
rows = [[Paragraph(a, st["tabb"] if i == 0 else st["tab"]), Paragraph(b, st["tabb"] if i == 0 else st["tab"]), Paragraph(t, st["tabb"] if i == 0 else st["tab"])]
        for i, (a, b, t) in enumerate(rr)]
tb = Table(rows, colWidths=[5.0 * cm, 6.4 * cm, 5.6 * cm])
tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.3, colors.HexColor("#BBBBBB")),
                        ("LINEBELOW", (0, 0), (-1, 0), 0.8, colors.black), ("TOPPADDING", (0, 0), (-1, -1), 1.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]))
S.append(KeepTogether([tb, Spacer(1, 4)]))
Pp(f"<b>Proses yang tetap menukar air.</b> Di teluk dangkal, pasut mengaduk kolom sampai dasar dan satu siklus saja memindahkan sekitar "
   f"{F(dg['prisma_per_siklus_pct'],0)}% volume, sehingga air berganti dalam hitungan hari. Di Tomini prisma pasut hanya {F(tm['prisma_per_siklus_pct'],2)}% volume per siklus "
   f"(sekitar {F(B4['Q_prisma_Sv'],2)} Sv); bila hanya itu, air baru berganti setelah {F(tm['T_prisma_hari'],0)} hari. Kenyataannya seluruh kolom berganti dalam "
   f"{F(tm['T_ganti_teramati_hari'],0)} hari karena sirkulasi dua lapis di mulut membawa {F(B4['Q_masuk_Sv'],2)} Sv: lapisan atas masuk, lapisan dalam keluar. "
   "Penukar kedua adalah adveksi dan pengadukan dari bawah termoklin, yang terlihat sebagai sisa budget panas.")
Pp(f"<b>Mengapa pendekatan Coriolis biasa harus hati-hati.</b> Pada 0,5° LS, f {F(c['fisika']['rasio_f_8_05'],0)} kali lebih kecil daripada di 8°. "
   f"R menjadi {F(tm['R_km'],0)} km, {F(tm['R_per_lebar'],0)} kali lebar teluk, sehingga tidak ada arus pantai terperangkap atau keseimbangan geostrofik seperti di teluk "
   f"lintang menengah (di contoh 8°, R hanya {F(dg['R_km'],0)} km). Periode inersia {F(tm['inersia_hari'],0)} hari melebihi satu musim, dan M<sub>Ek</sub> membengkak "
   f"menjadi {F(tm['M_Ek_m2s'],1)} m²/s dengan D<sub>E</sub> {F(ek['DE_05_m'],0)} m, jauh melebihi MLD. Angka-angka itu tanda rumus bidang-f tidak berlaku, bukan arus "
   f"sungguhan; skala yang dipakai adalah radius ekuator √(c/β) = {F(R_['R_eq_km'],0)} km dan sirkulasi dari GLORYS.")
H2("(d) Tempat teori sederhana gagal")
Pp(f"Rumus gelombang progresif U ≈ a√(g/h) dengan a = {F(gp['a_m'],2)} m (M2 Bitung) memberi U median {F(gp['U_median_ms'],3)} m/s, S median {F(gp['S_median'],1)} "
   f"dan {F(100*gp['frac_teraduk'],1)}% luas teraduk (h &lt; {F(gp['h_ambang_m'],0)} m). Arus TPXO9 memberi U median {F(PT['U_median_ms'],4)} m/s, S median "
   f"{F(PT['S_median'],1)} dan nol persen. Rumus itu menganggap pasut merambat bebas ke dalam teluk, padahal teluk tidak beresonansi "
   f"(T<sub>0</sub>/T(M2) = {F(T0_rasio,2)}) dan arus pasutnya kecil.")

# ======================= B5 =======================
H1("B5. Rekomendasi dan keterbatasan")
Pp(f"<b>Untuk pembudidaya.</b> Airnya tenang tetapi tidak diam; penggantinya sirkulasi lewat mulut teluk. Masa angin lemah ≥ 7 hari paling sering "
   f"pada {BULAN[c['angin']['top1']]} dan {BULAN[c['angin']['top2']]} ({ek['n_kejadian_angin_lemah']} kejadian dalam {ek['n_tahun']} tahun). {BULAN[c['angin']['top2']]} paling rawan "
   f"karena arus permukaan terlemah ({F(100*ar['MAM']['laju_rata2_ms'],1)} cm/s, MAM) dan pergantian 0–50 m paling lambat ({F(c['flush']['0-50m|MAM']['T_hari'],0)} hari); "
   f"{BULAN[f['bulan_dTdt_maks']]} membawa pemanasan atmosfer tercepat ({F(f['dTdt_maks_C_per_minggu'],2)} °C per minggu bila tidak dibuang). "
   "Karena pasut tidak mengaduk di mana pun, lokasi keramba tidak bisa dipilih dari peta h/U³: pilih sisi pulau yang terbuka ke sirkulasi teluk, "
   "hindari teluk kecil tertutup, dan pada bulan rawan kurangi kepadatan dan pakan serta ukur suhu dan oksigen tiap hari.")
for t in [f"Stasiun pasut terdekat {F(P['jarak_km'],0)} km di luar teluk; validasi TPXO9 hanya untuk jendela {F(P['n_jam_tpxo'],0)} jam.",
          "Sel TPXO9 (≈ 3,7 km) lebih kasar daripada selat Togean, jadi arus di sana mungkin diremehkan; nol persen teraduk adalah batas bawah.",
          "N² dan MLD dari GLORYS belum divalidasi; tidak ada profil Argo di dalam teluk.",
          "Waktu ganti air adalah batas bawah karena pusaran ikut terhitung di penampang.",
          f"Klimatologi SST memakai 2015–2024 (MUR mulai 2002); {', '.join(ym(b) for b in sst['bulan_hilang'])} kosong. Budget panas mengabaikan penetrasi radiasi di bawah MLD.",
          "Oksigen terlarut tidak dianalisis, jadi rantai angin lemah sampai kematian ikan belum tertutup."]:
    LI(t)
Pp("<b>Pengukuran lapangan yang diperlukan.</b> CTD dan oksigen terlarut di keramba Togean minimal bulanan (lebih rapat April dan November); "
   "ADCP di satu selat Togean untuk menguji arus TPXO9; pencatat suhu bertingkat di kedalaman keramba.")
Pp("<i>Semua angka hasil di ringkasan ini dibuat oleh scripts/buat_ringkasan_pdf.py dari file di data/derived/ pada versi v1.0-final.</i>")


def nomor(canvas, doc):
    canvas.setFont("Serif", 9)
    canvas.drawCentredString(A4[0] / 2, 1.1 * cm, str(doc.page))


out = os.path.join(AKAR, "Ringkasan_Teknis_Kelompok15_Teluk_Tomini.pdf")
SimpleDocTemplate(out, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=1.8 * cm, bottomMargin=1.8 * cm,
                  title="Ringkasan Teknis Kelompok 15: Teluk Tomini", author="Kelompok 15 OSPAN").build(S, onFirstPage=nomor, onLaterPages=nomor)
print("ditulis:", out)
