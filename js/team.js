/* The page on a team's phone. It only knows what the laptop sends it. */
const app = document.getElementById('app'), net = document.getElementById('net'), code = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = x => Array.isArray(x) ? `${esc(x[0])}${x[1] !== x[0] ? `<span class="da">(${esc(x[1])})</span>` : ''}` : esc(x);
const get = () => { try { return JSON.parse(sessionStorage.getItem('team' + code)); } catch { return null; } }, set = v => { try { sessionStorage.setItem('team' + code, JSON.stringify(v)); } catch { } };
let peer = null, conn = null, view = null, draft = null, draftId = null, last = {}, heard = 0, tries = 0;
const send = m => { if (conn?.open) conn.send(m); };

function connect() {
  conn = null; net.hidden = !view; if (!view && tries > 2) app.innerHTML = '<h1>The 2026 Games</h1><p>No answer from the laptop yet. Check that the game is open there, and that this phone has internet. Trying again...</p>'; tries++;
  try { peer?.destroy(); } catch { }
  heard = Date.now(); const p = peer = new Peer({ ...(window.PEER_OPTS || {}) });
  p.on('open', () => { if (p !== peer) return; const c = conn = p.connect('games2026-' + code, { reliable: true });
    c.on('open', () => { heard = Date.now(); tries = 0; net.hidden = true; const t = get(); if (t !== null) send({ k: 'team', i: t }); });
    c.on('data', m => { if (c !== conn) return; heard = Date.now(); if (m?.k === 'view') { view = m; draw(); } }); });
}
setInterval(() => { send({ k: 'ping' }); if (Date.now() - heard > (conn?.open ? 8000 : 12000)) connect(); }, 2500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { send({ k: 'ping' }); if (!conn?.open) connect(); } });

function draw() {
  const v = view, s = v.screen, me = v.me === null ? null : v.teams[v.me];
  if (!me) { app.innerHTML = `<h1>Choose your team</h1><div class="list">${v.teams.map((t, i) => `<button data-team="${i}"><span class="dot" style="background:${esc(t.c)}"></span>${esc(t.n)}</button>`).join('')}</div>`; return; }
  document.documentElement.style.setProperty('--t', me.c);
  const key = s.id ? s.id + (s.mine === null) + s.done : null; if (key !== draftId) { draftId = key; draft = s.t === 'emoji' ? (last.id === s.id ? [...last.v] : s.rows.map(() => '')) : s.t === 'order' ? [] : s.o ? null : ''; }
  if (s.t === 'emoji' && s.mine) last = { id: s.id, v: s.mine };
  const el = document.activeElement, typing = el?.id?.startsWith('in') && el.id, emo = r => r.e.map(c => `<img src="assets/emoji/${esc(c)}.svg" alt="">`).join('');
  const top = `<header><span>${esc(me.n)}: ${+me.s}</span><button data-team="x">Change team</button></header>`, head = `<h1>${L(s.q)}</h1>`; let body = '';
  const mineText = () => s.t === 'emoji' ? `<span class="list">${s.rows.map((r, i) => `<span class="${s.hits && !s.hits[i] ? 'soft' : ''}"><span class="pics">${emo(r)}</span> ${s.hits ? (s.hits[i] ? '✓' : '✗') + ' ' : ''}${esc(s.mine[i]) || '-'}${s.rights && !s.hits[i] ? `<br>${L(s.rights[i])}` : ''}</span>`).join('')}</span>` : s.o ? L(s.o[s.mine]) : s.t === 'order' ? `<span class="list">${s.mine.map((k, i) => `<span class="${s.hits && !s.hits[i] ? 'soft' : ''}">${s.hits ? (s.hits[i] ? '✓' : '✗') : i + 1 + '.'} ${L(s.ev[k])}</span>`).join('')}</span>` : s.t === 'price' ? esc(s.cur + ' ' + s.mine) : esc(s.mine);
  if (s.t === 'wait') body = '<p class="big">Look at the TV</p>';
  else if (s.done) body = `${head}<p class="big">+${+s.got}</p>${s.hits ? `<p>${s.hits.filter(Boolean).length} of ${s.hits.length} ${s.t === 'emoji' ? 'right' : 'in the right place'}</p>` : ''}${s.right ? `<div><p class="soft">Right answer</p><p class="big">${L(s.right)}</p></div>` : ''}${s.mine !== null ? `<div><p class="soft">Your answer</p><p>${mineText()}</p></div>` : ''}`;
  else if (s.mine !== null) body = `${head}<div><p class="soft">Your answer is sent</p><div class="${s.t === 'order' || s.t === 'emoji' ? '' : 'big'}">${mineText()}</div></div><button class="quiet" data-change>Change it</button>`;
  else if (s.o) body = `${head}<div class="list ${s.t}">${s.o.map((o, i) => `<button data-pick="${i}" class="${draft === i ? 'on' : ''}">${s.t === 'mc' ? `<b>${'ABCD'[i]}</b>` : ''}<span>${L(o)}</span></button>`).join('')}</div><button class="go" data-send ${draft === null ? 'disabled' : ''}>Send</button>`;
  else if (s.t === 'emoji') body = `${head}<form class="list">${s.rows.map((r, i) => `<label class="erow"><span class="pics">${emo(r)}</span><span class="soft">${esc([].concat(r.k)[0])}</span><input id="in${i}" data-row="${i}" autocomplete="off" maxlength="40" enterkeyhint="${i < s.rows.length - 1 ? 'next' : 'send'}" value="${esc(draft[i])}"></label>`).join('')}<button class="go">Send all</button></form>`;
  else if (s.t === 'order') body = `${head}<p class="soft">Tap them in the right order</p><div class="list">${s.ev.map((o, i) => `<button data-ord="${i}" class="${draft.includes(i) ? 'on' : ''}"><b>${draft.includes(i) ? draft.indexOf(i) + 1 : ''}</b><span>${L(o)}</span></button>`).join('')}</div><button class="go" data-send ${draft.length < s.ev.length ? 'disabled' : ''}>Send</button>`;
  else body = `${head}<form class="list"><input id="in" autocomplete="off" maxlength="60" aria-label="Your answer" ${s.t === 'price' ? `placeholder="${esc(s.cur)} (for example 25000 or 2.5 million)"` : 'placeholder="Your answer"'} value="${esc(draft)}"><button class="go">Send</button></form>`;
  app.innerHTML = top + body; if (typing) { const e = document.getElementById(typing); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); }
}
const sendAns = v => send({ k: view.screen.t === 'price' ? 'price' : 'ans', id: view.screen.id, v });
app.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !view) return; const d = b.dataset;
  if (d.team !== undefined) { const i = d.team === 'x' ? null : +d.team; set(i); send({ k: 'team', i }); }
  else if (d.pick !== undefined) { draft = +d.pick; draw(); }
  else if (d.ord !== undefined) { const i = +d.ord; draft.includes(i) ? draft.splice(draft.indexOf(i), 1) : draft.push(i); draw(); }
  else if (d.send !== undefined) sendAns(draft); else if (d.change !== undefined) sendAns(null); });
app.addEventListener('input', e => { if (e.target.dataset.row) draft[+e.target.dataset.row] = e.target.value; if (e.target.id === 'in') draft = e.target.value; });
/* Enter goes to the next row, so nobody sends too early */
app.addEventListener('keydown', e => { const n = e.key === 'Enter' && e.target.dataset.row && document.getElementById('in' + (+e.target.dataset.row + 1)); if (n) { e.preventDefault(); n.focus(); } });
app.addEventListener('submit', e => { e.preventDefault(); if (Array.isArray(draft)) { if (draft.some(t => t.trim())) { document.activeElement?.blur(); sendAns(draft); } return; } if (view.screen.t === 'price' && !/\d/.test(draft)) { draft = ''; draw(); const i = document.getElementById('in'); i.placeholder = 'Write a number, for example 25000'; i.focus(); return; } if (draft.trim()) { document.activeElement?.blur(); sendAns(draft.trim()); } });
if (!code) app.innerHTML = '<h1>The 2026 Games</h1><p>Scan the QR code on the TV to join.</p>'; else if (typeof Peer === 'undefined' || !window.RTCPeerConnection) app.innerHTML = '<h1>The 2026 Games</h1><p>This browser cannot join. Try Chrome or Safari.</p>'; else connect();
