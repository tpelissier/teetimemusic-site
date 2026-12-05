// Maestro's Glossary: data loading, card rendering and a tiny WebAudio voice for "Hear it".
const CATS = { foundations: 'Foundations & Tools', vocalTechnique: 'Vocal Technique', dynamics: 'Dynamics', expression: 'Expression',
  tempo: 'Tempo', rhythm: 'Rhythm', harmony: 'Harmony', melody: 'Melody', form: 'Form', general: 'General' };
const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], sus4: [0, 5, 7], sus2: [0, 2, 7], dim: [0, 3, 6], aug: [0, 4, 8] };
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11, 12], dorian: [0, 2, 3, 5, 7, 9, 10, 12] };
function midiOf(name) { const m = /^([A-G][#b]?)(-?\d)?$/.exec(name.trim()); if (!m) return null; return 12 * ((m[2] ? +m[2] : 4) + 1) + NOTE[m[1]]; }
function chordMidis(name) {
  if (name.includes(' ')) return name.split(/\s+/).map(midiOf);
  const [main, bass] = name.split('/');
  const m = /^([A-G][#b]?)(.*)$/.exec(main); if (!m) return [];
  const root = 60 + NOTE[m[1]]; const notes = (QUAL[m[2]] || QUAL['']).map(i => root + i);
  if (bass) notes.unshift(48 + NOTE[bass]);
  return notes;
}
let ctx;
function ac() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(midi, t, dur, vol = 0.18) {
  const c = ac(), f = 440 * Math.pow(2, (midi - 69) / 12), g = c.createGain(); g.connect(c.destination);
  [[1, 1], [2, 0.35], [3, 0.12]].forEach(([h, a]) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * h;
    const og = c.createGain(); og.gain.value = a; o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.05); });
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function click(t, accent) { const c = ac(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = accent ? 1600 : 1100;
  o.connect(g).connect(c.destination); g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.start(t); o.stop(t + 0.06); }
function playDemo(d) {
  const t0 = ac().currentTime + 0.05;
  if (d.note) tone(midiOf(d.note), t0, 1.4);
  else if (d.notes) d.notes.forEach((n, i) => tone(midiOf(n), t0 + i * 0.6, 0.9));
  else if (d.chord) chordMidis(d.chord).forEach(m => tone(m, t0, 1.8, 0.12));
  else if (d.progression) d.progression.forEach((ch, i) => chordMidis(ch).forEach(m => tone(m, t0 + i * 1.1, 1.0, 0.11)));
  else if (d.scale) { const r = 60 + NOTE[d.scale[0]]; (SCALES[d.scale[1]] || SCALES.major).forEach((s, i) => tone(r + s, t0 + i * 0.3, 0.45)); }
  else if (d.tempo) { const sp = 60 / d.tempo; for (let i = 0; i < 8; i++) click(t0 + i * sp, i % 4 === 0); }
}
function demoLabel(d) { return d.tempo ? `Hear ${d.tempo} BPM` : 'Hear it'; }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function cardHTML(t, byId, linkBase) {
  const rel = t.related.map(id => byId[id] ? `<a href="${linkBase}#${esc(id)}">${esc(byId[id].term)}</a>` : '').filter(Boolean).join(' · ');
  return `<article class="term card" id="${esc(t.id)}">
    <div class="termhead"><div><span class="cat">${esc(CATS[t.category] || '')}</span><h3>${esc(t.term)}</h3></div>
    ${t.demo ? `<button class="hear" data-id="${esc(t.id)}" aria-label="${esc(demoLabel(t.demo))}: ${esc(t.term)}">▶ ${demoLabel(t.demo)}</button>` : ''}</div>
    <p class="def">${esc(t.definition)}</p>
    ${t.why ? `<p><b>Why it matters.</b> ${esc(t.why)}</p>` : ''}
    ${t.try ? `<p class="try"><b>Try this.</b> ${esc(t.try)}</p>` : ''}
    ${rel ? `<p class="rel">Related: ${rel}</p>` : ''}</article>`;
}
async function loadGlossary() { const r = await fetch('data/glossary.json?v=20261205'); const all = await r.json(); const byId = {}; all.forEach(t => byId[t.id] = t); return { all, byId }; }
function wireHear(root, byId) { root.addEventListener('click', e => { const b = e.target.closest('.hear'); if (b) playDemo(byId[b.dataset.id].demo); }); }
function termOfDay(all) { const d = new Date(); const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return all[n % all.length]; }

function byHash() { try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return null; } }
