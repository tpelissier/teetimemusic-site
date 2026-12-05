let ctx; function ac() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }

// ---- Metronome: look-ahead scheduler, so clicks stay steady even if the page is busy
const $ = id => document.getElementById(id);
let bpm = +(localStorage.getItem('ttm-bpm') || 90), beatsPerBar = 4, running = false, nextTime = 0, beat = 0, timer = null, taps = [];
function setBpm(v) { bpm = Math.max(30, Math.min(240, Math.round(v))); $('bpm').textContent = bpm; $('bpmRange').value = bpm; localStorage.setItem('ttm-bpm', bpm); }
function drawBeats() { $('beats').innerHTML = Array.from({ length: beatsPerBar }, (_, i) => `<span class="${i === 0 ? 'first' : ''}"></span>`).join(''); }
function click(t, accent) {
  const c = ac(), o = c.createOscillator(), g = c.createGain();
  o.frequency.value = accent ? 1760 : 1175; o.connect(g).connect(c.destination);
  g.gain.setValueAtTime(accent ? .6 : .35, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); o.start(t); o.stop(t + .06);
}
function scheduler() {
  const c = ac();
  while (nextTime < c.currentTime + .12) {
    const b = beat, delay = Math.max(0, (nextTime - c.currentTime) * 1000);
    click(nextTime, b === 0);
    setTimeout(() => { if (!running) return; [...$('beats').children].forEach((s, i) => s.classList.toggle('on', i === b)); }, delay);
    nextTime += 60 / bpm; beat = (beat + 1) % beatsPerBar;
  }
}
function toggle() {
  running = !running; $('start').textContent = running ? 'Stop' : 'Start';
  if (running) { nextTime = ac().currentTime + .06; beat = 0; timer = setInterval(scheduler, 25); scheduler(); }
  else { clearInterval(timer); [...$('beats').children].forEach(s => s.classList.remove('on')); }
}
$('start').onclick = toggle;
$('up').onclick = () => setBpm(bpm + 1); $('down').onclick = () => setBpm(bpm - 1);
$('bpmRange').oninput = e => setBpm(+e.target.value);
$('meter').onchange = e => { beatsPerBar = +e.target.value; beat = 0; drawBeats(); };
$('tap').onclick = () => { const n = performance.now(); taps = taps.filter(t => n - t < 2500); taps.push(n);
  if (taps.length > 1) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1))); };
document.addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggle(); } });
setBpm(bpm); drawBeats();

// ---- Tuner: autocorrelation pitch detection on the microphone signal (stays on the device)
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
let stream = null, raf = 0, analyser, buf;
function detect(b, sr) {
  let rms = 0; for (const v of b) rms += v * v; rms = Math.sqrt(rms / b.length); if (rms < .01) return -1;
  const n = b.length, c = new Float32Array(n);
  for (let lag = 0; lag < n; lag++) { let s = 0; for (let i = 0; i < n - lag; i++) s += b[i] * b[i + lag]; c[lag] = s; }
  let d = 0; while (d < n - 1 && c[d] > c[d + 1]) d++;
  let best = -1, max = -Infinity; for (let i = d; i < n; i++) if (c[i] > max) { max = c[i]; best = i; }
  if (best <= 0 || best >= n - 1) return -1;
  const a = c[best - 1], m = c[best], z = c[best + 1], shift = (a - z) / (2 * (a - 2 * m + z)) || 0;
  return sr / (best + shift);
}
function loop() {
  analyser.getFloatTimeDomainData(buf);
  const f = detect(buf, ac().sampleRate), a4 = +$('a4').value;
  if (f > 25 && f < 2000) {
    const midi = 69 + 12 * Math.log2(f / a4), r = Math.round(midi), cents = Math.round((midi - r) * 100);
    $('note').innerHTML = NAMES[(r % 12 + 12) % 12] + '<sub>' + (Math.floor(r / 12) - 1) + '</sub>';
    $('cents').textContent = (cents === 0 ? 'In tune' : (cents > 0 ? '+' : '') + cents + ' cents ' + (cents > 0 ? 'sharp' : 'flat')) + ' · ' + f.toFixed(1) + ' Hz';
    $('needle').style.left = (50 + cents) + '%';
  }
  raf = requestAnimationFrame(loop);
}
$('tStart').onclick = async () => {
  if (stream) { cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); stream = null; $('tStart').textContent = 'Start tuner'; return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const src = ac().createMediaStreamSource(stream); analyser = ac().createAnalyser(); analyser.fftSize = 2048; buf = new Float32Array(analyser.fftSize);
    src.connect(analyser); $('tStart').textContent = 'Stop tuner'; $('cents').textContent = 'Listening…'; loop();
  } catch (e) { $('cents').textContent = 'Microphone access was not allowed.'; stream = null; }
};
if (location.hash) { let el = null; try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {} el?.scrollIntoView(); }
