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

if (location.hash) { let el = null; try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {} el?.scrollIntoView(); }
