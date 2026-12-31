/* What the audience sees. Questions and answers are [English, Danish] pairs and show as English (Danish). Everything else is plain English. */
const T = {
  correct: 'Correct', wrong: 'Wrong', next: 'Next', back: 'Back', end: 'End round',
  menu: 'Menu', reveal: 'Reveal', pts: 'points',
};
const B = (label, a, args = [], cls = '', dis = false) => `<button class="${cls}" data-a="${a}" data-v='${esc(JSON.stringify(args))}' ${dis ? 'disabled' : ''}>${typeof label === 'string' && label.startsWith('<') ? label : L(label)}</button>`;
const ink = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11 > 140 ? '#120d10' : '#fff'; };
const tn = i => esc(teamName(i));
const tc = i => `--t:${S.teams[i].color};--ti:${ink(S.teams[i].color)}`;
const chip = i => `<b class="chip" style="${tc(i)}">${tn(i)}</b>`;
const srcs = d => d.src.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(', ');
const hasPic = id => files.has('img:' + id) || (typeof PHOTOS !== 'undefined' && !!PHOTOS[id]);
/* A photo or video. Without one, an empty frame that the host can click to add a file. */
function pic(id) {
  const f = files.get('img:' + id), p = typeof PHOTOS !== 'undefined' && PHOTOS[id];
  if (f) return f.blob?.type.startsWith('video') ? `<div class="pic"><video src="${esc(f.src)}" controls autoplay loop muted playsinline></video></div>` : `<div class="pic"><img src="${esc(f.src)}" alt=""></div>`;
  if (p) return `<div class="pic"><img src="${esc(p.file)}" alt="" ${p.fit ? 'class="whole"' : ''}>${p.credit ? `<small>${esc(p.credit)}</small>` : ''}</div>`;
  return `<label class="pic empty">${L('Add photo')}<input type="file" accept="image/*,video/mp4,video/webm" data-f="img:${id}"></label>`;
}
const turnLine = (verb = 'Your turn!') => `<p class="turn">${chip(S.turn)} ${L(verb)}</p>`;

/* The glass bowl for the team draw. The balls lie in a pile; runBall() in main.js stirs them. */
const BR = 180, br = 25;
function pile(n) { const o = []; for (let y = BR - br - 6; o.length < n; y -= br * 1.76) { const w = Math.sqrt(Math.max(0, (BR - br) ** 2 - y * y)), k = Math.min(n - o.length, Math.max(1, Math.floor(w / br) + 1)); for (let i = 0; i < k; i++) o.push([(i - (k - 1) / 2) * br * 2.02, y]); } return o; }
const bowl = n => `<svg viewBox="-190 -190 380 380" aria-hidden="true"><circle class="glass" r="${BR}"/><g id="balls">${pile(n).map(([x, y], i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 47 % 180})"><circle r="${br}"/><path d="M${-br} 0H${br}"/></g>`).join('')}</g></svg>`;

const V = {
  title: () => { const f = files.get('theme'); return `<main class="title"><h1 class="logo">Skagen Smackdown 2026</h1><div class="row mid">${B('Next', 'draw', [], 'go big')}</div>
    <div class="row mid song">${f ? `${B(themeOn() ? 'Pause music' : 'Play music', 'ui:theme', [], '')}<label class="btn quiet">Change song<input type="file" accept="audio/*" data-f="theme"></label>${B('Remove', 'ui:delFile', ['theme'], 'quiet')}` : `<label class="btn quiet">Add a song<input type="file" accept="audio/*" data-f="theme"></label>`}</div>${ui.themeErr ? '<p class="note">This song cannot be played. Try an MP3 or M4A file.</p>' : ''}</main>`; },

  draw: () => {
    const b = ui.ball, run = b && !b.done, seen = S.picked.slice(0, run ? -1 : undefined), all = seen.length === S.people.length, slots = Math.ceil(S.people.length / S.n);
    return `<main class="namesv"><div class="bowl">${bowl(S.people.length - S.picked.length + (run && b.step === 'mix' ? 1 : 0))}${b && b.step !== 'mix' ? `<div class="ball ${b.step} ${b.done ? 'done' : ''}" style="${tc(b.t)}"><i></i><b>${esc(S.people[b.i])}</b><i></i></div>` : ''}</div>
    <div class="side"><h1>${all ? 'The teams are ready!' : 'The team draw'}</h1><div class="groups n${S.n}">${teams().map((_, t) => { const m = seen.filter(p => p.t === t); return `<section style="${tc(t)}"><h2>${tn(t)}</h2><ol>${Array.from({ length: slots }, (_, k) => `<li class="${m[k] ? 'in' : ''} ${b?.done && m[k]?.i === b.i ? 'new' : ''}">${m[k] ? esc(S.people[m[k].i]) : ''}</li>`).join('')}</ol></section>`; }).join('')}</div>
    <div class="row">${all && S.people.length ? B('Name the teams', 'setup', [], 'go big') + B('Draw again', 'ui:ask', ['redraw', [], 'Make new teams?'], 'quiet') : `${B('Draw a name', 'drawName', [false], 'go big', run || b && ui.auto || !S.people.length)}${B('Draw all', 'drawName', [true], '', run || b && ui.auto || !S.people.length)}${S.picked.length ? (b && ui.auto ? B('Skip', 'skipDraw', [], 'quiet') : run ? '' : B('Start over', 'redraw', [], 'quiet')) : `${B('Edit names', 'ui:names', [], 'quiet')}${S.n === 3 ? B('2 teams', 'setN', [2], 'quiet') : B('3 teams', 'setN', [3], 'quiet')}${B('Skip', 'setup', [], 'quiet')}`}`}</div></div></main>`;
  },

  setup: () => `<main class="setup"><h1>Name your teams</h1>
    <div class="teams">${teams().map((t, i) => { const next = COLORS[(COLORS.indexOf(t.color) + 1) % COLORS.length], m = S.picked.filter(p => p.t === i).map(p => S.people[p.i]); return `<div class="tset" style="${tc(i)}"><button class="dot" data-a="color" data-v='${JSON.stringify([i, next])}' aria-label="Change colour"></button><div><input id="name${i}" data-i="name" data-k="${i}" value="${esc(t.name)}" maxlength="22" placeholder="${teamName(i)}" aria-label="Team name">${m.length ? `<p>${esc(m.join(', '))}</p>` : ''}</div></div>`; }).join('')}</div>
    <div class="row">${B('Start the game', 'startShow', [], 'go big')}${B('Team phones', 'ui:phones', [], 'quiet')}${B('Host screen', 'ui:host', [], 'quiet')}</div></main>`,

  menu: () => { const all = allDone(); return `<main class="menu"><h1 class="logo">Skagen Smackdown 2026</h1>
    <nav class="doors">${SHOWN.map(([k, c]) => `<button class="door ${S.played[k] || ''}" data-a="open" data-v='["${k}"]'><strong>${esc(c.name)}</strong>${c.sub ? `<span class="da">(${esc(c.sub)})</span>` : ''}${S.played[k] ? `<small>${L(catDone(k) ? 'Played' : 'In progress')}</small>` : ''}</button>`).join('')}</nav>
    <div class="row">${B('Final results', all ? 'final' : 'ui:askFinal', [], all ? 'go big' : 'quiet')}</div></main>`; },

  intro: () => { const c = CATS[S.cat]; return `<main class="intro"><h1 class="logo">${esc(c.name)}${c.sub ? `<span class="da sub">(${esc(c.sub)})</span>` : ''}</h1><p class="lead">${L(c.how)}</p>
    <div class="row">${S.cat === 'quiz' || S.cat === 'ten' ? '' : teams().map((_, i) => `<button class="team ${S.turn === i ? 'on' : ''}" style="${tc(i)}" data-a="turn" data-v="[${i}]" ${S.last === i ? 'disabled' : ''}>${tn(i)}</button>`).join('')}</div><div class="row">${B('Start', 'begin', [], 'go big')}</div></main>`; },

  play: () => ({ ten: tenV, quiz: quizV, price: priceV, music: musicV })[S.cat](),

  results: () => { const g = S.gain[S.cat] || [0, 0, 0], m = Math.max(...g.slice(0, S.n), 1); return `<main class="results"><h1>${L('Round over!')}</h1><div class="bars">${teams().map((_, i) => i).sort((a, b) => g[b] - g[a]).map((i, k) => `<div style="${tc(i)};--i:${k}"><span class="n">${tn(i)}</span><span class="bar"><i style="width:${Math.max(2, g[i] / m * 100)}%"></i></span><b>+${g[i]}</b></div>`).join('')}</div><div class="row">${allDone() ? B('Final results', 'final', [], 'go big') + B(T.menu, 'menu', [], 'quiet') : B(T.menu, 'menu', [], 'go big')}</div></main>`; },

  final: () => { const o = teams().map((_, i) => i).sort((a, b) => S.teams[a].score - S.teams[b].score), st = S.finalStep, top = Math.max(...teams().map(t => t.score)), w = o.filter(i => S.teams[i].score === top), done = st >= S.n;
    return `<main class="final ${done ? 'done' : ''}"><h1>${done ? (w.length > 1 ? L('It is a draw!') : L('Winners')) : L('Final results')}</h1>${done ? `<p class="winner">${w.map(chip).join('')}</p>` : ''}
    <div class="podium">${o.slice().reverse().map(i => { const seen = o.indexOf(i) < st, r = rank(i); return `<div class="p${r} ${seen ? 'seen' : ''} ${o.indexOf(i) === st - 1 ? 'new' : ''}" style="${tc(i)}">${seen ? `<span class="n">${tn(i)}</span><span class="block"><b>${r}</b><span>${S.teams[i].score} ${S.teams[i].score === 1 ? 'point' : T.pts}</span></span>` : '<span class="n">?</span><span class="block"><b>?</b></span>'}</div>`; }).join('')}</div>
    <div class="row mid">${done ? `<p class="lead">${L('Happy New Year!')}</p>${B(T.menu, 'menu', [], 'quiet')}` : B(st === S.n - 1 ? 'The winner' : 'Next', 'finalNext', [], 'go big')}</div></main>`; },

  media: () => `<main class="media"><h1>${L('Photos')}</h1><p class="warn">${L('Host only: shows the answers')}</p>
    <p class="note">${L('Files are saved in this browser only.')}</p>
    <div class="row">${B('Done', 'mediaDone', [], 'go')}</div>
    <h2>${L('Photos')}</h2>
    <div class="thumbs">${[...LOTS.map(l => [l.id, l.name]), ...QUIZ.filter(q => q.art).map(q => [q.id, q.ans])].map(([id, n]) => `<div>${pic(id)}<p>${L(n)}</p>${files.has('img:' + id) ? B('Remove', 'ui:delFile', ['img:' + id], 'quiet') : hasPic(id) ? `<label class="btn quiet">${L('Replace')}<input type="file" accept="image/*,video/mp4,video/webm" data-f="img:${id}"></label>` : ''}</div>`).join('')}</div>
    ${CATS.music.hide ? '' : `<h2>${L('Music')}</h2><p class="note">${L('Backwards music: add the normal song.')}</p><div class="slots">${S.slots.filter(m => !m.demo).map(m => slotV(m)).join('')}</div>
    <div class="row">${Object.entries(MF).map(([f, n]) => B(`Add: ${n}`, 'slotAdd', [f])).join('')}</div>
    <details><summary>${L('Text to paste into an AI music tool')}</summary><textarea id="prompt" readonly rows="6">Write a funny, friendly 30-second party song about one person. Do NOT say the name. Use only these facts: 1) [fact] 2) [fact] 3) [fact]. Keep it kind. Style: [pop / Danish schlager / rap]. Simple English words, with a chorus everyone can sing.</textarea>${B('Copy the text', 'ui:copy')}</details>`}</main>`,
};

const slotV = m => { const f = (k, l, ph = '') => `<label>${L(l)}<input id="${m.id}${k}" data-i="slotSet" data-k="${m.id}" data-p="${k}" value="${esc(m[k] ?? '')}" placeholder="${esc(ph)}"></label>`; const up = (n, l) => `<label class="btn ${files.has(m.id + ':' + n) ? 'ok' : ''}">${files.has(m.id + ':' + n) ? esc(files.get(m.id + ':' + n).name) : L(l)}<input type="file" accept="audio/*" data-f="${m.id}:${n}"></label>`;
  return `<div class="slot"><h3>${L(MF[m.f])}</h3>${m.f === 'ai' ? f('a', 'Who is it about?') : f('a', 'Song') + f('b', 'Artist')}${m.f === 'mash' ? f('a2', 'Song 2') + f('b2', 'Artist 2') : ''}<div class="two">${f('start', 'Start at second')}${f('len', 'Length in seconds (0 = all)')}</div>
  <div class="row">${up(1, m.f === 'mash' ? 'Mashup, or song 1' : 'Choose a sound file')}${m.f === 'mash' ? up(2, 'Song 2 (if not mixed)') : ''}</div><label>${L('Or a direct link to a sound file')}<input id="${m.id}url" type="url" data-u="${m.id}:1" placeholder="https://…/song.mp3" value="${esc(files.get(m.id + ':1')?.url || '')}"></label>${m.note ? `<p class="note">${esc(m.note)}</p>` : ''}${B('Delete', 'ui:ask', ['slotDel', [m.id], 'Delete this sound?'], 'quiet')}</div>`; };

/* The live draw: a wheel with the teams that can still get a list */
const SLICES = 6;
function wheel(pool) {
  const P = a => `${(200 * Math.sin(a)).toFixed(1)} ${(-200 * Math.cos(a)).toFixed(1)}`, w = 2 * Math.PI / SLICES;
  return `<div class="wheel"><svg viewBox="-204 -204 408 408" aria-hidden="true"><g id="wheel">${Array.from({ length: SLICES }, (_, k) => { const i = pool[k % pool.length], n = teamName(i); return `<path d="M0 0L${P(k * w)}A200 200 0 0 1 ${P((k + 1) * w)}Z" style="fill:${S.teams[i].color}"/><text transform="rotate(${(k + .5) * 360 / SLICES - 90})" x="186" text-anchor="end" dominant-baseline="central" style="fill:${ink(S.teams[i].color)};font-size:${Math.min(24, 240 / n.length).toFixed(1)}px">${esc(n)}</text>`; }).join('')}</g><circle r="26"/></svg></div>`;
}
function drawV() {
  const X = S.ten, sp = ui.spin, run = sp && !sp.done, id = run ? sp.ids[0] : nextDraw(), now = TENABLE.find(b => b.id === id);
  return `<main class="drawv">${wheel(sp ? sp.pool : drawPool())}<div><h1 aria-live="polite">${sp?.done ? `<span class="chip" style="${tc(sp.team)}">${tn(sp.team)}</span>` : 'Who starts?'}</h1>
  <div class="lists">${TENABLE.map(b => { const t = X.draw[b.id], hide = t === undefined || run && sp.ids.includes(b.id); return `<div class="${now?.id === b.id ? 'now' : ''} ${sp?.done && sp.ids.includes(b.id) ? 'new' : ''}"><span>${L(b.q)}</span>${hide ? '' : chip(t)}</div>`; }).join('')}</div>
  <div class="row">${now ? B(run ? 'Spinning...' : 'Spin', 'tenSpin', [], 'go big', run) : B('Go to the lists', 'ui:drawn', [], 'go big')}</div></div></main>`;
}
function tenV() {
  const X = S.ten, b = board(); if (!b && (nextDraw() || ui.spin)) return drawV();
  if (!b) return `<main class="pickv"><h1>${L('Choose a list')}</h1><div class="lists">${TENABLE.map((b, i) => `<button data-a="tenPick" data-v='["${b.id}"]' class="${X.done[b.id] ? 'done' : ''}"><span>${L(b.q)}</span>${X.done[b.id] ? `<i>${L('Played')}</i>` : X.saved?.[b.id] ? `<i>${L('In progress')}</i>` : `<em>${chip(X.draw[b.id])} starts</em>`}</button>`).join('')}</div><div class="row">${B(T.end, 'endRound', [], catDone(S.cat) ? 'go big' : 'quiet')}</div></main>`;
  /* While the bar climbs, the new answer and the message stay hidden */
  const up = ui.climb, m = up ? null : X.msg, over = X.over && !up, left = over && X.found.length + X.shown.length < 10;
  const cell = i => { const it = b.items[i], f = i !== up?.i && X.found.find(f => f.i === i), miss = !f && X.shown.includes(i); return `<li class="${f ? 'hit' : miss ? 'miss' : ''} ${(f || miss) && fx.slot === i ? 'new' : ''}" ${f ? `style="${tc(f.team)}"` : ''}><b>${i + 1}</b><span>${f || miss ? esc(it.a) : ''}</span>${(f || miss) && it.d ? `<i>${esc(it.d)}</i>` : ''}</li>`; };
  return `<main class="tenv"><div class="tower">${up ? `<div id="climb" style="${tc(up.team)};height:${up.h}%"></div>` : ''}<ol class="board">${b.items.slice(0, 10).map((_, i) => cell(i)).join('')}</ol></div>
  <div class="side"><h1>${L(b.q)}</h1>${over ? `<p class="turn sum">${teams().map((_, i) => `<span>${chip(i)} +${X.found.filter(f => f.team === i).length}</span>`).join('')}</p><div class="row">${left ? B('Reveal one', 'tenShow', [], 'go') + B('Reveal all', 'tenShow', [true]) : ''}${B('Lists', 'tenBack', [], left || catDone('ten') ? 'quiet' : 'go')}${B(T.end, 'endRound', [], !left && catDone('ten') ? 'go' : '')}</div>`
    : `${turnLine()}<form data-s="tenSay"><input id="tenIn" autocomplete="off" placeholder="Answer" aria-label="Answer"><button class="go">${L('Check')}</button></form><p class="msg ${m?.k || ''}" aria-live="polite">${!m ? '' : m.k === 'ok' ? `${L('Correct! +1')}` : m.k === 'dup' ? L('Already found') : `${m.text ? `“${esc(m.text)}” ` : ''}${L('Not on the list!')}`}</p><div class="row">${B(T.wrong, 'tenMiss', [], 'bad')}${B('End list', 'tenEnd', [], 'quiet')}</div>
  <p class="lives">${teams().map((_, i) => `<span style="${tc(i)}" data-a="ui:team" data-v="[${i}]">${tn(i)} ${[0, 1, 2].map(k => `<i class="${k < X.lives[i] ? 'on' : ''}"></i>`).join('')}</span>`).join('')}</p>`}</div></main>`;
}

const LET = 'ABCDEF';
/* The controls the host uses for a team without a phone. Also on the host screen. */
const ansTxt = (d, v) => v === null ? 'No answer' : d.f === 'month' ? L(MONTHS[v]) : d.f === 'map' ? L(WORLD[v.c]) : d.o ? LET[v] : d.ev ? `<span class="seq">${v.map((n, k) => `<i class="${S.quiz.q?.done && !hits(d, v)[k] ? 'off' : ''}">${LET[n]}</i>`).join('')}</span>` : esc(v);
const ansIn = (d, i, show) => { const q = S.quiz.q, v = q.ans[i];
  if (d.o) return `<div class="abc">${d.o.map((_, k) => B(`<b>${LET[k]}</b>`, 'qAns', [i, k], show && v === k ? 'on' : '')).join('')}</div>`;
  return `<form data-s="qAns" data-k="${i}"><input id="a${i}" class="${show ? '' : 'secret'}" data-i="qDraft" data-k="${i}" value="${esc(q.draft[i])}" autocomplete="off" maxlength="60" placeholder="${d.ev ? 'BDACEF' : d.f === 'month' ? 'Month' : d.f === 'map' ? 'Country' : 'Answer'}" aria-label="Answer"><button>Lock</button></form>`; };
const markBtn = (d, i) => { const n = S.given['q:' + d.id]?.[i] || 0; return d.ev ? `<b>${n}/${d.ev.length} right +${n}</b>` : d.o || d.f === 'month' ? `<b>+${n}</b>` : `<button data-a="qMark" data-v="[${i}]" class="${n ? 'on' : ''} ${n === 3 ? 'star' : ''}">${n ? 'Correct +' + n : 'Wrong'}</button>`; };
function quizV() {
  const d = Q(), q = S.quiz.q ??= newQ(), all = teams().every((_, i) => q.ans[i] !== null); let body = '';
  if (d.o) body = `<div class="opts">${d.o.map((o, i) => `<div class="${q.done ? (i === d.c ? 'right' : 'out') : ''}"><b>${LET[i]}</b><span>${L(o)}</span>${q.done ? `<em>${teams().map((_, t) => q.ans[t] === i ? `<i style="${tc(t)}"></i>` : '').join('')}</em>` : ''}</div>`).join('')}</div>`;
  if (d.ev) { const s = shuffled(d); body = `${q.done ? '' : `<p class="how">Move the rows on your phone. <strong>1 is the earliest, ${s.length} is the latest.</strong></p>`}<div class="order">${(q.done ? d.ev : s).map((e, n) => `<div><b>${LET[q.done ? s.findIndex(x => x.k === n) : n]}</b><span>${L(e.t)}</span>${q.done ? `<i>${L(e.d)}</i>` : ''}</div>`).join('')}</div>`; }
  if (d.art) body = pic(d.id);
  if (d.f === 'map') body = '<div id="mapbox"></div>';
  const last = S.quiz.i + 1 >= QUIZ.length;
  if (q.board && !secret()) return `<main class="boardv"><p class="kind">${S.quiz.i + 1}/${QUIZ.length}</p>${standings(S.given['q:' + d.id] || [0, 0, 0])}<div class="row">${B(last ? T.end : T.next, 'qNext', [], 'go')}</div></main>`;
  if (needsStart()) return `<main class="quizv ready"><p class="kind">${S.quiz.i + 1}/${QUIZ.length}</p><h1>Get ready for the map!</h1><ol><li>Find your country on the phone. Zoom in and tap it.</li><li>Press Send. Each team has only one pin.</li><li>You have 1 minute.</li></ol><p class="star3"><b>★</b><span>A right country gives 1 point.<br>The most unusual right country gives <strong>3 points</strong>, so don't just take the easy one!</span></p><div class="row">${B('Start', 'qStart', [], 'go big')}</div></main>`;
  /* Teams are only dots here, so the question gets the whole screen. Names and points come on the standings screen. */
  const n = teams().filter((_, i) => q.ans[i] !== null).length, typing = teams().map((_, i) => i);   // every team, also one with a phone: the phone may fail
  const cell = i => q.ans[i] !== null ? `<span>Answered</span>${B('Change', 'qAns', [i, null], 'quiet')}` : ansIn(d, i);
  const rv = d.f === 'map' && revealing(), said = q.done && !d.o ? `<div class="said">${teams().map((_, i) => `<div class="${rv && !mapShown(i) ? 'later' : ''}"><span class="chip" style="${tc(i)}">${ansTxt(d, q.ans[i])}</span>${markBtn(d, i)}</div>`).join('')}</div>` : '';
  const type = !q.done && ui.type && typing.length ? `<div class="tans">${typing.map(i => `<div style="${tc(i)}"><span class="n">${tn(i)}</span><div>${cell(i)}</div></div>`).join('')}</div>` : '';
  return `<main class="quizv ${d.art ? 'f-pic' : d.f === 'map' ? 'f-map' : ''} ${q.done ? 'done' : ''} ${rv ? 'hush' : ''}"><p class="kind">${S.quiz.i + 1}/${QUIZ.length}</p><h1>${L(d.q)}</h1><div class="body">${body}${q.done && d.ans ? `<p class="fact">${L(d.ans)}</p>` : ''}</div>
  ${said}${type}<div class="row">${rv ? B('Skip', 'ui:skipMap', [], 'quiet') : q.done ? B(T.next, 'qNext', [], 'go') : `${B(T.reveal, 'qShow', [], all ? 'go' : '')}<span class="got">${teams().map((_, i) => `<i style="${tc(i)}" class="${q.ans[i] !== null ? 'on' : ''}"></i>`).join('')} ${n}/${S.n} answered</span>${typing.length ? B(ui.type ? 'Hide' : 'Type answers', 'ui:type', [], 'quiet') : ''}`}</div></main>`;
}
/* The ranking, best first. Click a team to correct its points. */
const standings = gain => `<div class="stand">${teams().map((_, i) => i).sort((a, b) => S.teams[b].score - S.teams[a].score).map((i, k) => `<button style="${tc(i)};--i:${k}" data-a="ui:team" data-v="[${i}]"><i>${rank(i)}</i><span class="n">${tn(i)}</span>${gain ? `<small>${gain[i] ? '+' + gain[i] : ''}</small>` : ''}<b>${S.teams[i].score}</b></button>`).join('')}</div>`;

/* A team must choose kroner or pounds before it can lock a guess */
const curBtns = i => `<span class="curs">${CURS.map(c => `<button type="button" data-a="cur" data-v='${JSON.stringify([i, c])}' class="${S.price.cur[i] === c ? 'on' : ''}" aria-pressed="${S.price.cur[i] === c}" ${S.price.locked[i] ? 'disabled' : ''}>${c.trim()}</button>`).join('')}</span>`;
function priceV() {
  const X = S.price, l = lot();
  if (!l) return `<main class="pickv"><h1>${L('Choose an object')}</h1><div class="lists two">${LOTS.map(l => `<button data-a="lot" data-v='["${l.id}"]' class="${X.done[l.id] ? 'done' : ''}">${hasPic(l.id) ? pic(l.id) : ''}<span>${L(l.name)}</span>${X.done[l.id] ? `<i>${L('Sold')}</i>` : ''}</button>`).join('')}</div><div class="row">${B(T.end, 'endRound', [], catDone(S.cat) ? 'go big' : 'quiet')}</div></main>`;
  const all = teams().every((_, i) => X.locked[i]);
  return `<main class="pricev ${X.shown ? 'done' : ''}">${pic(l.id)}<div class="side"><div class="ttl"><h1>${L(l.name)}</h1><button class="ask" data-a="ui:info" aria-label="About this object">?</button></div>${X.shown ? '' : `<p class="desc">${L(l.desc)}</p>`}
  ${X.shown ? `<p class="tag"><small>${L('Sold for about')}</small>${CURS.map((c, k) => `<b ${k ? 'class="two"' : 'id="price"'} data-n="${priceIn(l, c)}" data-c="${c}" ${fx.price && !k ? 'data-go="1"' : ''}>${money(priceIn(l, c), c)}</b>`).join('')}<small>${L(l.date)}</small></p>` : ''}
  <div class="guesses">${teams().map((_, i) => { const g = amount(X.guess[i]), over = X.shown && g > priceIn(l, X.cur[i]); return `<div style="${tc(i)}" class="${X.shown ? (X.res[i] ? 'win' : 'lose') : ''}"><span class="n">${tn(i)}</span>${X.shown ? `<b>${money(g, X.cur[i])}</b><i>${over ? L('Too high') + ' ' : ''}+${X.res[i]}</i>` : `<form data-s="lock" data-k="${i}">${curBtns(i)}<input id="g${i}" class="secret" data-i="guess" data-k="${i}" autocomplete="off" value="${esc(X.guess[i])}" ${X.locked[i] ? 'disabled' : ''} aria-label="Price guess"><button class="${X.locked[i] ? 'on' : ''}" ${X.cur[i] ? '' : 'disabled'}>${X.locked[i] ? L('Locked') : L('Lock')}</button></form>`}</div>`; }).join('')}</div>
  <div class="row">${X.shown ? B('Objects', 'lotBack', [], catDone('price') ? 'quiet' : 'go') + B(T.end, 'endRound', [], catDone('price') ? 'go' : '') : B('Reveal', 'priceShow', [], 'go', !all)}</div></div></main>`;
}

const award = (m) => `<div class="award">${teams().map((_, i) => `<div style="${tc(i)}"><span class="n">${tn(i)}</span>${parts(m).map(p => `<button data-a="mAward" data-v='${JSON.stringify([i, p.k])}' class="${S.music.aw[m.id]?.[i + p.k] ? 'on' : ''}">${L(p.t)} +${p.n}</button>`).join('')}</div>`).join('')}</div>`;
function musicV() {
  const X = S.music, m = slot();
  if (!m) { let n = {}; return `<main class="pickv"><h1>${L('Choose a sound')}</h1><div class="sounds">${Object.keys(MF).map(f => `<section class="${f}"><h2>${L(MF[f])}</h2><div>${S.slots.filter(m => m.f === f).map(m => { n[f] = (n[f] || 0) + (m.warm ? 0 : 1); const ok = hasSound(m); return `<button data-a="mPick" data-v='["${m.id}"]' class="${X.done[m.id] ? 'done' : ''} ${m.warm ? 'warm' : ''}" ${ok ? '' : 'disabled'}><b>${m.warm ? L('Warm-up') : n[f]}</b></button>`; }).join('')}</div></section>`).join('')}</div><div class="row">${B('Add music', 'media', [], 'quiet')}${B(T.end, 'endRound', [], 'quiet')}</div></main>`; }
  const ask = { back: ['Which song?', 'Hvilken sang?'], ai: ['Who is this song about?', 'Hvem handler sangen om?'], mash: ['Which two songs?', 'Hvilke to sange?'] }[m.f];
  return `<main class="musicv ${m.f} ${X.shown ? 'done' : ''}"><h1>${L(ask)}</h1>
  <div class="deck"><div class="eq">${'<i></i>'.repeat(28)}</div><div class="prog"><i id="prog"></i></div>${ui.busy ? `<p>${L('Loading...')}</p>` : ''}<p id="clock" hidden></p>${ui.err ? `<p class="msg no">${L(ui.err)}</p>` : ''}
  <div class="row">${B(P.on && !P.orig ? 'Pause' : 'Play', 'mPlay', [], 'go big')}${B('Restart', 'mRestart', [], 'quiet')}<label class="vol"><input type="range" aria-label="Volume" min="0" max="1" step=".05" value="${P.gain}" data-vol></label></div></div>
  ${X.shown ? `<div class="fact"><strong>${m.f === 'ai' ? esc(m.a || '?') : `${esc(m.a)}${m.b ? ' / ' + esc(m.b) : ''}${m.f === 'mash' ? ` + ${esc(m.a2)}${m.b2 ? ' / ' + esc(m.b2) : ''}` : ''}`}</strong>${m.f === 'back' ? B(P.on && P.orig ? 'Pause' : 'Play forwards', 'mPlay', [true], 'quiet') : ''}</div>${award(m)}` : ''}
  <div class="row">${X.shown ? '' : B(T.reveal, 'mShow', [], 'go')}${B('Sounds', 'mBack', [], X.shown ? 'go' : 'quiet')}</div></main>`;
}

/* Always in sight in the menu and the quiz, and white until every team has a phone */
const phoneBtn = () => { const n = teams().filter((_, i) => phoneOn(i)).length; return B(n < S.n ? `Add phones (${n}/${S.n})` : `Phones ${n}/${S.n}`, 'showPhones', [], n < S.n ? 'go' : ''); };
const backBtn = () => B('<i aria-hidden="true">←</i> Back', 'back', [], 'back');
const topBar = () => S.phase === 'title' ? '' : ['draw', 'setup', 'media'].includes(S.phase) ? `<header class="top">${backBtn()}</header>` : `<header class="top"><div>${backBtn()}${S.cat ? `<span>${esc(CATS[S.cat].name)}</span>` : ''}</div>
  <div class="tools">${S.cat === 'quiz' || S.phase === 'menu' ? phoneBtn() : ''}${S.timer.shown ? `<button class="clock ${S.timer.on ? '' : 'off'} ${S.timer.left <= 5 ? 'hot' : ''}" data-a="timerToggle" aria-label="Timer"><span id="timer">${S.timer.left}</span></button>` : ''}${S.phase === 'play' ? B('30 s', 'timer', [30]) : ''}${S.phase === 'final' ? '' : B('Scores', 'ui:scores')}${S.cat ? B(T.menu, 'menu') : ''}${B('More', 'ui:more')}</div></header>`;
const scoreBar = () => secret() || !(S.phase === 'menu' || S.phase === 'results' || (S.phase === 'final' && S.finalStep >= S.n)) ? '' : `<footer class="scores n${S.n}">${teams().map((t, i) => `<button style="${tc(i)}" class="${fx.score === i ? 'bump' : ''}" data-a="ui:team" data-v="[${i}]"><i>${rank(i)}</i><span>${tn(i)}</span><b>${t.score}</b></button>`).join('')}</footer>`;

function overlay() {
  if (ui.phones) return phonesDlg();
  if (ui.scores) return `<div class="dlg"><h2>Scores</h2><div class="adj">${teams().map((t, i) => `<div style="${tc(i)}"><button class="n" data-a="ui:team" data-v="[${i}]">${tn(i)}</button>${B('−', 'adjust', [i, -1])}<b>${t.score}</b>${B('+', 'adjust', [i, 1])}</div>`).join('')}</div><div class="row">${B('Close', 'ui:close', [], 'go')}</div></div>`;
  if (ui.team != null) { const i = ui.team; return `<div class="dlg" style="${tc(i)}"><h2>${tn(i)}: ${S.teams[i].score}</h2><div class="row">${[-1, 1].map(n => B(`<b>${n > 0 ? '+' : ''}${n}</b>`, 'adjust', [i, n])).join('')}</div><form data-s="adjustBy" data-k="${i}"><input id="adj" placeholder="For example 5 or -5" aria-label="Points"><button>${L('Add')}</button></form><div class="row">${S.cat === 'quiz' ? '' : B('Give the turn to this team', 'ui:setTurn', [i])}${B('Close', 'ui:close', [], 'go')}</div></div>`; }
  if (ui.info && lot()) { const l = lot(); return `<div class="dlg info"><h2>${L(l.name)}</h2><p>${L(l.info)}</p>${S.price.shown ? `<p>${L(l.more)}</p>` : ''}<div class="row">${B('Close', 'ui:close', [], 'go')}</div></div>`; }
  if (ui.names) return `<div class="dlg"><h2>Names in the draw</h2><p>One name on each line.</p><textarea id="people" rows="10">${esc(S.people.join('\n'))}</textarea><div class="row">${B('Save', 'ui:saveNames', [], 'go')}${B('Cancel', 'ui:close')}</div></div>`;
  if (ui.ask) return `<div class="dlg"><h2>${L(ui.ask.t)}</h2><div class="row">${B('Yes', 'ui:yes', [], 'bad')}${B('No', 'ui:close', [], 'go')}</div></div>`;
  if (ui.link) return `<div class="dlg"><h2>${L('Host screen')}</h2><p>${L('Your browser did not open a new window. Open this link in a new window and keep it on the laptop screen.')}</p><p><a href="#host" target="_blank" rel="opener">${esc(location.href.split('#')[0].slice(0, 80))}#host</a></p><div class="row">${B('Close', 'ui:close', [], 'go')}</div></div>`;
  if (ui.more) return `<div class="dlg"><h2>${L('More')}</h2><div class="stack">${S.phase === 'final' ? B('Change points', 'ui:scores') : ''}${B('Undo', 'ui:go', ['undo'], '', !history_.length)}${B('Team phones', 'ui:phones')}${B('Host screen', 'ui:host')}${B('Full screen', 'ui:full')}${B('Teams', 'ui:go', ['setup'])}${B('New game', 'ui:ask', ['reset', [true], 'Start again from the start page? Points and teams will be lost.'])}</div></div>`;
  if (S.paused) return `<div class="dlg pause"><h2>${L('Break')}</h2><div class="row mid">${B('Continue', 'pause', [], 'go big')}</div></div>`;
  return '';
}
