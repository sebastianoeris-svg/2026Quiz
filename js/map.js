/* The world map, used on the TV and on the phones. Drag to move, pinch, scroll or +/- to zoom, tap to choose a country. */
const MAP_W = 1000, MAP_H = 509;
const mapXY = (lon, lat) => [(lon + 180) / 360 * MAP_W, MAP_W / (2 * Math.PI) * (2.0012 - 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * Math.PI / 180)))];
const SHAPES = Object.entries(WORLD).map(([id, [en, da, d]]) => {
  const path = new Path2D(), box = [1e9, 1e9, -1e9, -1e9], pts = []; let big = 0, main = null;
  for (const poly of d.split('|')) poly.split(';').forEach((ring, hole) => {
    const n = ring.split(',').map(Number), b = [1e9, 1e9, -1e9, -1e9]; let x = 0, y = 0;
    for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; const X = x / 20, Y = y / 20; i ? path.lineTo(X, Y) : path.moveTo(X, Y); pts.push(X, Y); b[0] = Math.min(b[0], X); b[1] = Math.min(b[1], Y); b[2] = Math.max(b[2], X); b[3] = Math.max(b[3], Y); }
    path.closePath(); if (hole) return; const a = (b[2] - b[0]) * (b[3] - b[1]); if (a >= big) { big = a; main = b; }
    for (const k of [0, 1]) box[k] = Math.min(box[k], b[k]); for (const k of [2, 3]) box[k] = Math.max(box[k], b[k]);
  });
  return { id, en, da, path, box, pts, main };
});
/* Other names a host may type */
const ALSO = { GB: ['england', 'scotland', 'skotland', 'wales', 'uk', 'great britain'], US: ['usa', 'america', 'amerika', 'united states of america'], NL: ['nederlandene', 'the netherlands'], CZ: ['czech republic', 'den tjekkiske republik'], BY: ['hviderusland'], CN: ['folkerepublikken kina'], KR: ['korea'], MK: ['makedonien', 'macedonia'], BA: ['bosnia', 'bosnien'], AE: ['uae', 'emiraterne'], MM: ['burma'], CI: ["cote d'ivoire"], VA: ['vatikanet', 'the vatican'], SZ: ['swaziland'], CV: ['cabo verde'] };
const countryNamed = text => { const i = findAnswer(SHAPES.map(s => ({ a: s.en, x: [s.da, ...(ALSO[s.id] || [])] })), text); return i < 0 ? null : SHAPES[i].id; };
/* A softer version of a colour, so a pin in the full colour stands out on it */
const soft = (c, q = .5) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - q) + 255 * q).toString(16).padStart(2, '0')).join('');
const LAND = ['#fdf5e0', '#f7ebcd', '#fbf0d8', '#f2e4c0', '#f9eed3'];
const shape = id => SHAPES.find(s => s.id === id);
const hitX = document.createElement('canvas').getContext('2d');
/* The country at a point. Small islands and countries are easy to miss with a finger, so the nearest one within "near" also counts. */
function countryAt(x, y, near = 0) {
  const inBox = (s, m) => x >= s.box[0] - m && x <= s.box[2] + m && y >= s.box[1] - m && y <= s.box[3] + m;
  const size = s => Math.max(s.main[2] - s.main[0], s.main[3] - s.main[1]), small = s => size(s) < near && (size(s) > near * .28 || near < .5);   // inside a bigger country, a dot only counts when zoomed in
  let best = null, bd = near, hit = null;
  for (const s of SHAPES) if (inBox(s, near)) {
    if (hitX.isPointInPath(s.path, x, y, 'evenodd')) hit = s;
    for (let i = 0; i < s.pts.length; i += 2) { const d = Math.hypot(s.pts[i] - x, s.pts[i + 1] - y); if (d < bd && (!hit || small(s))) { bd = d; best = s; } }
  }
  return (hit && !(best && best !== hit && small(best) && bd < near / 2) ? hit : best || hit)?.id ?? null;
}
/* A point inside the biggest part of a country, for a typed answer */
function middleOf(id) {
  const s = shape(id), [a, b, c, d] = s.main; let best = [(a + c) / 2, (b + d) / 2], far = 1e9;
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = a + (c - a) * i / 12, y = b + (d - b) * j / 12, r = Math.hypot(i - 6, j - 6); if (r < far && hitX.isPointInPath(s.path, x, y, 'evenodd')) { far = r; best = [x, y]; } }
  return best;
}
/* o: what to show. fill: {code: colour}, pins: [{x, y, c, at}], names: codes with a label, scan: [from, to] a beam sweeps the map, label: {t, c} a sign at the top, star: {id, t, c} a sign on one country. onPick(code, x, y) is called on a tap. */
function makeMap(onPick) {
  const el = document.createElement('div'); el.className = 'map'; el.innerHTML = '<canvas aria-label="World map"></canvas><div class="zoom"><button type="button" data-z="1.8" aria-label="Zoom in">+</button><button type="button" data-z=".5556" aria-label="Zoom out">−</button></div>';
  const cv = el.firstChild, g = cv.getContext('2d'), m = { el, o: {}, x: MAP_W / 2, y: MAP_H / 2, k: 1 }; let W = 0, H = 0, D = 1, due = false, move = 0, coast = null;
  const fitK = () => Math.max(W / MAP_W, Math.min(H / MAP_H, W / MAP_W * 1.6)), k = () => fitK() * m.k;
  const keep = () => { if (!W) return; m.k = Math.max(1, Math.min(60, m.k)); const w = W / k() / 2, h = H / k() / 2; m.x = w * 2 >= MAP_W ? MAP_W / 2 : Math.max(w, Math.min(MAP_W - w, m.x)); m.y = h * 2 >= MAP_H ? MAP_H / 2 : Math.max(h, Math.min(MAP_H - h, m.y)); };
  const toMap = (px, py) => [m.x + (px - W / 2) / k(), m.y + (py - H / 2) / k()];
  const draw = m.draw = () => { if (!due) { due = true; requestAnimationFrame(paint); } };
  function paint() {
    due = false; if (!W) return; const z = k(), now = performance.now(); let again = false; g.setTransform(1, 0, 0, 1, 0, 0); const sea = g.createLinearGradient(0, 0, 0, cv.height); sea.addColorStop(0, '#7cc6ee'); sea.addColorStop(1, '#4a9fdc'); g.fillStyle = sea; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(D * z, 0, 0, D * z, D * (W / 2 - m.x * z), D * (H / 2 - m.y * z)); const [x0, y0] = toMap(0, 0), [x1, y1] = toMap(W, H);
    const seen = SHAPES.filter(s => s.box[2] > x0 && s.box[0] < x1 && s.box[3] > y0 && s.box[1] < y1), scan = m.o.scan && now < m.o.scan[1], beat = Math.floor(now / 110); if (scan) again = true;
    g.lineJoin = 'round';
    /* Light water along the coast. The whole map takes long to draw, so it is drawn once and kept until the zoom has changed a lot. */
    if (m.k > 3) { g.lineWidth = 7 / z; g.strokeStyle = '#a9dcf5'; for (const s of seen) g.stroke(s.path); }
    else { if (!coast || z / coast.z > 1.5 || coast.z / z > 1.5) { coast ??= document.createElement('canvas'); coast.width = MAP_W; coast.height = MAP_H; coast.z = z; const c = coast.getContext('2d'); c.lineJoin = 'round'; c.lineWidth = 7 / z; c.strokeStyle = '#a9dcf5'; for (const s of SHAPES) c.stroke(s.path); } g.drawImage(coast, 0, 0, MAP_W, MAP_H); }
    g.lineWidth = 1 / z; g.strokeStyle = '#a8916a';
    for (const [i, s] of seen.entries()) { g.fillStyle = m.o.fill?.[s.id] || (scan && (i * 7919 + beat * 104729) % 17 === 0 ? '#ffd86b' : LAND[(s.id.charCodeAt(0) * 3 + s.id.charCodeAt(1)) % 5]); g.fill(s.path, 'evenodd'); g.stroke(s.path); }
    g.setTransform(D, 0, 0, D, 0, 0); const at = (x, y) => [(x - m.x) * z + W / 2, (y - m.y) * z + H / 2], u = Math.max(1, H / 480);
    /* A tiny country gets a ring, so it can be seen */
    for (const s of seen) { const c = m.o.fill?.[s.id], [a, b] = at((s.main[0] + s.main[2]) / 2, (s.main[1] + s.main[3]) / 2); if (c && Math.max(s.main[2] - s.main[0], s.main[3] - s.main[1]) * z < 7 * u) { g.beginPath(); g.arc(a, b, 6 * u, 0, 7); g.lineWidth = 5.5 * u; g.strokeStyle = '#221c3c'; g.stroke(); g.lineWidth = 3 * u; g.strokeStyle = c; g.stroke(); } }
    if (m.o.names) { g.font = `650 ${15 * u}px Archivo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#221c3c'; for (const id of m.o.names) { const s = shape(id); if (m.o.pins?.some(p => p.id === id)) continue; const [a, b] = s.mid ??= middleOf(id), w = g.measureText(s.en).width / z / 2 * 1.08, h = 8 * u / z; if ([-1, -.5, 0, .5, 1].every(q => [-h, h].every(r => hitX.isPointInPath(s.path, a + q * w, b + r, 'evenodd')))) g.fillText(s.en, ...at(a, b)); } }
    [...(m.o.pins || [])].sort((p, q) => p.y - q.y).forEach((p, i, all) => {
      const t = p.at ? (now - p.at) / 450 : 1; if (t < 1) again = true; if (t < 0) return; let [x, y] = at(p.x, p.y);
      const twins = all.filter(q => Math.hypot(q.x - p.x, q.y - p.y) * z < 28 * u).sort((p, q) => p.x - q.x || all.indexOf(p) - all.indexOf(q)); if (twins.length > 1) x += (twins.indexOf(p) - (twins.length - 1) / 2) * 24 * u;   // same place or close: side by side
      y -= (1 - Math.min(1, t)) ** 2 * H * .6; const r = 16 * u; g.beginPath(); g.ellipse(x, y, r * .55, r * .2, 0, 0, 7); g.fillStyle = 'rgba(20,20,60,.4)'; g.fill(); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - r * .3, y - r, x - r, y - r * 1.4, x - r, y - r * 2.2); g.arc(x, y - r * 2.2, r, Math.PI, 0); g.bezierCurveTo(x + r, y - r * 1.4, x + r * .3, y - r, x, y); g.closePath(); g.lineWidth = 8 * u; g.strokeStyle = '#1b1840'; g.stroke(); g.lineWidth = 5 * u; g.strokeStyle = '#ffffff'; g.stroke(); g.fillStyle = p.c; g.fill(); g.beginPath(); g.arc(x, y - r * 2.2, r * .38, 0, 7); g.fillStyle = '#fffdf6'; g.fill();
    });
    /* The beam goes from side to side with a glow behind it */
    if (scan && now >= m.o.scan[0]) {
      const t = (now - m.o.scan[0]) / 1150, back = Math.floor(t) % 2, p = t % 1, q = p * p * (3 - 2 * p), x = (back ? 1 - q : q) * W, tail = W * .3 * (back ? 1 : -1), l = g.createLinearGradient(x, 0, x + tail, 0);
      l.addColorStop(0, 'rgba(43,30,120,.5)'); l.addColorStop(1, 'rgba(43,30,120,0)'); g.fillStyle = l; g.fillRect(Math.min(x, x + tail), 0, Math.abs(tail), H); g.fillStyle = '#ffffff'; g.fillRect(x - 2 * u, 0, 4 * u, H);
    }
    /* A sign on the most unusual country */
    if (m.o.star) { const [a, b] = at(...(shape(m.o.star.id).mid ??= middleOf(m.o.star.id))); g.font = `700 ${17 * u}px Archivo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(m.o.star.t).width + 24 * u, h = 30 * u, x = Math.max(6, Math.min(W - w - 6, a - w / 2)), y = b + 8 * u; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, h / 2) : g.rect(x, y, w, h); g.fillStyle = '#151a45'; g.fill(); g.lineWidth = 2.5 * u; g.strokeStyle = m.o.star.c; g.stroke(); g.fillStyle = m.o.star.c; g.fillText(m.o.star.t, x + w / 2, y + h / 2 + u); }
    if (m.o.label) { g.font = `700 ${24 * u}px Archivo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(m.o.label.t).width + 40 * u, h = 44 * u, x = W / 2 - w / 2, y = 14 * u; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, h / 2) : g.rect(x, y, w, h); g.fillStyle = m.o.label.c; g.fill(); g.lineWidth = 2.5 * u; g.strokeStyle = '#fffdf6'; g.stroke(); g.fillStyle = '#fffdf6'; g.fillText(m.o.label.t, W / 2, y + h / 2 + u); }
    if (again) draw();
  }
  m.set = o => { m.o = o; draw(); };
  m.zoom = (f, px = W / 2, py = H / 2) => { const [a, b] = toMap(px, py); m.k *= f; m.k = Math.max(1, Math.min(60, m.k)); m.x = a - (px - W / 2) / k(); m.y = b - (py - H / 2) / k(); keep(); draw(); };
  /* Glides to a box on the map, for the reveal. If it does not all fit, the points in "pins" come first. */
  m.show = ([a, b, c, d], ms = 900, pins = []) => { const run = ++move, s = [m.x, m.y, Math.log(m.k)]; const go = () => { if (!W) return requestAnimationFrame(go); const e = [(a + c) / 2, (b + d) / 2, Math.log(Math.max(1, Math.min(14, Math.min(W / (c - a), H / (d - b)) / fitK())))], t0 = performance.now(); if (pins.length) { const q = fitK() * Math.exp(e[2]), u = Math.max(1, H / 480), hh = H / q / 2, top = Math.min(...pins.map(p => p.y)) - 62 * u / q, low = Math.max(...pins.map(p => p.y)) + 45 * u / q; e[1] = Math.max(hh, Math.min(MAP_H - hh, e[1])); if (e[1] + hh < low) e[1] = low - hh; if (e[1] - hh > top) e[1] = top + hh; } (function f(t) { if (run !== move) return; let q = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1; q = q * q * (3 - 2 * q); m.x = s[0] + (e[0] - s[0]) * q; m.y = s[1] + (e[1] - s[1]) * q; m.k = Math.exp(s[2] + (e[2] - s[2]) * q); keep(); draw(); if (q < 1) requestAnimationFrame(f); })(t0); }; go(); };
  m.home = () => { move++; m.x = MAP_W / 2; m.y = MAP_H / 2; m.k = 1; keep(); draw(); };
  new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (w === W && h === H) return draw(); W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; keep(); due = false; draw(); }).observe(cv);
  /* Fingers and mouse. A press that hardly moves is a tap. */
  const P = new Map(); let far = 0, many = false; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); move++; try { cv.setPointerCapture(e.pointerId); } catch { } if (!P.size) { far = 0; many = false; } P.set(e.pointerId, pos(e)); if (P.size > 1) many = true; });
  cv.addEventListener('pointermove', e => {
    const a = P.get(e.pointerId); if (!a) return; const b = pos(e), o = [...P].find(([id]) => id !== e.pointerId)?.[1]; far += Math.hypot(b[0] - a[0], b[1] - a[1]); P.set(e.pointerId, b);
    if (o) { const c = p => [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2], d = p => Math.max(10, Math.hypot(p[0] - o[0], p[1] - o[1])), [cx, cy] = c(a), [nx, ny] = c(b); m.x -= (nx - cx) / k(); m.y -= (ny - cy) / k(); m.zoom(d(b) / d(a), nx, ny); }
    else if (many || far > 8) { m.x -= (b[0] - a[0]) / k(); m.y -= (b[1] - a[1]) / k(); keep(); draw(); }
  });
  const up = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); if (!p || P.size || many || far > 8 || e.type !== 'pointerup' || !onPick) return; const [x, y] = toMap(...p), c = countryAt(x, y, 14 / k()); if (c) onPick(c, x, y); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); move++; m.zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? .012 : .005)), ...pos(e)); }, { passive: false });
  el.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (b) { move++; m.zoom(+b.dataset.z); } });
  return m;
}
