/* The page on a team's phone. It only knows what the laptop sends it. */
const app = document.getElementById('app'), net = document.getElementById('net'), code = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = x => Array.isArray(x) ? `${esc(x[0])}${x[1] !== x[0] ? `<span class="da">(${esc(x[1])})</span>` : ''}` : esc(x);
const get = () => { try { return JSON.parse(sessionStorage.getItem('team' + code)); } catch { return null; } }, set = v => { try { sessionStorage.setItem('team' + code, JSON.stringify(v)); } catch { } };
/* The map stays in place while the page around it is redrawn */
let map = null; const place = (c, x, y) => { draft = { c, x, y }; draw(); };
const showMap = me => { const box = document.getElementById('mapbox'); if (!box) { map = null; return; } map ??= makeMap(place); if (map.el.parentNode !== box) box.append(map.el); fitMap(); map.set(draft ? { fill: { [draft.c]: me.c }, pins: [{ ...draft, c: me.c }] } : {}); };
/* The map takes the space that is left, so the Send button is always on the screen */
const fitMap = () => { const box = document.getElementById('mapbox'); if (box) box.style.height = Math.max(230, innerHeight - box.getBoundingClientRect().top - scrollY - 122) + 'px'; };
addEventListener('resize', fitMap); document.fonts?.ready.then(fitMap);
/* The last minute: when it is over, the country that is tapped is sent by itself */
function tick(left) { const s = view?.screen; if (s?.t !== 'map' || s.done) return; s.left = left; const e = document.getElementById('left'); if (e) { e.textContent = left; e.classList.toggle('hot', left <= 10); } if (left <= 0 && s.mine === null && draft) sendAns(draft); }
let peer = null, conn = null, view = null, draft = null, cur = null, draftId = null, heard = 0, tries = 0;
const send = m => { if (conn?.open) conn.send(m); };

function connect() {
  conn = null; net.hidden = !view; if (!view && tries > 2) app.innerHTML = '<h1>Skagen Smackdown 2026</h1><p>No answer from the laptop yet. Check that the game is open there, and that this phone has internet. Trying again...</p>'; tries++;
  try { peer?.destroy(); } catch { }
  heard = Date.now(); const p = peer = new Peer({ ...(window.PEER_OPTS || {}) });
  p.on('open', () => { if (p !== peer) return; const c = conn = p.connect('games2026-' + code, { reliable: true });
    c.on('open', () => { heard = Date.now(); tries = 0; net.hidden = true; const t = get(); if (t !== null) send({ k: 'team', i: t }); });
    c.on('data', m => { if (c !== conn) return; heard = Date.now(); if (m?.k === 'view') { view = m; draw(); } if (m?.k === 'time') tick(m.left); }); });
}
setInterval(() => { send({ k: 'ping' }); if (Date.now() - heard > (conn?.open ? 8000 : 12000)) connect(); }, 2500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { send({ k: 'ping' }); if (!conn?.open) connect(); } });

function draw() {
  const v = view, s = v.screen, me = v.me === null ? null : v.teams[v.me];
  if (!me) { app.innerHTML = `<h1>Choose your team</h1><div class="list">${v.teams.map((t, i) => `<button data-team="${i}"><span class="dot" style="background:${esc(t.c)}"></span>${esc(t.n)}</button>`).join('')}</div>`; return; }
  document.documentElement.style.setProperty('--t', me.c);
  const key = s.id ? s.id + (s.mine === null) + s.done : null; if (key !== draftId) { draftId = key; cur = null; draft = s.t === 'order' ? [] : s.o || s.t === 'map' ? null : ''; map = null; }
  const typing = document.activeElement?.id === 'in';
  const top = `<header><span>${esc(me.n)}${view.hide ? "" : `: ${+me.s}`}</span><button data-team="x">Change team</button></header>`, head = `<h1>${L(s.q)}</h1>`; let body = '';
  const mineText = () => s.t === 'map' ? L(WORLD[s.mine.c]) : s.o ? L(s.o[s.mine]) : s.t === 'order' ? `<span class="list">${s.mine.map((k, i) => `<span class="${s.hits && !s.hits[i] ? 'soft' : ''}">${s.hits ? (s.hits[i] ? '✓' : '✗') : i + 1 + '.'} ${L(s.ev[k])}</span>`).join('')}</span>` : esc(s.mine);
  if (s.t === 'wait') body = `<p class="big">${s.ready ? 'Get ready! Next: the map' : 'Look at the TV'}</p>`;
  else if (s.done) body = `${head}<p class="big">+${+s.got}</p>${s.hits ? `<p>${s.hits.filter(Boolean).length} of ${s.hits.length} in the right place</p>` : ''}${s.right ? `<div><p class="soft">Right answer</p><p class="big">${L(s.right)}</p></div>` : ''}${s.mine !== null ? `<div><p class="soft">Your answer</p><p>${mineText()}</p></div>` : ''}`;
  else if (s.mine !== null) body = `${head}<div><p class="soft">Your answer is sent</p><div class="${s.t === 'order' ? '' : 'big'}">${mineText()}</div></div>${s.t === 'map' ? '' : '<button class="quiet" data-change>Change it</button>'}`;
  else if (s.o) body = `${head}<div class="list ${s.t}">${s.o.map((o, i) => `<button data-pick="${i}" class="${draft === i ? 'on' : ''}">${s.t === 'mc' ? `<b>${'ABCD'[i]}</b>` : ''}<span>${L(o)}</span></button>`).join('')}</div><button class="go" data-send ${draft === null ? 'disabled' : ''}>Send</button>`;
  else if (s.t === 'map' && s.late) body = `${head}<p class="big">Time is up!</p>`;
  else if (s.t === 'map') {   // only the text and the button change: a redraw must not disturb a finger on the map
    const name = draft ? `<p class="big">${L(WORLD[draft.c])}</p>` : '<p class="soft">Zoom in and tap a country. You can only send once.</p>', old = document.getElementById('mapbox');
    if (old && map && old.dataset.id === key + v.me) { document.getElementById('picked').innerHTML = name; app.querySelector('[data-send]').disabled = !draft; document.getElementById('left').textContent = s.left ?? ''; showMap(me); return; }
    body = `<div class="withtime">${head.replace('<h1', '<h1 class="small"')}<b id="left" class="${s.left !== null && s.left <= 10 ? 'hot' : ''}">${s.left ?? ''}</b></div><div id="mapbox" data-id="${esc(key + v.me)}"></div><div class="lock"><div id="picked">${name}</div><button class="go" data-send ${draft ? '' : 'disabled'}>Send</button></div>`;
  }
  else if (s.t === 'order') body = `${head}<p class="soft">Tap them in the right order</p><div class="list">${s.ev.map((o, i) => `<button data-ord="${i}" class="${draft.includes(i) ? 'on' : ''}"><b>${draft.includes(i) ? draft.indexOf(i) + 1 : ''}</b><span>${L(o)}</span></button>`).join('')}</div><button class="go" data-send ${draft.length < s.ev.length ? 'disabled' : ''}>Send</button>`;
  else body = `${head}<form class="list">${s.curs ? `<p class="soft">Choose a currency</p><div class="curs">${s.curs.map((c, i) => `<button type="button" data-cur="${i}" class="${cur === i ? 'on' : ''}">${['Kroner (kr.)', 'Pounds (£)'][i]}</button>`).join('')}</div>` : ''}<input id="in" autocomplete="off" maxlength="60" aria-label="Your answer" ${s.t === 'price' ? 'placeholder="For example 25000 or 2.5 million"' : 'placeholder="Your answer"'} value="${esc(draft)}"><button class="go" ${s.curs && cur === null ? 'disabled' : ''}>Send</button></form>`;
  app.innerHTML = top + body; showMap(me); if (typing) { const e = document.getElementById('in'); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); }
}
const sendAns = v => send({ k: view.screen.t === 'price' ? 'price' : 'ans', id: view.screen.id, v, c: view.screen.curs?.[cur] });
app.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !view) return; const d = b.dataset;
  if (d.team !== undefined) { const i = d.team === 'x' ? null : +d.team; set(i); send({ k: 'team', i }); }
  else if (d.cur !== undefined) { cur = +d.cur; draw(); }
  else if (d.pick !== undefined) { draft = +d.pick; draw(); }
  else if (d.ord !== undefined) { const i = +d.ord; draft.includes(i) ? draft.splice(draft.indexOf(i), 1) : draft.push(i); draw(); }
  else if (d.send !== undefined) sendAns(draft); else if (d.change !== undefined) sendAns(null); });
app.addEventListener('input', e => { if (e.target.id === 'in') draft = e.target.value; });
app.addEventListener('submit', e => { e.preventDefault(); if (view.screen.t === 'price' && !/\d/.test(draft)) { draft = ''; draw(); const i = document.getElementById('in'); i.placeholder = 'Write a number, for example 25000'; i.focus(); return; } if (draft.trim()) { document.activeElement?.blur(); sendAns(draft.trim()); } });
if (!code) app.innerHTML = '<h1>Skagen Smackdown 2026</h1><p>Scan the QR code on the TV to join.</p>'; else if (typeof Peer === 'undefined' || !window.RTCPeerConnection) app.innerHTML = '<h1>Skagen Smackdown 2026</h1><p>This browser cannot join. Try Chrome or Safari.</p>'; else connect();
