'use strict';
// 2.0 colouring album: the uploaded colouring pages (kifesto/*.webp). No levels, no stars, no stickers:
// the child picks a page, taps the areas to fill them with colour, and the page is kept in the album
// (also half coloured). A coloured page can become "my picture": from then on the game shows it everywhere
// instead of its own picture (game tiles, cards, avatars ...), for this player only.

// album order: the games (in the order of the home screen), feelings, animals, fruits, plants, food, things
const KIFESTO = ["jatek_szamolas", "jatek_betuk", "jatek_vonal", "jatek_formak", "jatek_sorrend", "jatek_idegen", "jatek_erzesek", "jatek_gondolkodo", "jatek_memoria", "jatek_hianyzo", "jatek_kulonbseg", "jatek_kirako", "jatek_labirintus", "jatek_tortenet", "jatek_robot", "jatek_golyopalya", "jatek_fagyi", "jatek_szelektiv", "jatek_vilag", "jatek_tarsas", "jatek_szinezo", "kabala", "arc_alszik", "arc_asit", "arc_duhos", "arc_feszeng", "arc_finom", "arc_gondolkodik", "arc_ijedt", "arc_kotes", "arc_lehangolt", "arc_meglepett", "arc_morcos", "arc_mosoly", "arc_nevet", "arc_nyugodt", "arc_olel", "arc_sikit", "arc_sir", "arc_szomoru", "arc_vidam", "arc_vigyor", "arc_zavarban", "melylegzes", "helyzet_ajandek", "helyzet_szulinap", "helyzet_barat", "helyzet_fagyi", "helyzet_lufi", "helyzet_elvett_jatek", "helyzet_torony", "helyzet_vihar", "helyzet_kutya", "helyzet_meglepetes", "helyzet_este", "helyzet_elveszett_maci", "helyzet_dicseret", "helyzet_firka", "helyzet_pok", "helyzet_bohoc", "helyzet_asitas", "helyzet_enekles", "helyzet_bolt", "helyzet_mese", "helyzet_furdes", "baba", "gyerek", "felnott", "beszed", "integet", "futo", "uszo", "torolkozo", "kezfogas", "mutato_kez", "szem", "ful", "orr", "szaj", "lab", "bagoly", "balna", "barany", "beka", "csibe", "delfin", "dino", "eger", "egyszarvu", "elefant", "farkas", "flamingo", "hal", "hangya", "hernyo", "kacsa", "kakas", "katica", "kecske", "kenguru", "kigyo", "kikelo_csibe", "koala", "krokodil", "kutya", "kutya_egesz", "lo", "maci", "macska", "madar", "majom", "majom_egesz", "majom_szem", "malac", "mancs", "mehecske", "mokus", "nyuszi", "oroszlan", "tigris", "panda", "papagaj", "pillango", "pingvin", "pok", "polip", "rak", "roka", "sarkany", "sas", "sun", "tehen", "tehen_fej", "teknos", "gyik", "csiga", "okor", "oz", "meduza", "teve", "trex", "tropusi_hal", "tyuk", "vizilo", "zebra", "zsiraf", "alma", "afonya", "ananasz", "banan", "barack", "citrom", "cseresznye", "eper", "gorogdinnye", "kivi", "korte", "narancs", "szolo", "zold_alma", "gomba", "gesztenye", "paradicsom", "repa", "krumpli", "bambusz", "pisztacia", "vanilia", "nap", "nap_arc", "napfelkelte", "hold", "felho", "eso", "havazas", "szel", "vihar", "szivarvany", "csepp", "hoember", "csira", "noveny", "fa", "fenyo", "level", "falevelek", "napraforgo", "rozsa", "sarga_virag", "tulipan", "virag", "kaktusz", "tengerpart", "fuvas", "kenyer", "keksz", "fank", "fagyi", "csoki", "tojas", "tukortojas", "sajt", "tej", "tea", "leves", "tal_kanallal", "musli", "mez", "palacsinta", "pizza", "muffin", "suti", "torta", "nyaloka", "csokidarabok", "cukorszoras", "tolcser", "tolcser_alap", "kehely", "fagyikehely", "csillag", "lufi", "konyv", "haz", "homokora", "nagyito", "hallgato", "bohoc", "agy", "kad", "fogkefe", "flakon", "polo", "farmer", "rovidnadrag", "ruha", "kabat", "sal", "kesztyu", "zokni", "cipo", "bakancs", "baseballsapka", "szalmakalap", "cilinder", "napszemuveg", "bikini", "ajandek", "buli", "gyertya", "dob", "gitar", "hangjegyek", "dobokocka", "ceruza", "jegyzet", "iskolataska", "ebreszto", "idozito", "esernyo", "kastely", "gyemant", "csont", "szappan", "szivacs", "zuhany", "borond", "kosar", "bevasarlokocsi", "bankkartya", "labda", "kosarlabda", "lampa", "kulcs", "lajk", "robot", "plussmaci", "ledontott_torony", "szetdobalt_jatekok", "orisker", "auto", "taxi", "busz", "versenyauto", "dzsip", "mento", "tuzolto", "traktor", "bicikli", "robogo", "vonat", "repulo", "helikopter", "raketa", "ufo", "vitorlas", "iskola", "toll", "zsirkreta", "ollo", "papir", "boritek", "ujsag", "mikrofon", "ij", "serleg", "erme", "sziv", "sebtapasz", "jegkocka", "tegla", "szatyor", "kartondoboz", "konzerv", "gyumolcsle_doboz", "uvegpalack", "kuka", "joga", "uborka", "kalasz", "lyuk", "ustokos", "urhajos", "ora", "szamitogep", "jojo", "nyakkendo", "uszogumi", "zseblampa", "olajhordo", "wc", "album", "beallitasok", "kilepes", "cel_zaszlo", "pipa", "x_jel", "visszavonas", "hatra_lepes", "elore_lepes", "egy_jatekos", "tobb_jatekos", "nehezebb", "csillogas", "ragyogo_csillag", "golyo_rajt", "golyo_trambulin", "golyo_pocok", "golyo_fal"];

// Colours: 13 base colours, each in 5 shades (very light → dark). No black: faces and eyes must stay visible.
const HUES = [
  ['piros', 'rot', 'red', ['#FFCDD2', '#E57373', '#F44336', '#D32F2F', '#B71C1C']],
  ['narancs', 'orange', 'orange', ['#FFE0B2', '#FFB74D', '#FF9800', '#F57C00', '#E65100']],
  ['sárga', 'gelb', 'yellow', ['#FFF9C4', '#FFF176', '#FFEB3B', '#FBC02D', '#F9A825']],
  ['limezöld', 'limettengrün', 'lime', ['#F0F4C3', '#DCE775', '#CDDC39', '#AFB42B', '#827717']],
  ['zöld', 'grün', 'green', ['#C8E6C9', '#81C784', '#4CAF50', '#388E3C', '#1B5E20']],
  ['türkiz', 'türkis', 'turquoise', ['#B2EBF2', '#4DD0E1', '#00BCD4', '#0097A7', '#006064']],
  ['kék', 'blau', 'blue', ['#BBDEFB', '#64B5F6', '#2196F3', '#1976D2', '#0D47A1']],
  ['lila', 'lila', 'purple', ['#E1BEE7', '#BA68C8', '#9C27B0', '#7B1FA2', '#4A148C']],
  ['rózsaszín', 'rosa', 'pink', ['#F8BBD0', '#F06292', '#E91E63', '#C2185B', '#880E4F']],
  ['barna', 'braun', 'brown', ['#D7CCC8', '#BCAAA4', '#A1887F', '#795548', '#5D4037']],
  ['homokszín', 'sandfarben', 'sand', ['#FFF3E0', '#FFE0C2', '#F5C9A0', '#E0A97E', '#C68B59']],
  ['szürke', 'grau', 'gray', ['#FAFAFA', '#E0E0E0', '#BDBDBD', '#9E9E9E', '#757575']],
];
const SHADE_WORDS = [['nagyon világos ', 'világos ', '', 'sötét ', 'nagyon sötét '], ['sehr hell', 'hell', '', 'dunkel', 'sehr dunkel'], ['very light ', 'light ', '', 'dark ', 'very dark ']];
function shadeName(hue, shade) { const l = L(); const w = SHADE_WORDS[l][shade]; return w + HUES[hue][l]; }
const ZOOM_MAX = 4;

const CT = {
  title: () => T('Kifestőalbum', 'Malbuch', 'Colouring book'),
  pick: () => T('Színezz ki egy képet, és tedd be a játékba!', 'Mal ein Bild an und hol es ins Spiel!', 'Colour a picture and put it in the game!'),
  start: () => T('Válassz egy színt, és bökj a képre!', 'Wähle eine Farbe und tippe auf das Bild!', 'Pick a colour and tap the picture!'),
  saved: () => T('Elmentettem az albumba!', 'Im Malbuch gespeichert!', 'Saved in the colouring book!'),
  mine: () => T('Mostantól ez a te képed a játékban!', 'Ab jetzt ist das dein Bild im Spiel!', 'From now on this is your picture in the game!'),
  original: () => T('Visszatettem az eredeti képet.', 'Das ursprüngliche Bild ist wieder da.', 'The original picture is back.'),
  eraser: () => T('radír', 'Radiergummi', 'eraser'),
  clearQ: () => T('Kezdjük újra ezt a képet?', 'Dieses Bild neu anfangen?', 'Start this picture again?'),
  myPic: () => T('Legyen az én képem', 'Mein Bild im Spiel', 'My picture in the game'),
  backOrig: () => T('Eredeti kép', 'Originalbild', 'Original picture'),
};

// ---------------------------------------------------------------- line art and flood fill
const ART_N = 640;
const artCache = new Map();
/** A colouring page split into its areas: every closed area between the black lines gets a number. */
function loadArt(name, keep = true) {
  if (artCache.has(name)) return artCache.get(name);
  const p = new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = cv.height = ART_N;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, ART_N, ART_N);
      res(buildArt(g.getImageData(0, 0, ART_N, ART_N)));
    };
    img.onerror = rej;
    img.src = 'kifesto/' + name + '.webp';
  });
  if (keep) { artCache.set(name, p); p.catch(() => artCache.delete(name)); }
  return p;
}
function buildArt(id) {
  const N = ART_N, n = N * N, d = id.data;
  const lum = new Uint8Array(n), alpha = new Uint8Array(n), label = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const a = d[i * 4 + 3]; alpha[i] = a;
    const gray = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000;
    lum[i] = Math.round((gray * a + 255 * (255 - a)) / 255);
    label[i] = (a >= 128 && lum[i] >= 150) ? -1 : 0; // -1: free, 0: line or outside
  }
  // areas (4-neighbours); tiny specks between lines are treated as line
  const stack = new Int32Array(n); const sizes = [0]; let next = 1;
  for (let s = 0; s < n; s++) {
    if (label[s] !== -1) continue;
    const L = next++; let top = 0, size = 0; stack[top++] = s; label[s] = L;
    const members = [];
    while (top) {
      const p = stack[--top]; size++; members.push(p);
      const x = p % N;
      if (x > 0 && label[p - 1] === -1) { label[p - 1] = L; stack[top++] = p - 1; }
      if (x < N - 1 && label[p + 1] === -1) { label[p + 1] = L; stack[top++] = p + 1; }
      if (p >= N && label[p - N] === -1) { label[p - N] = L; stack[top++] = p - N; }
      if (p < n - N && label[p + N] === -1) { label[p + N] = L; stack[top++] = p + N; }
    }
    if (size < 40) { members.forEach(p => { label[p] = 0; }); next--; } else sizes.push(size);
  }
  // the colour of an area reaches 3 pixels into its lines, so no white seam stays along the edges
  const ext = Int32Array.from(label);
  let front = []; for (let i = 0; i < n; i++) if (label[i] > 0) front.push(i);
  for (let step = 0; step < 3; step++) {
    const nf = [];
    for (const p of front) {
      const x = p % N, L = ext[p];
      for (const q of [x > 0 ? p - 1 : -1, x < N - 1 ? p + 1 : -1, p - N, p + N]) {
        if (q < 0 || q >= n || ext[q] !== 0 || alpha[q] === 0) continue;
        ext[q] = L; nf.push(q);
      }
    }
    front = nf;
  }
  return { N, lum, alpha, label, ext, count: next - 1 };
}
/** The area under a finger: the area itself, or the nearest one when the tap hits a line. */
function areaAt(art, x, y) {
  const N = art.N; x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= N || y >= N) return 0;
  const L = art.label[y * N + x]; if (L > 0) return L;
  if (art.alpha[y * N + x] < 128) return 0; // outside the picture
  let best = 0, bd = 1e9; const R = 14;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
    const l = art.label[yy * N + xx]; const dd = dx * dx + dy * dy;
    if (l > 0 && dd < bd) { bd = dd; best = l; }
  }
  return best;
}
const hexRgb = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
/** Draws the page with its colours: colour × line art, so the black lines always stay black. */
function paintArt(art, fills, g) {
  const N = art.N, out = g.createImageData(N, N), o = out.data;
  const rgb = {}; for (const k in fills) rgb[k] = hexRgb(fills[k]);
  for (let i = 0; i < N * N; i++) {
    const a = art.alpha[i]; if (!a) continue;
    const c = rgb[art.ext[i]]; const f = art.lum[i] / 255;
    o[i * 4] = c ? c[0] * f : art.lum[i]; o[i * 4 + 1] = c ? c[1] * f : art.lum[i]; o[i * 4 + 2] = c ? c[2] * f : art.lum[i]; o[i * 4 + 3] = a;
  }
  g.putImageData(out, 0, 0);
}
function thumbOf(art, fills) {
  const big = document.createElement('canvas'); big.width = big.height = art.N;
  paintArt(art, fills, big.getContext('2d'));
  const sm = document.createElement('canvas'); sm.width = sm.height = 320;
  const g = sm.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, 320, 320);
  let url = sm.toDataURL('image/webp', 0.88);
  if (!url.startsWith('data:image/webp')) url = sm.toDataURL('image/png');
  return url;
}

// ---------------------------------------------------------------- saving (per player)
const pageKey = name => Store.current.id + '/' + name;
async function savePage(name, art, fills, icon) {
  const thumb = thumbOf(art, fills);
  // saved by the child: from now on the page is the child's own (the parent switch no longer removes it)
  await ColorDB.put(pageKey(name), { fills, thumb, icon: !!icon, t: Date.now() });
  if (icon) OwnPics.icons.set(name, thumb); else OwnPics.icons.delete(name);
}

// ---------------------------------------------------------------- album
function showColorAlbum() {
  CS = null;
  go('calbum', (root, scope) => {
    scope.later(250, () => Speech.say(CT.pick()));
    const wide = isWide();
    const cols = wide ? Math.max(6, Math.round(innerWidth / 150)) : innerWidth >= 600 ? 5 : 3;
    const grid = h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: '12px', paddingBottom: '16px' } });
    const cells = {};
    KIFESTO.forEach(name => {
      const img = h('img', { src: 'kifesto/' + name + '.webp', alt: '', draggable: 'false', loading: 'lazy', style: { width: '88%', height: '88%', objectFit: 'contain' } });
      const badge = h('div', { class: 'nopic', style: { position: 'absolute', top: '6px', right: '6px', display: 'none' } }, picOrEmoji('csillag', '⭐', 26));
      const cell = h('div', { class: 'card center press', style: { aspectRatio: '1', position: 'relative', cursor: 'pointer', background: '#fff', '--c': '#ffffff' }, onclick: () => showColoring(name) }, img, badge);
      cells[name] = { img, badge }; grid.append(cell);
    });
    // the child's own pages
    const refreshCells = async () => {
      for (const n in cells) { cells[n].img.src = 'kifesto/' + n + '.webp'; cells[n].badge.style.display = 'none'; }
      for (const k of await ColorDB.keys(Store.current.id + '/')) {
        const v = await ColorDB.get(k); const name = k.slice(String(Store.current.id).length + 1);
        if (scope.dead || !v || !cells[name]) continue;
        if (v.thumb) cells[name].img.src = v.thumb;
        if (v.icon) cells[name].badge.style.display = 'block';
      }
    };
    refreshCells();
    // "Colour all pictures": every page gets the ready colours and goes into the game; switched off, everything goes
    // back to how the child left it (same rule as the parents' switches).
    const allBtn = h('button', { class: 'calmchip colorchip', style: { flexShrink: 0 } }, '⏳');
    let allOn = null, allBusy = false;
    const drawAll = () => {
      allBtn.replaceChildren(picOrEmoji(allOn ? 'pipa' : 'jatek_szinezo', allOn ? '✅' : '🎨', 26),
        allOn ? T('Saját színek vissza', 'Eigene Farben zurück', 'My own colours back') : T('Színezd ki az összes képet!', 'Mal alle Bilder an!', 'Colour all pictures!'));
    };
    allIcons(Store.current.id, KIFESTO).then(v => { if (!scope.dead) { allOn = v; drawAll(); } });
    allBtn.onclick = async () => {
      if (allBusy || allOn == null) return;
      allBusy = true; allBtn.replaceChildren('⏳ ' + T('Egy pillanat…', 'Einen Moment…', 'One moment…'));
      await setAllIcons(Store.current.id, KIFESTO, !allOn, (i, n) => { if (!allOn) allBtn.replaceChildren('⏳ ' + Math.round(i / n * 100) + '%'); });
      Speech.say(allOn ? T('Visszatettem a saját színeidet.', 'Deine eigenen Farben sind wieder da.', 'Your own colours are back.')
        : T('Kiszíneztem az összes képet, és betettem a játékba!', 'Alle Bilder sind angemalt und im Spiel!', 'All pictures are coloured and in the game!'));
      allOn = !allOn; allBusy = false;
      if (!scope.dead) { drawAll(); refreshCells(); }
    };
    root.append(h('div', { class: 'screen' },
      h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px' } }, roundBtn('🏠', showHome),
        h('div', { class: 'h2', style: { flex: 1, textAlign: 'left', minWidth: '180px' }, onclick: () => Speech.say(CT.pick()) }, picOrEmoji('jatek_szinezo', '🎨', 34), ' ', CT.title()),
        allBtn),
      h('div', { class: 'grow scroll' }, grid)));
  }, { counts: true });
}

// ---------------------------------------------------------------- colouring a page
let CS = null; // the page being coloured: survives turning the phone
function showColoring(name) {
  if (!CS || CS.name !== name) CS = { name, art: null, fills: {}, hist: [], dirty: false, icon: false, hue: 0, shade: 2, eraser: false, z: 1, tx: 0, ty: 0, loaded: false };
  const st = CS;
  go('color', (root, scope) => {
    const wide = isWide();
    const back = () => showColorAlbum();
    const head = h('div', { class: 'row' }, roundBtn('🏠', () => { saveIfDirty(); showHome(); }),
      picButton('hatra_lepes', '⏪', () => { saveIfDirty(); back(); }, 52, false, CT.title()), h('div', { class: 'spacer' }));
    const saveIfDirty = () => { if (st.dirty && st.art) { st.dirty = false; savePage(st.name, st.art, st.fills, st.icon); } };
    const cv = h('canvas', { width: ART_N, height: ART_N, style: { background: '#fff', display: 'block', transformOrigin: '0 0' } });
    const g = cv.getContext('2d');
    // the picture sits in a frame; two fingers (or the + / − buttons) zoom in, so small areas can be coloured too
    const frame = h('div', { style: { position: 'relative', overflow: 'hidden', borderRadius: '18px', boxShadow: '0 4px 12px #0002', background: '#fff', touchAction: 'none' } }, cv);
    const holder = h('div', { class: 'center', style: { flex: '1', minHeight: 0, minWidth: 0 } }, frame);
    let side = 300;
    const clampView = () => {
      st.z = clamp(st.z, 1, ZOOM_MAX);
      st.tx = clamp(st.tx, side - side * st.z, 0); st.ty = clamp(st.ty, side - side * st.z, 0);
      cv.style.transform = `translate(${st.tx}px, ${st.ty}px) scale(${st.z})`;
      zoomOut.style.opacity = st.z > 1.01 ? 1 : .4;
    };
    const zoomAt = (k, cx, cy) => { // cx, cy: point in the frame that stays in place
      const nz = clamp(st.z * k, 1, ZOOM_MAX); const f = nz / st.z;
      st.tx = cx - (cx - st.tx) * f; st.ty = cy - (cy - st.ty) * f; st.z = nz; clampView();
    };
    const fit = () => {
      side = Math.max(120, Math.floor(Math.min(holder.clientWidth, holder.clientHeight)) - 4);
      frame.style.width = frame.style.height = side + 'px'; cv.style.width = cv.style.height = side + 'px';
      clampView();
    };
    const redraw = () => { if (st.art) paintArt(st.art, st.fills, g); };
    const fillAt = (clientX, clientY) => {
      if (!st.art) return;
      const b = cv.getBoundingClientRect();
      const A = areaAt(st.art, (clientX - b.left) / b.width * ART_N, (clientY - b.top) / b.height * ART_N);
      if (!A) return;
      const prev = st.fills[A] || null;
      const now = st.eraser ? null : HUES[st.hue][3][st.shade];
      if (prev === now) return;
      st.hist.push({ L: A, prev });
      if (now) st.fills[A] = now; else delete st.fills[A];
      st.dirty = true; redraw();
    };
    // one finger: a tap colours, a drag moves the zoomed picture; two fingers: zoom and move
    const pts = new Map(); let tapStart = null, pinch = null;
    const local = e => { const r = frame.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    frame.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      frame.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e));
      if (pts.size === 1) tapStart = { x: e.clientX, y: e.clientY, moved: false, last: local(e) };
      else { tapStart = null; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; }
    });
    frame.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, local(e));
      if (pts.size >= 2 && pinch) {
        const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        st.tx += m[0] - pinch.m[0]; st.ty += m[1] - pinch.m[1];
        if (pinch.d > 10) zoomAt(d / pinch.d, m[0], m[1]); else clampView();
        pinch = { d, m };
      } else if (tapStart) {
        if (Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) > 12) tapStart.moved = true;
        if (tapStart.moved && st.z > 1) { const p = local(e); st.tx += p[0] - tapStart.last[0]; st.ty += p[1] - tapStart.last[1]; clampView(); }
        tapStart.last = local(e);
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (e.type === 'pointerup' && tapStart && !tapStart.moved && pts.size === 0) fillAt(e.clientX, e.clientY);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) tapStart = null;
    };
    frame.addEventListener('pointerup', up); frame.addEventListener('pointercancel', up);
    frame.addEventListener('wheel', e => { e.preventDefault(); const p = local(e); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, p[0], p[1]); }, { passive: false });
    const zbtn = (t, k) => h('button', { class: 'roundbtn nopic', style: { position: 'absolute', right: '8px', width: '46px', height: '46px', fontSize: '28px', fontWeight: 900, padding: 0, color: '#5E35B1' },
      onclick: () => zoomAt(k, side / 2, side / 2) }, t);
    const zoomIn = zbtn('+', 1.6), zoomOut = zbtn('−', 1 / 1.6);
    zoomIn.style.top = '8px'; zoomOut.style.top = '60px';
    frame.append(zoomIn, zoomOut);
    // palette: the base colours (with the eraser), and the shades of the chosen colour below them
    const hueCols = 7;
    const hueRow = h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${hueCols},1fr)`, gap: '6px', width: '100%' } });
    const shadeRow = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '8px', width: '100%', marginTop: '10px', padding: '8px', borderRadius: '18px', background: '#ffffffaa' } });
    const pal = h('div', { style: { width: '100%', padding: '10px', boxSizing: 'border-box' } }, hueRow, shadeRow);
    const dot = (color, extra) => h('div', { class: 'center', style: Object.assign({ aspectRatio: '1', borderRadius: '50%', background: color, '--c': color, border: '1px solid #0003', cursor: 'pointer', transition: 'transform .15s' }, extra || {}) });
    const ring = (d, on) => { d.style.transform = on ? 'scale(1.15)' : ''; d.style.outline = on ? '4px solid #7E57C2' : 'none'; d.style.outlineOffset = '1px'; };
    const hueDots = HUES.map((hu, i) => { const d = dot(hu[3][2]); d.onclick = () => { st.hue = i; st.eraser = false; mark(); Speech.say(shadeName(i, st.shade)); }; hueRow.append(d); return d; });
    const er = dot('#fff', { border: '2px dashed #90A4AE' }); er.append(picOrEmoji('szivacs', '🧽', 26));
    er.onclick = () => { st.eraser = true; mark(); Speech.say(CT.eraser()); }; hueRow.append(er);
    const shadeDots = [0, 1, 2, 3, 4].map(k => { const d = dot('#fff'); d.onclick = () => { st.shade = k; st.eraser = false; mark(); Speech.say(shadeName(st.hue, k)); }; shadeRow.append(d); return d; });
    const mark = () => {
      hueDots.forEach((d, i) => ring(d, !st.eraser && i === st.hue)); ring(er, st.eraser);
      shadeDots.forEach((d, k) => { const c = HUES[st.hue][3][k]; d.style.background = c; d.style.setProperty('--c', c); ring(d, !st.eraser && k === st.shade); });
      shadeRow.style.opacity = st.eraser ? .45 : 1;
    };
    mark();
    // tools: undo, start again, save, my picture
    const undo = () => { const last = st.hist.pop(); if (!last) return; if (last.all) st.fills = last.all; else if (last.prev) st.fills[last.L] = last.prev; else delete st.fills[last.L]; st.dirty = true; redraw(); };
    const clear = () => dialog(root, CT.clearQ(), null, [[T('Nem', 'Nein', 'No')], [T('Igen', 'Ja', 'Yes'), () => {
      if (!Object.keys(st.fills).length) return; st.hist.push({ all: st.fills }); st.fills = {}; st.dirty = true; redraw(); }, '#E53935']]);
    const save = async () => { if (!st.art) return; st.dirty = false; await savePage(st.name, st.art, st.fills, st.icon); Speech.say(CT.saved()); celebrate(saveBtn); };
    const mineLabel = h('span', null);
    const minePic = h('img', { alt: '', style: { width: '34px', height: '34px', objectFit: 'contain' } });
    const showMine = () => {
      mineLabel.textContent = st.icon ? CT.backOrig() : CT.myPic();
      minePic.src = st.icon ? 'kepek/' + st.name + '.webp' : (st.art ? thumbOf(st.art, st.fills) : 'kepek/' + st.name + '.webp');
    };
    const mineBtn = h('button', { class: 'bigbtn nopic', style: { background: st.icon ? '#90A4AE' : '#FFB300', fontSize: '18px', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '22px' },
      onclick: async () => {
        if (!st.art) return;
        st.icon = !st.icon; st.dirty = false;
        await savePage(st.name, st.art, st.fills, st.icon);
        Speech.say(st.icon ? CT.mine() : CT.original());
        mineBtn.style.background = st.icon ? '#90A4AE' : '#FFB300'; mineBtn.style.setProperty('--c', mineBtn.style.background);
        showMine(); if (st.icon) celebrate(mineBtn);
      } }, minePic, mineLabel);
    // "colour it for me": the page in real-life colours, which the child can then change, save or use as a picture
    const auto = () => {
      const seeds = AUTO_FILLS[st.name]; if (!st.art || !seeds) return;
      const f = {};
      for (const [x, y, c] of seeds) { const A = areaAt(st.art, x, y); if (A) f[A] = c; }
      st.hist.push({ all: st.fills }); st.fills = f; st.dirty = true; redraw();
      Speech.say(T('Kiszíneztem! Ha szeretnéd, változtass rajta.', 'Fertig angemalt! Du kannst es noch ändern.', 'All coloured! You can still change it.'));
      celebrate(autoBtn);
    };
    const autoBtn = h('button', { class: 'bigbtn nopic', style: { background: '#B39DDB', fontSize: '18px', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '22px', color: '#311B92' }, onclick: auto },
      picOrEmoji('csillogas', '✨', 30), T('Színezd ki nekem!', 'Mal es für mich an!', 'Colour it for me!'));
    if (!AUTO_FILLS[st.name]) autoBtn.style.display = 'none';
    const ts = wide ? 44 : 52;
    const saveBtn = picButton('pipa', '✅', save, ts + 4, false, T('Mentés', 'Speichern', 'Save'));
    const toolRow = h('div', { class: 'row', style: { justifyContent: 'center', gap: '10px', flex: 'none' } },
      picButton('visszavonas', '↩️', undo, ts, false, T('Vissza', 'Zurück', 'Undo')),
      picButton('x_jel', '❌', clear, ts, false, T('Újra', 'Neu', 'Again')), saveBtn);
    const bigs = h('div', { class: 'row', style: { justifyContent: 'center', flexWrap: 'wrap', gap: '8px' } }, autoBtn, mineBtn);
    if (wide) [autoBtn, mineBtn].forEach(b => { b.style.fontSize = '15px'; b.style.padding = '5px 12px'; });
    if (wide) {
      // sideways: home, back and the tools above the picture; all colours on the right (scrollable on very short screens)
      head.append(toolRow);
      root.append(h('div', { class: 'screen', style: { flexDirection: 'row', gap: '12px', maxWidth: '1200px' } },
        h('div', { class: 'col', style: { flex: 1, minWidth: 0, alignItems: 'stretch', gap: '6px' } }, head, holder),
        h('div', { class: 'col', style: { width: '280px', flex: 'none', justifyContent: 'safe center', gap: '10px', overflowY: 'auto', maxHeight: '100%' } }, bigs, pal)));
    } else {
      root.append(h('div', { class: 'screen' }, head, holder, toolRow, bigs, h('div', { style: { width: '100%', maxWidth: '640px', margin: '0 auto' } }, pal)));
    }
    requestAnimationFrame(fit); scope.later(300, fit);
    scope.onEnd(saveIfDirty);
    // load the page (and what this child coloured on it before)
    (async () => {
      try { st.art = st.art || await loadArt(st.name); } catch (e) { return; }
      if (!st.loaded) {
        st.loaded = true;
        const v = await ColorDB.get(pageKey(st.name));
        if (v) { st.fills = v.fills || {}; st.icon = !!v.icon; }
        if (!scope.dead) Speech.say(CT.start());
      }
      if (scope.dead) return;
      mineBtn.style.background = st.icon ? '#90A4AE' : '#FFB300'; mineBtn.style.setProperty('--c', mineBtn.style.background);
      showMine(); redraw(); fit();
    })();
  }, { counts: true });
}
function celebrate(el) {
  try { el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 450 }); } catch (e) { }
}

// ---------------------------------------------------------------- parent setting: all pictures coloured
const THING_NAMES = new Set(['melylegzes', 'album', 'alma', 'afonya', 'ananasz', 'banan', 'barack', 'citrom', 'cseresznye', 'eper', 'gorogdinnye', 'kivi',
  'gomba', 'gesztenye', 'cel_zaszlo', 'nap', 'nap_arc', 'napfelkelte', 'hold', 'felho', 'eso', 'havazas', 'szel', 'szivarvany', 'csepp', 'csira', 'noveny', 'fa', 'fenyo', 'level', 'falevelek', 'napraforgo', 'rozsa', 'sarga_virag', 'kaktusz', 'tengerpart', 'korte', 'narancs', 'szolo', 'zold_alma', 'paradicsom', 'repa', 'krumpli', 'bambusz', 'pisztacia', 'vanilia', 'tojas', 'tukortojas', 'sajt', 'tej', 'tea', 'leves', 'tal_kanallal', 'musli', 'mez', 'palacsinta', 'pizza', 'muffin', 'suti', 'torta', 'nyaloka', 'csokidarabok', 'cukorszoras', 'tolcser', 'tolcser_alap', 'kehely', 'fagyikehely', 'kenyer', 'keksz', 'fank', 'fagyi', 'csoki', 'csillag', 'lufi', 'konyv', 'haz', 'homokora', 'nagyito', 'hallgato', 'bohoc', 'beallitasok', 'kilepes',
  'vihar', 'tulipan', 'virag', 'agy', 'kad', 'fogkefe', 'flakon', 'polo', 'farmer', 'rovidnadrag', 'ruha', 'kabat', 'sal', 'kesztyu', 'zokni', 'cipo', 'bakancs', 'baseballsapka', 'szalmakalap', 'cilinder', 'napszemuveg', 'bikini',
  'ajandek', 'buli', 'gyertya', 'dob', 'gitar', 'hangjegyek', 'dobokocka', 'ceruza', 'jegyzet', 'iskolataska', 'ebreszto', 'idozito', 'esernyo', 'kastely', 'gyemant', 'csont', 'szappan', 'szivacs', 'zuhany', 'borond', 'kosar', 'bevasarlokocsi', 'bankkartya',
  'labda', 'kosarlabda', 'lampa', 'kulcs', 'lajk',
  'robot', 'plussmaci', 'ledontott_torony', 'szetdobalt_jatekok', 'orisker', 'auto', 'taxi', 'busz', 'versenyauto', 'dzsip', 'mento', 'tuzolto', 'traktor', 'bicikli', 'robogo', 'vonat', 'repulo', 'helikopter', 'raketa', 'ufo', 'vitorlas', 'iskola', 'toll', 'zsirkreta', 'ollo', 'papir', 'boritek', 'ujsag', 'mikrofon', 'ij', 'serleg', 'erme', 'sziv', 'sebtapasz', 'jegkocka', 'tegla', 'szatyor', 'kartondoboz', 'konzerv', 'gyumolcsle_doboz', 'uvegpalack', 'kuka',
  'pipa', 'x_jel', 'visszavonas', 'hatra_lepes', 'elore_lepes', 'egy_jatekos', 'tobb_jatekos', 'nehezebb', 'csillogas', 'ragyogo_csillag', 'golyo_rajt', 'golyo_trambulin', 'golyo_pocok', 'golyo_fal', 'uborka', 'kalasz', 'lyuk', 'ustokos', 'ora', 'szamitogep', 'jojo', 'nyakkendo', 'uszogumi', 'zseblampa', 'olajhordo', 'wc']);
/** Things: the game icons, fruits, plants, food and objects. */
const THING_PAGES = KIFESTO.filter(n => n.startsWith('jatek_') || THING_NAMES.has(n));
/** Characters: the mascot, the animals and the faces. */
const CHARACTER_PAGES = KIFESTO.filter(n => !THING_PAGES.includes(n));

async function allIcons(pid, names) {
  for (const n of names) { const v = await ColorDB.get(pid + '/' + n); if (!v || !v.icon) return false; }
  return true;
}
/**
 * Parent switch on: all these pages coloured and used in the game for this player. Pages the child has not coloured
 * get the ready colours and are marked "auto"; the child's own pages keep their colours ("parentIcon" marks those that
 * the switch made "my picture"). Switch off: everything back to how the child left it – the "auto" pages are removed
 * (empty again in the album), and only the pictures the child chose stay in the game.
 */
async function setAllIcons(pid, names, on, progress = null) {
  let done = 0;
  for (const n of names) {
    if (progress && done++ % 8 === 0) progress(done, names.length);
    const key = pid + '/' + n;
    let v = await ColorDB.get(key);
    if (on) {
      if (!v) {
        const seeds = AUTO_FILLS[n]; let art;
        try { art = await loadArt(n, false); } catch (e) { continue; }
        const fills = {};
        for (const [x, y, c] of seeds || []) { const A = areaAt(art, x, y); if (A) fills[A] = c; }
        v = { fills, thumb: thumbOf(art, fills), icon: true, auto: true, t: Date.now() };
      } else if (!v.icon) { v.icon = true; v.parentIcon = true; }
      else continue;
      await ColorDB.put(key, v);
    } else if (v) {
      if (v.auto) await ColorDB.del(key);
      else if (v.parentIcon) { v.icon = false; delete v.parentIcon; await ColorDB.put(key, v); }
    }
  }
  if (OwnPics.pid === pid) await OwnPics.load();
}
/** The parent section: per player, characters and things each on or off. */
function colouredPicturesSection(section) {
  const rows = Store.players.map(p => {
    const label = h('b', { style: { fontSize: '17px' } }, p.avatar + (p.name ? ' ' + p.name : ''));
    const chip = (text, pages) => {
      const b = h('button', { class: 'pill', style: { flex: 1, fontSize: '16px', fontWeight: 800 } }, '⚪ ' + text);
      let on = null, busy = false;
      const draw = () => { b.textContent = (on ? '🎨 ' : '⚪ ') + text; b.classList.toggle('on', !!on); };
      allIcons(p.id, pages).then(v => { on = v; draw(); });
      b.onclick = async () => {
        if (busy || on == null) return;
        busy = true; b.textContent = '⏳ ' + text;
        await setAllIcons(p.id, pages, !on); on = !on; busy = false; draw();
      };
      return b;
    };
    return h('div', { class: 'col', style: { alignItems: 'stretch', gap: '6px' } }, label,
      h('div', { class: 'row', style: { gap: '8px' } }, chip(T('Figurák', 'Figuren', 'Characters'), CHARACTER_PAGES), chip(T('Tárgyak', 'Dinge', 'Things'), THING_PAGES)));
  });
  return section(T('Kiszínezett képek', 'Angemalte Bilder', 'Coloured pictures'),
    h('div', { class: 'small' }, T('A kifestők valódi színekkel kiszínezve kerülnek a játékba. A figurák (kabala, állatok, arcok) és a tárgyak (játékikonok, gyümölcsök, ételek, tárgyak) külön kapcsolhatók, játékosonként. Amit a gyerek már maga kiszínezett, az megmarad.',
      'Die Malbilder kommen in echten Farben angemalt ins Spiel. Figuren (Maskottchen, Tiere, Gesichter) und Dinge (Spielsymbole, Obst, Essen, Gegenstände) lassen sich getrennt schalten, für jeden Spieler einzeln. Was das Kind selbst angemalt hat, bleibt erhalten.',
      'The colouring pages come into the game coloured in real-life colours. Characters (mascot, animals, faces) and things (game icons, fruit, food, objects) can be switched separately, for each player. Whatever your child coloured stays.')),
    ...rows, hintsAgainButton());
}
/** Parents: show the home-screen hint about the yellow colouring button again (all players). */
function hintsAgainButton() {
  const b = h('button', { class: 'pill', style: { fontSize: '16px', fontWeight: 800, alignSelf: 'flex-start' } }, '💡 ' + T('Tippek újra', 'Tipps wieder zeigen', 'Show tips again'));
  b.onclick = () => { Store.players.forEach(p => ColorHint.reset(p.id)); welcomedFor = -1; b.textContent = '✅ ' + T('Tippek újra', 'Tipps wieder zeigen', 'Show tips again'); };
  return b;
}
