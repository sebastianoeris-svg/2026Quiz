/* Engine: state, actions, scoring, undo, storage, host-window link. */
const IS_HOST = location.hash === '#host';
const COLORS = ['#ff4a3d', '#2f7bff', '#ffc21a', '#19c37d', '#ff6fb5', '#a06bff', '#ff8a1f', '#21c7d9'];
const KEY = 'games2026.v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Bilingual text: L(['English','Dansk']) gives "English (Dansk)". A plain string is a proper noun. */
const L = (x, da) => { if (da !== undefined) x = [x, da]; return Array.isArray(x) && x[0] !== x[1] ? `<span class="en">${esc(x[0])}</span> <span class="da">(${esc(x[1])})</span>` : `<span class="en">${esc(Array.isArray(x) ? x[0] : x)}</span>`; };
const plain = x => Array.isArray(x) && x[0] !== x[1] ? `${x[0]} (${x[1]})` : Array.isArray(x) ? x[0] : x;

const fresh = () => ({
  phase: 'setup', n: 3, turn: 0, cat: null, paused: false,
  teams: [0, 1, 2].map(i => ({ name: '', color: COLORS[i], score: 0 })),
  played: {}, gain: {}, given: {}, timer: { left: 30, on: false, shown: false }, finalStep: 0, mute: false,
  ten: { board: null, done: {}, found: [], lives: [3, 3, 3], shown: [], over: false, msg: null },
  quiz: { i: 0, team: 0, q: null }, price: { lot: null, done: {}, guess: ['', '', ''], locked: [false, false, false], shown: false },
  music: { cur: null, done: {}, shown: false, aw: {} }, net: { i: 0, pick: [null, null, null], shown: false, rare: null, marks: null },
  slots: MUSIC.map(m => ({ start: 0, len: m.f === 'back' ? 15 : m.f === 'mash' ? 25 : 0, ...m })),
});
let S = fresh(), history_ = [], fx = {}, ui = {};
const Q = () => QUIZ[S.quiz.i], N = () => NET[S.net.i], lot = () => LOTS.find(l => l.id === S.price.lot), board = () => TENABLE.find(b => b.id === S.ten.board), slot = () => S.slots.find(m => m.id === S.music.cur);
const teams = () => S.teams.slice(0, S.n);
const nextTeam = (from, ok = () => true) => { for (let k = 1; k <= S.n; k++) { const j = (from + k) % S.n; if (ok(j)) return j; } return null; };
const rank = i => 1 + teams().filter(t => t.score > S.teams[i].score).length;
const newQ = () => ({ out: [], pick: null, clues: 1, order: [], done: false, won: null });

function pts(i, n) { S.teams[i].score += n; if (S.cat && n) { const g = S.gain[S.cat] ??= [0, 0, 0]; g[i] += n; } if (n) fx.score = i; }
/* Points tied to one question: calling again corrects them instead of adding twice. */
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
  const u = m[2], mul = /^(b|mia|mrd)/.test(u) ? 1e9 : /^m/.test(u) ? 1e6 : /^(k|t)/.test(u) ? 1e3 : 1; let n = m[1].replace(/\s/g, '');
  if (mul > 1 || /^\d+[.,]\d{1,2}$/.test(n)) n = n.replace(',', '.'); else n = n.replace(/[.,]/g, '');
  return parseFloat(n) * mul;
}
const money = (n, cur) => cur + Number(n).toLocaleString('en-US');

const A = {
  /* show */
  setN(n) { S.n = n; S.turn = Math.min(S.turn, n - 1); }, color(i, c) { const o = S.teams.findIndex((t, k) => k !== i && t.color === c); if (o >= 0) S.teams[o].color = S.teams[i].color; S.teams[i].color = c; },
  name(i, v) { S.teams[i].name = v.slice(0, 22); }, turn(i) { S.turn = i; },
  startShow() { S.phase = 'menu'; sfx('fanfare'); }, setup() { S.phase = 'setup'; }, media() { S.back = S.phase === 'media' ? S.back : S.phase; S.phase = 'media'; stopMusic(); }, mediaDone() { S.phase = S.back || 'setup'; },
  menu() { stopMusic(); S.timer.on = false; S.timer.shown = false; S.phase = 'menu'; S.cat = null; },
  open(c) { S.cat = c; S.phase = S.played[c] === 'open' ? 'play' : 'intro'; sfx('open'); },
  begin() { S.phase = 'play'; if (S.played[S.cat] !== 'open') { S.played[S.cat] = 'open'; } if (S.cat === 'quiz' && !S.quiz.q) { S.quiz.team = S.turn; S.quiz.q = newQ(); } sfx('open'); },
  endRound() { stopMusic(); S.timer.on = false; S.timer.shown = false; if (S.cat === 'ten' && S.ten.board && !S.ten.over) A.tenEnd(); S.played[S.cat] = 'done'; S.phase = 'results'; sfx('fanfare'); },
  final() { S.phase = 'final'; S.cat = null; S.finalStep = 0; S.timer.shown = false; sfx('drum'); }, finalNext() { S.finalStep++; sfx(S.finalStep >= S.n ? 'win' : 'open'); if (S.finalStep >= S.n) fx.confetti = true; },
  adjust(i, n) { S.teams[i].score += n; if (S.cat) (S.gain[S.cat] ??= [0, 0, 0])[i] += n; fx.score = i; },
  pause() { S.paused = !S.paused; if (S.paused) pauseMusic(); }, mute() { S.mute = !S.mute; },
  reset(keep) { stopMusic(); const o = S; S = fresh(); S.slots = o.slots; if (keep) { S.n = o.n; S.teams = o.teams.map(t => ({ ...t, score: 0 })); S.phase = 'menu'; } },
  timer(s) { S.timer = { left: s, on: true, shown: true }; }, timerToggle() { S.timer.on = !S.timer.on; }, timerOff() { S.timer.on = false; S.timer.shown = false; },

  /* Tenable */
  tenPick(id) { S.ten = { board: id, done: S.ten.done, found: [], lives: [3, 3, 3], shown: [], over: false, msg: null }; sfx('open'); },
  tenSay(text) {
    const T = S.ten, b = board(); if (T.over || !text.trim()) return; const i = findAnswer(b.items, text);
    if (i >= 0 && T.found.some(f => f.i === i)) { T.msg = { k: 'dup', text }; sfx('tick'); return; }
    i >= 0 ? A.tenHit(i) : A.tenMiss(text);
  },
  tenHit(i) { const T = S.ten; if (T.over || T.found.some(f => f.i === i)) return; T.found.push({ i, team: S.turn }); pts(S.turn, 100); fx.slot = i; T.msg = { k: 'ok', text: board().items[i].a }; sfx('right'); if (T.found.length >= 10) A.tenEnd(); },
  tenMiss(text = '') { const T = S.ten; if (T.over) return; T.lives[S.turn]--; T.msg = { k: 'no', text }; sfx('wrong'); const n = nextTeam(S.turn, j => T.lives[j] > 0); if (n === null) A.tenEnd(); else S.turn = n; },
  tenEnd() { const T = S.ten; T.over = true; T.done[T.board] = true; const c = teams().map((_, i) => T.found.filter(f => f.team === i).length), m = Math.max(...c); if (m > 0) c.forEach((n, i) => n === m && pts(i, 200)); T.bonus = m > 0 ? c.flatMap((n, i) => n === m ? [i] : []) : []; if (T.found.length >= 10) fx.confetti = true; },
  tenShow(all) { const T = S.ten, left = board().items.map((_, i) => i).filter(i => !T.shown.includes(i) && !T.found.some(f => f.i === i)); if (all) T.shown.push(...left); else if (left.length) { T.shown.push(left.at(-1)); fx.slot = left.at(-1); } sfx('open'); },
  tenBack() { S.ten.board = null; },

  /* Quiz */
  qPick(i) { const q = S.quiz.q; if (q.done || q.out.includes(i)) return; q.pick = q.pick === i ? null : i; sfx('tick'); },
  qCheck() {
    const q = S.quiz.q, d = Q(); if (q.done || q.pick === null) return;
    if (q.pick === d.c) { pts(S.turn, q.out.length ? 150 : 300); q.done = true; q.won = S.turn; sfx('right'); }
    else { q.out.push(q.pick); q.pick = null; sfx('wrong'); if (d.f === 'tf' || q.out.length >= S.n) { q.done = true; } else S.turn = nextTeam(S.turn); }
  },
  qRight() { const q = S.quiz.q, d = Q(); if (q.done) return; pts(S.turn, d.f === 'who' ? 500 - q.clues * 100 : q.out.length ? 150 : 300); q.done = true; q.won = S.turn; sfx('right'); },
  qWrong() { const q = S.quiz.q, d = Q(); if (q.done) return; sfx('wrong'); if (d.f !== 'who') { q.out.push(-1 - S.turn); if (q.out.length >= S.n) { q.done = true; return; } } S.turn = nextTeam(S.turn); },
  qClue() { const q = S.quiz.q; if (q.clues < Q().clues.length) { q.clues++; fx.clue = q.clues - 1; sfx('tick'); } },
  qOrder(k) { const o = S.quiz.q.order; if (S.quiz.q.done) return; o.includes(k) ? o.splice(o.indexOf(k), 1) : o.push(k); sfx('tick'); },
  qOrderCheck() { const q = S.quiz.q, n = q.order.filter((k, i) => k === i).length; pts(S.turn, n * 60); q.hits = n; q.done = true; q.won = S.turn; sfx(n >= 3 ? 'right' : 'wrong'); },
  qShow() { S.quiz.q.done = true; sfx('open'); },
  qNext(d = 1) { const z = S.quiz; A.timerOff(); if (z.i + d >= QUIZ.length) return A.endRound(); z.i = Math.max(0, z.i + d); z.team = nextTeam(z.team); S.turn = z.team; z.q = newQ(); },

  /* Price */
  lot(id) { Object.assign(S.price, { lot: id, guess: ['', '', ''], locked: [false, false, false], shown: false }); sfx('open'); }, lotBack() { S.price.lot = null; },
  guess(i, v) { S.price.guess[i] = v; }, lock(i, v) { const P = S.price; if (v !== undefined) P.guess[i] = v; if (P.locked[i]) P.locked[i] = false; else if (amount(P.guess[i]) !== null) { P.locked[i] = true; sfx('tick'); } },
  priceShow() {
    const P = S.price, l = lot(); if (P.shown || !teams().every((_, i) => P.locked[i])) return; P.shown = true; P.done[l.id] = true;
    const g = teams().map((_, i) => amount(P.guess[i])), ok = g.map((v, i) => ({ v, i, d: l.price - v })).filter(o => o.d >= 0).sort((a, b) => a.d - b.d);
    const p = [0, 0, 0];
    if (ok.length) ok.forEach(o => { p[o.i] = [500, 300, 100][ok.filter(z => z.d < o.d).length]; }); else { const m = Math.min(...g.map(v => v - l.price)); g.forEach((v, i) => { if (v - l.price === m) p[i] = 200; }); }
    P.res = p; p.forEach((n, i) => i < S.n && pts(i, n)); fx.price = true; sfx('drum'); setTimeout(() => sfx('right'), 2600);
  },

  /* Music */
  mPick(id) { stopMusic(); S.music.cur = id; S.music.shown = !!S.music.done[id]; sfx('open'); }, mBack() { stopMusic(); S.music.cur = null; }, mShow() { S.music.shown = true; S.music.done[S.music.cur] = true; sfx('open'); },
  mAward(i, part, n) { const k = S.music.cur, a = S.music.aw[k] ??= {}, id = i + part; a[id] = !a[id]; const sum = parts(slot()).reduce((s, p) => s + (a[i + p.k] ? p.n : 0), 0); give('m:' + k, i, sum); if (a[id]) sfx('right'); },
  mPlay(orig) { toggleMusic(slot(), orig); }, mRestart() { restartMusic(); },
  slotSet(id, k, v) { const m = S.slots.find(m => m.id === id); if (m) m[k] = k === 'start' || k === 'len' ? Math.max(0, +v || 0) : v; },
  slotAdd(f) { S.slots.push({ id: 'u' + Date.now(), f, a: '', b: '', a2: '', b2: '', note: '', start: 0, len: f === 'back' ? 15 : f === 'mash' ? 25 : 0 }); }, slotDel(id) { S.slots = S.slots.filter(m => m.id !== id); delFile(id + ':1'); delFile(id + ':2'); },

  /* Internet */
  nPick(i, k) { if (S.net.shown) return; S.net.pick[i] = S.net.pick[i] === k ? null : k; sfx('tick'); },
  nShow() { const z = S.net, d = N(); if (z.shown) return; z.shown = true; sfx('open'); if (d.o) teams().forEach((_, i) => give('n:' + d.id, i, z.pick[i] === d.c ? 200 : 0)); if (d.f === 'rare') { const all = (z.rare || []).map(r => r.map(norm)); z.marks = [0, 1, 2].map(i => [0, 1, 2].map(k => { const v = all[i]?.[k]; if (!v || all[i].indexOf(v) < k) return 'x'; return all.some((r, j) => j !== i && j < S.n && r.some(w => w && (w === v || (v.length > 4 && lev(v, w) < 2)))) ? 's' : 'u'; })); A.nRare(); } },
  nJudge(i) { const k = 'n:' + N().id, on = !(S.given[k]?.[i]); give(k, i, on ? 300 : 0); if (on) sfx('right'); },
  nWrite(i, k, v) { (S.net.rare ??= [['', '', ''], ['', '', ''], ['', '', '']])[i][k] = v; },
  nMark(i, k) { const m = S.net.marks[i]; m[k] = { u: 's', s: 'x', x: 'u' }[m[k]]; A.nRare(); }, nRare() { teams().forEach((_, i) => give('n:' + N().id, i, S.net.marks[i].reduce((s, m) => s + { u: 150, s: 50, x: 0 }[m], 0))); },
  nNext(d = 1) { A.timerOff(); const z = S.net; if (z.i + d >= NET.length) return A.endRound(); Object.assign(z, { i: Math.max(0, z.i + d), pick: [null, null, null], shown: false, rare: null, marks: null }); },
};
const parts = m => m.f === 'ai' ? [{ k: 'p', t: ['Person', 'Person'], n: 300 }] : [{ k: 'a', t: ['Song', 'Sang'], n: 150 }, ...(m.b ? [{ k: 'b', t: ['Artist', 'Kunstner'], n: 150 }] : []), ...(m.f === 'mash' ? [{ k: 'c', t: ['Song 2', 'Sang 2'], n: 150 }, ...(m.b2 ? [{ k: 'd', t: ['Artist 2', 'Kunstner 2'], n: 150 }] : [])] : [])];

const SILENT = new Set(['name', 'guess', 'nWrite', 'slotSet']);            // typing: no redraw
const NOUNDO = new Set([...SILENT, 'pause', 'mute', 'timer', 'timerToggle', 'timerOff', 'mPlay', 'mRestart', 'media', 'mediaDone', 'undo']);
A.undo = () => { const h = history_.pop(); if (h) { stopMusic(); S = JSON.parse(h); } };

/* ---- link between the TV window and the host window ---- */
let hostWin = null, bc = null, linked = false;
try { bc = new BroadcastChannel('games2026'); } catch { }
const hostOut = m => { try { window.opener ? window.opener.postMessage(m, '*') : bc?.postMessage(m); } catch { } };
const mainOut = m => { try { hostWin && !hostWin.closed && hostWin.postMessage(m, '*'); } catch { } try { bc?.postMessage(m); } catch { } };
const pushState = () => mainOut({ g: 1, k: 'state', s: S, files: [...files.keys()], playing: isPlaying() });
function act(name, ...args) {
  if (IS_HOST) { hostOut({ g: 1, k: 'act', a: name, args }); return; }
  if (!Object.hasOwn(A, name)) return;
  if (!NOUNDO.has(name)) { history_.push(JSON.stringify(S)); if (history_.length > 60) history_.shift(); }
  A[name](...args); save(); if (!SILENT.has(name)) render(); pushState();
}
function onMsg(m, src) {
  if (!m || m.g !== 1) return;
  if (IS_HOST) { if (m.k === 'state') { const j = JSON.stringify([m.s, m.files, m.playing]); if (j === ui.last) return; ui.last = j; S = m.s; ui.files = m.files; ui.playing = m.playing; linked = true; render(); } if (m.k === 'time') { S.timer.left = m.left; const e = document.getElementById('timer'); if (e) e.textContent = m.left; } return; }
  if (m.k === 'hello') { if (src) hostWin = src; ui.hostSeen = Date.now(); pushState(); }
  if (m.k === 'act' && Array.isArray(m.args)) act(m.a, ...m.args);
}
addEventListener('message', e => { if (e.origin !== location.origin && e.origin !== 'null') return; if (IS_HOST ? e.source === window.opener : e.source && e.source !== window) onMsg(e.data, e.source); });
if (bc) bc.onmessage = e => { if (!(IS_HOST && window.opener)) onMsg(e.data, null); };

let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }, 80); };
addEventListener('pagehide', () => { if (!IS_HOST) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } });
function load() { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.teams) { S = { ...fresh(), ...o, paused: false }; S.timer.on = false; } } catch { } }

/* ---- files the host adds: kept in this browser only (IndexedDB) ---- */
const files = new Map(); let db = null;
const openDb = () => new Promise(r => { try { const q = indexedDB.open('games2026', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => { db = q.result; const c = db.transaction('f').objectStore('f').openCursor(); c.onsuccess = () => { const k = c.result; if (k) { putMem(k.key, k.value); k.continue(); } else r(); }; c.onerror = () => r(); }; q.onerror = () => r(); } catch { r(); } });
function putMem(key, v) { const o = files.get(key); if (o?.src?.startsWith('blob:')) URL.revokeObjectURL(o.src); files.set(key, { ...v, src: v.blob ? URL.createObjectURL(v.blob) : v.url }); buffers.clear(); }
function putFile(key, v) { putMem(key, v); try { db?.transaction('f', 'readwrite').objectStore('f').put(v, key); } catch { } render(); pushState(); }
function delFile(key) { files.delete(key); buffers.clear(); try { db?.transaction('f', 'readwrite').objectStore('f').delete(key); } catch { } }
