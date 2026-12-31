/* Engine: state, actions, scoring, undo, storage, host-window link. */
const IS_HOST = location.hash === '#host';
const COLORS = ['#1f6dff', '#0b7d3e', '#e3262e'], COLOR_NAMES = ['Blue', 'Green', 'Red'];
/* A team without a typed name is called after its colour */
const teamName = i => S.teams[i].name.trim() || `Team ${COLOR_NAMES[COLORS.indexOf(S.teams[i].color)] || i + 1}`;
const KEY = 'games2026.v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Text on the screen, in English only. Many texts in data.js also have a Danish version, [English, Danish]. It is not shown, but Danish answers still count. */
const L = x => esc(Array.isArray(x) ? x[0] : x);
const plain = x => Array.isArray(x) && x[0] !== x[1] ? `${x[0]} (${x[1]})` : Array.isArray(x) ? x[0] : x;

const SET = QUIZ.map(d => d.id).join();
const fresh = () => ({
  unit: 1, set: SET, phase: 'title', people: [...PLAYERS], picked: [], n: 3,   // unit: points per right answer; older saves used hundreds and start again
  turn: 0, last: null, turnOf: {}, cat: null, paused: false,
  teams: [0, 1, 2].map(i => ({ name: '', color: COLORS[i], score: 0 })),
  played: {}, gain: {}, given: {}, timer: { left: 30, on: false, shown: false }, finalStep: 0, mute: false,
  ten: { board: null, draw: {}, done: {}, found: [], lives: [3, 3, 3], shown: [], over: false, msg: null },
  quiz: { i: 0, q: null }, price: { lot: null, done: {}, guess: ['', '', ''], cur: [null, null, null], locked: [false, false, false], shown: false, kept: {} },
  music: { cur: null, done: {}, shown: false, aw: {} },
  slots: MUSIC.map(m => ({ start: 0, len: m.f === 'back' ? 15 : m.f === 'mash' ? 25 : 0, ...m })),
});
let S = fresh(), history_ = [], fx = {}, ui = {};
const Q = () => QUIZ[S.quiz.i], lot = () => LOTS.find(l => l.id === S.price.lot), lotNo = () => LOTS.findIndex(l => l.id === S.price.lot), board = () => TENABLE.find(b => b.id === S.ten.board), slot = () => S.slots.find(m => m.id === S.music.cur);
const teams = () => S.teams.slice(0, S.n);
const nextTeam = (from, ok = () => true) => { for (let k = 1; k <= S.n; k++) { const j = (from + k) % S.n; if (ok(j)) return j; } return null; };
const rank = i => 1 + teams().filter(t => t.score > S.teams[i].score).length;
/* The draw for the top 10 lists: the next list without a team, and the teams that have started the fewest */
/* A category is also done when everything in it is answered and the host left it without "End round" */
const catDone = c => S.played[c] === 'done' || S.played[c] === 'open' && (c === 'quiz' ? S.quiz.i === QUIZ.length - 1 && !!S.quiz.q?.done : c === 'ten' ? TENABLE.every(b => S.ten.done[b.id] || S.ten.board === b.id && S.ten.over || S.ten.saved?.[b.id]?.over) : c === 'price' && LOTS.every(l => S.price.done[l.id] || S.price.lot === l.id && S.price.shown));
const allDone = () => SHOWN.every(([c]) => catDone(c));
/* The totals are a secret from the last answer until the winner is shown */
const secret = () => (allDone() || S.phase === 'final') && !(S.finalStep >= S.n);
const nextDraw = () => TENABLE.find(b => S.ten.draw[b.id] === undefined)?.id;
const drawPool = () => { const v = Object.values(S.ten.draw), c = teams().map((_, i) => v.filter(t => t === i).length), m = Math.min(...c); return c.map((_, i) => i).filter(i => c[i] === m); };
const newQ = () => ({ ans: [null, null, null], draft: ['', '', ''], done: false });
const MAP_TIME = 60, needsStart = () => { const q = S.quiz.q; return Q().f === 'map' && !!q && !q.ready && !q.done; };
const shuffled = d => d.ev.map((e, k) => ({ ...e, k })).sort((a, b) => a.s - b.s);      // the order on screen; k is the right place
const MONTHS = [['January', 'Januar'], ['February', 'Februar'], ['March', 'Marts'], ['April', 'April'], ['May', 'Maj'], ['June', 'Juni'], ['July', 'Juli'], ['August', 'August'], ['September', 'September'], ['October', 'Oktober'], ['November', 'November'], ['December', 'December']];
/* "Marts", "march", "mar", "3", "03", "3." and "14. marts 2026" all give 2 */
function monthOf(v) {
  if (Number.isInteger(v)) return v >= 0 && v < 12 ? v : null;
  const t = norm(v ?? '').split(' '), find = f => MONTHS.findIndex(m => m.some(n => f(norm(n))));
  for (const w of t.filter(w => /^\D{3,}$/.test(w))) { let i = find(n => n.startsWith(w)); if (i < 0 && w.length > 4) i = find(n => lev(n, w) < 2); if (i >= 0) return i; }
  const n = t.find(w => /^\d+$/.test(w)); return n && +n >= 1 && +n <= 12 ? n - 1 : null;
}
/* Returns a clean answer, or null. "Order" may be typed as letters: BDACEF */
function checkAns(d, v) {
  if (d.f === 'month') return monthOf(v);
  if (d.f === 'map') {   // a tap on a phone: {c: country code, x, y}; typed on the laptop: a name in English or Danish
    if (typeof v === 'string') { const c = countryNamed(v); if (!c) return null; const [x, y] = middleOf(c); return { c, x, y }; }
    return v && typeof v === 'object' && Object.hasOwn(WORLD, v.c) && Number.isFinite(v.x) && Number.isFinite(v.y) ? { c: v.c, x: v.x, y: v.y } : null;
  }
  if (d.o) return Number.isInteger(v) && v >= 0 && v < d.o.length ? v : null;
  if (d.ev) { if (typeof v === 'string') v = [...v.toUpperCase().replace(/[^A-Z]/g, '')].map(c => c.charCodeAt(0) - 65); return Array.isArray(v) && v.length === d.ev.length && d.ev.every((_, k) => v.includes(k)) ? v.map(Number) : null; }
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, 60) : null;
}
/* "Order": which places the team got right */
const hits = (d, v) => { const s = shuffled(d); return v.map((n, place) => s[n].k === place); };
function scoreAns(d, v, all) {
  if (v === null) return 0; if (d.f === 'month') return Math.abs(v - d.m) === Math.min(...all.filter(x => x !== null).map(x => Math.abs(x - d.m))) ? 1 : 0; if (d.f === 'map') return v.c === d.star ? 3 : d.right.includes(v.c) ? 1 : 0; if (d.o) return v === d.c ? 1 : 0;
  if (d.ev) return hits(d, v).filter(Boolean).length;
  const it = { a: plainEn(d.ans), x: d.x }; return (d.exact ? [it.a, ...(d.x || [])].map(norm).includes(norm(v)) : findAnswer([it], v) === 0) ? 1 : 0;
}
const plainEn = x => Array.isArray(x) ? x[0] : x;

function pts(i, n) { S.teams[i].score += n; if (S.cat && n) { const g = S.gain[S.cat] ??= [0, 0, 0]; g[i] += n; } if (n) fx.score = i; }
/* One right answer is one point, in every category. Only the most unusual country on the map gives 3. Points tied to one question: calling again corrects them instead of adding twice. */
function give(key, i, n) { const g = S.given[key] ??= [0, 0, 0]; pts(i, n - g[i]); g[i] = n; }

const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9æøß]+/g, ' ').trim().replace(/^the /, '');
function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; }
function findAnswer(items, text) {
  const x = norm(text); if (!x) return -1;
  const names = items.map(o => [o.a, ...(o.x || [])].map(norm));
  const e = names.findIndex(v => v.includes(x)); if (e >= 0) return e;
  return names.findIndex(v => v.some(n => n.length >= 5 && lev(n, x) <= (n.length >= 9 ? 2 : 1)));
}
/* "3.2 mio", "16m", "1.000.000" and "1,000,000" all work */
function amount(s) {
  s = String(s).toLowerCase().replace(/[$£€]|kr\.?/g, '').trim(); const m = s.match(/^([\d.,\s]+)\s*([a-zæøå]*)/); if (!m || !/\d/.test(m[1])) return null;
  const u = m[2], mul = /^(b|mia|mrd|milliard)/.test(u) ? 1e9 : /^m/.test(u) ? 1e6 : /^(k|t)/.test(u) ? 1e3 : 1; let n = m[1].replace(/\s/g, '');
  if (/[.,]\d{1,2}$/.test(n)) { const k = Math.max(n.lastIndexOf('.'), n.lastIndexOf(',')); n = n.slice(0, k).replace(/[.,]/g, '') + '.' + n.slice(k + 1); } else if (mul > 1) n = n.replace(',', '.'); else n = n.replace(/[.,]/g, '');
  return parseFloat(n) * mul;
}
const money = (n, cur) => cur + Number(n).toLocaleString('en-US');
/* The price of an object in kroner or pounds. A converted price is rounded to three digits, and that rounded number is also the one the guesses are judged by. */
function priceIn(l, c) { if (l.cur === c) return l.price; const v = l.price * RATE[l.cur] / RATE[c], p = Math.max(1, 10 ** (Math.floor(Math.log10(v)) - 2)); return Math.round(v / p) * p; }
const bothPrices = l => CURS.map(c => money(priceIn(l, c), c)).join(' / ');

const A = {
  /* show */
  title() { ui.ball = null; S.phase = 'title'; stopMusic(); }, draw() { S.phase = 'draw'; sfx('open'); },
  people(list) { ui.ball = null; S.picked = []; S.people = list.map(n => String(n).trim().slice(0, 18)).filter(Boolean).slice(0, 24); }, redraw() { ui.ball = null; ui.auto = false; S.picked = []; },
  /* The team draw: a random name goes to the next team, so the teams are always equally big. The result is decided here; runBall only shows it. */
  drawName(all) {
    if (ui.ball && !ui.ball.done) return; const left = S.people.map((_, i) => i).filter(i => !S.picked.some(p => p.i === i)); if (!left.length) return;
    const p = { i: left[Math.floor(Math.random() * left.length)], t: S.picked.length % S.n }; S.picked.push(p); if (all !== undefined) ui.auto = all; ui.ball = { ...p, step: 'mix', done: false }; runBall();
  },
  /* Skips the show and draws all the names that are left at once */
  skipDraw() {
    const left = S.people.map((_, i) => i).filter(i => !S.picked.some(p => p.i === i));
    while (left.length) S.picked.push({ i: left.splice(Math.floor(Math.random() * left.length), 1)[0], t: S.picked.length % S.n });
    ui.auto = false; ui.ball = null; sfx('right');
  },
  setN(n) { S.n = n; S.picked = []; ui.ball = null; S.ten.draw = {}; S.turn = Math.min(S.turn, n - 1); }, color(i, c) { const o = S.teams.findIndex((t, k) => k !== i && t.color === c); if (o >= 0) S.teams[o].color = S.teams[i].color; S.teams[i].color = c; },
  name(i, v) { S.teams[i].name = v.slice(0, 22); }, turn(i) { if (S.phase !== 'intro' || i !== S.last) S.turn = i; },   // last: the team that started the previous category or list
  startShow() { S.phase = 'menu'; sfx('fanfare'); }, setup() { ui.ball = null; S.phase = 'setup'; }, media() { S.back = S.phase === 'media' ? S.back : S.phase; S.phase = 'media'; stopMusic(); }, mediaDone() { S.phase = S.back || 'setup'; },
  menu() { ui.phones = false; ui.spin = ui.climb = null; stopMusic(); if (S.cat) S.turnOf[S.cat] = S.turn; S.timer.on = false; S.timer.shown = false; S.phase = 'menu'; S.cat = null; },
  open(c) { S.cat = c; S.phase = S.played[c] === 'open' ? 'play' : 'intro'; if (S.phase === 'play') { S.turn = S.turnOf[c] ?? S.turn; if (c === 'price') A.lotFirst(); } else if (S.last !== null && c !== 'quiz') S.turn = nextTeam(S.last); sfx('open');
    if (c === 'quiz' && !allPhones()) { ui.phones = 'quiz'; startPhones(); } },   // ask the missing teams to join
  showPhones() { ui.more = false; ui.scores = false; ui.phones = true; startPhones(); },
  begin() { ui.phones = false; S.finalStep = 0; S.phase = 'play'; if (S.played[S.cat] !== 'open') { S.played[S.cat] = 'open'; if (S.cat === 'music') S.last = S.turn; } if (S.cat === 'quiz' && !S.quiz.q) S.quiz.q = newQ(); if (S.cat === 'price') A.lotFirst(); sfx('open'); },
  endRound() { ui.climb = null; stopMusic(); S.timer.on = false; S.timer.shown = false; if (S.cat === 'ten' && S.ten.board && !S.ten.over) A.tenEnd(); S.played[S.cat] = 'done'; S.phase = 'results'; sfx('fanfare'); },
  /* Back: one page at a time. Never changes points or answers. */
  back() {
    const p = S.phase, q = S.quiz.q; if (p !== 'media') A.timerOff();
    if (p === 'draw') { ui.auto = false; A.title(); }
    else if (p === 'setup') { ui.ball = null; S.phase = 'draw'; }
    else if (p === 'menu') A.setup();
    else if (p === 'media') A.mediaDone();
    else if (p === 'results') { S.played[S.cat] = 'open'; S.phase = 'play'; }
    else if (p === 'final' && S.finalStep > 0) S.finalStep--;
    else if (p === 'play' && S.cat === 'ten' && S.ten.board) A.tenBack();
    else if (p === 'play' && S.cat === 'quiz' && q?.board) q.board = false;
    else if (p === 'play' && S.cat === 'quiz' && S.quiz.i > 0) A.qGo(S.quiz.i - 1);
    else if (p === 'play' && S.cat === 'price' && lotNo() > 0) A.lotNext(-1);
    else if (p === 'play' && S.cat === 'music' && S.music.cur) A.mBack();
    else A.menu();
  },
  final() { S.phase = 'final'; S.cat = null; S.finalStep = 0; S.timer.shown = false; sfx('drum'); }, finalNext() { S.finalStep++; sfx(S.finalStep >= S.n ? 'win' : 'open'); if (S.finalStep >= S.n) fx.confetti = true; },
  adjust(i, n) { S.teams[i].score += n; if (S.cat) (S.gain[S.cat] ??= [0, 0, 0])[i] += n; fx.score = i; },
  pause() { S.paused = !S.paused; if (S.paused) pauseMusic(); }, mute() { S.mute = !S.mute; },
  reset(keep) { stopMusic(); const o = S; S = fresh(); S.slots = o.slots; S.people = o.people; ui.ball = null; if (keep) { S.n = o.n; S.teams = o.teams.map(t => ({ ...t, name: '', score: 0 })); } },
  timer(s) { S.timer = { left: s, on: true, shown: true }; if (S.quiz.q) S.quiz.q.late = false; }, timerToggle() { S.timer.on = !S.timer.on; }, timerOff() { S.timer.on = false; S.timer.shown = false; },

  /* Tenable */
  /* The live draw: the wheel gives each list a team to start it. The result is decided here; spinWheel only shows it. */
  tenSpin() {
    const D = S.ten.draw, id = nextDraw(); if (!id || ui.spin && !ui.spin.done) return;
    const pool = drawPool(), team = pool[Math.floor(Math.random() * pool.length)], ids = [id]; D[id] = team;
    if (drawPool().length === 1 && nextDraw()) { ids.push(nextDraw()); D[ids[1]] = drawPool()[0]; }   // only one team left: no need to spin
    ui.spin = { ids, team, pool, done: false }; spinWheel();
  },
  /* A list that was left with Back or Lists comes back as it was, so its points can never be given twice */
  tenPick(id) {
    if (nextDraw() || ui.spin && !ui.spin.done) return; ui.spin = ui.climb = null; const T = S.ten, old = T.saved?.[id];
    if (old) S.turn = old.turn; else S.turn = S.last = T.draw[id];
    S.ten = { board: id, draw: T.draw, done: T.done, saved: T.saved || {}, found: old?.found || [], lives: old?.lives || [3, 3, 3], shown: old?.shown || [], over: !!old?.over, msg: null }; sfx('open');
  },
  tenSay(text) {
    const T = S.ten, b = board(); if (T.over || !text.trim()) return; const i = findAnswer(b.items, text);
    if (i >= 0 && T.found.some(f => f.i === i)) { T.msg = { k: 'dup', text }; sfx('tick'); return; }
    i >= 0 ? A.tenHit(i) : A.tenMiss(text);
  },
  tenHit(i) { const T = S.ten; if (T.over || T.found.some(f => f.i === i)) return; T.found.push({ i, team: S.turn }); pts(S.turn, 1); T.msg = { k: 'ok', text: board().items[i].a }; if (T.found.length >= 10) A.tenEnd(); fx.confetti = false; climb(i); },
  tenMiss(text = '') { const T = S.ten; if (T.over) return; ui.climb = null; T.lives[S.turn]--; T.msg = { k: 'no', text }; sfx('wrong'); const n = nextTeam(S.turn, j => T.lives[j] > 0); if (n === null) A.tenEnd(); else S.turn = n; },
  tenEnd() { const T = S.ten; T.over = true; T.done[T.board] = true; if (T.found.length >= 10) fx.confetti = true; },
  tenShow(all) { const T = S.ten, left = board().items.map((_, i) => i).filter(i => !T.shown.includes(i) && !T.found.some(f => f.i === i)); if (all) T.shown.push(...left); else if (left.length) { T.shown.push(left.at(-1)); fx.slot = left.at(-1); } sfx('open'); },
  tenBack() { const T = S.ten; ui.climb = null; if (T.board) (T.saved ??= {})[T.board] = { found: T.found, lives: T.lives, shown: T.shown, over: T.over, turn: S.turn }; T.board = null; },

  /* Quiz: every team answers, then the host reveals. ans: option number, text, or for "order" the event numbers as shown on screen */
  qAns(i, v) { const q = S.quiz.q; if (!q || q.done || !(i >= 0 && i < S.n)) return; v = checkAns(Q(), v); q.ans[i] = v; if (v !== null) { q.draft[i] = ''; sfx('tick'); } if (Q().f === 'map' && teams().every((_, k) => q.ans[k])) A.timerOff(); },
  /* The map question first explains itself. The minute starts when the host clicks Start. */
  qStart() { const q = S.quiz.q; if (!needsStart()) return; q.ready = true; A.timer(MAP_TIME); sfx('open'); },
  /* Time is up: the phones have sent their last tap, so no more pins from them. The host can still type an answer or start the clock again. */
  qLate(id) { const q = S.quiz.q; if (S.cat === 'quiz' && Q().id === id && q && !q.done && !S.timer.on) q.late = true; },
  qDraft(i, v) { S.quiz.q.draft[i] = v; },
  qShow() { const q = S.quiz.q, d = Q(); if (q.done) return; q.done = true; A.timerOff(); const n = teams().map((_, i) => scoreAns(d, q.ans[i], q.ans.slice(0, S.n))); n.forEach((p, i) => give('q:' + d.id, i, p)); if (d.f === 'map') revealMap(n); else sfx(n.some(p => p > 0) ? 'right' : 'wrong'); },
  qMark(i) { const k = 'q:' + Q().id, on = !S.given[k]?.[i]; give(k, i, on ? scoreAns(Q(), S.quiz.q.ans[i], []) || 1 : 0); if (on) sfx('right'); },
  /* after a reveal, Next first shows the standings */
  qNext(d = 1) { const z = S.quiz; A.timerOff(); if (d === 1 && z.q?.done && !z.q.board && !secret()) { z.q.board = true; sfx('open'); return; } if (z.i + d >= QUIZ.length) return A.endRound(); A.qGo(z.i + d); },
  /* every question keeps its answers, so going back and forth changes nothing */
  qGo(i) { const z = S.quiz, log = z.log ??= {}; log[z.i] = z.q; z.i = Math.max(0, i); z.q = log[z.i] || newQ(); z.q.board = false; },

  /* Price */
  /* The objects come in the order of data.js. An object keeps its guesses, so going back and forth changes nothing. */
  lot(id) { const P = S.price, { lot: old, guess, cur, locked, shown, res } = P; if (old) P.kept[old] = { guess, cur, locked, shown, res }; Object.assign(P, { lot: id, guess: ['', '', ''], cur: [null, null, null], locked: [false, false, false], shown: false, res: null }, P.kept[id]); ui.info = false; sfx('open'); },
  lotFirst() { if (!lot()) A.lot((LOTS.find(l => !S.price.done[l.id]) || LOTS[0]).id); },
  lotNext(d = 1) { const l = LOTS[lotNo() + d]; A.timerOff(); if (l) A.lot(l.id); else if (d > 0) A.endRound(); },
  guess(i, v) { S.price.guess[i] = v; }, cur(i, c) { const P = S.price; if (!P.locked[i] && CURS.includes(c)) P.cur[i] = c; },
  lock(i, v, c) { const P = S.price; if (v !== undefined) P.guess[i] = v; if (c) A.cur(i, c); if (P.locked[i]) P.locked[i] = false; else if (P.cur[i] && amount(P.guess[i]) !== null) { P.locked[i] = true; sfx('tick'); } },
  phoneGuess(i, v, c) { const P = S.price; if (P.shown) return; P.guess[i] = v ?? ''; P.cur[i] = CURS.includes(c) ? c : null; P.locked[i] = v !== null && !!P.cur[i] && amount(v) !== null; if (P.locked[i]) sfx('tick'); },
  priceShow() {
    const P = S.price, l = lot(); if (P.shown || !teams().some((_, i) => P.locked[i])) return; P.shown = true; P.done[l.id] = true;
    const g = teams().map((_, i) => P.locked[i] ? amount(P.guess[i]) / priceIn(l, P.cur[i]) : Infinity), ok = g.filter(v => v <= 1);   // 1 is exactly right, above 1 is too high; the same scale for kroner and pounds. No guess: no point.
    const p = [0, 0, 0], best = ok.length ? Math.max(...ok) : Math.min(...g);   // if all are too high, the closest still wins
    g.forEach((v, i) => { if (Math.abs(v - best) < 1e-9 && (v <= 1 || !ok.length)) p[i] = 1; });
    P.res = p; p.forEach((n, i) => i < S.n && give('p:' + l.id, i, n)); fx.price = true; sfx('drum'); setTimeout(() => sfx('right'), 2600);
  },

  /* Music */
  mPick(id) { stopMusic(); S.music.cur = id; S.music.shown = !!S.music.done[id]; sfx('open'); }, mBack() { stopMusic(); S.music.cur = null; }, mShow() { S.music.shown = true; S.music.done[S.music.cur] = true; sfx('open'); },
  mAward(i, part, n) { const k = S.music.cur, a = S.music.aw[k] ??= {}, id = i + part; a[id] = !a[id]; const sum = parts(slot()).reduce((s, p) => s + (a[i + p.k] ? p.n : 0), 0); give('m:' + k, i, sum); if (a[id]) sfx('right'); },
  mPlay(orig) { toggleMusic(slot(), orig); }, mRestart() { restartMusic(); },
  slotSet(id, k, v) { const m = S.slots.find(m => m.id === id); if (m) m[k] = k === 'start' || k === 'len' ? Math.max(0, +v || 0) : v; },
  slotAdd(f) { S.slots.push({ id: 'u' + Date.now(), f, a: '', b: '', a2: '', b2: '', note: '', start: 0, len: f === 'back' ? 15 : f === 'mash' ? 25 : 0 }); }, slotDel(id) { S.slots = S.slots.filter(m => m.id !== id); delFile(id + ':1'); delFile(id + ':2'); },
};
const parts = m => m.f === 'ai' ? [{ k: 'p', t: 'Person', n: 1 }] : [{ k: 'a', t: 'Song', n: 1 }, ...(m.b ? [{ k: 'b', t: 'Artist', n: 1 }] : []), ...(m.f === 'mash' ? [{ k: 'c', t: 'Song 2', n: 1 }, ...(m.b2 ? [{ k: 'd', t: 'Artist 2', n: 1 }] : [])] : [])];

const SILENT = new Set(['name', 'guess', 'slotSet', 'qDraft']);            // typing: no redraw
const NOUNDO = new Set([...SILENT, 'qAns', 'phoneGuess', 'qLate', 'cur', 'pause', 'mute', 'timer', 'timerToggle', 'timerOff', 'mPlay', 'mRestart', 'media', 'mediaDone', 'showPhones', 'undo']);
A.undo = () => { const h = history_.pop(); if (h) { ui.spin = ui.climb = ui.ball = null; stopMusic(); S = JSON.parse(h); } };

/* ---- link between the TV window and the host window ---- */
let hostWin = null, bc = null, linked = false;
try { bc = new BroadcastChannel('games2026'); } catch { }
const hostOut = m => { try { window.opener ? window.opener.postMessage(m, '*') : bc?.postMessage(m); } catch { } };
const mainOut = m => { try { hostWin && !hostWin.closed && hostWin.postMessage(m, '*'); } catch { } try { bc?.postMessage(m); } catch { } };
const pushState = () => { mainOut({ g: 1, k: 'state', s: S, files: [...files.keys()], playing: isPlaying(), phones: teams().map((_, i) => phoneOn(i)) }); tellPhones(); };
function act(name, ...args) {
  if (IS_HOST) { hostOut({ g: 1, k: 'act', a: name, args }); return; }
  if (!Object.hasOwn(A, name)) return;
  if (!NOUNDO.has(name)) { history_.push(JSON.stringify(S)); if (history_.length > 60) history_.shift(); }
  A[name](...args); save(); if (!SILENT.has(name)) render(); pushState();
}
function onMsg(m, src) {
  if (!m || m.g !== 1) return;
  if (IS_HOST) { if (m.k === 'state') { const j = JSON.stringify([m.s, m.files, m.playing, m.phones]); if (j === ui.last) return; ui.last = j; S = m.s; ui.files = m.files; ui.playing = m.playing; ui.phoneOn = m.phones; linked = true; render(); } if (m.k === 'time') { S.timer.left = m.left; const e = document.getElementById('timer'); if (e) e.textContent = m.left; } return; }
  if (m.k === 'hello') { if (src) hostWin = src; ui.hostSeen = Date.now(); pushState(); }
  if (m.k === 'act' && Array.isArray(m.args)) act(m.a, ...m.args);
}
addEventListener('message', e => { if (e.origin !== location.origin && e.origin !== 'null') return; if (IS_HOST ? e.source === window.opener : e.source && e.source !== window) onMsg(e.data, e.source); });
if (bc) bc.onmessage = e => { if (!(IS_HOST && window.opener)) onMsg(e.data, null); };

let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }, 80); };
addEventListener('pagehide', () => { if (!IS_HOST) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } });
/* If the questions have changed since the last visit, the quiz starts from question 1 */
function load() { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.teams && o.unit !== 1) { S = { ...fresh(), n: o.n || 3, slots: o.slots || S.slots, teams: o.teams.map(t => ({ ...t, score: 0 })) }; } else if (o?.teams) { S = { ...fresh(), ...o, paused: false, mute: false }; if (!o.people) S.phase = 'title'; if (S.set !== SET) { S.set = SET; S.quiz = fresh().quiz; if (S.cat === 'quiz') { S.cat = null; S.phase = 'menu'; } } S.ten.draw ??= {}; if (!S.price.cur) S.price = { ...fresh().price, done: S.price.done || {} }; S.price.kept ??= {}; if (S.ten.board && !board()) { S.ten = fresh().ten; if (S.cat === 'ten') { S.cat = null; S.phase = 'menu'; } } if (S.cat && (!CATS[S.cat] || CATS[S.cat].hide)) { S.cat = null; S.phase = 'menu'; } if (S.quiz.i >= QUIZ.length || (S.quiz.q && !S.quiz.q.ans)) S.quiz = fresh().quiz; S.timer.on = false; } if (S.teams.some(t => !COLORS.includes(t.color))) S.teams.forEach((t, i) => { t.color = COLORS[i]; }); } catch { } }

/* ---- files the host adds: kept in this browser only (IndexedDB) ---- */
const files = new Map(); let db = null;
const openDb = () => new Promise(r => { try { const q = indexedDB.open('games2026', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => { db = q.result; const c = db.transaction('f').objectStore('f').openCursor(); c.onsuccess = () => { const k = c.result; if (k) { putMem(k.key, k.value); k.continue(); } else r(); }; c.onerror = () => r(); }; q.onerror = () => r(); } catch { r(); } });
function putMem(key, v) { const o = files.get(key); if (o?.src?.startsWith('blob:')) URL.revokeObjectURL(o.src); files.set(key, { ...v, src: v.blob ? URL.createObjectURL(v.blob) : v.url }); buffers.clear(); }
function putFile(key, v) { putMem(key, v); try { db?.transaction('f', 'readwrite').objectStore('f').put(v, key); } catch { } render(); pushState(); }
function delFile(key) { files.delete(key); buffers.clear(); try { db?.transaction('f', 'readwrite').objectStore('f').delete(key); } catch { } }
