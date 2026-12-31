/* Team phones. The laptop shows a QR code; a phone opens team.html, picks its team and sends answers straight to this page.
   PeerJS' free public server only introduces the devices to each other. The answers are never on the phone before the reveal. */
const TEAM_URL = /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) ? new URL('team.html', location.href.split('#')[0]).href : 'https://sebastianoeris-svg.github.io/2026Quiz/team.html';
const PH = { code: null, peer: null, up: false, err: '', conns: new Map(), again: 0 };
const phoneOn = i => IS_HOST ? !!ui.phoneOn?.[i] : [...PH.conns.values()].includes(i);
const allPhones = () => teams().every((_, i) => phoneOn(i));
const phoneLink = () => `${TEAM_URL}#${PH.code}`;
const newCode = () => [...crypto.getRandomValues(new Uint8Array(5))].map(n => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('');
const keepCode = c => { PH.code = c; try { localStorage.setItem('games2026.phones', c); } catch { } };

function startPhones() {
  if (PH.peer || IS_HOST) return;
  if (typeof Peer === 'undefined' || !window.RTCPeerConnection) { PH.err = 'This browser cannot connect phones. Use Chrome or Edge.'; return; }
  if (!PH.code) keepCode(newCode());
  const peer = PH.peer = new Peer('games2026-' + PH.code, { ...(window.PEER_OPTS || {}) });
  peer.on('open', () => { PH.up = true; PH.err = ''; PH.again = 0; render(); });
  peer.on('connection', c => {
    c.on('open', () => { PH.conns.set(c, null); c.last = Date.now(); tellPhone(c); });
    c.on('data', m => fromPhone(c, m));
    c.on('close', () => dropPhone(c)); c.on('error', () => dropPhone(c));
  });
  peer.on('disconnected', () => { PH.up = false; if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch { } }, 2000); });
  peer.on('error', e => {
    if (e.type === 'peer-unavailable' || e.type === 'webrtc') return;
    PH.up = false; PH.err = 'No connection to the internet service for phones. Trying again.';
    if (e.type === 'unavailable-id' && ++PH.again > 6) { keepCode(newCode()); PH.again = 0; }   // the old code is normally free again within a minute
    if (peer === PH.peer) { PH.peer = null; peer.destroy(); setTimeout(startPhones, 4000); } render();
  });
}
function dropPhone(c) { if (PH.conns.delete(c)) { render(); pushState(); } }
setInterval(() => { for (const c of PH.conns.keys()) if (Date.now() - c.last > 15000) { try { c.close(); } catch { } dropPhone(c); } }, 5000);

function fromPhone(c, m) {
  if (!m || typeof m !== 'object' || !PH.conns.has(c)) return; c.last = Date.now();
  if (m.k === 'ping') { c.send({ k: 'pong' }); return; }
  if (m.k === 'team') { const i = m.i; PH.conns.set(c, Number.isInteger(i) && i >= 0 && i < S.n ? i : null); render(); pushState(); tellPhone(c); return; }
  /* On the map a team has one pin per question, also with two phones. Only the host can clear it. */
  const i = PH.conns.get(c); if (i === null || S.paused || S.phase !== 'play') { tellPhone(c); return; }
  if (m.k === 'ans' && S.cat === 'quiz' && m.id === Q().id && !(Q().f === 'map' && (S.quiz.q.ans[i] || S.quiz.q.late || needsStart()))) act('qAns', i, m.v);
  if (m.k === 'price' && S.cat === 'price' && m.id === S.price.lot && !S.price.shown) act('phoneGuess', i, m.v === null ? null : String(m.v).slice(0, 24), m.c);
  tellPhone(c);
}
/* What one team may see. The right answer is only included after the reveal. */
function phoneView(i) {
  const o = { k: 'view', teams: teams().map((t, k) => ({ n: teamName(k), c: t.color, s: t.score })), hide: secret(), me: i, screen: { t: 'wait' } };
  if (i === null) return o;
  const wait = !!revealing();   // the TV shows the pins first
  if (wait) o.teams.forEach((t, k) => { t.s -= S.given['q:' + Q().id]?.[k] || 0; });
  if (S.paused) return o;
  if (S.phase === 'play' && S.cat === 'quiz') {
    const d = Q(), q = S.quiz.q; if (!q) return o; if (needsStart()) { o.screen.ready = true; return o; }
    o.screen = { t: d.o ? 'mc' : d.ev ? 'order' : d.f === 'month' ? 'month' : d.f === 'map' ? 'map' : 'text', id: d.id, q: d.q, mine: q.ans[i], done: q.done && !wait, o: d.f === 'month' ? MONTHS : d.o, ev: d.ev && shuffled(d).map(e => e.t) };
    if (d.f === 'map') Object.assign(o.screen, { late: !!q.late, left: S.timer.shown ? S.timer.left : null });
    if (q.done && !wait) Object.assign(o.screen, { right: d.o ? d.o[d.c] : d.ev ? null : d.ans, got: S.given['q:' + d.id]?.[i] || 0, hits: d.ev && q.ans[i] ? hits(d, q.ans[i]) : null });
  }
  if (S.phase === 'play' && S.cat === 'price' && lot()) { const l = lot(), P = S.price; o.screen = { t: 'price', id: l.id, q: l.name, curs: CURS, mine: P.locked[i] ? P.cur[i] + P.guess[i] : null, done: P.shown }; if (P.shown) Object.assign(o.screen, { right: bothPrices(l), got: P.res[i] }); }
  return o;
}
function tellPhone(c) { try { const v = phoneView(PH.conns.get(c) ?? null), j = JSON.stringify(v); if (j !== c.said) { c.said = j; c.send(v); } } catch { } }
/* The clock on the phones, for the map question. At 0 a phone sends the country it has tapped. */
function phoneTime(left) { if (S.phase === 'play' && S.cat === 'quiz' && Q().f === 'map') for (const c of PH.conns.keys()) try { c.send({ k: 'time', left }); } catch { } }
function tellPhones() { for (const c of PH.conns.keys()) tellPhone(c); }

function phonesDlg() {
  if (/claude/.test(location.hostname)) return `<div class="dlg phones"><button class="x" data-a="ui:close" aria-label="Close">✕</button><h2>Phones only work on the web page</h2><p>Open this address on the laptop:</p><p class="link">${esc(TEAM_URL.replace('team.html', ''))}</p><div class="row">${B('Close', 'ui:close', [], 'go')}</div></div>`;
  let qr = ''; if (PH.up) { const q = qrcode(0, 'M'); q.addData(phoneLink()); q.make(); qr = q.createSvgTag({ cellSize: 6, margin: 12, scalable: true }); }
  const all = allPhones(), quiz = ui.phones === 'quiz', go = S.phase === 'intro' ? 'Start the quiz' : 'Continue';
  return `<div class="dlg phones"><button class="x" data-a="ui:close" aria-label="Close">✕</button><h2>${all ? 'All teams are ready!' : quiz ? 'Scan to join the quiz' : 'Team phones'}</h2>${all && quiz ? '' : PH.up ? `<div class="qr">${qr}</div><p>One phone per team. Choose your team.</p><p class="link">${esc(phoneLink())}</p>` : `<p>${esc(PH.err || 'Connecting...')}</p>`}
  <div class="joined">${teams().map((_, i) => `<span class="${phoneOn(i) ? '' : 'wait'}">${chip(i)}<span>${phoneOn(i) ? '✓ Ready' : 'No phone yet'}</span></span>`).join('')}</div><div class="row">${!quiz ? B('Close', 'ui:close', [], 'go') : all ? B(go, 'ui:quizGo', [], 'go big') : B(`${go} without all phones`, 'ui:quizGo', [], 'quiet')}</div></div>`;
}
try { PH.code = localStorage.getItem('games2026.phones'); } catch { }
