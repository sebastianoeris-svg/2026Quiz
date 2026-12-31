/* Sound effects and the Music Lab player (Web Audio). */
let AC = null, master, analyser;
function ac() { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); analyser = AC.createAnalyser(); analyser.fftSize = 64; analyser.connect(AC.destination); master.connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); return AC; }
function beep(f, at, len, type = 'triangle', vol = .18, to) { const c = ac(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len + .02); }
function sfx(k) {
  if (IS_HOST || S.mute) return;
  try {
    if (k === 'right') [523, 659, 784, 1047].forEach((f, i) => beep(f, i * .08, .45));
    if (k === 'wrong') { beep(196, 0, .28, 'sawtooth', .13); beep(139, .2, .6, 'sawtooth', .15); }
    if (k === 'tick') beep(1200, 0, .06, 'square', .05);
    if (k === 'open') beep(220, 0, .35, 'triangle', .16, 880);
    if (k === 'fanfare') [392, 392, 523, 659, 784].forEach((f, i) => beep(f, i * .12, i === 4 ? .9 : .2, 'sawtooth', .09));
    if (k === 'drum') for (let i = 0; i < 26; i++) beep(110 - (i % 2) * 14, i * .1, .09, 'square', .03 + i * .004);
    if (k === 'drum1') for (let i = 0; i < 9; i++) beep(100 - (i % 2) * 12, i * .07, .08, 'square', .03 + i * .006);
    if (k === 'win') [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { beep(f, i * .15, .5, 'sawtooth', .09); beep(f / 2, i * .15, .5, 'triangle', .12); });
    if (k === 'time') [440, 440, 330].forEach((f, i) => beep(f, i * .18, .25, 'square', .1));
  } catch { }
}
const hz = n => 440 * 2 ** ((n - 69) / 12);
const TUNES = { // [midi note, beats]
  auld: [[60, 1], [65, 1.5], [65, .5], [65, 1], [69, 1], [67, 1.5], [65, .5], [67, 1], [69, 1], [65, 1.5], [65, .5], [69, 1], [72, 1], [74, 3], [74, 1], [72, 1.5], [69, .5], [69, 1], [65, 1], [67, 1.5], [65, .5], [67, 1], [69, 1], [65, 1.5], [62, .5], [62, 1], [60, 1], [65, 3]],
  jingle: [[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4], [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2]],
  ode: [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, .5], [62, 2], [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [62, 1.5], [60, .5], [60, 2]],
};
async function synth(list) { // [[tune, wave, volume, beat seconds]]
  const len = Math.max(...list.map(([k, , , b]) => TUNES[k].reduce((s, n) => s + n[1], 0) * b)) + .6, o = new OfflineAudioContext(1, Math.ceil(44100 * len), 44100);
  for (const [k, w, v, b] of list) { let t = 0; for (const [n, d] of TUNES[k]) { for (const [m, g] of [[1, 1], [2, .35], [3, .12]]) { const x = o.createOscillator(), a = o.createGain(); x.type = w; x.frequency.value = hz(n) * m; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * g, t + .02); a.gain.exponentialRampToValueAtTime(.001, t + d * b * .98); x.connect(a).connect(o.destination); x.start(t); x.stop(t + d * b); } t += d * b; } }
  return o.startRendering();
}
const buffers = new Map();
async function decode(key) { const f = files.get(key); if (!f) return null; const ab = f.blob ? await f.blob.arrayBuffer() : await (await fetch(f.url)).arrayBuffer(); return ac().decodeAudioData(ab); }
const hasSound = m => !!m.demo || (IS_HOST ? (ui.files || []).includes(m.id + ':1') : files.has(m.id + ':1'));
/* Cuts out [start, start+len], mixes two tracks for a mashup and reverses for backwards music. */
async function clip(m, orig) {
  const k = [m.id, orig, m.start, m.len].join(); if (buffers.has(k)) return buffers.get(k);
  let src = files.has(m.id + ':1') ? [await decode(m.id + ':1'), m.f === 'mash' ? await decode(m.id + ':2') : null].filter(Boolean)
    : m.demo === 'auld' ? [await synth([['auld', 'triangle', .3, .42]])] : m.demo === 'mash' ? [await synth([['jingle', 'triangle', .22, .32], ['ode', 'sine', .3, .4]])] : [];
  if (!src.length) return null;
  const r = src[0].sampleRate, a = Math.min(Math.floor((m.demo && !files.has(m.id + ':1') ? 0 : m.start || 0) * r), Math.max(0, src[0].length - r)), full = Math.max(...src.map(b => b.length)) - a, n = Math.max(1, m.len && !m.demo ? Math.min(full, Math.floor(m.len * r)) : full);
  const out = ac().createBuffer(2, n, r), g = src.length > 1 ? .6 : 1;
  for (let c = 0; c < 2; c++) { const d = out.getChannelData(c); for (const b of src) { const s = b.getChannelData(Math.min(c, b.numberOfChannels - 1)); for (let i = 0; i < n; i++) d[i] += (s[a + i] || 0) * g; } if (m.f === 'back' && !orig) d.reverse(); }
  buffers.set(k, out); return out;
}
const P = { node: null, buf: null, at: 0, from: 0, on: false, orig: false, id: null, gain: 1 };
const isPlaying = () => P.on;
const pos = () => P.on ? Math.min(P.buf.duration, P.from + ac().currentTime - P.at) : P.from;
function startNode() { const n = ac().createBufferSource(), g = AC.createGain(); g.gain.value = P.gain; n.buffer = P.buf; n.connect(g).connect(analyser); P.g = g; P.node = n; P.at = AC.currentTime; P.on = true; n.start(0, P.from); n.onended = () => { if (P.node === n) { P.on = false; P.from = 0; P.node = null; render(); pushState(); } }; loop(); }
function kill() { const n = P.node; P.node = null; try { n?.stop(); } catch { } }
function pauseMusic() { if (P.on) { P.from = pos(); P.on = false; kill(); } }
/* The soundtrack loops on the pages between the games and fades out when a game opens. Quieter where people talk. */
const SONG = { title: .9, draw: .45, setup: .45, menu: .45 };
let song = null, songFade = 0, songOff = false; try { songOff = localStorage.getItem('games2026.song') === 'off'; } catch { }
const songOn = () => !!song && !song.paused;
const songBtn = () => SONG[S.phase] ? B(songOn() && !songOff ? 'Stop music' : 'Play music', 'ui:song', [], 'songb') : '';
function songLabel() { const b = document.querySelector('.songb'); if (b) b.textContent = songOn() && !songOff ? 'Stop music' : 'Play music'; }
function syncSong() {
  if (IS_HOST) return; const goal = songOff ? 0 : SONG[S.phase] || 0;
  if (goal && !song) { song = new Audio('assets/music/soundtrack.mp3'); song.loop = true; song.volume = goal; song.onplay = song.onpause = songLabel; }
  if (!song) return; if (goal && song.paused) song.play().catch(() => { });   // the browser says no until the first click on the page
  clearInterval(songFade); songFade = setInterval(() => { const d = goal - song.volume; song.volume = Math.max(0, Math.min(1, Math.abs(d) < .05 ? goal : song.volume + Math.sign(d) * .05)); if (song.volume === goal) { clearInterval(songFade); if (!goal) song.pause(); } }, 60);
}
function toggleSong() { songOff = songOn() && !songOff; try { localStorage.setItem('games2026.song', songOff ? 'off' : 'on'); } catch { } if (songOff) song.pause(); syncSong(); }
function stopMusic() { if (IS_HOST) return; pauseMusic(); P.from = 0; P.id = null; P.buf = null; }
function restartMusic() { if (!P.buf) return; pauseMusic(); P.from = 0; startNode(); }
async function toggleMusic(m, orig = false) {
  if (!m) return; if (P.on && P.id === m.id && P.orig === orig) { pauseMusic(); return; }
  ac(); const same = P.id === m.id && P.orig === orig && P.buf; if (!same) { stopMusic(); ui.busy = true; render(); try { P.buf = await clip(m, orig); ui.err = P.buf ? null : 'No sound file yet'; } catch { P.buf = null; ui.err = 'This sound file could not be opened. Try an MP3 or WAV file'; } ui.busy = false; P.id = m.id; P.orig = orig; if (S.music.cur !== m.id) return stopMusic(); }
  if (P.buf) startNode(); render(); pushState();
}
function loop() { const d = new Uint8Array(32), tick = () => { const bars = document.querySelectorAll('.eq i'); analyser.getByteFrequencyData(d); bars.forEach((e, i) => e.style.transform = `scaleY(${.06 + (P.on ? d[Math.floor(i * .8)] / 255 : 0)})`); const e = document.getElementById('prog'), c = document.getElementById('clock'); if (e && P.buf) e.style.width = pos() / P.buf.duration * 100 + '%'; if (c && P.buf) c.textContent = `${Math.floor(pos())} / ${Math.round(P.buf.duration)} s`; if (P.on) requestAnimationFrame(tick); }; tick(); }
