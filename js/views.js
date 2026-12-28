/* What the audience sees. Every visible text goes through L(), so it is English (Danish). */
const T = {
  correct: ['Correct', 'Rigtigt'], wrong: ['Wrong', 'Forkert'], next: ['Next', 'Næste'], back: ['Back', 'Tilbage'], end: ['End round', 'Afslut runde'],
  menu: ['Menu', 'Hovedmenu'], reveal: ['Reveal', 'Vis svar'], pts: ['points', 'point'],
};
const B = (label, a, args = [], cls = '', dis = false) => `<button class="${cls}" data-a="${a}" data-v='${esc(JSON.stringify(args))}' ${dis ? 'disabled' : ''}>${typeof label === 'string' && label.startsWith('<') ? label : L(label)}</button>`;
const ink = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11 > 140 ? '#120d10' : '#fff'; };
const tn = i => S.teams[i].name.trim() ? esc(S.teams[i].name.trim()) : L(`Team ${i + 1}`, `Hold ${i + 1}`);
const tc = i => `--t:${S.teams[i].color};--ti:${ink(S.teams[i].color)}`;
const chip = i => `<b class="chip" style="${tc(i)}">${tn(i)}</b>`;
const srcs = d => d.src.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(', ');
const hasPic = id => files.has('img:' + id) || (typeof PHOTOS !== 'undefined' && !!PHOTOS[id]);
/* A photo or video. Without one, an empty frame that the host can click to add a file. */
function pic(id) {
  const f = files.get('img:' + id), p = typeof PHOTOS !== 'undefined' && PHOTOS[id];
  if (f) return f.blob?.type.startsWith('video') ? `<div class="pic"><video src="${esc(f.src)}" controls autoplay loop muted playsinline></video></div>` : `<div class="pic"><img src="${esc(f.src)}" alt=""></div>`;
  if (p) return `<div class="pic"><img src="${esc(p.file)}" alt="" ${p.fit ? 'class="whole"' : ''}><small>${esc(p.credit)}</small></div>`;
  return `<label class="pic empty">${L('Add photo', 'Tilføj foto')}<input type="file" accept="image/*,video/mp4,video/webm" data-f="img:${id}"></label>`;
}
const turnLine = (verb = ['Your turn!', 'Jeres tur!']) => `<p class="turn">${chip(S.turn)} ${L(verb)}</p>`;

const V = {
  setup: () => `<main class="setup"><h1 class="logo">THE 2026 GAMES</h1>
    <div class="teams">${teams().map((t, i) => { const free = COLORS.filter(c => !teams().some(x => x.color === c)), next = free.find(c => COLORS.indexOf(c) > COLORS.indexOf(t.color)) || free[0]; return `<div class="tset" style="${tc(i)}"><button class="dot" data-a="color" data-v='${JSON.stringify([i, next])}' aria-label="Change colour (Skift farve)"></button><input id="name${i}" data-i="name" data-k="${i}" value="${esc(t.name)}" maxlength="22" placeholder="Team ${i + 1} (Hold ${i + 1})" aria-label="Team name (Holdnavn)"></div>`; }).join('')}</div>
    <div class="row">${B(['Start', 'Start'], 'startShow', [], 'go big')}${S.n === 3 ? B(['2 teams', '2 hold'], 'setN', [2], 'quiet') : B(['3 teams', '3 hold'], 'setN', [3], 'quiet')}${B(['Host screen', 'Værtsskærm'], 'ui:host', [], 'quiet')}${B(['Photos and music', 'Fotos og musik'], 'media', [], 'quiet')}</div></main>`,

  menu: () => { const all = Object.keys(CATS).every(c => S.played[c] === 'done'); return `<main class="menu"><h1 class="logo">THE 2026 GAMES</h1>
    <nav class="doors">${Object.entries(CATS).map(([k, c]) => `<button class="door ${S.played[k] || ''}" data-a="open" data-v='["${k}"]'><strong>${esc(c.name)}</strong><span class="da">(${esc(c.da)})</span>${S.played[k] ? `<small>${L(...(S.played[k] === 'done' ? ['Played', 'Spillet'] : ['In progress', 'I gang']))}</small>` : ''}</button>`).join('')}</nav>
    <div class="row">${B(['Final score', 'Endelig stilling'], all ? 'final' : 'ui:askFinal', [], all ? 'go' : 'quiet')}</div></main>`; },

  intro: () => { const c = CATS[S.cat]; return `<main class="intro"><h1 class="logo">${esc(c.name)}</h1><p class="lead">${L(c.how)}</p>
    <div class="row">${teams().map((_, i) => `<button class="team ${S.turn === i ? 'on' : ''}" style="${tc(i)}" data-a="turn" data-v="[${i}]">${tn(i)}</button>`).join('')}</div><div class="row">${B(['Start', 'Start'], 'begin', [], 'go big')}</div></main>`; },

  play: () => ({ ten: tenV, quiz: quizV, price: priceV, music: musicV, net: netV })[S.cat](),

  results: () => { const g = S.gain[S.cat] || [0, 0, 0], m = Math.max(...g.slice(0, S.n), 1); return `<main class="results"><h1>${L('Round over!', 'Runden er slut!')}</h1><div class="bars">${teams().map((_, i) => i).sort((a, b) => g[b] - g[a]).map((i, k) => `<div style="${tc(i)};--i:${k}"><span class="n">${tn(i)}</span><span class="bar"><i style="width:${Math.max(2, g[i] / m * 100)}%"></i></span><b>+${g[i]}</b></div>`).join('')}</div><div class="row">${B(T.menu, 'menu', [], 'go big')}</div></main>`; },

  final: () => { const o = teams().map((_, i) => i).sort((a, b) => S.teams[a].score - S.teams[b].score), st = S.finalStep, top = Math.max(...teams().map(t => t.score)), w = o.filter(i => S.teams[i].score === top), done = st >= S.n;
    return `<main class="final ${done ? 'done' : ''}"><h1>${done ? (w.length > 1 ? L('It is a draw!', 'Det står lige!') : L('Winners', 'Vindere')) : L('Final score', 'Endelig stilling')}</h1>${done ? `<p class="winner">${w.map(chip).join('')}</p>` : ''}
    <div class="podium">${o.slice().reverse().map(i => { const seen = o.indexOf(i) < st, r = rank(i); return `<div class="p${r} ${seen ? 'seen' : ''} ${o.indexOf(i) === st - 1 ? 'new' : ''}" style="${tc(i)}">${seen ? `<span class="n">${tn(i)}</span><span class="block"><b>${r}</b><span>${S.teams[i].score} ${L(T.pts)}</span></span>` : '<span class="n">?</span><span class="block"><b>?</b></span>'}</div>`; }).join('')}</div>
    <div class="row mid">${done ? `<p class="lead">${L('Happy New Year!', 'Godt nytår!')}</p>${B(T.menu, 'menu', [], 'quiet')}` : B(st === S.n - 1 ? ['The winner', 'Vinderen'] : ['Next', 'Næste'], 'finalNext', [], 'go big')}</div></main>`; },

  media: () => `<main class="media"><h1>${L('Photos and music', 'Fotos og musik')}</h1><p class="warn">${L('Host only: shows the answers', 'Kun for værten: viser svarene')}</p>
    <p class="note">${L('Files are saved in this browser only.', 'Filerne gemmes kun i denne browser.')}</p>
    <div class="row">${B(['Done', 'Færdig'], 'mediaDone', [], 'go')}</div>
    <h2>${L('Photos', 'Fotos')}</h2>
    <div class="thumbs">${[...LOTS.map(l => [l.id, l.name]), ...QUIZ.filter(q => q.art).map(q => [q.id, q.ans]), ...NET.filter(q => q.art).map(q => [q.id, q.ans || q.o[q.c]])].map(([id, n]) => `<div>${pic(id)}<p>${L(n)}</p>${files.has('img:' + id) ? B(['Remove', 'Fjern'], 'ui:delFile', ['img:' + id], 'quiet') : hasPic(id) ? `<label class="btn quiet">${L('Replace', 'Skift')}<input type="file" accept="image/*,video/mp4,video/webm" data-f="img:${id}"></label>` : ''}</div>`).join('')}</div>
    <h2>${L('Music', 'Musik')}</h2><p class="note">${L('Backwards music: add the normal song.', 'Musik baglæns: tilføj den normale sang.')}</p><div class="slots">${S.slots.filter(m => !m.demo).map(m => slotV(m)).join('')}</div>
    <div class="row">${Object.entries(MF).map(([f, n]) => B([`Add: ${n[0]}`, `Tilføj: ${n[1]}`], 'slotAdd', [f])).join('')}</div>
    <details><summary>${L('Text to paste into an AI music tool', 'Tekst til et AI-musikværktøj')}</summary><textarea id="prompt" readonly rows="6">Write a funny, friendly 30-second party song about one person. Do NOT say the name. Use only these facts: 1) [fact] 2) [fact] 3) [fact]. Keep it kind. Style: [pop / Danish schlager / rap]. Simple English words, with a chorus everyone can sing.</textarea>${B(['Copy the text', 'Kopiér teksten'], 'ui:copy')}</details></main>`,
};

const slotV = m => { const f = (k, l, ph = '') => `<label>${L(l)}<input id="${m.id}${k}" data-i="slotSet" data-k="${m.id}" data-p="${k}" value="${esc(m[k] ?? '')}" placeholder="${esc(ph)}"></label>`; const up = (n, l) => `<label class="btn ${files.has(m.id + ':' + n) ? 'ok' : ''}">${files.has(m.id + ':' + n) ? esc(files.get(m.id + ':' + n).name) : L(l)}<input type="file" accept="audio/*" data-f="${m.id}:${n}"></label>`;
  return `<div class="slot"><h3>${L(MF[m.f])}</h3>${m.f === 'ai' ? f('a', ['Who is it about?', 'Hvem handler den om?']) : f('a', ['Song', 'Sang']) + f('b', ['Artist', 'Kunstner'])}${m.f === 'mash' ? f('a2', ['Song 2', 'Sang 2']) + f('b2', ['Artist 2', 'Kunstner 2']) : ''}<div class="two">${f('start', ['Start at second', 'Start ved sekund'])}${f('len', ['Length in seconds (0 = all)', 'Længde i sekunder (0 = hele)'])}</div>
  <div class="row">${up(1, m.f === 'mash' ? ['Mashup, or song 1', 'Mashup eller sang 1'] : ['Choose a sound file', 'Vælg en lydfil'])}${m.f === 'mash' ? up(2, ['Song 2 (if not mixed)', 'Sang 2 (hvis ikke mikset)']) : ''}</div><label>${L('Or a direct link to a sound file', 'Eller et direkte link til en lydfil')}<input id="${m.id}url" type="url" data-u="${m.id}:1" placeholder="https://…/song.mp3" value="${esc(files.get(m.id + ':1')?.url || '')}"></label>${m.note ? `<p class="note">${esc(m.note)}</p>` : ''}${B(['Delete', 'Slet'], 'ui:ask', ['slotDel', [m.id], 'Delete this sound?', 'Slet denne lyd?'], 'quiet')}</div>`; };

function tenV() {
  const X = S.ten, b = board();
  if (!b) return `<main class="pickv"><h1>${L('Choose a list', 'Vælg en liste')}</h1><div class="lists">${TENABLE.map((b, i) => `<button data-a="tenPick" data-v='["${b.id}"]' class="${X.done[b.id] ? 'done' : ''}"><span>${L(b.q)}</span>${X.done[b.id] ? `<i>${L('Played', 'Spillet')}</i>` : ''}</button>`).join('')}</div><div class="row">${B(T.end, 'endRound', [], 'quiet')}</div></main>`;
  const cell = i => { const f = b.pool ? X.found[i] : X.found.find(f => f.i === i), it = f ? b.items[f.i] : b.items[i], hit = f && fx.slot === f.i; return f ? `<li class="hit ${hit ? 'new' : ''}" style="${tc(f.team)}"><b>${i + 1}</b><span>${esc(it.a)}</span>${it.d ? `<i>${esc(it.d)}</i>` : ''}</li>` : !b.pool && X.shown.includes(i) ? `<li class="miss ${fx.slot === i ? 'new' : ''}"><b>${i + 1}</b><span>${esc(it.a)}</span>${it.d ? `<i>${esc(it.d)}</i>` : ''}</li>` : `<li><b>${i + 1}</b><span></span></li>`; };
  const left = !b.pool && X.over && X.found.length + X.shown.length < 10, m = X.msg;
  return `<main class="tenv"><h1>${L(b.q)}</h1><ol class="board">${b.items.slice(0, 10).map((_, i) => cell(i)).join('')}</ol>
  <div class="answer ${X.over ? 'over' : ''}">${X.over ? `<p class="turn">${X.bonus?.length ? `${X.bonus.map(chip).join(' ')} ${L('Bonus +200', 'Bonus +200')}` : L('Round over!', 'Runden er slut!')}</p><div class="row">${left ? B(['Reveal one', 'Vis ét'], 'tenShow', [], 'go') + B(['Reveal all', 'Vis alle'], 'tenShow', [true]) : ''}${B(['Lists', 'Lister'], 'tenBack', [], left ? 'quiet' : 'go')}${B(T.end, 'endRound')}</div>`
    : `${turnLine()}<form data-s="tenSay"><input id="tenIn" autocomplete="off" placeholder="Answer (Svar)" aria-label="Answer (Svar)"><button class="go">${L('Check', 'Tjek')}</button></form><p class="msg ${m?.k || ''}" aria-live="polite">${!m ? '' : m.k === 'ok' ? `${L('Correct! +100', 'Korrekt! +100')}` : m.k === 'dup' ? L('Already found', 'Allerede fundet') : `${m.text ? `“${esc(m.text)}” ` : ''}${L('Not on the list!', 'Ikke på listen!')}`}</p><div class="row">${B(T.wrong, 'tenMiss', [], 'bad')}${B(['End list', 'Afslut liste'], 'tenEnd', [], 'quiet')}</div>`}
  <p class="lives">${teams().map((_, i) => `<span style="${tc(i)}">${tn(i)} ${[0, 1, 2].map(k => `<i class="${k < X.lives[i] ? 'on' : ''}"></i>`).join('')}</span>`).join('')}</p></div></main>`;
}

const LET = 'ABCD';
function quizV() {
  const d = Q(), q = S.quiz.q ??= newQ(), steal = q.out.length > 0 && !q.done; let body = '', ctl = '';
  if (d.o) { body = `<div class="opts ${d.f}">${d.o.map((o, i) => `<button data-a="qPick" data-v="[${i}]" class="${q.done && i === d.c ? 'right' : q.out.includes(i) ? 'out' : q.pick === i ? 'pick' : ''}" ${q.done ? 'disabled' : ''}>${d.f === 'tf' ? '' : `<b>${LET[i]}</b>`}<span>${L(o)}</span></button>`).join('')}</div>`; ctl = B(['Check', 'Tjek'], 'qCheck', [], 'go', q.pick === null); }
  if (d.f === 'order') { const pos = d.ev.map((e, k) => ({ ...e, k })).sort((a, b) => a.s - b.s), show = q.done ? d.ev.map((e, k) => ({ ...e, k })) : pos;
    body = `<div class="order">${show.map(e => { const n = q.order.indexOf(e.k); return `<button data-a="qOrder" data-v="[${e.k}]" class="${q.done ? (n === e.k ? 'right' : 'out2') : n >= 0 ? 'pick' : ''}" ${q.done ? 'disabled' : ''}><b>${q.done ? e.k + 1 : n >= 0 ? n + 1 : ''}</b><span>${L(e.t)}</span>${q.done ? `<i>${L(e.d)}</i>` : ''}</button>`; }).join('')}</div>`; ctl = B(['Check', 'Tjek'], 'qOrderCheck', [], 'go', q.order.length < d.ev.length); }
  if (d.f === 'who') { body = `<ol class="clues">${d.clues.map((c, i) => `<li class="${i < q.clues || q.done ? 'on' : ''} ${fx.clue === i ? 'new' : ''}"><b>${400 - i * 100}</b><span>${i < q.clues || q.done ? L(c) : ''}</span></li>`).join('')}</ol>`; ctl = B(['Next clue', 'Næste ledetråd'], 'qClue', [], '', q.clues >= d.clues.length); }
  if (d.f === 'pic') body = pic(d.id);
  if (!d.o && d.f !== 'order') ctl = B(T.correct, 'qRight', [], 'go') + B(T.wrong, 'qWrong', [], 'bad') + ctl;
  const res = q.done ? `${d.ans ? `<p class="fact">${L(d.ans)}</p>` : ''}` : '';
  return `<main class="quizv f-${d.f} ${q.done ? 'done' : ''}"><p class="kind">${S.quiz.i + 1}/${QUIZ.length}</p><h1>${L(d.q)}</h1><div class="body">${body}${res}</div>
  <div class="ctl">${q.done ? `<p class="turn">${q.won !== null ? `${chip(q.won)} ${d.f === 'order' ? L(`${q.hits} of 5: +${q.hits * 60}`, `${q.hits} af 5: +${q.hits * 60}`) : L('Correct!', 'Korrekt!')}` : L('No points', 'Ingen point')}</p>` : turnLine(steal && d.f !== 'who' ? ['Steal! 150', 'Stjæl! 150'] : undefined)}<div class="row">${q.done ? B(S.quiz.i + 1 < QUIZ.length ? T.next : T.end, 'qNext', [], 'go') : ctl + B(T.reveal, 'qShow', [], 'quiet')}</div></div></main>`;
}

function priceV() {
  const X = S.price, l = lot();
  if (!l) return `<main class="pickv"><h1>${L('Choose an object', 'Vælg en genstand')}</h1><div class="lists two">${LOTS.map(l => `<button data-a="lot" data-v='["${l.id}"]' class="${X.done[l.id] ? 'done' : ''}">${hasPic(l.id) ? pic(l.id) : ''}<span>${L(l.name)}</span>${X.done[l.id] ? `<i>${L('Sold', 'Solgt')}</i>` : ''}</button>`).join('')}</div><div class="row">${B(T.end, 'endRound', [], 'quiet')}</div></main>`;
  const all = teams().every((_, i) => X.locked[i]);
  return `<main class="pricev ${X.shown ? 'done' : ''}">${pic(l.id)}<div class="side"><h1>${L(l.name)}</h1>${X.shown ? '' : `<p class="desc">${L(l.desc)}</p>`}
  ${X.shown ? `<p class="tag"><small>${L(l.approx ? ['Sold for about', 'Solgt for cirka'] : ['Sold for', 'Solgt for'])}</small><b id="price" data-n="${l.price}" data-c="${l.cur}" ${fx.price ? 'data-go="1"' : ''}>${money(l.price, l.cur)}</b><small>${L(l.date)}</small></p>` : ''}
  <div class="guesses">${teams().map((_, i) => { const g = amount(X.guess[i]), over = X.shown && g > l.price; return `<div style="${tc(i)}" class="${X.shown ? (X.res[i] ? 'win' : 'lose') : ''}"><span class="n">${tn(i)}</span>${X.shown ? `<b>${money(g, l.cur)}</b><i>${over ? L('Too high', 'For højt') + ' ' : ''}+${X.res[i]}</i>` : `<form data-s="lock" data-k="${i}"><span>${l.cur}</span><input id="g${i}" class="secret" data-i="guess" data-k="${i}" autocomplete="off" value="${esc(X.guess[i])}" ${X.locked[i] ? 'disabled' : ''} aria-label="Price guess (Prisgæt)"><button class="${X.locked[i] ? 'on' : ''}">${X.locked[i] ? L('Locked', 'Låst') : L('Lock', 'Lås')}</button></form>`}</div>`; }).join('')}</div>
  <div class="row">${X.shown ? B(['Objects', 'Genstande'], 'lotBack', [], 'go') + B(T.end, 'endRound') : B(['Reveal', 'Vis pris'], 'priceShow', [], 'go', !all) + B(T.back, 'lotBack', [], 'quiet')}</div></div></main>`;
}

const award = (m) => `<div class="award">${teams().map((_, i) => `<div style="${tc(i)}"><span class="n">${tn(i)}</span>${parts(m).map(p => `<button data-a="mAward" data-v='${JSON.stringify([i, p.k])}' class="${S.music.aw[m.id]?.[i + p.k] ? 'on' : ''}">${L(p.t)} +${p.n}</button>`).join('')}</div>`).join('')}</div>`;
function musicV() {
  const X = S.music, m = slot();
  if (!m) { let n = {}; return `<main class="pickv"><h1>${L('Choose a sound', 'Vælg en lyd')}</h1><div class="sounds">${Object.keys(MF).map(f => `<section class="${f}"><h2>${L(MF[f])}</h2><div>${S.slots.filter(m => m.f === f).map(m => { n[f] = (n[f] || 0) + (m.warm ? 0 : 1); const ok = hasSound(m); return `<button data-a="mPick" data-v='["${m.id}"]' class="${X.done[m.id] ? 'done' : ''} ${m.warm ? 'warm' : ''}" ${ok ? '' : 'disabled'}><b>${m.warm ? L('Warm-up', 'Opvarmning') : n[f]}</b></button>`; }).join('')}</div></section>`).join('')}</div><div class="row">${B(['Add music', 'Tilføj musik'], 'media', [], 'quiet')}${B(T.end, 'endRound', [], 'quiet')}</div></main>`; }
  const ask = { back: ['Which song?', 'Hvilken sang?'], ai: ['Who is this song about?', 'Hvem handler sangen om?'], mash: ['Which two songs?', 'Hvilke to sange?'] }[m.f];
  return `<main class="musicv ${m.f} ${X.shown ? 'done' : ''}"><h1>${L(ask)}</h1>
  <div class="deck"><div class="eq">${'<i></i>'.repeat(28)}</div><div class="prog"><i id="prog"></i></div>${ui.busy ? `<p>${L('Loading...', 'Henter...')}</p>` : ''}<p id="clock" hidden></p>${ui.err ? `<p class="msg no">${L(ui.err)}</p>` : ''}
  <div class="row">${B(P.on && !P.orig ? ['Pause', 'Pause'] : ['Play', 'Afspil'], 'mPlay', [], 'go big')}${B(['Restart', 'Forfra'], 'mRestart', [], 'quiet')}<label class="vol"><input type="range" aria-label="Volume (Lydstyrke)" min="0" max="1" step=".05" value="${P.gain}" data-vol></label></div></div>
  ${X.shown ? `<div class="fact"><strong>${m.f === 'ai' ? esc(m.a || '?') : `${esc(m.a)}${m.b ? ' / ' + esc(m.b) : ''}${m.f === 'mash' ? ` + ${esc(m.a2)}${m.b2 ? ' / ' + esc(m.b2) : ''}` : ''}`}</strong>${m.f === 'back' ? B(P.on && P.orig ? ['Pause', 'Pause'] : ['Play forwards', 'Afspil forlæns'], 'mPlay', [true], 'quiet') : ''}</div>${award(m)}` : ''}
  <div class="row">${X.shown ? '' : B(T.reveal, 'mShow', [], 'go')}${B(['Sounds', 'Lyde'], 'mBack', [], X.shown ? 'go' : 'quiet')}</div></main>`;
}

function netV() {
  const d = N(), X = S.net, k = 'n:' + d.id; let body = '', res = '';
  if (d.f === 'trend' || hasPic(d.id)) body += pic(d.id);
  if (d.o) { body += `<div class="opts ${d.f}">${d.o.map((o, i) => `<div class="${X.shown ? (i === d.c ? 'right' : 'out') : ''}"><b>${LET[i]}</b><span>${L(o)}</span><em>${teams().map((_, t) => X.pick[t] === i ? `<i style="${tc(t)}"></i>` : '').join('')}</em></div>`).join('')}</div>`; }
  if (X.shown && d.ans) res = `<p class="fact">${L(d.ans)}</p>`;
  let ctl = '';
  if (d.o && !X.shown) ctl = `<div class="picks">${teams().map((_, t) => `<div style="${tc(t)}"><span class="n">${tn(t)}</span>${d.o.map((_, i) => `<button data-a="nPick" data-v="[${t},${i}]" class="${X.pick[t] === i ? 'on' : ''}">${LET[i]}</button>`).join('')}</div>`).join('')}</div>`;
  if (d.o && X.shown) ctl = `<div class="picks">${teams().map((_, t) => `<div style="${tc(t)}"><span class="n">${tn(t)}</span><b>+${S.given[k]?.[t] || 0}</b></div>`).join('')}</div>`;
  if (d.f === 'trend' && X.shown) ctl = `<div class="award">${teams().map((_, i) => `<div style="${tc(i)}"><span class="n">${tn(i)}</span><button data-a="nJudge" data-v="[${i}]" class="${S.given[k]?.[i] ? 'on' : ''}">${L(T.correct)} +300</button></div>`).join('')}</div>`;
  if (d.f === 'rare') { const r = X.rare || [['', '', ''], ['', '', ''], ['', '', '']], M = { u: ['Rare', 'Sjældent'], s: ['Shared', 'Delt'], x: ['No points', 'Ingen point'] };
    body = `<div class="rare">${teams().map((_, i) => `<div style="${tc(i)}"><span class="n">${tn(i)}</span>${[0, 1, 2].map(j => X.shown ? `<button data-a="nMark" data-v="[${i},${j}]" class="m-${X.marks[i][j]}"><span>${esc(r[i][j] || '-')}</span><i>${L(M[X.marks[i][j]])}</i></button>` : `<input id="r${i}${j}" class="secret" data-i="nWrite" data-k="${i}" data-p="${j}" value="${esc(r[i][j])}" autocomplete="off" aria-label="Answer ${j + 1} (Svar ${j + 1})">`).join('')}${X.shown ? `<b>+${S.given[k]?.[i] || 0}</b>` : ''}</div>`).join('')}</div>`; }
  return `<main class="netv f-${d.f} ${hasPic(d.id) ? '' : 'nopic'} ${X.shown ? 'done' : ''}"><p class="kind">${X.i + 1}/${NET.length}</p><h1>${L(d.q)}</h1><div class="body">${body}${res}</div><div class="ctl">${ctl}<div class="row">${X.shown ? B(X.i + 1 < NET.length ? T.next : T.end, 'nNext', [], 'go') : B(T.reveal, 'nShow', [], 'go', !!d.o && !teams().every((_, i) => X.pick[i] !== null))}</div></div></main>`;
}

const topBar = () => S.phase === 'setup' || S.phase === 'media' ? '' : `<header class="top"><div>${S.cat ? `${esc(CATS[S.cat].name)} <span class="da">(${esc(CATS[S.cat].da)})</span>` : ''}</div>
  <div class="tools">${S.timer.shown ? `<button class="clock ${S.timer.on ? '' : 'off'} ${S.timer.left <= 5 ? 'hot' : ''}" data-a="timerToggle" aria-label="Timer (Tid)"><span id="timer">${S.timer.left}</span></button>` : ''}${S.phase === 'play' ? B(['30 s', '30 s'], 'timer', [30]) : ''}${S.cat ? B(T.menu, 'menu') : ''}${B(['More', 'Mere'], 'ui:more')}</div></header>`;
const scoreBar = () => S.phase === 'setup' || S.phase === 'media' || (S.phase === 'final' && S.finalStep < S.n) ? '' : `<footer class="scores n${S.n}">${teams().map((t, i) => `<button style="${tc(i)}" class="${S.turn === i && S.phase === 'play' ? 'turn' : ''} ${fx.score === i ? 'bump' : ''}" data-a="ui:team" data-v="[${i}]"><i>${rank(i)}</i><span>${tn(i)}</span><b>${t.score}</b></button>`).join('')}</footer>`;

function overlay() {
  if (ui.team != null) { const i = ui.team; return `<div class="dlg" style="${tc(i)}"><h2>${tn(i)}: ${S.teams[i].score}</h2><div class="row">${[-100, -50, 50, 100].map(n => B(`<b>${n > 0 ? '+' : ''}${n}</b>`, 'adjust', [i, n])).join('')}</div><form data-s="adjustBy" data-k="${i}"><input id="adj" inputmode="numeric" placeholder="+/- points (point)" aria-label="Points (Point)"><button>${L('Add', 'Tilføj')}</button></form><div class="row">${B(['Give the turn to this team', 'Giv turen til dette hold'], 'ui:setTurn', [i], 'go')}${B(['Close', 'Luk'], 'ui:close')}</div></div>`; }
  if (ui.ask) return `<div class="dlg"><h2>${L(ui.ask.t)}</h2><div class="row">${B(['Yes', 'Ja'], 'ui:yes', [], 'bad')}${B(['No', 'Nej'], 'ui:close', [], 'go')}</div></div>`;
  if (ui.link) return `<div class="dlg"><h2>${L('Host screen', 'Værtsskærm')}</h2><p>${L('Your browser did not open a new window. Open this link in a new window and keep it on the laptop screen.', 'Browseren åbnede ikke et nyt vindue. Åbn linket i et nyt vindue, og behold det på den bærbares skærm.')}</p><p><a href="#host" target="_blank" rel="opener">${esc(location.href.split('#')[0].slice(0, 80))}#host</a></p><div class="row">${B(['Close', 'Luk'], 'ui:close', [], 'go')}</div></div>`;
  if (ui.more) return `<div class="dlg"><h2>${L('More', 'Mere')}</h2><div class="stack">${B(['Undo', 'Fortryd'], 'ui:go', ['undo'], '', !history_.length)}${B(['Pause', 'Pause'], 'ui:go', ['pause'])}${B(['Host screen', 'Værtsskærm'], 'ui:host')}${B(['Full screen', 'Fuld skærm'], 'ui:full')}${B(S.mute ? ['Sounds on', 'Lyd til'] : ['Sounds off', 'Lyd fra'], 'mute')}${B(['Teams', 'Hold'], 'ui:go', ['setup'])}${B(['Photos and music', 'Fotos og musik'], 'ui:go', ['media'])}${S.phase === 'play' ? B(T.end, 'ui:go', ['endRound']) : ''}${B(['New game', 'Nyt spil'], 'ui:ask', ['reset', [true], 'Start again? All points will be lost.', 'Start forfra? Alle point forsvinder.'])}${B(['Reset everything', 'Nulstil alt'], 'ui:ask', ['reset', [false], 'Reset everything? Teams and points will be lost.', 'Nulstil alt? Hold og point forsvinder.'])}${B(['Close', 'Luk'], 'ui:close')}</div></div>`;
  if (S.paused) return `<div class="dlg pause"><h2>${L('Break', 'Pause')}</h2><div class="row mid">${B(['Continue', 'Fortsæt'], 'pause', [], 'go big')}</div></div>`;
  return '';
}
