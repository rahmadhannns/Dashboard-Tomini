/* Dashboard Teluk Tomini (Kelompok 15). Semua angka dibaca dari data/derived/ di repositori. */
const N = window.NARR || {};
/* repo dikenali otomatis dari alamat GitHub Pages (namaakun.github.io/namarepo/); kalau tidak, pakai N.repo */
(() => { const h = location.hostname, seg = location.pathname.split("/").filter(Boolean);
  if (h.endsWith(".github.io") && seg.length && seg[0] !== "docs") N.repo = `${h.split(".")[0]}/${seg[0]}`; })();
const BASES = ["../data/derived/", `https://raw.githubusercontent.com/${N.repo}/main/data/derived/`];
const CACHE = {};
let BASE_OK = null;
const imgURL = n => (BASE_OK || BASES[0]) + "dashboard/" + n;
const loadImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function getText(rel) {
  if (rel in CACHE) return CACHE[rel];
  for (const b of BASES) {
    try { const r = await fetch(b + rel, {cache: "no-cache"}); if (r.ok) { BASE_OK = BASE_OK || b; CACHE[rel] = await r.text(); return CACHE[rel]; } } catch (e) {}
  }
  CACHE[rel] = null; return null;
}
const JS = {}, CS = {};
async function json(rel) { if (rel in JS) return JS[rel]; const t = await getText(rel); try { JS[rel] = t ? JSON.parse(t) : null; } catch (e) { JS[rel] = null; } return JS[rel]; }
async function csv(rel) {
  if (rel in CS) return CS[rel]; const t = await getText(rel);
  CS[rel] = t ? Papa.parse(t.trim(), {header: true, dynamicTyping: true, skipEmptyLines: true}).data : null; return CS[rel];
}
const dash = n => json("dashboard/" + n), b3 = n => (n.endsWith(".json") ? json : csv)("B3_hitungan/" + n);
const d4 = n => (n.endsWith(".json") ? json : csv)("D4_D5_D9_stratifikasi/" + n);
const d7 = n => (n.endsWith(".json") ? json : csv)("D7_fluks_panas/" + n);

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, a = {}, ...kids) => { const e = document.createElement(t); Object.assign(e, a);
  for (const h of kids) { if (h == null || h === "") continue; if (h instanceof Node) e.appendChild(h); else e.insertAdjacentHTML("beforeend", h); } return e; };
const pick = (o, p) => p.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);
const BULAN = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BLN3 = ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MUSIM = {DJF: "Desember–Februari", MAM: "Maret–Mei", JJA: "Juni–Agustus", SON: "September–November"};
const MUSIM_BULAN = m => (m === 12 || m <= 2) ? "DJF" : m <= 5 ? "MAM" : m <= 8 ? "JJA" : "SON";
const NA = '<span class="na">menunggu hasil notebook</span>';
const COL = {deep: "#0B2545", deep2: "#13315C", lagoon: "#12A397", amber: "#E39B2D", red: "#C2433D", muted: "#5B6E7C"};
function fmt(v, d = 1) {
  if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) return "–";
  if (typeof v !== "number") return String(v);
  return v.toLocaleString("id-ID", {minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: Math.abs(v) >= 10000});
}
function sci(v) { if (typeof v !== "number" || !isFinite(v)) return "–"; const e = Math.floor(Math.log10(Math.abs(v))); return `${fmt(v / 10 ** e, 1)}×10<sup>${e}</sup>`; }
let CTX = {c: {}, h: {}, d: {}, f: {}};
/* templat {op:path:desimal}; op = pct | abs | bulan | musim | sci */
function tpl(s) {
  return s.replace(/\{(?:(pct|abs|bulan|musim|sci|ym|opt):)?([\w.|\-]+)(?::(\d))?\}/g, (m, op, p, d) => {
    let v = pick(CTX, p);
    if (v === undefined || v === null) return op === "opt" ? "" : /^[hdf]\./.test(p) ? NA : "–";
    if (op === "abs" && typeof v === "number") v = Math.abs(v);
    if (op === "pct") return fmt(v * 100, d ? +d : 0) + "%";
    if (op === "bulan") return BULAN[v] || v;
    if (op === "musim") return MUSIM[v] || v;
    if (op === "sci") return sci(v);
    if (op === "ym") return `${BULAN[+String(v).slice(5, 7)] || ""} ${String(v).slice(0, 4)}`;
    return fmt(v, d === undefined ? 1 : +d);
  });
}
const PL = {displaylogo: false, responsive: true, modeBarButtonsToRemove: ["lasso2d", "select2d", "autoScale2d"]};
const LAY = (o = {}) => Object.assign({margin: {l: 58, r: 20, t: 12, b: 42}, font: {family: "IBM Plex Sans, system-ui, sans-serif", size: 12.5, color: "#12212E"},
  paper_bgcolor: "#fff", plot_bgcolor: "#fff", legend: {orientation: "h", y: -0.22}, hovermode: "x unified", hoverlabel: {font: {family: "IBM Plex Sans"}}}, o);
const AX = (o = {}) => Object.assign({gridcolor: "#E6EDF1", zerolinecolor: "#B9C8D2", linecolor: "#B9C8D2"}, o);

/* ---------- navigasi ---------- */
const ORDER = ["ringkasan", "peta", "stasiun", "prediksi", "klaim", "kalkulator", "skenario", "metode"];
$$("#tabs button, .brand").forEach(b => b.addEventListener("click", e => { e.preventDefault(); showTab(b.dataset.p); }));
document.addEventListener("keydown", e => {
  if (e.target.matches("input, select, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = +e.key; if (k >= 1 && k <= 8) showTab(ORDER[k - 1]);
});
const B_PETA = [[-1.6, 119.6], [1.6, 125.4]], B_ST = [[-1.8, 119.4], [1.9, 125.6]], MAXB = [[-3.8, 117.5], [3.8, 127.5]];
function showTab(p) {
  $$("#tabs button").forEach(x => x.classList.toggle("on", x.dataset.p === p));
  $$(".panel").forEach(x => x.classList.toggle("on", x.id === p));
  if (p === "peta" && MAP) setTimeout(() => { MAP.invalidateSize(); MAP.setMinZoom(Math.ceil(MAP.getBoundsZoom(MAXB, true) * 4) / 4); if (!MAP._fit) { MAP.fitBounds(B_PETA); MAP._fit = true; } }, 40);
  if (p === "stasiun" && MAP2) setTimeout(() => { MAP2.invalidateSize(); if (!MAP2._fit) { MAP2.fitBounds(B_ST); MAP2._fit = true; } }, 40);
  setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
  history.replaceState(null, "", "#" + p); window.scrollTo({top: 0});
}
function segment(box, items, onPick, init) {
  box.innerHTML = "";
  items.forEach(([v, lab]) => { const b = el("button", {textContent: lab}); b.dataset.v = v; b.onclick = () => { [...box.children].forEach(x => x.classList.toggle("on", x === b)); onPick(v); }; box.appendChild(b); });
  const first = [...box.children].find(b => b.dataset.v === String(init)) || box.children[0]; first?.click();
}

/* ---------- warna ---------- */
const CM = {
  deep: ["#EAF5F7", "#B9DFE7", "#7FBCD3", "#4A8FBE", "#2A63A0", "#1A3F7C", "#0B2545"],
  viridis: ["#440154", "#414487", "#2a788e", "#22a884", "#7ad151", "#fde725"],
  rdbu: ["#053061", "#2166ac", "#4393c3", "#92c5de", "#d1e5f0", "#f7f7f7", "#fddbc7", "#f4a582", "#d6604d", "#b2182b", "#67001f"],
  mix: ["#a50026", "#d73027", "#f46d43", "#fdae61", "#fee090", "#e0f3f8", "#abd9e9", "#74add1", "#4575b4", "#313695"],
  thermal: ["#313695", "#4575b4", "#74add1", "#abd9e9", "#fee090", "#fdae61", "#f46d43", "#d73027", "#a50026"],
  heat: ["#E3ECF1", "#fdd49e", "#fc8d59", "#d7301f", "#7f0000"],
  chl: ["#0b1d51", "#1f4e8c", "#2a8a9e", "#57b884", "#b6dc6a", "#f7ec6a"],
};
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function cmap(name) {
  const st = CM[name].map(hex2rgb), n = st.length - 1;
  return t => { if (!isFinite(t)) return null; t = Math.max(0, Math.min(1, t)); const i = Math.min(Math.floor(t * n), n - 1), f = t * n - i;
    return st[i].map((c, k) => Math.round(c + f * (st[i + 1][k] - c))); };
}

/* ---------- grid ---------- */
function longToGrid(rows, lonK, latK, valK, tK = null) {
  const r4 = x => Math.round(x * 1e4) / 1e4;
  const lons = [...new Set(rows.map(r => r4(r[lonK])))].sort((a, b) => a - b);
  const lats = [...new Set(rows.map(r => r4(r[latK])))].sort((a, b) => a - b);
  const times = tK ? [...new Set(rows.map(r => r[tK]))].sort((a, b) => a - b) : [0];
  const li = new Map(lons.map((v, i) => [v, i])), la = new Map(lats.map((v, i) => [v, i])), ti = new Map(times.map((v, i) => [v, i]));
  const keys = Array.isArray(valK) ? valK : [valK];
  const Z = {}; keys.forEach(k => Z[k] = times.map(() => lats.map(() => new Array(lons.length).fill(null))));
  for (const r of rows) {
    const i = li.get(r4(r[lonK])), j = la.get(r4(r[latK])), t = tK ? ti.get(r[tK]) : 0;
    keys.forEach(k => { const v = r[k]; Z[k][t][j][i] = (typeof v === "number" && isFinite(v)) ? v : null; });
  }
  return {lon: lons, lat: lats, times, Z};
}
function gridImage(lon, lat, Z, vmin, vmax, name, opacity) {
  const nx = lon.length, ny = lat.length, cv = document.createElement("canvas"); cv.width = nx; cv.height = ny;
  const ctx = cv.getContext("2d"), im = ctx.createImageData(nx, ny), f = cmap(name);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const v = Z[j][i], k = ((ny - 1 - j) * nx + i) * 4;
    const c = v == null ? null : f((v - vmin) / (vmax - vmin));
    if (c) { im.data[k] = c[0]; im.data[k + 1] = c[1]; im.data[k + 2] = c[2]; im.data[k + 3] = 255; }
  }
  ctx.putImageData(im, 0, 0);
  const dx = (lon[nx - 1] - lon[0]) / Math.max(nx - 1, 1), dy = (lat[ny - 1] - lat[0]) / Math.max(ny - 1, 1);
  return L.imageOverlay(cv.toDataURL(), [[lat[0] - dy / 2, lon[0] - dx / 2], [lat[ny - 1] + dy / 2, lon[nx - 1] + dx / 2]], {opacity});
}
function nearest(arr, x) { let lo = 0, hi = arr.length - 1; if (x <= arr[0]) return 0; if (x >= arr[hi]) return hi;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (arr[m] > x) hi = m; else lo = m; } return (x - arr[lo] < arr[hi] - x) ? lo : hi; }
function sample(d, key, ti, lon, lat, tol = 0.15) {
  if (!d) return null; const i = nearest(d.lon, lon), j = nearest(d.lat, lat);
  if (Math.abs(d.lon[i] - lon) > tol || Math.abs(d.lat[j] - lat) > tol) return null;
  const v = d.Z[key]?.[ti]?.[j]?.[i]; return v == null ? null : v;
}
/* ---------- peta dasar sendiri dari GEBCO (tanpa layanan ubin luar, jadi tanpa API key) ---------- */
const PLACES = [
  {t: "Gorontalo", y: 0.54, x: 123.06, k: "kota"}, {t: "Poso", y: -1.40, x: 120.75, k: "kota"}, {t: "Ampana", y: -0.87, x: 121.58, k: "kota"},
  {t: "Luwuk", y: -0.95, x: 122.79, k: "kota"}, {t: "Parigi", y: -0.80, x: 120.18, k: "kota"}, {t: "Bitung", y: 1.44, x: 125.19, k: "kota"},
  {t: "Teluk Tomini", y: -0.38, x: 120.95, k: "air"}, {t: "Kepulauan Togean", y: -0.12, x: 122.0, k: "pulau"},
  {t: "Laut Maluku", y: 0.15, x: 125.0, hy: -0.1, hx: 124.2, k: "air"}, {t: "Laut Sulawesi", y: 1.75, x: 121.4, k: "air"},
];
let PD = null;
async function basemap(map, labels = true) {
  PD = PD || await dash("peta_dasar.json");
  const pane = (n, z) => { const p = map.createPane(n); p.style.zIndex = z; p.style.pointerEvents = "none"; };
  pane("isobat", 250); pane("darat", 420); pane("flow", 430); pane("lbl", 650);
  map.createPane("pts").style.zIndex = 640;
  if (PD) {
    L.imageOverlay(imgURL("isobat.png"), PD.isobat, {pane: "isobat", opacity: .9, interactive: false}).addTo(map);
    L.imageOverlay(imgURL("darat.png"), PD.darat, {pane: "darat", interactive: false}).addTo(map);
    map.attributionControl?.setPrefix(false).addAttribution("Peta dasar: GEBCO_2026, GLOBE");
  }
  L.polyline([[0, 118], [0, 127]], {pane: "lbl", color: COL.amber, weight: 1.6, dashArray: "3 7", interactive: false}).addTo(map);
  if (labels) {
    L.marker([0, 119.72], {pane: "lbl", interactive: false, icon: L.divIcon({className: "", iconSize: [0, 0], html: '<span class="mlab eq">ekuator 0°</span>'})}).addTo(map);
    PLACES.forEach(p => L.marker([p.y, p.x], {pane: "lbl", interactive: false, keyboard: false,
      icon: L.divIcon({className: "", iconSize: [0, 0], html: `<span class="mlab ${p.k}">${p.k === "kota" ? "<i></i>" : ""}${p.t}</span>`})}).addTo(map));
  }
  L.control.scale({imperial: false}).addTo(map);
}

/* ---------- arus beranimasi: partikel mengikuti medan arus GLORYS ---------- */
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ANIMS = new Set();
(function loop() { for (const a of ANIMS) a.frame(); requestAnimationFrame(loop); })();
const ARAH = ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"];
const arah = (u, v) => ARAH[Math.round(((Math.atan2(u, v) * 180 / Math.PI + 360) % 360) / 45) % 8];
function uvAt(g, x, y) {
  if (!g) return null;
  const {lon, lat, U, V} = g, nx = lon.length, ny = lat.length;
  const fi = (x - lon[0]) / (lon[nx - 1] - lon[0]) * (nx - 1), fj = (y - lat[0]) / (lat[ny - 1] - lat[0]) * (ny - 1);
  const i = Math.floor(fi), j = Math.floor(fj); if (!(i >= 0 && j >= 0 && i < nx - 1 && j < ny - 1)) return null;
  const a = fi - i, b = fj - j; let u = 0, v = 0;
  for (const [jj, ii, w] of [[j, i, (1 - a) * (1 - b)], [j, i + 1, a * (1 - b)], [j + 1, i, (1 - a) * b], [j + 1, i + 1, a * b]]) {
    const uu = U[jj][ii], vv = V[jj][ii]; if (uu == null || vv == null) return null; u += w * uu; v += w * vv;
  }
  return [u, v];
}
class FlowAnim {
  constructor(cv, o) { this.cv = cv; this.ctx = cv.getContext("2d"); this.P = []; this.on = false; this.paused = false;
    Object.assign(this, {fade: .92, width: 1.3, dens: 220, colors: ["rgba(255,255,255,.45)", "rgba(255,255,255,.65)", "rgba(255,255,255,.85)", "#fff"]}, o); ANIMS.add(this); }
  setField(g) { this.g = g; this.reset(); }
  /* proj: (bujur, lintang) -> [x, y] piksel CSS; dpp: derajat per piksel; 0,15 m/s bergerak ±0,9 piksel per bingkai */
  setView(proj, bbox, dpp, w, h) { Object.assign(this, {proj, bbox, w, h}); this.dt = dpp * 111e3 / 0.15 * 0.9; this.reset(); }
  seed(p) {
    const [W, S, E, N] = this.bbox;
    for (let k = 0; k < 40; k++) { const x = W + Math.random() * (E - W), y = S + Math.random() * (N - S);
      if (uvAt(this.g, x, y)) { p.x = x; p.y = y; p.age = 0; p.max = 50 + Math.random() * 90; return p; } }
    p.x = NaN; p.age = 0; p.max = 10; return p;
  }
  clear() { const c = this.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.restore(); }
  reset() {
    if (!this.g || !this.proj || !this.w) return;
    const n = Math.min(3400, Math.round(this.w * this.h / this.dens));
    this.P = Array.from({length: n}, () => this.seed({})); this.P.forEach(p => p.age = Math.floor(Math.random() * p.max));
    this.clear(); if (REDUCE) this.still();
  }
  move(p, uv) { return [p.x + uv[0] * this.dt / (111320 * Math.cos(p.y * Math.PI / 180)), p.y + uv[1] * this.dt / 110540]; }
  bucket(uv) { const s = Math.hypot(uv[0], uv[1]); return s < 0.04 ? 0 : s < 0.08 ? 1 : s < 0.15 ? 2 : 3; }
  frame() {
    if (REDUCE || !this.on || this.paused || !this.g || !this.proj || this.cv.offsetParent === null) return;
    const c = this.ctx;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "destination-in"; c.fillStyle = `rgba(0,0,0,${this.fade})`; c.fillRect(0, 0, this.cv.width, this.cv.height); c.restore();
    c.globalCompositeOperation = "source-over"; c.lineWidth = this.width; c.lineCap = "round";
    const paths = this.colors.map(() => new Path2D());
    for (const p of this.P) {
      if (p.age++ > p.max || !isFinite(p.x)) { this.seed(p); continue; }
      const uv = uvAt(this.g, p.x, p.y); if (!uv) { this.seed(p); continue; }
      const [nx, ny] = this.move(p, uv), a = this.proj(p.x, p.y), b = this.proj(nx, ny), pa = paths[this.bucket(uv)];
      pa.moveTo(a[0], a[1]); pa.lineTo(b[0], b[1]); p.x = nx; p.y = ny;
    }
    paths.forEach((pa, k) => { c.strokeStyle = this.colors[k]; c.stroke(pa); });
  }
  still() { /* gerak dikurangi (pengaturan sistem): garis arus diam */
    const c = this.ctx; c.lineWidth = this.width; c.lineCap = "round";
    for (const p0 of this.P.slice(0, Math.ceil(this.P.length / 3))) {
      const p = {...p0}; if (!isFinite(p.x)) continue; c.beginPath(); let a = this.proj(p.x, p.y); c.moveTo(a[0], a[1]); let k = 0;
      for (let s = 0; s < 18; s++) { const uv = uvAt(this.g, p.x, p.y); if (!uv) break; k = this.bucket(uv); [p.x, p.y] = this.move(p, uv); a = this.proj(p.x, p.y); c.lineTo(a[0], a[1]); }
      c.strokeStyle = this.colors[k]; c.stroke();
    }
  }
}
function flowOnMap(map) {
  const cv = el("canvas"); cv.style.position = "absolute"; map.getPane("flow").appendChild(cv);
  const A = new FlowAnim(cv, {width: 1.4, dens: 190});
  const sync = () => {
    const s = map.getSize(), dpr = devicePixelRatio || 1; if (!s.x) return;
    cv.width = s.x * dpr; cv.height = s.y * dpr; cv.style.width = s.x + "px"; cv.style.height = s.y + "px";
    L.DomUtil.setPosition(cv, map.containerPointToLayerPoint([0, 0])); A.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const b = map.getBounds();
    A.setView((x, y) => { const p = map.latLngToContainerPoint([y, x]); return [p.x, p.y]; }, [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], (b.getEast() - b.getWest()) / s.x, s.x, s.y);
    A.paused = false;
  };
  map.on("movestart zoomstart", () => { A.paused = true; A.clear(); });
  map.on("moveend zoomend resize", sync); sync();
  return A;
}
function arrows(lon, lat, U, V, every, scale, color) {
  const g = L.layerGroup();
  for (let j = 0; j < lat.length; j += every) for (let i = 0; i < lon.length; i += every) {
    const u = U[j][i], v = V[j][i]; if (u == null || v == null) continue;
    if (Math.hypot(u, v) < 1e-4) continue;
    const x0 = lon[i], y0 = lat[j], x1 = x0 + u * scale, y1 = y0 + v * scale, a = Math.atan2(v, u), hl = 0.35 * Math.hypot(x1 - x0, y1 - y0);
    g.addLayer(L.polyline([[y0, x0], [y1, x1]], {color, weight: 1.2, opacity: .8, interactive: false}));
    g.addLayer(L.polyline([[y1 - hl * Math.sin(a - .45), x1 - hl * Math.cos(a - .45)], [y1, x1], [y1 - hl * Math.sin(a + .45), x1 - hl * Math.cos(a + .45)]],
      {color, weight: 1.2, opacity: .8, interactive: false}));
  }
  return g;
}

/* ---------- lapisan peta ---------- */
const LAYERS = [
  {id: "bathy", lab: "Kedalaman laut (GEBCO_2026)", unit: "m", cm: "deep", vmin: 0, vmax: 3500,
   info: "Teluk Tomini sangat dalam di tengah dan dangkal hanya di pinggir dan sekitar Kepulauan Togean.",
   load: async () => { const d = await dash("bathy.json"); return d && {lon: d.lon, lat: d.lat, times: [""], Z: {v: [d.z]}}; }},
  {id: "arus", lab: "Arus permukaan per musim (GLORYS12)", unit: "m/s", cm: "viridis", vmin: 0, vmax: 0.3, vec: true,
   info: "Rata-rata 2015–2024 tiap musim di kedalaman 0,5 m. Panah menunjukkan arah arus.",
   load: async () => { const d = await dash("arus.json"); if (!d) return null; const m = d.musim;
     return {lon: d.lon, lat: d.lat, times: m.map(x => `${MUSIM[x]}`), keys: m, Z: {v: m.map(x => d.spd[x]), u: m.map(x => d.u[x]), w: m.map(x => d.v[x])}, vscale: 1.2, vevery: 2}; }},
  {id: "zos", lab: "Tinggi muka laut relatif per musim (GLORYS12)", unit: "m, relatif rata-rata domain", cm: "rdbu", vmin: -0.1, vmax: 0.1,
   info: "Selisih tinggi muka laut rata-rata musiman terhadap rata-rata seluruh domain dan musim.",
   load: async () => { const d = await dash("arus.json"); if (!d) return null; const m = d.musim;
     return {lon: d.lon, lat: d.lat, times: m.map(x => `${MUSIM[x]}`), Z: {v: m.map(x => d.zos[x])}}; }},
  {id: "hu3s", lab: "Teraduk atau berlapis oleh pasut (TPXO9, arus M2)", unit: "log₁₀(h/U³): merah < 2,7 teraduk, biru > 2,7 berlapis", cm: "mix", vmin: 0, vmax: 8,
   info: "U = amplitudo arus pasut M2 dari TPXO9-atlas-v5 (sel 1/30°), h dari GEBCO_2026. Merah: pasut cukup kuat mengaduk sampai dasar. Di Teluk Tomini tidak ada titik merah.",
   load: async () => { const r = await b3("hu3_peta.csv"); if (!r) return null; const g = longToGrid(r, "lon", "lat", ["S_spring", "h_m", "U_spring_ms"]);
     return {lon: g.lon, lat: g.lat, times: [""], Z: {v: g.Z.S_spring, h: g.Z.h_m, U: g.Z.U_spring_ms}}; }},
  {id: "hu3n", lab: "Teraduk atau berlapis, U maksimum 29,53 hari (TPXO9)", unit: "log₁₀(h/U³): merah < 2,7 teraduk, biru > 2,7 berlapis", cm: "mix", vmin: 0, vmax: 8,
   info: "Sama, tetapi U = arus maksimum selama satu siklus purnama–perbani (29,53 hari, 15 konstituen TPXO9). Ini batas paling longgar: kalau di sini pun berlapis, pasut tidak mengaduk.",
   load: async () => { const r = await b3("hu3_peta.csv"); if (!r) return null; const g = longToGrid(r, "lon", "lat", ["S_Umax", "h_m", "U_maks_ms"]);
     return {lon: g.lon, lat: g.lat, times: [""], Z: {v: g.Z.S_Umax, h: g.Z.h_m, U: g.Z.U_maks_ms}}; }},
  {id: "mld", lab: "Tebal lapisan campuran per bulan (GLORYS12)", unit: "m", cm: "viridis", vmin: 0, vmax: 40,
   info: "Klimatologi bulanan 2015–2024 variabel mlotst GLORYS. Dangkal berarti lapisan atas tipis dan cepat panas.",
   load: async () => { const r = await b3("mld_peta_klimatologi.csv"); if (!r) return null; const g = longToGrid(r, "longitude", "latitude", "mlotst_m", "month");
     return {lon: g.lon, lat: g.lat, times: g.times.map(m => BULAN[m]), Z: {v: g.Z.mlotst_m}}; }},
  {id: "wE", lab: "Pemompaan Ekman w_E per bulan (ERA5)", unit: "m/hari, + = naik", cm: "rdbu", vmin: -5, vmax: 5, vec: true,
   info: "Klimatologi bulanan. Baris |lintang| < 0,3° dibuang karena f ≈ 0. Panah menunjukkan tegangan angin τ.",
   load: async () => { const r = await b3("ekman_peta_klimatologi.csv"); if (!r) return null; const g = longToGrid(r, "lon", "lat", ["wE_m_hari", "taux_Nm2", "tauy_Nm2"], "bulan");
     return {lon: g.lon, lat: g.lat, times: g.times.map(m => BULAN[m]), Z: {v: g.Z.wE_m_hari, u: g.Z.taux_Nm2, w: g.Z.tauy_Nm2}, vscale: 8, vevery: 1}; }},
  {id: "sst", lab: "Suhu permukaan laut per musim (MUR)", unit: "°C", cm: "thermal", vmin: 27.5, vmax: 31, dec: 1,
   info: "NASA JPL MUR SST v4.1 (GHRSST L4), rata-rata bulanan 2015–2024 tiap musim, disajikan pada grid 0,05° (≈ 5,5 km).",
   load: async () => { const d = await d4("sst_peta_musim.json"); if (!d) return null; const m = d.musim;
     const all = m.flatMap(x => d.sst[x].flat()).filter(v => v != null).sort((a, b) => a - b);
     if (all.length) Object.assign(LY("sst"), {vmin: Math.floor(all[Math.floor(all.length * .02)] * 2) / 2, vmax: Math.ceil(all[Math.floor(all.length * .98)] * 2) / 2});
     return {lon: d.lon, lat: d.lat, times: m.map(x => MUSIM[x]), keys: m, Z: {v: m.map(x => d.sst[x]), mmm: [d.mmm]}}; }},
  {id: "panas", lab: "Bulan stres panas 2015–2024 (MUR)", unit: "jumlah bulan SST > rata-rata bulan terhangat 2015–2024 + 1 °C", short: "bulan", cm: "heat", vmin: 0, vmax: 6, dec: 0,
   info: "Dihitung per piksel: berapa bulan dalam 2015–2024 suhu rata-rata bulanannya melewati ambang stres panas piksel itu.",
   load: async () => { const d = await d4("sst_peta_musim.json"); if (!d?.panas) return null; LY("panas").vmax = Math.max(2, d.panas_maks || 2);
     return {lon: d.lon, lat: d.lat, times: [""], Z: {v: [d.panas]}}; }},
  {id: "chl", lab: "Klorofil-a per musim (CMEMS)", unit: "mg/m³, skala log", cm: "chl", vmin: -1.3, vmax: 0.7, log: true,
   info: "CMEMS OCEANCOLOUR_GLO_BGC_L4_MY_009_104 (GlobColour, 4 km, bulanan), median 2015–2024 tiap musim. Klorofil menunjukkan kesuburan perairan, bukan pencemaran.",
   load: async () => { const d = await d4("chl_peta_musim.json"); if (!d) return null; const m = d.musim;
     return {lon: d.lon, lat: d.lat, times: m.map(x => MUSIM[x]), keys: m, Z: {v: m.map(x => d.chl_log10[x])}}; }},
];
const LY = id => LAYERS.find(l => l.id === id);
let REG = null, MAP, MAP2, OVER, VEC, PTS, LEG, PIN, FLOW, CUR = {Ly: null, d: null, ti: 0}, PLAY;
function legend(map) {
  const c = L.control({position: "bottomright"});
  c.onAdd = () => (c.div = el("div", {className: "legend"}));
  c.update = Ly => {
    const cv = el("canvas"); cv.width = 190; cv.height = 10; const x = cv.getContext("2d"), f = cmap(Ly.cm);
    for (let i = 0; i < 190; i++) { x.fillStyle = `rgb(${f(i / 189)})`; x.fillRect(i, 0, 1, 10); }
    const d = Ly.dec ?? (Ly.vmax < 1 ? 1 : 0), mid = (Ly.vmin + Ly.vmax) / 2;
    const tk = Ly.log ? [Ly.vmin, mid, Ly.vmax].map(v => fmt(10 ** v, 10 ** v < 1 ? 2 : 1)) : [fmt(Ly.vmin, d), fmt(mid, Ly.dec ?? (Ly.vmax < 1 ? 2 : 1)), fmt(Ly.vmax, d)];
    c.div.innerHTML = `<b>${Ly.lab}</b><br><span>${Ly.unit}</span>`; c.div.appendChild(cv);
    c.div.appendChild(el("div", {className: "ticks"}, tk.map(t => `<span>${t}</span>`).join("")));
  };
  c.addTo(map); return c;
}
async function setLayer(id, ti = 0) {
  const Ly = LY(id); const d = Ly._d || (Ly._d = await Ly.load()); if (!d) return;
  CUR = {Ly, d, ti: Math.min(ti, d.times.length - 1)};
  $("#layer").value = id;
  $("#timebox").style.display = d.times.length > 1 ? "" : "none";
  $("#tslider").max = d.times.length - 1; $("#tslider").value = CUR.ti;
  $("#layerinfo").textContent = Ly.info; LEG.update(Ly); drawLayer();
}
function drawLayer() {
  const {Ly, d, ti} = CUR; if (!d) return;
  if (OVER) MAP.removeLayer(OVER); if (VEC) MAP.removeLayer(VEC);
  OVER = gridImage(d.lon, d.lat, d.Z.v[ti], Ly.vmin, Ly.vmax, Ly.cm, +$("#opac").value).addTo(MAP);
  const dirOn = Ly.vec && d.Z.u && $("#showvec").checked;
  if (dirOn && Ly.id === "arus" && FLOW) { FLOW.setField({lon: d.lon, lat: d.lat, U: d.Z.u[ti], V: d.Z.w[ti]}); FLOW.on = true; }
  else { if (FLOW) { FLOW.on = false; FLOW.clear(); } if (dirOn) VEC = arrows(d.lon, d.lat, d.Z.u[ti], d.Z.w[ti], d.vevery || 2, d.vscale || 1, "#10202c").addTo(MAP); }
  $("#tlabel").textContent = d.times[ti] || "";
  if (PTS && MAP.hasLayer(PTS)) PTS.bringToFront();
}
const boxRect = () => L.rectangle([[-0.4, 120.5], [0.4, 122.5]], {pane: "pts", color: COL.amber, weight: 2.5, fill: false, dashArray: "7 5"});
const mouthLine = () => L.polyline([[-0.7, 123.0], [0.55, 123.0]], {pane: "pts", color: COL.lagoon, weight: 5});
function addPoints(group, clickable) {
  const C = CTX.c;
  const st = L.circleMarker([C.pasut?.lat ?? 1.433, C.pasut?.lon ?? 125.2], {pane: "pts", radius: 8, color: "#fff", weight: 2.5, fillColor: COL.deep, fillOpacity: 1})
    .bindTooltip(`Stasiun pasut ${C.pasut?.stasiun || "Bitung"} (di luar teluk)`);
  const bx = boxRect().bindTooltip("Kotak tengah teluk: deret waktu arus, profil N² dan lapisan campuran");
  const mo = mouthLine().bindTooltip("Penampang mulut teluk 123,0° BT: transpor dan waktu ganti air");
  if (clickable) { st.on("click", () => showView("bitung")); bx.on("click", () => showView("kotak")); mo.on("click", () => showView("mulut")); }
  [st, bx, mo].forEach(x => group.addLayer(x));
}
async function initMap() {
  MAP = L.map("map", {zoomSnap: 0.25, maxBounds: MAXB, maxBoundsViscosity: 0.9}).fitBounds(B_PETA); await basemap(MAP); LEG = legend(MAP); FLOW = flowOnMap(MAP);
  const sel = $("#layer"), miss = [];
  for (const Ly of LAYERS) { const d = Ly._d || (Ly._d = await Ly.load()); if (d) sel.appendChild(el("option", {value: Ly.id, textContent: Ly.lab})); else miss.push(Ly.lab); }
  if (miss.length) $("#missing").innerHTML = `Belum tersedia, ${NA}: ${miss.join("; ")}.`;
  sel.onchange = () => setLayer(sel.value, CUR.ti);
  $("#tslider").oninput = e => { CUR.ti = +e.target.value; drawLayer(); };
  $("#opac").oninput = () => OVER && OVER.setOpacity(+$("#opac").value);
  $("#play").onclick = () => { if (PLAY) { clearInterval(PLAY); PLAY = null; $("#play").textContent = "▶"; return; }
    $("#play").textContent = "❚❚"; PLAY = setInterval(() => { CUR.ti = (CUR.ti + 1) % CUR.d.times.length; $("#tslider").value = CUR.ti; drawLayer(); }, 1000); };
  $("#showvec").onchange = drawLayer;
  PTS = L.featureGroup(); addPoints(PTS, false); PTS.addTo(MAP);
  $("#showpts").onchange = e => e.target.checked ? PTS.addTo(MAP) : MAP.removeLayer(PTS);
  MAP.on("mousemove", e => {
    const {Ly, d, ti} = CUR; if (!d) return;
    let v = sample(d, "v", ti, e.latlng.lng, e.latlng.lat, 0.2); if (v != null && Ly.log) v = 10 ** v;
    let s = `${fmt(e.latlng.lng, 2)}° BT, ${fmt(Math.abs(e.latlng.lat), 2)}° ${e.latlng.lat < 0 ? "LS" : "LU"}: `;
    s += v == null ? "–" : `<b>${fmt(v, Math.abs(v) < 1 ? 3 : Math.abs(v) < 100 ? 1 : 0)}</b> ${Ly.id.startsWith("hu3") ? "" : Ly.short ?? Ly.unit.split(",")[0]}`;
    $("#cursor").innerHTML = s;
  });
  MAP.on("click", e => probe(e.latlng.lng, e.latlng.lat));
  await setLayer("bathy");
}

/* ---------- cek lokasi keramba ---------- */
async function probe(lon, lat) {
  const box = $("#probe"); const icon = L.divIcon({className: "", html: '<div class="pinicon"></div>', iconSize: [18, 18], iconAnchor: [9, 9]});
  if (PIN) PIN.setLatLng([lat, lon]); else PIN = L.marker([lat, lon], {icon, keyboard: false}).addTo(MAP);
  const h = sample(LY("bathy")._d, "v", 0, lon, lat, 0.06), pos = `${fmt(lon, 2)}° BT, ${fmt(Math.abs(lat), 2)}° ${lat < 0 ? "LS" : "LU"}`;
  if (h == null) { box.innerHTML = `<h3>Cek lokasi keramba</h3><p class="note">${pos}</p><p>Titik ini darat atau di luar domain data. Klik titik di laut.</p>`; return; }
  const A = LY("arus")._d, sp = A ? A.keys.map((m, k) => sample(A, "v", k, lon, lat, 0.09)) : [];
  const hs = LY("hu3s")._d, hn = LY("hu3n")._d, Ss = sample(hs, "v", 0, lon, lat, 0.04), Sn = sample(hn, "v", 0, lon, lat, 0.04);
  const M = LY("mld")._d, mld = M ? M.times.map((_, k) => sample(M, "v", k, lon, lat, 0.09)) : null;
  const tag = S => S == null ? "–" : S < 2.7 ? `<span class="tagline" style="background:${COL.red}">teraduk (${fmt(S, 1)})</span>` : `<span class="tagline" style="background:#3A6FA8">berlapis (${fmt(S, 1)})</span>`;
  let html = `<h3>Cek lokasi keramba</h3><p class="note">${pos}</p><dl>
    <dt>Kedalaman (GEBCO)</dt><dd>${fmt(h, 0)} m</dd>
    <dt>Pasut (arus M2)</dt><dd>${hs ? tag(Ss) : NA}</dd><dt>Pasut (U maks 29,5 hari)</dt><dd>${hn ? tag(Sn) : NA}</dd>`;
  if (mld && mld.some(v => v != null)) { const ok = mld.filter(v => v != null); html += `<dt>Lapisan campuran</dt><dd>${fmt(Math.min(...ok), 0)}–${fmt(Math.max(...ok), 0)} m</dd>`; }
  const T = LY("sst")._d, tt = T ? T.keys.map((m, k) => sample(T, "v", k, lon, lat, 0.2)).filter(v => v != null) : [];
  if (tt.length) html += `<dt>Suhu permukaan (MUR)</dt><dd>${fmt(Math.min(...tt), 1)}–${fmt(Math.max(...tt), 1)} °C</dd>`;
  const np = sample(LY("panas")._d, "v", 0, lon, lat, 0.2); if (np != null) html += `<dt>Bulan stres panas</dt><dd>${fmt(np, 0)} bulan</dd>`;
  const Ch = LY("chl")._d, cc = Ch ? Ch.keys.map((m, k) => sample(Ch, "v", k, lon, lat, 0.08)).filter(v => v != null) : [];
  if (cc.length) html += `<dt>Klorofil-a (CMEMS)</dt><dd>${fmt(10 ** Math.min(...cc), 2)}–${fmt(10 ** Math.max(...cc), 2)} mg/m³</dd>`;
  html += `</dl>`;
  if (sp.some(v => v != null)) html += `<div id="pr-arus" class="mini"></div>`;
  if (mld && mld.some(v => v != null)) html += `<div id="pr-mld" class="mini"></div>`;
  html += `<p class="note">Model GLORYS (≈ 8 km) dan GEBCO tidak melihat detail teluk kecil; anggap ini gambaran kawasan, bukan titik pasti.</p>`;
  box.innerHTML = html;
  const mini = (o = {}) => LAY(Object.assign({margin: {l: 40, r: 8, t: 22, b: 26}, height: 130, showlegend: false, hovermode: "closest", font: {family: "IBM Plex Sans", size: 11}}, o));
  if (sp.some(v => v != null)) Plotly.newPlot("pr-arus", [{x: A.keys, y: sp, type: "bar", marker: {color: COL.lagoon}, hovertemplate: "%{x}: %{y:.3f} m/s<extra></extra>"}],
    mini({title: {text: "Arus permukaan per musim (m/s)", font: {size: 11.5}, x: 0.02}, yaxis: AX()}), {displayModeBar: false, responsive: true});
  if (mld && mld.some(v => v != null)) Plotly.newPlot("pr-mld", [{x: BLN3.slice(1), y: mld, type: "scatter", mode: "lines+markers", line: {color: COL.deep}, hovertemplate: "%{x}: %{y:.0f} m<extra></extra>"}],
    mini({title: {text: "Tebal lapisan campuran (m)", font: {size: 11.5}, x: 0.02}, yaxis: AX({autorange: "reversed"})}), {displayModeBar: false, responsive: true});
}

/* ---------- panel 2: grafik bawah peta ---------- */
async function initMapCharts() {
  const Lb = await dash("lebar.json"), C = CTX.c;
  if (Lb) Plotly.newPlot("lebarchart", [
    {x: Lb.lon, y: Lb.lebar_km, name: "lebar pantai ke pantai (km)", type: "scatter", mode: "lines", line: {color: COL.lagoon, width: 2.5}},
    {x: Lb.lon, y: Lb.hmax_m, name: "kedalaman maksimum (m)", yaxis: "y2", type: "scatter", mode: "lines", line: {color: COL.deep, dash: "dot"}, fill: "tozeroy", fillcolor: "rgba(11,37,69,.07)"},
  ], LAY({xaxis: AX({title: "Bujur (° BT)"}), yaxis: AX({title: "km"}), yaxis2: {title: "m", overlaying: "y", side: "right", autorange: "reversed", showgrid: false}, margin: {l: 55, r: 58, t: 12, b: 42}}), PL);
  $("#lebar-note").innerHTML = tpl("Luas badan air teluk di barat 123° BT: {c.geom.luas_km2:0} km², volume {c.geom.volume_total_km3:0} km³, lebar median {c.geom.lebar_median_km:0} km.");
  const S = C.sla_vs_glorys;
  if (S) { const m = Object.keys(S.tabel);
    Plotly.newPlot("slachart", [
      {x: m.map(k => MUSIM[k]), y: m.map(k => S.tabel[k].sla), name: "Altimetri (rumus geostrofik)", type: "bar", marker: {color: COL.red}},
      {x: m.map(k => MUSIM[k]), y: m.map(k => S.tabel[k].glorys), name: "GLORYS12 (model)", type: "bar", marker: {color: COL.deep2}},
    ], LAY({barmode: "group", yaxis: AX({title: "laju arus (m/s)"}), xaxis: AX(), hovermode: "closest"}), PL);
    $("#sla-note").innerHTML = tpl("Kotak tengah teluk (0,4° LS–0,4° LU) memotong ekuator. Rumus geostrofik u = −(g/f)∂η/∂y membesar saat f → 0, sehingga arus dari altimetri ({c.sla_vs_glorys.sla_min_ms:2}–{c.sla_vs_glorys.sla_maks_ms:2} m/s) jauh lebih besar dari GLORYS ({c.sla_vs_glorys.glorys_min_ms:2}–{c.sla_vs_glorys.glorys_maks_ms:2} m/s). Ini contoh teori sederhana yang gagal di dekat ekuator."); }
}

/* ---------- panel 3: stasiun ---------- */
async function initStations() {
  MAP2 = L.map("map2", {zoomSnap: 0.25, zoomControl: false, attributionControl: false}).fitBounds(B_ST); await basemap(MAP2, false);
  const g = L.featureGroup(); addPoints(g, true); g.addTo(MAP2);
  $$("#stseg button").forEach(b => b.onclick = () => showView(b.dataset.k, false));
  showView("bitung", false);
}
function figRow(target, items) {
  const box = el("div", {className: "figrow"});
  for (const [v, l] of items) box.appendChild(el("div", {className: "fig"}, `<div class="v">${v}</div><div class="l">${l}</div>`));
  target.appendChild(box);
}
const hourAxis = (t0, n) => { const s = Date.parse(t0.replace(" ", "T") + "Z"); return Array.from({length: n}, (_, i) => new Date(s + i * 3600e3)); };
const dayAxis = (t0, n) => { const s = Date.parse(t0 + "T00:00:00Z"); return Array.from({length: n}, (_, i) => new Date(s + i * 86400e3)); };
function rolling(a, w) { const o = new Array(a.length).fill(null); let s = 0, n = 0; const q = [];
  for (let i = 0; i < a.length; i++) { q.push(a[i]); if (a[i] != null) { s += a[i]; n++; } if (q.length > w) { const x = q.shift(); if (x != null) { s -= x; n--; } } if (q.length === w && n > w * 0.7) o[i - (w >> 1)] = s / n; } return o; }
const H2 = t => el("h2", {className: "h2"}, t);
let VIEWTOK = 0; const STALE = Symbol("stale");
async function showView(k, jump = true) {
  const tok = ++VIEWTOK, G = async (fn, ...a) => { const r = await fn(...a); if (tok !== VIEWTOK) throw STALE; return r; };
  try { await _showView(k, jump, G); } catch (er) { if (er !== STALE) throw er; }
}
async function _showView(k, jump, G) {
  if (jump) showTab("stasiun");
  $$("#stseg button").forEach(b => b.classList.toggle("on", b.dataset.k === k));
  const v = $("#stview"); v.innerHTML = ""; const C = CTX.c;
  if (k === "bitung") {
    const P = await G(dash, "pasut.json"); if (!P) { v.append(el("p", {}, "Data pasut belum ada.")); return; }
    const TP = P.tpxo, mod = C.pasut.model || "EOT20";
    figRow(v, [[fmt(C.pasut.korelasi, 3), `korelasi stasiun vs ${mod} per jam (lag 0)`], [`${fmt(C.pasut.rmse_cm, 1)}<small>cm</small>`, `RMSE per jam, ${mod}`],
      [`${fmt(C.pasut.rss_cm, 2)}<small>cm</small>`, "RSS 8 konstituen utama"], [fmt(C.pasut.F_stasiun, 2), "bilangan Formzahl F stasiun: campuran, condong ganda"]]);
    const rb = el("div", {className: "seg rangebtns"});
    v.append(H2(`Muka laut per jam: stasiun mentah (QC), ${mod}, dan EOT20`), rb, el("div", {id: "c-tide", className: "chart"}),
      el("p", {className: "note"}, tpl(`Semua deret dikurangi rata-ratanya. TPXO9 direkonstruksi untuk jendela {c.pasut.jendela_tpxo.0} sampai {c.pasut.jendela_tpxo.1} UTC ({c.pasut.n_jam_tpxo:0} jam); EOT20 (pembanding) tersedia 2015–2024. Klik nama di legenda untuk menyembunyikan deret.`)),
      H2(`Residu (stasiun − model): jendela ${mod} dan deret harian 2015–2024`), el("div", {id: "c-res", className: "chart"}),
      el("p", {className: "note"}, tpl("Atas: residu per jam terhadap TPXO9. Bawah: residu harian terhadap EOT20 dan hasil saringan rata-rata bergerak 31 hari (deret terfilter). Simpangan baku residu harian {c.pasut.residu_harian_sd_cm:1} cm.")),
      el("div", {className: "split even"}, el("div", {}, H2("Lag-korelasi stasiun vs TPXO9"), el("div", {id: "c-lag", className: "chart small"})),
        el("div", {}, H2("Spektrum daya muka laut stasiun"), el("div", {id: "c-spk", className: "chart small"}))),
      H2(`Amplitudo konstituen: stasiun (UTide) vs ${mod} vs EOT20`), el("div", {id: "c-harm", className: "chart"}),
      el("p", {className: "note"}, tpl("Kelengkapan data stasiun {c.pasut.kelengkapan_pct:1}%. Bitung berada di Laut Maluku, sekitar 415 km dari tengah teluk; tidak ada stasiun terbuka dengan rekaman memadai di dalam Teluk Tomini, jadi stasiun ini hanya dipakai untuk menguji model. Rasio amplitudo M2 TPXO9/stasiun {c.pasut.rasio_M2:2}. Pembanding EOT20: korelasi {c.pasut_eot20.korelasi:3}, RMSE {c.pasut_eot20.rmse_cm:1} cm, RSS {c.pasut_eot20.rss_cm:2} cm.")));
    const t = hourAxis(P.t0, P.obs_cm.length), tt = TP ? hourAxis(TP.t0, TP.cm.length) : null;
    const t0 = tt ? +tt[0] : Date.parse("2015-11-23T00:00:00Z");
    Plotly.newPlot("c-tide", [
      {x: t, y: P.obs_cm, name: "Stasiun Bitung (QC)", type: "scattergl", mode: "lines", line: {width: 1.3, color: COL.deep}},
      ...(TP ? [{x: tt, y: TP.cm, name: mod, type: "scattergl", mode: "lines", line: {width: 1.4, color: COL.red}}] : []),
      {x: t, y: P.model_cm, name: "EOT20 (pembanding)", type: "scattergl", mode: "lines", line: {width: 1.1, color: COL.amber}, visible: TP ? "legendonly" : true},
    ], LAY({yaxis: AX({title: "muka laut (cm)"}), xaxis: AX({range: [new Date(t0), new Date(t0 + 15 * 864e5)]})}), PL);
    segment(rb, [[3, "3 hari"], [15, "15 hari (purnama–perbani)"], [365, "1 tahun"], [0, "Semua"]], d => {
      const gd = $("#c-tide"); if (!gd.layout) return; const s = +new Date(gd.layout.xaxis.range[0]);
      Plotly.relayout(gd, {"xaxis.range": +d ? [new Date(s), new Date(s + d * 864e5)] : [t[0], t[t.length - 1]]});
    }, 15);
    const td = dayAxis(P.residu_harian.t0, P.residu_harian.cm.length);
    Plotly.newPlot("c-res", [
      ...(TP ? [{x: tt, y: TP.res_cm, name: `residu per jam vs ${mod}`, type: "scatter", mode: "lines", line: {width: 1, color: COL.red}, xaxis: "x", yaxis: "y"}] : []),
      {x: td, y: P.residu_harian.cm, name: "residu harian vs EOT20", type: "scatter", mode: "lines", line: {width: 1, color: "#8DA2B2"}, xaxis: "x2", yaxis: "y2"},
      {x: td, y: rolling(P.residu_harian.cm, 31), name: "terfilter 31 hari", type: "scatter", mode: "lines", line: {width: 2.5, color: COL.deep}, xaxis: "x2", yaxis: "y2"}],
      LAY({grid: {rows: 2, columns: 1, pattern: "independent"}, height: 420, yaxis: AX({title: "cm"}), yaxis2: AX({title: "cm"}), xaxis: AX({}), xaxis2: AX({}),
        legend: {orientation: "h", x: 0, y: 1.12}, margin: {l: 58, r: 20, t: 36, b: 30}}), PL);
    if (P.lag) Plotly.newPlot("c-lag", [{x: P.lag.jam, y: P.lag.r, type: "scatter", mode: "lines+markers", line: {color: COL.deep}, name: "korelasi"}],
      LAY({xaxis: AX({title: "lag (jam), positif = model tertinggal", dtick: 3}), yaxis: AX({title: "r", range: [-1, 1]}), showlegend: false, hovermode: "closest"}), PL);
    if (P.spektrum) Plotly.newPlot("c-spk", [{x: P.spektrum.cpd, y: P.spektrum.psd, type: "scatter", mode: "lines", line: {color: COL.lagoon}, name: "PSD"}],
      LAY({xaxis: AX({title: "frekuensi (siklus/hari)", range: [0, 4.5]}), yaxis: AX({title: "PSD (m²/cpd)", type: "log"}), showlegend: false, hovermode: "closest",
        annotations: [[1, "diurnal K1, O1"], [2, "semidiurnal M2, S2"], [4, "M4"]].map(([x, tx]) => ({x, y: 1, yref: "paper", text: tx, showarrow: false, yanchor: "bottom", font: {size: 11, color: COL.muted}}))}), PL);
    const H = P.harmonik;
    Plotly.newPlot("c-harm", [{x: H.konstituen, y: H.A_obs_cm, name: "stasiun (UTide)", type: "bar", marker: {color: COL.deep}},
      ...(H.A_tpxo_cm ? [{x: H.konstituen, y: H.A_tpxo_cm, name: mod, type: "bar", marker: {color: COL.red}}] : []),
      {x: H.konstituen, y: H.A_eot20_cm || H.A_mod_cm, name: "EOT20", type: "bar", marker: {color: COL.amber}}], LAY({barmode: "group", yaxis: AX({title: "amplitudo (cm)"}), hovermode: "closest"}), PL);
  }
  if (k === "kotak") {
    const K = await G(dash, "kotak.json");
    figRow(v, [[`${fmt(C.kotak?.laju_harian_median_ms, 2)}<small>m/s</small>`, "median laju arus permukaan harian"], [`${fmt(C.kotak?.laju_harian_p95_ms, 2)}<small>m/s</small>`, "persentil 95"],
      [`${fmt(C.arus?.JJA?.laju_rata2_ms, 2)}<small>m/s</small>`, "rata-rata Juni–Agustus"], [`${fmt(C.arus?.MAM?.laju_rata2_ms, 2)}<small>m/s</small>`, "rata-rata Maret–Mei"]]);
    if (K) { v.append(H2("Arus permukaan di kotak tengah teluk (GLORYS12)"), el("div", {id: "c-uv", className: "chart"}));
      Plotly.newPlot("c-uv", [
        {x: K.tanggal, y: K.u_15hari_ms, name: "u ke timur, rata-rata 15 hari", type: "scatter", mode: "lines", line: {color: COL.deep}},
        {x: K.tanggal, y: K.v_15hari_ms, name: "v ke utara, rata-rata 15 hari", type: "scatter", mode: "lines", line: {color: COL.amber}},
        {x: K.tanggal, y: K.u_harian_ms, name: "u harian", type: "scatter", mode: "lines", line: {color: COL.deep, width: .5}, opacity: .35, visible: "legendonly"},
      ], LAY({yaxis: AX({title: "m/s"}), xaxis: AX({rangeslider: {visible: true, thickness: 0.08}}), legend: {orientation: "h", x: 0, y: 1.13}, margin: {l: 58, r: 20, t: 36, b: 30}}), PL); }
    const PR = await G(b3, "N2_profil_klimatologi.csv"), SK = await G(b3, "stratifikasi_klimatologi.csv");
    if (PR && SK) {
      v.append(H2("Stratifikasi N² per bulan (GLORYS12, kotak tengah teluk)"), el("div", {id: "c-n2", className: "chart"}),
        H2("Lapisan campuran dan termoklin per bulan"), el("div", {id: "c-mld", className: "chart"}));
      // file lama punya kolom "kotak"; file GLORYS sampai dasar (kotak tengah saja) tidak
      const pr = PR.filter(r => !("kotak" in r) || r.kotak === "teluk"), zs = [...new Set(pr.map(r => r.z_m))].sort((a, b) => a - b);
      const Z = zs.map(z => Array.from({length: 12}, (_, m) => { const r = pr.find(q => q.z_m === z && q.bulan === m + 1); return r && r.N2_s2 > 0 ? Math.log10(r.N2_s2) : null; }));
      Plotly.newPlot("c-n2", [{x: BLN3.slice(1), y: zs, z: Z, type: "heatmap", colorscale: "Viridis", colorbar: {title: {text: "log₁₀ N²"}}}],
        LAY({yaxis: AX({title: "kedalaman (m), skala log", type: "log", autorange: "reversed"}), hovermode: "closest"}), PL);
      v.querySelector("#c-n2").after(el("p", {className: "note"}, `Profil klimatologi bulanan 2015–2024 dari permukaan sampai ${fmt(Math.max(...zs), 0)} m (titik ≥ 1000 m di 120,5–122,5° BT; 0,4° LS–0,4° LU). Sumbu kedalaman logaritmik supaya lapisan atas dan dasar sama-sama terlihat. N² maksimum ${sci(CTX.h.strat?.N2_maks_rata2_s2)} s⁻² di sekitar ${fmt(CTX.h.strat?.termoklin_rata2_m, 0)} m.`));
      const sk = SK.filter(r => r.kotak === "teluk").sort((a, b) => a.bulan - b.bulan);
      Plotly.newPlot("c-mld", [
        {x: sk.map(r => BLN3[r.bulan]), y: sk.map(r => r.mld_profil_m), name: "dari profil (Δσθ = 0,03)", type: "scatter", mode: "lines+markers", line: {color: COL.lagoon}},
        {x: sk.map(r => BLN3[r.bulan]), y: sk.map(r => r.mld_mlotst_m), name: "mlotst GLORYS", type: "scatter", mode: "lines+markers", line: {dash: "dash", color: COL.deep}},
        {x: sk.map(r => BLN3[r.bulan]), y: sk.map(r => r.termoklin_m), name: "termoklin (N² maks)", type: "scatter", mode: "lines+markers", line: {color: COL.amber}},
      ], LAY({yaxis: AX({title: "kedalaman (m)", autorange: "reversed"})}), PL);
    } else v.append(H2("Stratifikasi N² dan lapisan campuran"), el("p", {}, NA));
  }
  if (REG) { MAP2.removeLayer(REG); REG = null; }
  if (k === "suhu") {
    const D = CTX.d.sst, Ch = CTX.d.chl, W = CTX.dmeta.wilayah;
    if (!D) { v.append(el("p", {}, `Hasil SST dan klorofil ${NA}. Jalankan <code>notebooks/Tomini_D4_SST_MUR.ipynb</code> dan <code>Tomini_D5_klorofil.ipynb</code>, lalu <code>python scripts/gabung_D4_D5.py</code>.`)); return; }
    if (W) { REG = L.featureGroup([["teluk", COL.red], [D.pembanding, COL.deep]].filter(([w]) => W[w]).map(([w, c]) =>
      L.rectangle([[W[w].lat[0], W[w].lon[0]], [W[w].lat[1], W[w].lon[1]]], {pane: "pts", color: c, weight: 2, fillOpacity: .08}).bindTooltip(W[w].nama))).addTo(MAP2); }
    const P0 = D.periode[0], P1 = D.periode[1];
    figRow(v, [[`${fmt(D.teluk_rata2_C, 1)}<small>°C</small>`, `rata-rata permukaan teluk ${P0}–${P1}`],
      [`${D.selisih_rata2_C > 0 ? "+" : ""}${fmt(D.selisih_rata2_C, 2)}<small>°C</small>`, "teluk dikurangi Laut Maluku"],
      [`${D.n_bulan_lewat_ambang}<small>bulan</small>`, `rata-rata teluk melewati ambang stres panas ${fmt(D.ambang_C, 1)} °C`],
      [`${fmt(D.harian?.teluk_maks_harian_C, 2)}<small>°C</small>`, `rata-rata harian teluk tertinggi (${D.harian?.tanggal_maks ?? "–"})`]]);
    v.append(H2("Suhu permukaan bulanan: teluk dan laut di luarnya"), el("div", {id: "c-sst", className: "chart"}),
      el("p", {className: "note"}, tpl("Rata-rata wilayah dari NASA MUR v4.1 bulanan (0,01°). Garis putus-putus: ambang stres panas {d.sst.ambang_C:2} °C, yaitu rata-rata bulan terhangat {d.sst.mmm_acuan} di teluk ({d.sst.mmm_C:2} °C, garis titik-titik) ditambah 1 °C. MUR baru tersedia sejak 2002, jadi acuannya 2015–2024, bukan 1991–2020. Tren 2015–2024: {d.sst.tren_periode_C_per_dekade:2} ± {d.sst.tren_periode_ci95:2} °C per dekade (terlalu pendek untuk tren iklim). Data harian (0,05°): rata-rata teluk tertinggi {d.sst.harian.teluk_maks_harian_C:2} °C, sekitar Togean {d.sst.harian.togean_maks_harian_C:2} °C; tidak satu hari pun melewati ambang. Kotak wilayah terlihat di peta kecil di atas.")),
      H2("Siklus tahunan"), el("div", {id: "c-sstk", className: "chart"}),
      H2("Anomali tahunan terhadap rata-rata 2015–2024"), el("div", {id: "c-ssta", className: "chart"}));
    const S = await G(d4, "sst_bulanan_wilayah.csv"), K = await G(d4, "sst_klimatologi.csv"), A = await G(d4, "sst_anomali_tahunan.csv");
    if (S) { const p = S.filter(r => { const y = +String(r.bulan).slice(0, 4); return y >= P0 && y <= P1; }), x = p.map(r => r.bulan + "-15");
      Plotly.newPlot("c-sst", [
        {x, y: p.map(r => r.teluk), name: "Teluk Tomini", type: "scatter", mode: "lines", line: {color: COL.red, width: 2.4}},
        {x, y: p.map(r => r[D.pembanding]), name: "Laut Maluku", type: "scatter", mode: "lines", line: {color: COL.deep, width: 1.5}},
        {x, y: p.map(r => r.laut_sulawesi), name: "Laut Sulawesi", type: "scatter", mode: "lines", line: {color: "#8DA2B2", width: 1.2}},
        {x, y: p.map(r => r.togean), name: "Sekitar Togean", type: "scatter", mode: "lines", line: {color: COL.amber, width: 1.5}, visible: "legendonly"},
      ], LAY({yaxis: AX({title: "SST (°C)"}), xaxis: AX({rangeslider: {visible: true, thickness: 0.08}}), legend: {orientation: "h", x: 0, y: 1.13}, margin: {l: 58, r: 20, t: 36, b: 30},
        shapes: [{type: "line", xref: "paper", x0: 0, x1: 1, y0: D.ambang_C, y1: D.ambang_C, line: {color: COL.amber, dash: "dash", width: 1.5}},
                 {type: "line", xref: "paper", x0: 0, x1: 1, y0: D.mmm_C, y1: D.mmm_C, line: {color: COL.amber, dash: "dot", width: 1.2}}]}), PL); }
    if (K) { const kk = K.sort((a, b) => a.bulan - b.bulan), xm = kk.map(r => BLN3[r.bulan]), c = Object.keys(kk[0]);
      const col = re => c.find(n => re.test(n));
      Plotly.newPlot("c-sstk", [
        {x: xm, y: kk.map(r => r[col(/^teluk_\d{4}_\d{4}$/)]), name: `Teluk ${P0}–${P1}`, type: "scatter", mode: "lines+markers", line: {color: COL.red, width: 2.4}},
                {x: xm, y: kk.map(r => r[col(new RegExp(`^${D.pembanding}_\\d{4}_\\d{4}$`))]), name: `Laut Maluku ${P0}–${P1}`, type: "scatter", mode: "lines+markers", line: {color: COL.deep}},
      ], LAY({yaxis: AX({title: "SST (°C)"})}), PL); }
    if (A) Plotly.newPlot("c-ssta", [{x: A.map(r => r.tahun), y: A.map(r => r.teluk), type: "bar", name: "Teluk Tomini", marker: {color: COL.red}, hovertemplate: "%{x}: %{y:+.2f} °C<extra></extra>"},
      {x: A.map(r => r.tahun), y: A.map(r => r[D.pembanding]), type: "bar", name: "Laut Maluku", marker: {color: COL.deep}, hovertemplate: "%{x}: %{y:+.2f} °C<extra></extra>"}],
      LAY({barmode: "group", yaxis: AX({title: "°C"}), hovermode: "closest"}), PL);
    if (Ch) {
      v.append(H2("Klorofil-a: siklus tahunan (median wilayah, CMEMS 4 km)"), el("div", {id: "c-chl", className: "chart"}),
        el("p", {className: "note"}, tpl("Pesisir = piksel laut dalam ±12 km dari daratan di dalam kotak teluk. Pada {pct:d.chl.frac_pesisir_lebih_1:0} pengamatan, klorofil pesisir di atas 1 mg/m³. Klorofil menunjukkan kesuburan perairan; pencemaran tidak bisa diuji tanpa data kualitas air.")));
      const KC = await G(d4, "chl_klimatologi.csv");
      if (KC) { const kc = KC.sort((a, b) => a.bulan - b.bulan), xm = kc.map(r => BLN3[r.bulan]);
        Plotly.newPlot("c-chl", [["teluk_tengah", "Tengah teluk", COL.lagoon], ["teluk_pesisir", "Pesisir teluk", COL.amber], ["togean", "Sekitar Togean", COL.red], [D.pembanding, "Laut Maluku", COL.deep]]
          .map(([k2, n, c]) => ({x: xm, y: kc.map(r => r[k2]), name: n, type: "scatter", mode: "lines+markers", line: {color: c}})),
          LAY({yaxis: AX({title: "klorofil-a (mg/m³)", type: "log"})}), PL); }
    }
  }
  if (k === "fluks") {
    const F = CTX.f, B = F.budget || {};
    if (!F.Qnet_rata2_Wm2) { v.append(el("p", {}, `Hasil fluks panas ${NA}.`)); return; }
    figRow(v, [[`${fmt(F.Qnet_rata2_Wm2, 1)}<small>W/m²</small>`, "fluks panas bersih rata-rata ke laut (tengah teluk, 2015–2024)"],
      [`${fmt(B.dTdt_fluks_rata2_C_bln, 1)}<small>°C/bulan</small>`, "pemanasan lapisan campuran bila semua panas tertahan"],
      [`${fmt(B.dTdt_teramati_rata2_abs_C_bln, 2)}<small>°C/bulan</small>`, "perubahan SST yang benar-benar teramati (rata-rata mutlak)"],
      [`${fmt(B.sisa_laut_rata2_C_bln, 1)}<small>°C/bulan</small>`, "dibuang laut: adveksi dan pengadukan dari bawah"]]);
    v.append(H2("Komponen fluks panas permukaan, siklus tahunan"), el("div", {id: "c-qnet", className: "chart"}),
      el("p", {className: "note"}, "ERA5 bulanan (ssr, str, slhf, sshf), rata-rata kotak tengah teluk 120,5–122,5° BT; 0,4° LS–0,4° LU. Positif berarti laut menerima panas."),
      H2("Budget panas lapisan campuran per bulan"), el("div", {id: "c-bud", className: "chart"}),
      el("p", {className: "note"}, tpl("Fluks: Qnet/(ρ c_p h) dengan h = tebal lapisan campuran GLORYS per bulan. Teramati: laju perubahan SST NASA MUR. Selisihnya adalah panas yang dibawa pergi oleh arus dan pengadukan dari bawah. Korelasi teramati vs fluks {f.budget.korelasi_teramati_vs_fluks:2}. Batas: angka fluks adalah batas atas karena adveksi dan pengadukan diabaikan.")),
      H2("Bulan angin lemah dibanding angin kuat"), el("div", {id: "c-kom", className: "chart small"}),
      el("p", {className: "note"}, tpl("Bulan dikelompokkan menurut kuartil kecepatan angin bulanan ERA5 di atas teluk: lemah ≤ {f.komposit_angin.ambang_ms.lemah_maks:2} m/s, kuat ≥ {f.komposit_angin.ambang_ms.kuat_min:2} m/s. Saat angin lemah, penguapan (fluks laten) mengecil sehingga laut menerima lebih banyak panas.")));
    const K = await G(d7, "fluks_klimatologi.csv"), BK = await G(d7, "budget_panas_klimatologi.csv"), KO = await G(d7, "komposit_angin_lemah.csv");
    if (K) { const kk = K.sort((a, b) => a.bulan - b.bulan), xm = kk.map(r => BLN3[r.bulan]);
      Plotly.newPlot("c-qnet", [["ssr_kotak_tengah", "radiasi gelombang pendek", COL.amber], ["str_kotak_tengah", "radiasi gelombang panjang", "#8DA2B2"],
        ["slhf_kotak_tengah", "fluks laten (penguapan)", COL.lagoon], ["sshf_kotak_tengah", "fluks sensibel", COL.muted]]
        .map(([c, n, col]) => ({x: xm, y: kk.map(r => r[c]), name: n, type: "scatter", mode: "lines+markers", line: {color: col, width: 1.5}}))
        .concat([{x: xm, y: kk.map(r => r.Qnet_kotak_tengah), name: "Qnet (bersih)", type: "scatter", mode: "lines+markers", line: {color: COL.red, width: 3}}]),
        LAY({yaxis: AX({title: "W/m²"})}), PL); }
    if (BK) { const bb = BK.sort((a, b) => a.bulan - b.bulan), xm = bb.map(r => BLN3[r.bulan]);
      Plotly.newPlot("c-bud", [["dTdt_fluks_C_bln", "dari fluks atmosfer", COL.red], ["dTdt_teramati_C_bln", "teramati (SST MUR)", COL.deep], ["sisa_laut_C_bln", "dibuang laut", COL.lagoon]]
        .map(([c, n, col]) => ({x: xm, y: bb.map(r => r[c]), name: n, type: "bar", marker: {color: col}})), LAY({barmode: "group", yaxis: AX({title: "°C per bulan"})}), PL); }
    if (KO) { const g = KO.filter(r => !/sedang/.test(r.grup)), lab = g.map(r => /lemah/.test(r.grup) ? "angin lemah" : "angin kuat");
      Plotly.newPlot("c-kom", [{x: lab, y: g.map(r => r.SST_anom_C), name: "anomali SST (°C)", type: "bar", marker: {color: COL.red}, yaxis: "y", offsetgroup: 1, width: 0.35},
        {x: lab, y: g.map(r => r.Qnet_anom_Wm2), name: "anomali Qnet (W/m²)", type: "bar", marker: {color: COL.amber}, yaxis: "y2", offsetgroup: 2, width: 0.35}],
        LAY({barmode: "group", yaxis: AX({title: "anomali SST (°C)", range: [-0.25, 0.25], zeroline: true}), yaxis2: AX({title: "anomali Qnet (W/m²)", overlaying: "y", side: "right", showgrid: false, range: [-8, 8]}), hovermode: "closest"}), PL); }
  }
  if (k === "mulut") {
    const M = await G(dash, "mulut.json");
    figRow(v, [[`${tpl("{c.flush.seluruh|tahunan.Q_masuk_Sv:2}")}<small>Sv</small>`, "aliran masuk rata-rata, seluruh kolom"], [`${tpl("{c.flush.seluruh|tahunan.netto_Sv:3}")}<small>Sv</small>`, "netto seluruh kolom"],
      [`${tpl("{c.flush.0-100m|tahunan.T_hari:0}")}<small>hari</small>`, "waktu ganti air 0–100 m"], [`${tpl("{c.flush.seluruh|tahunan.T_hari:0}")}<small>hari</small>`, "waktu ganti air seluruh kolom"]]);
    if (M?.harian) { v.append(H2("Transpor netto harian di mulut teluk"), el("div", {id: "c-mh", className: "chart"})); const H = M.harian;
      Plotly.newPlot("c-mh", [
        {x: H.tanggal, y: H["netto_0-200m_Sv"], name: "0–200 m harian", type: "scatter", mode: "lines", line: {width: .6, color: COL.lagoon}, opacity: .45},
        {x: H.tanggal, y: rolling(H["netto_0-200m_Sv"], 30), name: "0–200 m, rata-rata 30 hari", type: "scatter", mode: "lines", line: {width: 2.5, color: COL.lagoon}},
        {x: H.tanggal, y: rolling(H["netto_seluruh_Sv"], 30), name: "seluruh kolom, rata-rata 30 hari", type: "scatter", mode: "lines", line: {width: 2, color: COL.deep, dash: "dot"}},
      ], LAY({yaxis: AX({title: "Sv (negatif = masuk teluk)"}), xaxis: AX({rangeslider: {visible: true, thickness: 0.08}}), legend: {orientation: "h", x: 0, y: 1.13}, margin: {l: 58, r: 20, t: 36, b: 30}}), PL); }
    v.append(el("p", {className: "note"}, "Penampang 123,0° BT, 0,7° LS–0,55° LU (hanya mulut Teluk Tomini menurut GEBCO), sampai dasar, GLORYS12 harian 2015–2024. Aliran masuk termasuk pusaran yang memotong penampang dua kali, jadi waktu ganti air adalah batas bawah."));
  }
}

/* ---------- panel 4: prediksi ---------- */
const num = s => { if (typeof s === "number") return s; if (!s) return NaN; const m = String(s).replace(/\./g, "").replace(",", ".").match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN; };
async function initPred() {
  const P = await csv("prediksi_H3.csv");
  $("#pred-lead").innerHTML = "<b>Catatan kejujuran.</b> Kelompok tidak menyusun proposal H3, sehingga prediksi di bawah ini <b>tidak dikunci</b> sebelum data diolah dan perbandingan ini <b>bukan uji buta</b>. Prediksi diturunkan dari analisis skala pada 16 Desember 2026, memakai masukan tipikal dari peta laut dan nilai khas perairan tropis, bukan dari hasil olahan kami sendiri. Cara menurunkan tiap angka tercatat di kolom catatan (klik baris) dan di <code>data/derived/prediksi_H3.csv</code>. Kolom hasil terisi otomatis dari data.";
  const T = $("#predtab"); T.innerHTML = "<tr><th>Besaran</th><th>Satuan</th><th>Prediksi H3</th><th>Hasil data</th><th>Data ÷ prediksi</th></tr>";
  if (!P) { T.append(el("tr", {}, `<td colspan=5>prediksi_H3.csv belum ada</td>`)); return; }
  let kosong = 0, beda = 0;
  for (const r of P) {
    const has = tpl(String(r.hasil ?? "")), pr = r.prediksi_H3 ?? "";
    const a = num(pr), b = num(has.replace(/<[^>]+>/g, "")); let rat = "–", cls = "";
    if (isFinite(a) && isFinite(b) && a !== 0 && !/menunggu/.test(has)) { const q = b / a; rat = fmt(q, 2) + "×"; cls = (q > 0.5 && q < 2) ? "ok" : "bad"; }
    if (pr === "") kosong++; if (cls === "bad") beda++;
    const tr = el("tr", {className: "row"}, `<td>${r.besaran}</td><td>${r.satuan ?? ""}</td><td>${pr === "" ? '<span class="na">isi dari proposal H3</span>' : pr}</td><td class="n">${has}</td><td class="n ${cls}">${rat}</td>`);
    tr.dataset.f = [pr === "" ? "kosong" : "", /menunggu/.test(has) ? "" : "ada", cls === "bad" ? "meleset" : ""].join(" ");
    const more = el("tr", {className: "more hide"}, `<td colspan=5>${r.catatan || "Tidak ada catatan."}</td>`);
    tr.onclick = () => more.classList.toggle("hide");
    T.append(tr, more);
  }
  segment($("#predfilter"), [["semua", "Semua"], ["ada", "Sudah ada hasil"], ["meleset", "Beda ≥ 2 kali"], ["kosong", "Prediksi belum diisi"]], f => {
    $$("#predtab tr.row").forEach(tr => { const show = f === "semua" || tr.dataset.f.includes(f); tr.classList.toggle("hide", !show); tr.nextSibling.classList.add("hide"); });
  }, "semua");
  $("#pred-note").innerHTML = `Hijau: data dan prediksi berbeda kurang dari 2 kali. Merah: berbeda 2 kali atau lebih (${beda} baris), perlu dijelaskan di ringkasan teknis. ${kosong} baris prediksi belum diisi.`;
}

/* ---------- panel 5: klaim ---------- */
function claimStatus() {
  const H = CTX.h, C = CTX.c;
  return {
    berganti: C.flush ? "no" : "wait",
    tenang: H.hu3 == null ? "wait" : (H.hu3.frac_teraduk_spring < 0.5 ? "ok" : "no"),
    rawan: CTX.d.klaim_rawan?.status || "wait",
  };
}
function initB4() {
  const B = CTX.c.b4; if (!B) { $("#b4text").innerHTML = `<p>${NA}</p>`; return; }
  const T = B.tomini, D = B.dangkal, row = (lab, a, b) => `<tr><th>${lab}</th><td>${a}</td><td>${b}</td></tr>`;
  const S = x => x.teraduk ? `<b style="color:${COL.red}">${fmt(x.S, 1)} teraduk</b>` : `<b style="color:#3A6FA8">${fmt(x.S, 1)} berlapis</b>`;
  $("#b4tab").innerHTML = `<thead><tr><th></th><th>Teluk Tomini (data)</th><th>Teluk dangkal (contoh)</th></tr></thead><tbody>` +
    row("Kedalaman h", fmt(T.h_m, 0) + " m", fmt(D.h_m, 0) + " m") +
    row("Arus pasut U (M2)", fmt(T.U_ms, 3) + " m/s", fmt(D.U_ms, 1) + " m/s") +
    row("log₁₀(h/U³), ambang 2,7", S(T), S(D)) +
    row("Prisma pasut per siklus, 2a/h", fmt(T.prisma_per_siklus_pct, 2) + "% volume", fmt(D.prisma_per_siklus_pct, 0) + "% volume") +
    row("Waktu ganti bila hanya prisma pasut", fmt(T.T_prisma_hari, 0) + " hari", fmt(D.T_prisma_hari, 1) + " hari") +
    row("Waktu ganti teramati (GLORYS)", fmt(T.T_ganti_teramati_hari, 0) + " hari", "–") +
    row("Lintang, f", `${fmt(T.lintang, 1)}°, ${sci(T.f_s)} s⁻¹`, `${fmt(D.lintang, 0)}°, ${sci(D.f_s)} s⁻¹`) +
    row("Radius deformasi R = c/f", `${fmt(T.R_km, 0)} km (c ${fmt(T.c_ms, 2)} m/s)`, `${fmt(D.R_km, 0)} km (c ${fmt(D.c_ms, 2)} m/s)`) +
    row("R dibanding lebar teluk", fmt(T.R_per_lebar, 1) + "×", fmt(D.R_per_lebar, 1) + "×") +
    row("Periode inersia 2π/f", fmt(T.inersia_hari, 0) + " hari", fmt(D.inersia_hari, 1) + " hari") +
    row("Transpor Ekman τ/(ρ₀f)", fmt(T.M_Ek_m2s, 1) + " m²/s", fmt(D.M_Ek_m2s, 2) + " m²/s") + `</tbody>`;
  $("#b4note").textContent = `Kolom Tomini dari data (GEBCO, TPXO9, UTide Bitung untuk a, GLORYS, ERA5). Kolom teluk dangkal adalah contoh khas yang dipilih, bukan data lokasi tertentu: ${B.asumsi_dangkal}. Keduanya dihitung dengan rumus yang sama.`;
  $("#b4text").innerHTML = tpl(N.b4 || "");
}
async function initClaim() {
  const st = claimStatus(), C = CTX.c;
  const q = $("#claimq"); q.innerHTML = "“" + (N.claimParts || []).map(p => `<span class="part st-${st[p.k]}" data-k="${p.k}" tabindex="0" role="button">${p.t}</span>`).join(" ") + "”";
  q.after(el("div", {className: "legendrow"}, `<span style="color:${COL.lagoon}">didukung data</span><span class="lg-part">didukung sebagian</span><span style="color:${COL.red}">tidak didukung data</span><span style="color:${COL.amber}">belum bisa diuji atau menunggu hasil notebook</span><span style="color:${COL.muted}">klik bagian klaim untuk menyaring bukti</span>`));
  const badge = st.tenang === "ok" ? "Benar sebagian" : st.tenang === "no" ? "Tidak didukung data" : "Sementara: benar sebagian";
  $("#verdict").innerHTML = `<span class="vbadge">${badge}</span><div class="prose">${tpl(N.verdict?.text || "")}</div>`;
  const ev = $("#evidence"); ev.innerHTML = "";
  for (const e of N.evidence || []) {
    if ((e.need === "d" && !CTX.d.sst) || (e.need === "!d" && CTX.d.sst)) continue;
    const d = el("div", {className: "ev"}, `<h4>${e.t}</h4><p>${tpl(e.b)}</p>`); d.dataset.k = e.k;
    if (e.go) { const a = el("button", {textContent: "Lihat datanya"}); a.onclick = () => { if (e.go[0] === "peta") { showTab("peta"); if (e.go[1] && LY(e.go[1])._d) setLayer(e.go[1]); } else if (e.go[0] === "stasiun") showView(e.go[1]); else showTab(e.go[0]); }; d.appendChild(a); }
    ev.appendChild(d);
  }
  const choose = k => { $$("#claimq .part").forEach(p => p.classList.toggle("on", p.dataset.k === k)); $$("#evidence .ev").forEach(x => x.classList.toggle("dim", !!k && x.dataset.k !== k)); };
  $$("#claimq .part").forEach(p => { const f = () => choose(p.classList.contains("on") ? null : p.dataset.k); p.onclick = f; p.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }; });
  const lap = ["0-50m", "0-100m", "0-200m", "seluruh"], ms = ["DJF", "MAM", "JJA", "SON"], col = {DJF: COL.deep, MAM: COL.lagoon, JJA: COL.amber, SON: COL.red};
  Plotly.newPlot("flushchart", ms.map(m => ({x: lap.map(l => l === "seluruh" ? "seluruh kolom" : l.replace("-", "–").replace("m", " m")), y: lap.map(l => C.flush?.[`${l}|${m}`]?.T_hari), name: MUSIM[m], type: "bar", marker: {color: col[m]}})),
    LAY({barmode: "group", yaxis: AX({title: "hari"}), hovermode: "closest"}), PL);
  const M = await dash("mulut.json");
  if (M) Plotly.newPlot("yearchart", [
    {x: M.tahun, y: M["0-200m"], name: "0–200 m", type: "scatter", mode: "lines+markers", line: {color: COL.lagoon, width: 2.5}},
    {x: M.tahun, y: M.seluruh.map((v, i) => v - M["0-200m"][i]), name: "di bawah 200 m", type: "scatter", mode: "lines+markers", line: {color: COL.deep, width: 2.5}},
    {x: M.tahun, y: M.seluruh, name: "seluruh kolom", type: "scatter", mode: "lines+markers", line: {color: COL.muted, dash: "dot"}},
  ], LAY({yaxis: AX({title: "Sv"}), xaxis: AX({dtick: 1})}), PL);
}

/* ---------- panel 6: kalkulator ---------- */
function slider(box, id, lab, min, max, step, val, dec, tag = "", show = null) {
  const w = el("label", {}, `<span>${lab}${tag ? ` <span class="tag">${tag}</span>` : ""}</span>`);
  const s = el("input", {type: "range", id, min, max, step, value: val}); const o = el("output", {id: id + "o"});
  w.append(s, o); box.appendChild(w); const upd = () => o.textContent = show ? show(+s.value) : fmt(+s.value, dec); s.addEventListener("input", upd); upd(); s._upd = upd; return s;
}
const setS = (s, v) => { s.value = v; s.dispatchEvent(new Event("input")); };
function outRows(t, rows) { t.innerHTML = rows.map(([a, b, big]) => `<span>${a}</span><span class="n${big ? " big" : ""}">${b}</span>`).join(""); }
function presets(box, list, fn) { box.innerHTML = ""; list.forEach(([lab, v]) => { const b = el("button", {textContent: lab}); b.onclick = () => fn(v); box.appendChild(b); }); }
async function initCalc() {
  const C = CTX.c, H = CTX.h, G = 9.81, OM = 7.2921e-5, RE = 6.371e6, RHO = 1025, RA = 1.22, CD = 1.2e-3;
  /* A: h/U³ dengan U langsung (arus pasut TPXO9) */
  const uDefA = C.pasut_teluk?.U_median_ms ?? H.hu3?.U_spring_median_ms ?? 0.01;
  const bxa = $("#calcA");
  const A = {lh: slider(bxa, "aH", "Kedalaman h", 0.5, 3.5, 0.01, Math.log10(C.geom?.kedalaman_rata2_m || 1000), 0, "", v => fmt(10 ** v, 0) + " m"),
    lu: slider(bxa, "aU", "Arus pasut U", -3, 0.3, 0.01, Math.log10(uDefA), 3, C.pasut_teluk ? "median teluk, TPXO9" : "asumsi", v => fmt(10 ** v, 10 ** v < 0.1 ? 3 : 2) + " m/s"),
    s: slider(bxa, "aS", "Ambang Simpson–Hunter", 2.5, 3.0, 0.05, 2.7, 2)};
  const val = v => typeof v === "string" ? pick(CTX, v) : v;
  presets($("#presA"), N.presetA || [], v => { const h = val(v.h), u = val(v.U); if (h) setS(A.lh, Math.log10(h)); if (u) setS(A.lu, Math.log10(u)); });
  const updA = () => {
    const h = 10 ** +A.lh.value, U = 10 ** +A.lu.value, sc = +A.s.value, S = Math.log10(h / U ** 3), hc = 10 ** sc * U ** 3;
    outRows($("#outA"), [["log₁₀(h/U³)", fmt(S, 2), true],
      ["keadaan", S < sc ? `<span style="color:${COL.red}">teraduk penuh oleh pasut</span>` : `<span style="color:#3A6FA8">berlapis, pasut tidak cukup</span>`],
      ["kedalaman maksimum yang masih teraduk untuk U ini", hc < 1 ? fmt(hc * 100, 1) + " cm" : fmt(hc, hc < 10 ? 1 : 0) + " m"],
      ["arus minimum agar kedalaman ini teraduk", fmt((h / 10 ** sc) ** (1 / 3), 2) + " m/s"]]);
    const hs = Array.from({length: 140}, (_, i) => 10 ** (0.5 + i * 3 / 139)), Sv = hs.map(x => Math.log10(x / U ** 3));
    Plotly.react("calcAchart", [
      {x: hs, y: Sv.map(s => s < sc ? s : null), name: "teraduk", type: "scatter", mode: "lines", line: {color: COL.red, width: 3}},
      {x: hs, y: Sv.map(s => s >= sc ? s : null), name: "berlapis", type: "scatter", mode: "lines", line: {color: "#3A6FA8", width: 3}},
      {x: [h], y: [S], name: "pilihan", type: "scatter", mode: "markers", marker: {size: 13, color: COL.amber, line: {color: COL.deep, width: 2}}}],
      LAY({xaxis: AX({title: "kedalaman h (m)", type: "log"}), yaxis: AX({title: "log₁₀(h/U³)"}), hovermode: "closest",
        shapes: [{type: "line", xref: "paper", x0: 0, x1: 1, y0: sc, y1: sc, line: {dash: "dash", color: COL.muted}}]}), PL);
  };
  Object.values(A).forEach(s => s.addEventListener("input", updA)); updA();
  /* B */
  const AK = await b3("angin_klimatologi_bulanan.csv");
  const uDef = AK ? AK.reduce((s, r) => s + r.kecepatan_rata2_ms, 0) / AK.length : 3;
  const cDef = H.R?.c_ms ?? 2.0;
  const bxb = $("#calcB");
  const B = {lat: slider(bxb, "bLat", "Lintang |φ| (°)", 0.25, 10, 0.05, 0.5, 2, "kartu: 0,5° LS"),
    u: slider(bxb, "bU", "Kecepatan angin U₁₀ (m/s)", 1, 12, 0.1, Math.round(uDef * 10) / 10, 1, AK ? "rata-rata ERA5 di teluk" : "asumsi"),
    c: slider(bxb, "bC", "Gelombang baroklinik c (m/s)", 0.5, 3, 0.05, Math.round(cDef * 100) / 100, 2, H.R ? "dari profil GLORYS" : "asumsi"),
    az: slider(bxb, "bAz", "Viskositas eddy A_z (m²/s)", 0.005, 0.05, 0.005, 0.01, 3, "asumsi")};
  presets($("#presB"), N.presetB || [], v => setS(B.lat, v));
  const lebar = C.geom?.lebar_median_km;
  const updB = () => {
    const la = +B.lat.value, U = +B.u.value, c = +B.c.value, az = +B.az.value, f = 2 * OM * Math.sin(la * Math.PI / 180), be = 2 * OM * Math.cos(la * Math.PI / 180) / RE;
    const tau = RA * CD * U * U, M = tau / (RHO * f), DE = Math.PI * Math.sqrt(2 * az / f), R = c / f / 1e3, Req = Math.sqrt(c / be) / 1e3;
    outRows($("#outB"), [["parameter Coriolis f", sci(f) + " s⁻¹"], ["tegangan angin τ", fmt(tau, 4) + " N/m²"], ["transpor Ekman M = τ/(ρ₀f)", fmt(M, 2) + " m²/s", true],
      ["kedalaman lapisan Ekman D_E", fmt(DE, 0) + " m"], ["radius deformasi R = c/f", fmt(R, 0) + " km", true], ["radius ekuator √(c/β)", fmt(Req, 0) + " km"],
      ["R dibanding lebar teluk", lebar ? fmt(R / lebar, 1) + "×" : "–"]]);
    const ls = Array.from({length: 100}, (_, i) => 0.25 + i * 9.75 / 99), fs = ls.map(x => 2 * OM * Math.sin(x * Math.PI / 180));
    Plotly.react("calcBchart", [{x: ls, y: fs.map(ff => c / ff / 1e3), name: "R = c/f (km)", type: "scatter", mode: "lines", line: {color: COL.deep, width: 2.5}},
      {x: ls, y: fs.map(ff => tau / (RHO * ff)), name: "transpor Ekman (m²/s)", type: "scatter", mode: "lines", line: {color: COL.lagoon, width: 2.5}},
      {x: [la, la], y: [R, M], name: "pilihan", type: "scatter", mode: "markers", marker: {size: 12, color: COL.amber, line: {color: COL.deep, width: 2}}, showlegend: false}],
      LAY({xaxis: AX({title: "lintang |φ| (°)"}), yaxis: AX({title: "skala log", type: "log"}), hovermode: "closest",
        shapes: lebar ? [{type: "line", xref: "paper", x0: 0, x1: 1, y0: lebar, y1: lebar, line: {dash: "dot", color: COL.amber, width: 2}}] : [],
        annotations: lebar ? [{xref: "paper", x: 0.99, y: Math.log10(lebar), text: "lebar teluk", showarrow: false, xanchor: "right", yanchor: "bottom", font: {color: "#A8650B", size: 12}}] : []}), PL);
  };
  Object.values(B).forEach(s => s.addEventListener("input", updB)); updB();
  /* C */
  const bxc = $("#calcC"); const wl = el("label", {}, "<span>Lapisan</span>"); const sl = el("select", {id: "cLap"});
  ["0-50m", "0-100m", "0-200m", "seluruh"].forEach(l => sl.appendChild(el("option", {value: l, textContent: l === "seluruh" ? "seluruh kolom" : l.replace("-", "–").replace("m", " m")})));
  sl.value = "0-100m"; wl.append(sl, el("span")); bxc.appendChild(wl);
  const dq = slider(bxc, "cDq", "Perubahan aliran masuk (%)", -60, 60, 5, 0, 0);
  const updC = () => { const f = C.flush?.[`${sl.value}|tahunan`]; if (!f) return; const q = f.Q_masuk_Sv * (1 + dq.value / 100);
    outRows($("#outC"), [["volume lapisan", fmt(f.volume_km3, 0) + " km³"], ["aliran masuk", fmt(q, 3) + " Sv"], ["waktu ganti air", fmt(f.volume_km3 * 1e9 / (q * 1e6) / 86400, 0) + " hari", true],
      ["data tanpa perubahan", fmt(f.T_hari, 0) + " hari"]]); };
  sl.onchange = updC; dq.addEventListener("input", updC); updC();
  $("#calcsrc").innerHTML = `<b>Teraduk atau berlapis.</b> ${N.calc.A}<br><br><b>Rotasi dan angin.</b> ${N.calc.B}<br><br><b>Waktu ganti air.</b> ${N.calc.C}<br><br>${N.calc.src}`;
}

/* ---------- panel 7, 8 ---------- */
function initH8() {
  const isi = N.h8 && N.h8.soal && !/tulis di sini|belum diisi/i.test(N.h8.soal + N.h8.jawab);
  $("#h8resmi").style.display = isi ? "" : "none";
  if (isi) { $("#h8soal").innerHTML = tpl(N.h8.soal); $("#h8text").innerHTML = tpl(N.h8.jawab || ""); $("#h8chart").style.display = N.h8.chart ? "" : "none";
    if (N.h8.query && window.jawabSkenario) { const b = el("div", {className: "sk-out"}); $("#h8resmi").append(b); window.jawabSkenario(N.h8.query, b); } }
  if (window.initAsisten) window.initAsisten();
}
function initMethods() {
  const T = $("#dstab"); T.innerHTML = "<tr><th></th><th>Data</th><th>Produk atau sumber</th><th>Periode</th><th>Status</th></tr>";
  (N.datasets || []).forEach(r => T.append(el("tr", {}, r.map(x => tpl(x)).map((x, i) => i === 4 ? `<td><span class="pill ${/^Ada/.test(x) ? "ok" : "wait"}">${x}</span></td>` : `<td>${x}</td>`).join(""))));
  $("#steps").innerHTML = (N.steps || []).map(s => `<li>${tpl(s)}</li>`).join("");
  $("#limits").innerHTML = (N.limits || []).map(s => `<li>${tpl(s)}</li>`).join("");
  $("#repo").innerHTML = `Kode, notebook, dan data turunan: <a href="https://github.com/${N.repo}" target="_blank" rel="noopener">github.com/${N.repo}</a>. Untuk membuat ulang: jalankan <code>notebooks/Tomini_B3_hitungan.ipynb</code> (mengunduh data sendiri), salin hasilnya ke <code>data/derived/B3_hitungan/</code>, lalu <code>python scripts/buat_data_dashboard.py</code>. SST dan klorofil: <code>notebooks/Tomini_D4_SST_MUR.ipynb</code>, <code>Tomini_D5_klorofil.ipynb</code>, lalu <code>scripts/gabung_D4_D5.py</code>. Fluks panas: <code>notebooks/Tomini_D7_fluks_panas_ERA5.ipynb</code>, lalu <code>scripts/budget_panas_mur.py</code>. Pasut: <code>notebooks/Tomini_D1_D2_TPXO9.ipynb</code>.`;
  const tm = $("#team"); tm.innerHTML = "<tr><th>Anggota</th><th>Tugas</th></tr>"; (N.team || []).forEach(r => tm.append(el("tr", {}, `<td>${r[0]}</td><td>${r[1]}</td>`)));
}

/* ---------- panel 1: teluk yang hidup (peta arus beranimasi) ---------- */
let BAY_SEAS = "DJF";
function drawBayBg(c, v, proj, imL, imI, imC) {
  const g = c.createLinearGradient(0, 0, 0, v.h); g.addColorStop(0, "#0F3359"); g.addColorStop(1, "#0A2241");
  c.fillStyle = g; c.fillRect(0, 0, v.w, v.h);
  const put = (im, b, a) => { if (!im || !b) return; const p0 = proj(b[0][1], b[1][0]), p1 = proj(b[1][1], b[0][0]); c.globalAlpha = a; c.drawImage(im, p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]); c.globalAlpha = 1; };
  put(imI, PD?.isobat, .7);
  const tint = (im, col, a = 1) => { /* versi malam: gambar diwarnai ulang */
    if (!im || !PD) return; const o = document.createElement("canvas"); o.width = c.canvas.width; o.height = c.canvas.height; const x = o.getContext("2d");
    x.setTransform(c.getTransform()); const p0 = proj(PD.darat[0][1], PD.darat[1][0]), p1 = proj(PD.darat[1][1], PD.darat[0][0]);
    x.drawImage(im, p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, v.w, v.h);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(o, 0, 0); c.restore();
  };
  tint(imL, "#2F4A66"); tint(imC, "#9DB8D2", .85);
}
function drawBayLabels(c, v, proj) {
  c.clearRect(0, 0, v.w, v.h);
  const line = (pts, col, w, dash) => { c.beginPath(); pts.forEach(([x, y], i) => { const p = proj(x, y); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.stroke(); c.setLineDash([]); };
  line([[v.W, 0], [v.E, 0]], "rgba(227,155,45,.9)", 1.5, [3, 7]);
  line([[123.0, -0.7], [123.0, 0.55]], "rgba(18,163,151,1)", 3, []);
  c.textBaseline = "middle";
  const say = (t, x, y, font, col, halo, align = "left") => { c.font = font; c.textAlign = align; c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  const DARK = "rgba(11,37,69,.85)";
  const e = proj(Math.max(v.W, 119.75), 0); say("ekuator 0°", e[0] + 4, e[1] - 11, "600 12px 'IBM Plex Sans'", "#F2C47E", DARK);
  const m = proj(123.0, 0.12); say("penampang mulut", m[0] + 8, m[1], "600 12px 'IBM Plex Sans'", "#8FE3D9", DARK);
  for (const p of PLACES) {
    const x = p.hx ?? p.x, y = p.hy ?? p.y; if (x < v.W || x > v.E || y < v.S || y > v.N) continue;
    const q = proj(x, y);
    if (p.k === "kota") { c.beginPath(); c.arc(q[0], q[1], 2.6, 0, 7); c.fillStyle = "#E9DFC8"; c.fill(); say(p.t, q[0] + 6, q[1], "500 12px 'IBM Plex Sans'", "#E9DFC8", "rgba(43,64,88,.95)"); }
    else say(p.t, q[0], q[1], p.k === "air" ? "italic 500 15.5px 'IBM Plex Sans'" : "600 13px 'IBM Plex Sans'", p.k === "air" ? "#A9CBE5" : "#E3EEF6", DARK, "center");
  }
}
async function initBay() {
  const A = await dash("arus.json"); PD = PD || await dash("peta_dasar.json");
  const box = $("#baymap"), bg = $("#bay-bg"), fx = $("#bay-fx"), lb = $("#bay-lb");
  if (!A) { box.style.display = "none"; return; }
  const [imL, imI, imC] = await Promise.all([loadImg(imgURL("darat.png")), loadImg(imgURL("isobat.png")), loadImg(imgURL("pantai.png")), document.fonts?.ready]);
  const F = new FlowAnim(fx, {fade: .9, width: 1.2, dens: 430,
    colors: ["rgba(96,190,180,.28)", "rgba(130,214,204,.5)", "rgba(196,242,235,.78)", "rgba(255,255,255,.95)"]});
  let V = null, field = null;
  const cap = () => {
    if (!V) return; const ar = CTX.c.arus?.[BAY_SEAS], hari = F.dt * 60 / 86400;
    $("#bay-cap").innerHTML = `${MUSIM[BAY_SEAS]}, rata-rata 2015–2024 (GLORYS12, kedalaman 0,5 m)${ar ? `. Di tengah teluk ${fmt(ar.laju_rata2_ms, 2)} m/s` : ""}. ` +
      (REDUCE ? "Garis menunjukkan arah arus." : `Satu detik animasi setara ${fmt(hari, 1)} hari.`);
  };
  const layout = () => {
    const w = box.clientWidth, h = box.clientHeight, dpr = devicePixelRatio || 1; if (w < 20 || h < 20) return;
    const wide = getComputedStyle(box).position === "absolute";   /* layar lebar: teks di kiri menutupi sebagian peta */
    let dpp, W, cy = -0.3;
    if (wide) { dpp = Math.max(5.0 / (0.68 * w), 3.0 / h); W = 124.65 - w * dpp; }
    else { dpp = Math.max(5.4 / w, 2.9 / h); W = 121.9 - dpp * w / 2; }
    V = {W, E: W + dpp * w, N: cy + dpp * h / 2, S: cy - dpp * h / 2, w, h, dpp};
    const proj = (x, y) => [(x - V.W) / dpp, (V.N - y) / dpp];
    [bg, fx, lb].forEach(c => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + "px"; c.style.height = h + "px"; c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0); });
    drawBayBg(bg.getContext("2d"), V, proj, imL, imI, imC); drawBayLabels(lb.getContext("2d"), V, proj);
    F.setView(proj, [Math.max(V.W, A.lon[0]), Math.max(V.S, A.lat[0]), Math.min(V.E, A.lon[A.lon.length - 1]), Math.min(V.N, A.lat[A.lat.length - 1])], dpp, w, h);
    F.on = true; cap();
  };
  segment($("#seasonseg"), A.musim.map(m => [m, MUSIM[m]]), m => { BAY_SEAS = m; field = {lon: A.lon, lat: A.lat, U: A.u[m], V: A.v[m]}; F.setField(field); cap(); }, "DJF");
  new ResizeObserver(layout).observe(box); layout();
  const at = e => { const r = fx.getBoundingClientRect(); return [V.W + (e.clientX - r.left) * V.dpp, V.N - (e.clientY - r.top) * V.dpp]; };
  const pos = (x, y) => `${fmt(x, 2)}° BT, ${fmt(Math.abs(y), 2)}° ${y < 0 ? "LS" : "LU"}`;
  fx.addEventListener("mousemove", e => {
    if (!V) return; const [x, y] = at(e), uv = uvAt(field, x, y);
    fx.style.cursor = uv ? "crosshair" : "default";
    $("#bay-read").innerHTML = uv ? `Di ${pos(x, y)} arus mengalir <b>${fmt(Math.hypot(...uv), 2)} m/s</b> ke arah ${arah(...uv)}. Klik untuk memeriksa lokasi ini.` : `${pos(x, y)}: darat atau di luar data arus.`;
  });
  fx.addEventListener("click", async e => {
    if (!V || !MAP) return; const [x, y] = at(e); if (!uvAt(field, x, y)) return;
    showTab("peta"); await setLayer("arus", A.musim.indexOf(BAY_SEAS)); probe(x, y);
  });
}

/* ---------- panel 1 ---------- */
let MLD_MEAN;
function drawMouth(M, idx) {
  const svg = $("#mouthsvg"), C = CTX.c;
  const up = idx < 0 ? M["0-200m"].reduce((a, b) => a + b, 0) / M.tahun.length : M["0-200m"][idx];
  const all = idx < 0 ? M.seluruh.reduce((a, b) => a + b, 0) / M.tahun.length : M.seluruh[idx];
  const lo = all - up, qmax = Math.max(...M["0-200m"].map(Math.abs), ...M.seluruh.map((v, i) => Math.abs(v - M["0-200m"][i])));
  const X0 = 78, X1 = 540, Y0 = 40, Y1 = 312, HH = Y1 - Y0, zmax = C.geom?.kedalaman_maks_m || 3000;
  const zy = z => z <= 200 ? Y0 + 0.36 * HH * z / 200 : Y0 + 0.36 * HH + 0.64 * HH * Math.sqrt((z - 200) / (zmax - 200));   // 0–200 m diperbesar
  const w = q => 8 + 30 * Math.abs(q) / qmax, yU = zy(125), yL = zy(1100);
  const ticks = [0, 100, 200, 500, 1000, 2000, zmax].filter((v, i, a) => v <= zmax && a.indexOf(v) === i);
  const arrow = (y, q, col, txtcol, lab, above = false) => { // q < 0 = ke barat (masuk teluk)
    const dir = q < 0 ? -1 : 1, th = w(q), xa = dir < 0 ? X1 - 26 : X0 + 26, xb = dir < 0 ? X0 + 48 : X1 - 48, hd = 24 * dir;
    return `<path d="M${xa},${y - th / 2} L${xb},${y - th / 2} L${xb},${y - th / 2 - 9} L${xb + hd},${y} L${xb},${y + th / 2 + 9} L${xb},${y + th / 2} L${xa},${y + th / 2} Z" fill="${col}"/>
      <line class="flow ${dir > 0 ? "rev" : ""}" x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" stroke="${dir < 0 ? "#fff" : COL.deep}" stroke-width="2.5" opacity=".7"/>
      <text x="${above ? X1 - 8 : (X0 + X1) / 2}" y="${above ? Y0 + 19 : y + th / 2 + 22}" text-anchor="${above ? "end" : "middle"}" font-size="14.5" font-weight="600" fill="${txtcol}"${above ? ' paint-order="stroke" stroke="#BFE8E3" stroke-width="5"' : ""}>${lab}</text>`;
  };
  svg.innerHTML = `
    <defs><linearGradient id="gdeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E4A78"/><stop offset="1" stop-color="#0B2545"/></linearGradient></defs>
    <rect x="${X0}" y="${zy(200)}" width="${X1 - X0}" height="${Y1 - zy(200)}" fill="url(#gdeep)" rx="0"/>
    <rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${zy(200) - Y0}" fill="#BFE8E3"/>
    <line x1="${X0}" x2="${X1}" y1="${zy(200)}" y2="${zy(200)}" stroke="#fff" stroke-width="1" opacity=".5"/>
    ${MLD_MEAN ? `<line x1="${X0}" x2="${X1}" y1="${zy(MLD_MEAN)}" y2="${zy(MLD_MEAN)}" stroke="${COL.amber}" stroke-width="2" stroke-dasharray="5 4"/><text x="${X0 + 6}" y="${zy(MLD_MEAN) + 13}" font-size="11.5" fill="#8A5307">lapisan campuran rata-rata ${fmt(MLD_MEAN, 0)} m</text>` : ""}
    ${ticks.map(z => `<line x1="${X0 - 5}" x2="${X0}" y1="${zy(z)}" y2="${zy(z)}" stroke="#5B6E7C"/><text x="${X0 - 9}" y="${zy(z) + 4}" text-anchor="end" font-size="11" fill="#5B6E7C">${fmt(z, 0)}</text>`).join("")}
    <text x="16" y="${(Y0 + Y1) / 2}" font-size="11.5" fill="#5B6E7C" transform="rotate(-90 16 ${(Y0 + Y1) / 2})" text-anchor="middle">kedalaman (m)</text>
    <text x="${X0}" y="${Y0 - 12}" font-size="13" font-weight="600" fill="${COL.deep}">← ke dalam teluk</text>
    <text x="${X1}" y="${Y0 - 12}" font-size="13" font-weight="600" fill="${COL.deep}" text-anchor="end">ke Laut Maluku →</text>
    ${arrow(yU, up, COL.lagoon, COL.deep, `0–200 m: ${up < 0 ? "masuk" : "keluar"} ${fmt(Math.abs(up), 2)} Sv`, true)}
    ${arrow(yL, lo, "#DCEAF2", "#fff", `di bawah 200 m: ${lo < 0 ? "masuk" : "keluar"} ${fmt(Math.abs(lo), 2)} Sv`)}
    <text x="${X1 - 8}" y="${Y1 - 10}" text-anchor="end" font-size="12" fill="#BFD3E4">netto seluruh kolom ${fmt(all, 3)} Sv</text>`;
  $("#mouth-note").innerHTML = tpl(`${idx < 0 ? `Rata-rata ${M.tahun[0]}–${M.tahun[M.tahun.length - 1]}` : `Tahun ${M.tahun[idx]}`}. Lebar panah sebanding dengan transpor (GLORYS12, penampang 123,0° BT); 1 Sv = 1 juta m³ per detik. Dengan aliran ini, 100 m teratas berganti dalam sekitar {c.flush.0-100m|tahunan.T_hari:0} hari.`);
}
async function initSummary() {
  const box = $("#sum-text"); box.innerHTML = tpl(N.summary || "");
  const words = (box.textContent + " " + $("#ringkasan h1").textContent).replace(/menunggu hasil notebook/g, "x").trim().split(/\s+/).length;
  $("#sum-count").textContent = `Ringkasan untuk masyarakat: ${words} kata (batas 300).`;
  const k = $("#sum-kpi");
  [[tpl("{c.flush.0-100m|tahunan.T_hari:0}"), "hari", "waktu ganti air 100 m teratas"], [tpl("{c.geom.kedalaman_rata2_m:0}"), "m", "kedalaman rata-rata teluk"],
   [CTX.c.angin ? tpl("{bulan:c.angin.top1} & {bulan:c.angin.top2}") : tpl("{bulan:h.ekman.bulan_paling_sering_angin_lemah}"), "", "bulan paling sering angin lemah ≥ 7 hari"], [tpl("{pct:h.hu3.frac_teraduk_spring:0}"), "", "luas teluk yang teraduk pasut (spring)"]]
    .forEach(([v, u, l]) => k.appendChild(el("div", {className: "fig"}, `<div class="v">${v}${u && !/class="na"/.test(v) ? `<small>${u}</small>` : ""}</div><div class="l">${l}</div>`)));
  const AK = await b3("angin_klimatologi_bulanan.csv"), SK = await b3("stratifikasi_klimatologi.csv");
  const sk = SK ? SK.filter(r => r.kotak === "teluk") : null;
  if (sk && sk.length) MLD_MEAN = sk.reduce((a, r) => a + (r.mld_mlotst_m ?? r.mld_profil_m), 0) / sk.length;
  const M = await dash("mulut.json");
  if (M) {
    const ys = $("#yearseg"); ys.innerHTML = "";
    const items = [[-1, "Rata-rata"], ...M.tahun.map((y, i) => [i, String(y).slice(2)])];
    segment(ys, items.map(([i, l]) => [i, l === "Rata-rata" ? l : `’${l}`]), i => drawMouth(M, +i), -1);
    ys.title = "Pilih tahun";
  }
  /* kalender risiko */
  const ANG = await dash("angin.json");
  const key = AK ? Object.keys(AK[0]).find(x => x.startsWith("frac_hari_dalam_kejadian")) : null;
  const cal = $("#riskcal"); let SEL = null;
  const draw = thr => {
    const tk = (+thr).toFixed(1);
    const fr = ANG ? ANG.frac[tk] : (AK ? Array.from({length: 12}, (_, i) => AK.find(r => r.bulan === i + 1)?.[key] ?? null) : null);
    const sp = ANG ? ANG.kecepatan_bulanan_ms : (AK ? Array.from({length: 12}, (_, i) => AK.find(r => r.bulan === i + 1)?.kecepatan_rata2_ms ?? null) : null);
    const mx = fr ? Math.max(...fr.filter(v => v != null)) || 1 : 1;
    cal.innerHTML = "";
    for (let m = 1; m <= 12; m++) {
      const f = fr?.[m - 1], b = el("button", {}, `${f != null ? `<div class="bar" style="height:${Math.max(6, 100 * f / mx)}%;opacity:${0.35 + 0.65 * f / mx}"></div>` : ""}<span>${BLN3[m]}</span>`);
      b.setAttribute("aria-label", BULAN[m]);
      b.onclick = () => {
        SEL = m; $$("#riskcal button").forEach(x => x.classList.toggle("on", x === b));
        const s = sk?.find(r => r.bulan === m), ms = MUSIM_BULAN(m), fl = CTX.c.flush?.[`0-100m|${ms}`];
        $("#riskdetail").innerHTML = `<b>${BULAN[m]}</b>. ` +
          (f != null ? `${fmt(100 * f, 0)}% hari berada dalam masa angin &lt; ${fmt(+thr, 1)} m/s selama ≥ 7 hari; angin rata-rata ${fmt(sp[m - 1], 1)} m/s. ` : `Data angin: ${NA}. `) +
          (s ? `Lapisan campuran sekitar ${fmt(s.mld_mlotst_m ?? s.mld_profil_m, 0)} m. ` : "") +
          (fl ? `Waktu ganti air 100 m teratas pada ${MUSIM[ms]}: ${fmt(fl.T_hari, 0)} hari.` : "");
      };
      cal.appendChild(b);
    }
    const best = SEL ?? (fr ? fr.indexOf(Math.max(...fr.filter(v => v != null))) + 1 : 1);
    cal.children[best - 1].click();
    if (ANG) $("#riskthr-note").textContent = `${ANG.n_kejadian[tk]} masa angin lemah dalam 10 tahun dengan batas ${fmt(+thr, 1)} m/s.`;
  };
  if (ANG) {
    const box = el("div", {className: "seg", id: "riskthr"}), nt = el("p", {className: "note", id: "riskthr-note"});
    cal.before(el("p", {className: "note"}, "Batas angin lemah (rata-rata harian):"), box); cal.after(nt);
    segment(box, ANG.ambang.map(t => [String(t), `< ${fmt(t, 1)} m/s`]), draw, "3");
  } else draw("3");
}

/* ---------- mulai ---------- */
(async function main() {
  CTX.c = (await dash("calc.json")) || {};
  const hb = await b3("hasil_B3.json"); CTX.h = hb?.hasil || {}; CTX.hmeta = hb?.metadata || {};
  const hd = await d4("hasil_D4_D5.json"); CTX.d = hd?.hasil || {}; CTX.dmeta = hd?.metadata || {};
  const hf = await d7("hasil_fluks.json"); CTX.f = hf?.hasil || {}; CTX.fmeta = hf?.metadata || {};
  CTX.d.status_data = hd ? `Ada, diolah ${CTX.dmeta.dibuat_utc || ""} UTC` : "Notebook siap, hasil belum di repo";
  $("#buildinfo").innerHTML = `Data dashboard dibuat ${CTX.c.dibuat_utc || "–"} UTC${hb ? `; hasil notebook B3 ${CTX.hmeta.dibuat_utc || ""} UTC` : "; hasil notebook B3 belum diunggah"}${hd ? `; hasil SST dan klorofil ${CTX.dmeta.dibuat_utc || ""} UTC` : "; hasil SST dan klorofil belum diunggah"}${hf ? `; fluks panas ${CTX.fmeta.dibuat || ""}` : ""}.`;
  await initSummary(); initBay(); initMethods(); initH8(); initB4();
  await Promise.all([initPred(), initClaim(), initCalc()]);
  await initMap(); await initMapCharts(); await initStations();
  const h = location.hash.replace("#", ""); if (h && document.getElementById(h)) showTab(h);
})();
