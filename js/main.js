/* Drawing, clicks, typing, keys, timer, confetti. */
let lastScreen = '';
const app = document.getElementById('app'), over = document.getElementById('over');
const screenId = () => [S.phase, S.cat, S.finalStep, S.ten.board, S.quiz.i, S.quiz.q?.board, S.quiz.q?.ready, S.price.lot, S.music.cur].join();
function render() {
  const a = document.activeElement, keep = a?.id && 'value' in a ? { id: a.id, v: a.value, s: a.type === 'text' ? a.selectionStart : null } : null, det = !!document.querySelector('.all[open]'), y = [app.scrollTop, document.querySelector('main')?.scrollTop, scrollY];
  const id = screenId(), same = id === lastScreen; lastScreen = id;
  if (IS_HOST) { document.body.className = 'hostb'; app.innerHTML = hostView(); if (linked && det) document.querySelector('.all').open = true; }
  else {
    document.body.className = `ph-${S.phase} ${S.cat ? 'c-' + S.cat : ''}`; app.className = same ? '' : 'enter'; app.innerHTML = topBar() + (V[S.phase] || V.menu)() + scoreBar(); over.innerHTML = overlay(); over.className = over.innerHTML ? 'on' : '';
    showMap(); fitRows(); if (ui.spin?.done) turnWheel(ui.spin.end); if (fx.confetti) confetti(); if (fx.price) countUp();
  }
  if (keep) { const e = document.getElementById(keep.id); if (e && !e.disabled) { if (keep.id !== 'tenIn' || !fx.clear) e.value = keep.v; e.focus({ preventScroll: true }); if (keep.s !== null) try { e.setSelectionRange(keep.s, keep.s); } catch { } } }
  else if (!IS_HOST && !over.innerHTML) document.getElementById('tenIn')?.focus({ preventScroll: true });
  if (same) { const m = document.querySelector('main'); if (m) m.scrollTop = y[1] || 0; scrollTo(0, y[2]); }
  fx = {}; syncSong();
}
/* Browsers only allow sound after a click, so the first click or key on the page starts the song */
for (const t of ['click', 'keydown']) addEventListener(t, e => { if (!songOn() && !e.target.closest?.('.songb')) syncSong(); });
const UI = {
  host() { ui.more = false; hostWin = window.open(location.href.split('#')[0] + '#host', 'games2026host', 'width=980,height=900'); if (!hostWin) ui.link = true; },
  team(i) { ui.scores = false; ui.team = i; }, scores() { ui.more = false; ui.scores = true; }, type() { ui.type = !ui.type; }, drawn() { ui.spin = null; }, setTurn(i) { ui.team = null; act('turn', i); }, quizGo() { ui.phones = false; if (S.phase === 'intro') act('begin'); }, phones() { ui.more = false; ui.phones = true; startPhones(); }, names() { ui.names = true; }, info() { ui.info = true; }, saveNames() { const v = document.getElementById('people').value.split(/[\n,;]/); ui.names = false; act('people', v); }, song() { toggleSong(); }, close() { ui.names = ui.info = false; ui.phones = false; ui.scores = false; ui.team = null; ui.ask = null; ui.more = false; ui.link = false; }, more() { ui.more = true; }, go(a) { ui.more = false; act(a); },
  ask(a, v, t) { ui.more = false; ui.ask = { a, v, t }; }, askFinal() { UI.ask('final', [], 'Not all categories are played. Show the final result now?'); }, yes() { const q = ui.ask; ui.ask = null; act(q.a, ...q.v); },
  skipMap() { skipMap(); },
  full() { ui.more = false; document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => { }); },
  copy() { const p = document.getElementById('prompt'); p.select(); navigator.clipboard?.writeText(p.value).catch(() => { }); }, delFile(k) { delFile(k); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = JSON.parse(b.dataset.v || '[]'); if (!IS_HOST) try { ac(); } catch { } if (a.startsWith('ui:')) { UI[a.slice(3)](...v); if (a !== 'ui:copy') render(); } else act(a, ...v); });
/* A click outside a pop-up closes it */
over.addEventListener('click', e => { if (e.target === over) { UI.close(); render(); } });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, i = f.querySelector('input'), s = f.dataset.s;
  if (s === 'tenSay') { const v = i.value; i.value = ''; act('tenSay', v); }
  if (s === 'qAns') act('qAns', +f.dataset.k, i.value);
  if (s === 'lock') act('lock', +f.dataset.k, i.value);
  if (s === 'adjustBy') { const n = parseInt(i.value.replace(/\s/g, '').replace(/[−–]/, '-'), 10); if (n) { i.value = ''; act('adjust', +f.dataset.k, n); } }
});
document.addEventListener('input', e => { const t = e.target, d = t.dataset; if (d.vol !== undefined) { P.gain = +t.value; if (P.g) P.g.gain.value = P.gain; } if (d.i) d.p !== undefined ? act(d.i, d.k, d.p, t.value) : act(d.i, +d.k, t.value); });
document.addEventListener('change', e => { const t = e.target, d = t.dataset; if (d.f && t.files[0]) putFile(d.f, { name: t.files[0].name, blob: t.files[0] }); if (d.u !== undefined) { const v = t.value.trim(); if (/^https?:/.test(v)) putFile(d.u, { name: v.split('/').pop().slice(0, 40), url: v }); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !IS_HOST) { UI.close(); render(); return; }
  if (e.target.matches('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === 'f' && !IS_HOST) UI.full(); if (k === 'u') act('undo'); if (k === 't' && S.phase === 'play') act('timer', 30);
});
setInterval(() => { if (IS_HOST) { hostOut({ g: 1, k: 'hello' }); return; } const t = S.timer; if (!t.on || S.paused) return; t.left--; const e = document.getElementById('timer'); if (e) { e.textContent = t.left; e.parentNode.classList.toggle('hot', t.left <= 5); } if (t.left <= 0) { t.left = 0; t.on = false; sfx('time'); if (S.phase === 'play' && S.cat === 'quiz' && Q().f === 'map') { const id = Q().id; setTimeout(() => act('qLate', id), 2500); } } else if (t.left <= 5) sfx('tick'); mainOut({ g: 1, k: 'time', left: t.left }); phoneTime(t.left); }, 1000);

/* The map in the quiz. Reveal: the map is scanned, the first team's pin drops, its country turns green or red, then the next team. Right after the last team, all the other right countries turn gold at once. */
let map = null, mapFor = null;
const STAR = '#b98aff';   // the most unusual country, 3 points
const SCAN = { scan: 2300, pin: 2500, verdict: 3900, step: 5400 };   // milliseconds from the start of each team's turn
const revealing = () => { const r = ui.rv; return r && S.phase === 'play' && S.cat === 'quiz' && Q().id === r.id && S.quiz.q?.done && performance.now() < r.end ? r : null; };
/* Is this team's result on the TV yet? */
const mapShown = i => { const r = revealing(); return !r || r.order.includes(i) && performance.now() >= r.t0 + r.order.indexOf(i) * SCAN.step + SCAN.verdict - 20; };
function revealMap() {
  if (calm) { ui.rv = null; return; } const q = S.quiz.q, order = teams().map((_, i) => i).filter(i => q.ans[i]), t0 = performance.now() + 100, last = order.length ? (order.length - 1) * SCAN.step + SCAN.verdict + 900 : SCAN.scan;   // just after the last team's result
  const r = ui.rv = { id: Q().id, t0, order, end: t0 + last + 1000 }, at = (ms, f) => setTimeout(() => { if (ui.rv === r && revealing()) f(); }, ms + 100);
  const ping = () => { if (!S.mute) try { beep(660, 0, .3, 'sine', .14); beep(990, .09, .35, 'sine', .08); } catch { } };
  (order.length ? order : [null]).forEach((i, n) => {
    const t = n * SCAN.step; at(t, () => { map.show([0, 0, MAP_W, MAP_H], n ? 700 : 300); showMap(); }); for (let k = 0; k < 4; k++) at(t + k * 575, ping); if (i === null) return;
    const a = q.ans[i], b = shape(a.c).main;
    at(t + SCAN.scan - 300, () => map.show([Math.min(b[0], a.x - 45), Math.min(b[1], a.y - 35), Math.max(b[2], a.x + 45), Math.max(b[3], a.y + 25)], 800));
    at(t + SCAN.pin, showMap); at(t + SCAN.pin + 450, () => sfx('drum1')); at(t + SCAN.verdict, () => { const n = S.given['q:' + r.id]?.[i]; sfx(n === 3 ? 'win' : n ? 'right' : 'wrong'); if (n === 3) fx.confetti = true; render(); });
  });
  at(last, () => { r.glide = true; sfx('open'); skipMap(); });
}
function skipMap() { if (!ui.rv) return; ui.rv.end = 0; mapFor = null; render(); pushState(); }
function showMap() {
  const box = document.getElementById('mapbox'); if (!box) return; const d = Q(), q = S.quiz.q, key = d.id + q.done, r = revealing(); map ??= makeMap(); if (map.el.parentNode !== box) box.append(map.el);
  if (!q.done) { map.set({}); if (mapFor !== key) map.home(); mapFor = key; return; }
  const now = performance.now(), team = i => ({ x: q.ans[i].x, y: q.ans[i].y, id: q.ans[i].c, c: S.teams[i].color }), fill = {};
  const paint = i => { if (q.ans[i]) fill[q.ans[i].c] = S.given['q:' + d.id]?.[i] ? q.ans[i].c === d.star ? STAR : '#79dc97' : '#ff968f'; };   // also after the host changes Wrong to Correct
  if (r) {
    const n = Math.max(0, Math.min(r.order.length - 1, Math.floor((now - r.t0 + 20) / SCAN.step))), i = r.order[n], t = r.t0 + n * SCAN.step, down = now >= t + SCAN.pin - 20, done = i !== undefined && mapShown(i);
    r.order.filter(mapShown).forEach(paint);
    map.set({ fill, scan: [t, t + SCAN.scan], pins: r.order.slice(0, n + (down ? 1 : 0)).map((k, m) => ({ ...team(k), at: r.t0 + m * SCAN.step + SCAN.pin })), label: i === undefined ? null : { c: S.teams[i].color, t: teamName(i) + (down ? ': ' + shape(q.ans[i].c).en : '') + (done ? (S.given['q:' + d.id]?.[i] ? `  ✓ +${S.given['q:' + d.id][i]}` : '  ✗') : '') } });
    return;
  }
  const pins = teams().map((_, i) => i).filter(i => q.ans[i]).map(team);
  if (mapFor !== key) { const [a, b] = mapXY(d.focus[0], d.focus[3]), [x, y] = mapXY(d.focus[2], d.focus[1]); map.show(pins.reduce((r, p) => [Math.min(r[0], p.x - 14), Math.min(r[1], p.y - 32), Math.max(r[2], p.x + 12), Math.max(r[3], p.y + 8)], [a, b, x, y]), ui.rv?.glide ? 700 : 0, pins); if (ui.rv) ui.rv.glide = false; mapFor = key; }
  d.right.forEach(c => { fill[c] = '#ffc331'; }); teams().forEach((_, i) => paint(i)); if (d.star) fill[d.star] = STAR; map.set({ fill, names: d.right.filter(c => c !== d.star), pins, star: d.star && { id: d.star, t: `★ ${WORLD[d.star][0]}: 3 points`, c: STAR } });
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Turns the wheel so it stops on the drawn team. It looks up the wheel in every frame, so a redraw does not disturb it. */
function spinWheel() {
  const sp = ui.spin, w = 360 / SLICES, mine = [...Array(SLICES).keys()].filter(k => sp.pool[k % sp.pool.length] === sp.team), k = mine[Math.floor(Math.random() * mine.length)];
  sp.end = 360 * 6 - (k + .15 + Math.random() * .7) * w; const len = calm ? 0 : 5500, t0 = performance.now(); let tick = 0;
  const at = t => sp.end * (1 - (1 - Math.min(1, t / len)) ** 3.5);
  if (len) requestAnimationFrame(function f() { if (ui.spin !== sp || sp.done) return; const a = at(performance.now() - t0); turnWheel(a); const n = Math.floor(a / w); if (n !== tick) { tick = n; sfx('tick'); } requestAnimationFrame(f); });
  setTimeout(() => { if (ui.spin !== sp || S.cat !== 'ten') return; sp.done = true; sfx('fanfare'); render(); }, len);
}
/* Long names get smaller, so they fit inside the pyramid. It is half as wide at the top as at the bottom. */
function fitRows() {
  const t = document.querySelector('.tower'); if (!t) return; const W = t.clientWidth;
  document.querySelectorAll('.board li').forEach((li, i) => {
    li.style.fontSize = ''; if (!li.className.trim()) return; const k = [...li.children].filter(e => e.offsetWidth), room = W * (.5 + .05 * (i + .2)) - 28, gap = parseFloat(getComputedStyle(li).columnGap) || 0;
    const w = k.reduce((s, e) => s + e.offsetWidth, gap * (k.length - 1)); if (w > room) li.style.fontSize = parseFloat(getComputedStyle(li).fontSize) * room / w + 'px';
  });
}
addEventListener('resize', fitRows); document.fonts?.ready.then(fitRows);
/* Shows the draw of one name: the balls are stirred, one comes out, it opens, and the name goes to its team */
function runBall() {
  const b = ui.ball, wait = calm ? [0, 0, 900] : [1700, 800, 1500], go = (step, ms, f) => setTimeout(() => { if (ui.ball !== b || S.phase !== 'draw') return; b.step = step; f(); render(); }, ms);
  const t0 = performance.now(); let beat = 0;
  if (!calm) requestAnimationFrame(function f() {
    if (ui.ball !== b || b.step !== 'mix') return; const t = performance.now() - t0, g = document.getElementById('balls'), m = Math.min(1, t / 350, Math.max(0, (wait[0] - t) / 350)), s = t / 1000;
    if (g) { const rest = pile(g.children.length); [...g.children].forEach((e, i) => { const a = s * (5 + i % 3) + i * 2.4, r = (BR - br - 4) * (.3 + .68 * Math.abs(Math.sin(s * (2.3 + i % 4 * .5) + i))), [x, y] = rest[i]; e.setAttribute('transform', `translate(${(x + (Math.cos(a) * r - x) * m).toFixed(1)} ${(y + (Math.sin(a) * r - y) * m).toFixed(1)}) rotate(${(i * 47 + s * 400 * m).toFixed()})`); }); }
    if (t > beat * 110) { beat++; if (!S.mute) try { beep(300 + Math.random() * 500, 0, .05, 'triangle', .07); } catch { } } requestAnimationFrame(f);
  });
  go('out', wait[0], () => sfx('open')); go('open', wait[0] + wait[1], () => sfx('drum1'));
  go('open', wait[0] + wait[1] + wait[2], () => { b.done = true; const last = S.picked.length === S.people.length; sfx(last ? 'win' : 'right'); if (last) { ui.auto = false; fx.confetti = true; } else if (ui.auto) setTimeout(() => { if (ui.ball === b && ui.auto) act('drawName'); }, 900); });
}
/* Top 10's: a bar climbs from number 10 up to the right answer, one tone higher for each place. Then the answer shows. */
function climb(i) {
  const c = ui.climb = { i, team: S.turn, h: 0 }, n = 10 - i, len = calm ? 0 : 500 + n * 260, t0 = performance.now(); let at = 0;
  if (len) requestAnimationFrame(function f() {
    if (ui.climb !== c) return; const t = Math.min(1, (performance.now() - t0) / len); c.h = n * 10 * (1 - (1 - t) ** 1.8);
    const e = document.getElementById('climb'); if (e) e.style.height = c.h + '%';
    const k = Math.min(n, Math.floor(c.h / 10 + .6)); if (k > at) { at = k; try { if (!S.mute) beep(220 * 2 ** (k / 12 * 2), 0, .16, 'triangle', .16); } catch { } } requestAnimationFrame(f);
  });
  setTimeout(() => { if (ui.climb !== c) return; ui.climb = null; fx.slot = i; fx.confetti = S.ten.found.length >= 10; sfx('right'); render(); }, len);
}
const turnWheel = a => document.getElementById('wheel')?.setAttribute('transform', `rotate(${a})`);
function countUp() { const e = document.getElementById('price'); if (!e || calm) return; const all = [...e.parentNode.querySelectorAll('[data-n]')], t0 = performance.now(), g = document.querySelector('.guesses'); g?.classList.add('wait'); (function f(t) { const k = Math.min(1, (t - t0) / 2600); if (!e.isConnected) return; for (const b of all) { const n = +b.dataset.n; b.textContent = money(k < 1 ? Math.round(n * (1 - (1 - k) ** 4)) : n, b.dataset.c); } if (k < 1) requestAnimationFrame(f); else g?.classList.remove('wait'); })(t0); }
function confetti() {
  if (calm) return; const c = document.getElementById('confetti'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; c.style.display = 'block'; const big = S.phase === 'final', cols = [...teams().map(t => t.color), '#fff', '#f7cf6d', '#f7cf6d'], n = big ? 260 : 90;
  const p = Array.from({ length: n }, (_, i) => { const l = i % 2, a = (l ? -2.2 : -.94) + (Math.random() - .5) * .7, v = 11 + Math.random() * 17; return { x: l ? c.width : 0, y: c.height * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, w: 7 + Math.random() * 11, c: cols[i % cols.length], d: big ? Math.random() * 160 : 0 }; });
  let f = 0; const run = ++confetti.run, ph = S.phase; (function go() { if (run !== confetti.run) return; if (S.phase !== ph) { c.style.display = 'none'; return; } x.clearRect(0, 0, c.width, c.height); let live = false; for (const o of p) { if (f < o.d) { live = true; continue; } o.vy += .32; o.vx *= .99; o.x += o.vx; o.y += o.vy; o.r += .13; if (o.y < c.height + 30) live = true; x.save(); x.translate(o.x, o.y); x.rotate(o.r); x.scale(1, Math.cos(o.r * 2)); x.fillStyle = o.c; x.fillRect(-o.w / 2, -o.w / 4, o.w, o.w / 2); x.restore(); } f++; live && f < 700 ? requestAnimationFrame(go) : c.style.display = 'none'; })();
}
confetti.run = 0;
/* The sky behind the game: gold dust everywhere, and fireworks on the start page, the menu and the winner screen */
function sky() {
  const c = document.body.insertBefore(document.createElement('canvas'), app), x = c.getContext('2d'); c.id = 'sky'; c.setAttribute('aria-hidden', 'true');
  let W, H, last = 0, next = 0, rockets = [], sparks = []; const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; c.style.width = W + 'px'; c.style.height = H + 'px'; }; size();
  const R = Math.random, dust = Array.from({ length: 70 }, () => ({ x: R(), y: R(), r: .6 + R() * 1.7, v: .006 + R() * .014, p: R() * 6 })), cols = ['#f7cf6d', '#fff3cf', '#ffffff', '#ffb27a'];
  const draw = (t, dt) => {
    x.clearRect(0, 0, W, H); const quiet = !['title', 'menu', 'final'].includes(S.phase), u = H / 768; x.fillStyle = '#fbe3a4';
    for (const d of dust) { d.y += d.v * dt; if (d.y > 1.02) { d.y = -.02; d.x = R(); } x.globalAlpha = (quiet ? .28 : .6) * (.55 + .45 * Math.sin(t * 1.6 + d.p)); x.beginPath(); x.arc((d.x + Math.sin(t * .3 + d.p) * .008) * W, d.y * H, d.r * u, 0, 7); x.fill(); }
    if (!quiet && t > next) { next = t + (S.phase === 'menu' ? 1.8 : .9) + R() * 1.1; rockets.push({ x: W * (.06 + R() * .88), y: H, to: H * (.1 + R() * .32), c: cols[Math.floor(R() * 4)] }); }
    rockets = rockets.filter(r => { r.y -= H * .75 * dt; x.globalAlpha = .8; x.fillStyle = r.c; x.fillRect(r.x, r.y, 2 * u, 14 * u); if (r.y > r.to) return true; const n = 110 + Math.floor(R() * 50), p = (190 + R() * 170) * u; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = p * (.12 + .88 * Math.sqrt(R())); sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: i % 5 ? r.c : '#fff' }); } return false; });
    sparks = sparks.filter(s => { s.l -= dt * (.42 + (s.k ??= R() * .3)); if (s.l <= 0) return false; const f = 1 - 1.5 * dt; s.vx *= f; s.vy = s.vy * f + 55 * u * dt; const px = s.x, py = s.y; s.x += s.vx * dt; s.y += s.vy * dt; x.globalAlpha = s.l * (quiet ? .3 : .9); x.strokeStyle = s.c; x.lineWidth = 3 * u; x.lineCap = 'round'; x.beginPath(); x.moveTo(px - s.vx * .07, py - s.vy * .07); x.lineTo(s.x, s.y); x.stroke(); return true; }); x.globalAlpha = 1;
  };
  addEventListener('resize', () => { size(); if (calm) draw(0, 0); }); if (calm) { next = Infinity; draw(0, 0); return; }
  requestAnimationFrame(function f(ms) { requestAnimationFrame(f); if (ms - last < 30) return; const dt = Math.min(.06, (ms - last) / 1000); last = ms; draw(ms / 1000, dt); });
}
if (!IS_HOST) sky();
if (IS_HOST) { document.title = 'Host screen'; render(); hostOut({ g: 1, k: 'hello' }); }
else { load(); render(); openDb().then(render); if (PH.code) startPhones(); }
addEventListener('hashchange', () => location.reload());
