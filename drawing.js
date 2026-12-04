'use strict';
// Free drawing (game 21): a kid-sized paint program. Pencil with four line widths, paint bucket, eraser and a few
// shapes; every colour of the album palette plus black and white; undo, start again, zoom with two fingers or
// + / −, and the child's drawings kept per player ("Rajzaim").

const DRAW_N = 900;              // the sheet in canvas pixels (square)
const DRAW_SIZES = [6, 14, 28, 52];
const DRAW_HIST = 12;            // undo steps
const DRAW_EXTRA = [['#212121', ['fekete', 'schwarz', 'black']], ['#FFFFFF', ['fehér', 'weiß', 'white']]];

const DT = {
  title: () => T('Szabad rajz', 'Freies Malen', 'Free drawing'),
  start: () => T('Rajzolj, amit csak szeretnél! Válassz színt, aztán húzd az ujjad a lapon.', 'Mal, was du willst! Wähle eine Farbe und zieh den Finger über das Blatt.', 'Draw whatever you like! Pick a colour and move your finger over the paper.'),
  saved: () => T('Elmentettem a rajzaid közé!', 'In deinen Bildern gespeichert!', 'Saved with your drawings!'),
  clearQ: () => T('Kezdjük újra a rajzot?', 'Fangen wir das Bild neu an?', 'Start the drawing again?'),
  mine: () => T('Rajzaim', 'Meine Bilder', 'My drawings'),
  newOne: () => T('Új rajz', 'Neues Bild', 'New drawing'),
  delQ: () => T('Kitöröljük ezt a rajzot?', 'Löschen wir dieses Bild?', 'Delete this drawing?'),
};
const DRAW_TOOLS = [
  ['pen', 'ceruza', '✏️', ['ceruza', 'Stift', 'pencil']],
  ['fill', null, '🪣', ['festékes vödör', 'Farbeimer', 'paint bucket']],
  ['eraser', 'szivacs', '🧽', ['radír', 'Radiergummi', 'eraser']],
  ['line', null, null, ['vonal', 'Linie', 'line']],
  ['circle', null, null, ['kör', 'Kreis', 'circle']],
  ['rect', null, null, ['négyzet', 'Viereck', 'square']],
  ['star', null, null, ['csillag', 'Stern', 'star']],
  ['heart', null, null, ['szív', 'Herz', 'heart']],
];
const DRAW_SIZE_WORDS = [['vékony', 'dünn', 'thin'], ['közepes', 'mittel', 'medium'], ['vastag', 'dick', 'thick'], ['nagyon vastag', 'sehr dick', 'very thick']];
const tw = a => T(a[0], a[1], a[2]);

let DS = null; // the drawing in progress: survives turning the phone
function drawKey(id) { return 'rajz/' + Store.current.id + '/' + id; }

/** Shape outline path in a box (x0,y0)-(x1,y1). */
function shapePath(g, kind, x0, y0, x1, y1) {
  const l = Math.min(x0, x1), t = Math.min(y0, y1), w = Math.abs(x1 - x0), hh = Math.abs(y1 - y0);
  const cx = l + w / 2, cy = t + hh / 2;
  g.beginPath();
  if (kind === 'line') { g.moveTo(x0, y0); g.lineTo(x1, y1); }
  else if (kind === 'circle') g.ellipse(cx, cy, Math.max(1, w / 2), Math.max(1, hh / 2), 0, 0, Math.PI * 2);
  else if (kind === 'rect') g.rect(l, t, w, hh);
  else if (kind === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1;
      const x = cx + Math.cos(a) * r * w / 2, y = cy + (Math.sin(a) * r + 0.1) * hh / 2;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath();
  } else if (kind === 'heart') {
    g.moveTo(cx, t + hh * 0.3);
    g.bezierCurveTo(cx, t, l, t, l, t + hh * 0.32);
    g.bezierCurveTo(l, t + hh * 0.6, cx, t + hh * 0.78, cx, t + hh);
    g.bezierCurveTo(cx, t + hh * 0.78, l + w, t + hh * 0.6, l + w, t + hh * 0.32);
    g.bezierCurveTo(l + w, t, cx, t, cx, t + hh * 0.3);
    g.closePath();
  }
}
function shapeIcon(kind) {
  const c = h('canvas', { width: 64, height: 64, style: { width: '30px', height: '30px' } });
  const g = c.getContext('2d'); g.lineWidth = 6; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#4E342E';
  shapePath(g, kind, 10, 10, 54, 54); g.stroke();
  return c;
}

/** Paint bucket: fills the area of similar colour around (x, y). */
function floodFill(g, x, y, hex) {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= DRAW_N || y >= DRAW_N) return false;
  const img = g.getImageData(0, 0, DRAW_N, DRAW_N), d = img.data, N = DRAW_N;
  const r = parseInt(hex.slice(1, 3), 16), gg = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  const i0 = (y * N + x) * 4, sr = d[i0], sg = d[i0 + 1], sb = d[i0 + 2];
  if (Math.abs(sr - r) + Math.abs(sg - gg) + Math.abs(sb - b) < 12) return false;
  const near = i => Math.abs(d[i] - sr) + Math.abs(d[i + 1] - sg) + Math.abs(d[i + 2] - sb) < 110;
  const seen = new Uint8Array(N * N), stack = [x, y];
  while (stack.length) {
    const py = stack.pop(), px0 = stack.pop();
    let px = px0;
    while (px > 0 && !seen[py * N + px - 1] && near((py * N + px - 1) * 4)) px--;
    let upOk = false, dnOk = false;
    for (; px < N; px++) {
      const p = py * N + px;
      if (seen[p] || !near(p * 4)) break;
      seen[p] = 1;
      if (py > 0) { const q = p - N; const ok = !seen[q] && near(q * 4); if (ok && !upOk) stack.push(px, py - 1); upOk = ok; }
      if (py < N - 1) { const q = p + N; const ok = !seen[q] && near(q * 4); if (ok && !dnOk) stack.push(px, py + 1); dnOk = ok; }
    }
  }
  // one pixel more, so no white seam stays at soft line edges
  const grow = seen.slice();
  for (let p = N; p < N * N - N; p++) if (!seen[p] && (seen[p - 1] || seen[p + 1] || seen[p - N] || seen[p + N])) grow[p] = 1;
  for (let p = 0; p < N * N; p++) if (grow[p]) { const i = p * 4; d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  return true;
}

function showDrawing(openId) {
  if (!DS || DS.pid !== Store.current.id || (openId !== undefined && DS.id !== openId)) {
    DS = { pid: Store.current.id, id: openId || Date.now(), img: null, loadedFrom: openId || null, hist: [], dirty: false, tool: 'pen', size: 1, hue: 0, shade: 2, extra: -1, z: 1, tx: 0, ty: 0 };
  }
  const st = DS;
  go('draw', (root, scope) => {
    const wide = isWide();
    const cv = h('canvas', { width: DRAW_N, height: DRAW_N, style: { background: '#fff', display: 'block', transformOrigin: '0 0', position: 'absolute', left: 0, top: 0 } });
    const pv = h('canvas', { width: DRAW_N, height: DRAW_N, style: { display: 'block', transformOrigin: '0 0', position: 'absolute', left: 0, top: 0, pointerEvents: 'none' } });
    const g = cv.getContext('2d', { willReadFrequently: true }), pg = pv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, DRAW_N, DRAW_N);
    if (st.img) g.putImageData(st.img, 0, 0);
    const keep = () => { st.img = g.getImageData(0, 0, DRAW_N, DRAW_N); };
    const snap = () => { st.hist.push(g.getImageData(0, 0, DRAW_N, DRAW_N)); if (st.hist.length > DRAW_HIST) st.hist.shift(); };
    const color = () => st.tool === 'eraser' ? '#FFFFFF' : st.extra >= 0 ? DRAW_EXTRA[st.extra][0] : HUES[st.hue][3][st.shade];
    const width = () => DRAW_SIZES[st.size] * (st.tool === 'eraser' ? 1.6 : 1);
    const saveNow = async () => {
      st.dirty = false; keep();
      const full = cv.toDataURL('image/png');
      const t = h('canvas', { width: 240, height: 240 }); t.getContext('2d').drawImage(cv, 0, 0, 240, 240);
      await ColorDB.put(drawKey(st.id), { png: full, thumb: t.toDataURL('image/png'), t: Date.now() });
    };
    const saveIfDirty = () => { if (st.dirty) saveNow(); };

    // the sheet in a frame; two fingers (or + / −) zoom and move it, one finger draws
    const frame = h('div', { style: { position: 'relative', overflow: 'hidden', borderRadius: '18px', boxShadow: '0 4px 12px #0002', background: '#fff', touchAction: 'none', cursor: 'crosshair' } }, cv, pv);
    const holder = h('div', { class: 'center', style: { flex: '1', minHeight: 0, minWidth: 0 } }, frame);
    let side = 300;
    const clampView = () => {
      st.z = clamp(st.z, 1, ZOOM_MAX);
      st.tx = clamp(st.tx, side - side * st.z, 0); st.ty = clamp(st.ty, side - side * st.z, 0);
      const tr = `translate(${st.tx}px, ${st.ty}px) scale(${st.z})`; cv.style.transform = tr; pv.style.transform = tr;
      zoomOut.style.opacity = st.z > 1.01 ? 1 : .4;
    };
    const zoomAt = (k, cx, cy) => {
      const nz = clamp(st.z * k, 1, ZOOM_MAX); const f = nz / st.z;
      st.tx = cx - (cx - st.tx) * f; st.ty = cy - (cy - st.ty) * f; st.z = nz; clampView();
    };
    const fit = () => {
      side = Math.max(120, Math.floor(Math.min(holder.clientWidth, holder.clientHeight)) - 4);
      frame.style.width = frame.style.height = side + 'px';
      for (const c of [cv, pv]) c.style.width = c.style.height = side + 'px';
      clampView();
    };
    const toSheet = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * DRAW_N, (e.clientY - b.top) / b.height * DRAW_N]; };
    const local = e => { const r = frame.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

    const pts = new Map(); let act = null, pinch = null;
    const cancelAct = () => {
      if (!act) return;
      if (act.snapped) { const last = st.hist.pop(); if (last) g.putImageData(last, 0, 0); }
      pg.clearRect(0, 0, DRAW_N, DRAW_N); act = null;
    };
    frame.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      frame.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e));
      if (pts.size === 1) {
        const p = toSheet(e);
        if (st.tool === 'fill') {
          snap();
          if (floodFill(g, p[0], p[1], color())) { st.dirty = true; keep(); } else st.hist.pop();
          return;
        }
        act = { tool: st.tool, a: p, last: p, mid: p, snapped: false };
        if (st.tool === 'pen' || st.tool === 'eraser') {
          snap(); act.snapped = true;
          g.fillStyle = color(); g.beginPath(); g.arc(p[0], p[1], width() / 2, 0, Math.PI * 2); g.fill();
        }
      } else {
        cancelAct();
        const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
      }
    });
    frame.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, local(e));
      if (pts.size >= 2 && pinch) {
        const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        st.tx += m[0] - pinch.m[0]; st.ty += m[1] - pinch.m[1];
        if (pinch.d > 10) zoomAt(d / pinch.d, m[0], m[1]); else clampView();
        pinch = { d, m };
        return;
      }
      if (!act) return;
      const p = toSheet(e);
      if (act.tool === 'pen' || act.tool === 'eraser') {
        // smooth line: a curve through the middle points
        const mid = [(act.last[0] + p[0]) / 2, (act.last[1] + p[1]) / 2];
        g.strokeStyle = color(); g.lineWidth = width(); g.lineCap = g.lineJoin = 'round';
        g.beginPath(); g.moveTo(act.mid[0], act.mid[1]); g.quadraticCurveTo(act.last[0], act.last[1], mid[0], mid[1]); g.stroke();
        act.last = p; act.mid = mid; st.dirty = true;
      } else {
        act.last = p;
        pg.clearRect(0, 0, DRAW_N, DRAW_N);
        pg.strokeStyle = color(); pg.lineWidth = width(); pg.lineCap = pg.lineJoin = 'round';
        shapePath(pg, act.tool, act.a[0], act.a[1], p[0], p[1]); pg.stroke();
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (act && pts.size === 0) {
        if (act.tool === 'pen' || act.tool === 'eraser') {
          g.strokeStyle = color(); g.lineWidth = width(); g.lineCap = g.lineJoin = 'round';
          g.beginPath(); g.moveTo(act.mid[0], act.mid[1]); g.lineTo(act.last[0], act.last[1]); g.stroke();
          st.dirty = true; keep();
        } else if (Math.hypot(act.last[0] - act.a[0], act.last[1] - act.a[1]) > 8) {
          snap();
          g.strokeStyle = color(); g.lineWidth = width(); g.lineCap = g.lineJoin = 'round';
          shapePath(g, act.tool, act.a[0], act.a[1], act.last[0], act.last[1]); g.stroke();
          st.dirty = true; keep();
        }
        pg.clearRect(0, 0, DRAW_N, DRAW_N); act = null;
      }
      if (pts.size < 2) pinch = null;
    };
    frame.addEventListener('pointerup', up); frame.addEventListener('pointercancel', up);
    frame.addEventListener('wheel', e => { e.preventDefault(); const p = local(e); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, p[0], p[1]); }, { passive: false });
    const zbtn = (t, k) => h('button', { class: 'roundbtn nopic', style: { position: 'absolute', right: '8px', width: '46px', height: '46px', fontSize: '28px', fontWeight: 900, padding: 0, color: '#5E35B1', zIndex: 2 },
      onclick: () => zoomAt(k, side / 2, side / 2) }, t);
    const zoomIn = zbtn('+', 1.6), zoomOut = zbtn('−', 1 / 1.6);
    zoomIn.style.top = '8px'; zoomOut.style.top = '60px';
    frame.append(zoomIn, zoomOut);

    // tools and line widths
    const ring = (d, on) => { d.style.transform = on ? 'scale(1.12)' : ''; d.style.outline = on ? '4px solid #7E57C2' : 'none'; d.style.outlineOffset = '1px'; };
    const tb = 46;
    const toolBtns = DRAW_TOOLS.map(([id, pic, emo, words]) => {
      const b = h('button', { class: 'picbtn', 'aria-label': tw(words), style: { width: tb + 'px', height: tb + 'px' } },
        pic ? picOrEmoji(pic, emo, 28) : emo ? h('span', { style: { fontSize: '26px' } }, emo) : shapeIcon(id));
      b.onclick = () => { st.tool = id; markAll(); Speech.say(tw(words)); };
      return [id, b];
    });
    const toolRow = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', width: '100%', justifyItems: 'center' } }, ...toolBtns.map(x => x[1]));
    const sizeBtns = DRAW_SIZES.map((px, i) => {
      const dotPx = [8, 14, 22, 32][i];
      const b = h('button', { class: 'picbtn', 'aria-label': tw(DRAW_SIZE_WORDS[i]), style: { width: tb + 'px', height: tb + 'px' } },
        h('span', { style: { width: dotPx + 'px', height: dotPx + 'px', borderRadius: '50%', background: '#4E342E', display: 'block' } }));
      b.onclick = () => { st.size = i; markAll(); Speech.say(tw(DRAW_SIZE_WORDS[i])); };
      return b;
    });
    const sizeRow = h('div', { class: 'row', style: { justifyContent: 'center', gap: '10px' } }, ...sizeBtns);

    // colours: the album palette, black and white; the shades of the chosen colour below
    const dot = (c, extra) => h('div', { class: 'center', style: Object.assign({ aspectRatio: '1', borderRadius: '50%', background: c, '--c': c, border: '1px solid #0003', cursor: 'pointer', transition: 'transform .15s' }, extra || {}) });
    const hueRow = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '6px', width: '100%' } });
    const shadeRow = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '8px', width: '100%', marginTop: '8px', padding: '8px', borderRadius: '18px', background: '#ffffffaa' } });
    const penIfShape = () => { if (st.tool === 'eraser') st.tool = 'pen'; };
    const hueDots = HUES.map((hu, i) => { const d = dot(hu[3][2]); d.onclick = () => { st.hue = i; st.extra = -1; penIfShape(); markAll(); Speech.say(shadeName(i, st.shade)); }; hueRow.append(d); return d; });
    const extraDots = DRAW_EXTRA.map(([c, words], i) => { const d = dot(c, i ? { border: '2px solid #BDBDBD' } : null); d.onclick = () => { st.extra = i; penIfShape(); markAll(); Speech.say(tw(words)); }; hueRow.append(d); return d; });
    const shadeDots = [0, 1, 2, 3, 4].map(k => { const d = dot('#fff'); d.onclick = () => { st.shade = k; st.extra = -1; penIfShape(); markAll(); Speech.say(shadeName(st.hue, k)); }; shadeRow.append(d); return d; });
    const markAll = () => {
      toolBtns.forEach(([id, b]) => ring(b, id === st.tool));
      sizeBtns.forEach((b, i) => ring(b, i === st.size));
      const erasing = st.tool === 'eraser';
      hueDots.forEach((d, i) => ring(d, !erasing && st.extra < 0 && i === st.hue));
      extraDots.forEach((d, i) => ring(d, !erasing && st.extra === i));
      shadeDots.forEach((d, k) => { const c = HUES[st.hue][3][k]; d.style.background = c; d.style.setProperty('--c', c); ring(d, !erasing && st.extra < 0 && k === st.shade); });
      shadeRow.style.opacity = erasing || st.extra >= 0 ? .4 : 1;
    };
    markAll();
    const pal = h('div', { style: { width: '100%', padding: '10px', boxSizing: 'border-box' } }, hueRow, shadeRow);

    // undo, start again, save, my drawings
    const undo = () => { const last = st.hist.pop(); if (!last) return; g.putImageData(last, 0, 0); st.dirty = true; keep(); };
    const clear = () => dialog(root, DT.clearQ(), null, [[T('Nem', 'Nein', 'No')], [T('Igen', 'Ja', 'Yes'), () => {
      snap(); g.fillStyle = '#fff'; g.fillRect(0, 0, DRAW_N, DRAW_N); st.dirty = true; keep(); }, '#E53935']]);
    const ts = wide ? 44 : 50;
    const saveBtn = picButton('pipa', '✅', async () => { await saveNow(); Speech.say(DT.saved()); celebrate(saveBtn); }, ts + 4, false, T('Mentés', 'Speichern', 'Save'));
    const galBtn = picButton('album', '📒', () => { saveIfDirty(); showDrawings(); }, ts, false, DT.mine());
    const actRow = h('div', { class: 'row', style: { justifyContent: 'center', gap: '10px', flex: 'none' } },
      picButton('visszavonas', '↩️', undo, ts, false, T('Vissza', 'Zurück', 'Undo')),
      picButton('x_jel', '❌', clear, ts, false, T('Újra', 'Neu', 'Again')), saveBtn, galBtn);
    const head = h('div', { class: 'row' }, roundBtn('🏠', () => { saveIfDirty(); showHome(); }),
      h('div', { class: 'h2', style: { flex: 1, textAlign: 'left', fontSize: wide ? '22px' : '24px' }, onclick: () => Speech.say(DT.start()) }, picOrEmoji('jatek_szinezo', '🎨', 30), ' ', DT.title()));
    if (wide) {
      head.append(actRow);
      root.append(h('div', { class: 'screen', style: { flexDirection: 'row', gap: '12px', maxWidth: '1200px' } },
        h('div', { class: 'col', style: { flex: 1, minWidth: 0, alignItems: 'stretch', gap: '6px' } }, head, holder),
        h('div', { class: 'col', style: { width: '300px', flex: 'none', justifyContent: 'safe center', gap: '10px', overflowY: 'auto', maxHeight: '100%' } }, toolRow, sizeRow, pal)));
    } else {
      root.append(h('div', { class: 'screen', style: { gap: '8px' } }, head, holder, actRow,
        h('div', { class: 'col', style: { width: '100%', maxWidth: '640px', margin: '0 auto', gap: '8px' } }, toolRow, sizeRow, pal)));
    }
    requestAnimationFrame(fit); scope.later(300, fit);
    scope.onEnd(saveIfDirty);
    if (!st.started) { st.started = true; scope.later(300, () => Speech.say(DT.start())); }
    // an opened drawing: load it once
    if (st.loadedFrom && !st.img) {
      (async () => {
        const v = await ColorDB.get(drawKey(st.loadedFrom)); if (!v || scope.dead) return;
        const im = new Image(); im.onload = () => { if (scope.dead) return; g.drawImage(im, 0, 0, DRAW_N, DRAW_N); keep(); }; im.src = v.png;
      })();
    }
  }, { counts: true });
}

/** The child's drawings: tap one to go on drawing, the bin deletes it, "New drawing" starts a clean sheet. */
function showDrawings() {
  go('drawings', (root, scope) => {
    const wide = isWide();
    const cols = wide ? Math.max(5, Math.round(innerWidth / 170)) : innerWidth >= 600 ? 4 : 2;
    const grid = h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: '12px', paddingBottom: '16px' } });
    const newCell = h('div', { class: 'card center press', style: { aspectRatio: '1', cursor: 'pointer', background: '#FFF8E1', flexDirection: 'column', gap: '6px', fontWeight: 800, color: '#E65100', fontSize: '18px' },
      onclick: () => { DS = null; showDrawing(); } }, h('span', { style: { fontSize: '46px', lineHeight: 1 } }, '+'), DT.newOne());
    grid.append(newCell);
    (async () => {
      const pre = 'rajz/' + Store.current.id + '/';
      const keys = (await ColorDB.keys(pre)).sort().reverse();
      for (const k of keys) {
        const v = await ColorDB.get(k); if (!v || scope.dead) continue;
        const id = Number(k.slice(pre.length));
        const del = h('button', { class: 'roundbtn nopic', style: { position: 'absolute', top: '6px', right: '6px', width: '40px', height: '40px', padding: 0, fontSize: '20px' } }, picOrEmoji('kuka', '🗑️', 26));
        const cell = h('div', { class: 'card center press', style: { aspectRatio: '1', position: 'relative', cursor: 'pointer', background: '#fff' } },
          h('img', { src: v.thumb, alt: '', draggable: 'false', style: { width: '92%', height: '92%', objectFit: 'contain', borderRadius: '12px' } }), del);
        cell.onclick = e => { if (e.target.closest('button')) return; showDrawing(id); };
        del.onclick = () => dialog(root, DT.delQ(), null, [[T('Nem', 'Nein', 'No')], [T('Igen', 'Ja', 'Yes'), async () => {
          await ColorDB.del(k); cell.remove(); if (DS && DS.id === id) DS = null; }, '#E53935']]);
        grid.append(cell);
      }
    })();
    root.append(h('div', { class: 'screen' },
      h('div', { class: 'row' }, roundBtn('🏠', showHome), picButton('hatra_lepes', '⏪', () => showDrawing(), 52, false, DT.title()),
        h('div', { class: 'h2', style: { flex: 1, textAlign: 'left' } }, picOrEmoji('album', '📒', 32), ' ', DT.mine())),
      h('div', { class: 'grow scroll' }, grid)));
    scope.later(250, () => Speech.say(DT.mine()));
  }, { counts: true });
}
