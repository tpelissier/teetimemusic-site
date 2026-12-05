// Settings to fill in: the Amazon Associates tracking tag (from the owner's Associates account).
const AMAZON_TAG = '';
const BOOK_ASIN_SEARCH = 'Effortless Mastery Kenny Werner';
const GEAR_SEARCH = 'Sonicake Pocket Control';

const today = new Date();
document.getElementById('todayDate').textContent = today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
document.getElementById('bookMonth').textContent = today.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
document.getElementById('bookBuy').href = 'https://www.amazon.com/s?k=' + encodeURIComponent(BOOK_ASIN_SEARCH) + (AMAZON_TAG ? '&tag=' + AMAZON_TAG : '');
document.getElementById('gearMonth').textContent = today.toLocaleDateString(undefined, { month: 'long' });
document.getElementById('gearBuy').href = 'https://www.amazon.com/s?k=' + encodeURIComponent(GEAR_SEARCH) + (AMAZON_TAG ? '&tag=' + AMAZON_TAG : '');

// Daily inspiration: same quote all day, a new one tomorrow (the app's rule)
fetch('data/quotes.json?v=20261205').then(r => r.json()).then(qs => {
  const q = qs[dayNumber() % qs.length];
  document.getElementById('quoteText').textContent = '“' + q.q + '”';
  document.getElementById('quoteBy').textContent = '— ' + (q.a || 'Unknown');
});

// Term of the day
loadGlossary().then(({ all, byId }) => {
  const box = document.getElementById('tod');
  box.innerHTML = cardHTML(termOfDay(all), byId, 'glossary.html').replace('class="term card"', 'class="term card" style="--tint:#40c8e0"');
  wireHear(box, byId);
});

// Monthly challenge: tap the days you practiced; saved on this device only
const CHALLENGES = {
  '2026-12': ['Ten minutes, every day', 'Practice at least ten minutes each day this month. Short and daily beats long and once a week. Tap each day you practice.'],
  '2027-01': ['All 12 notes on one string', 'Learn every note on one string of your instrument (or one octave of the keyboard), one new note a day. Say each note out loud as you play it.'],
  '2027-02': ['One song, slow to fast', 'Pick one song. Play it at half speed until it is clean, then speed up 5 BPM a day with the metronome.'],
};
(() => {
  const ym = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0');
  const [title, text] = CHALLENGES[ym] || ['Ten minutes, every day', 'Practice at least ten minutes each day this month. Tap each day you practice.'];
  document.getElementById('chMonth').textContent = today.toLocaleDateString(undefined, { month: 'long' }) + ' challenge';
  document.getElementById('chTitle').textContent = title;
  document.getElementById('chText').textContent = text;
  const key = 'ttm-challenge-' + ym, done = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), box = document.getElementById('chDays'), count = document.getElementById('chCount');
  function update() { count.textContent = done.size + ' of ' + days + ' days' + (done.size >= days ? '. You did it!' : done.size >= 7 ? '. Keep the streak going!' : ''); }
  for (let d = 1; d <= days; d++) {
    const b = document.createElement('button'); b.textContent = d; b.setAttribute('aria-pressed', String(done.has(d)));
    b.setAttribute('aria-label', 'Day ' + d); if (d === today.getDate()) b.classList.add('today');
    if (d > today.getDate()) b.disabled = true, b.style.opacity = .4;
    b.onclick = () => { done.has(d) ? done.delete(d) : done.add(d); b.setAttribute('aria-pressed', String(done.has(d))); localStorage.setItem(key, JSON.stringify([...done])); update(); };
    box.appendChild(b);
  }
  update();
})();

// Song previews: one player, a ring fills on the playing row
const audio = new Audio(); audio.preload = 'none'; let current = null;
function setIcon(btn, playing) { btn.querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play');
  btn.setAttribute('aria-label', btn.getAttribute('aria-label').replace(/^(Play|Pause)/, playing ? 'Pause' : 'Play')); }
document.querySelectorAll('.track').forEach(row => {
  row.querySelector('.play').onclick = () => {
    if (current === row && !audio.paused) { audio.pause(); return; }
    if (current !== row) { if (current) { setIcon(current.querySelector('.play'), false); current.querySelector('.ring').style.setProperty('--p', 0); }
      current = row; audio.src = row.dataset.src; }
    audio.play();
  };
});
audio.onplay = () => current && setIcon(current.querySelector('.play'), true);
audio.onpause = () => current && setIcon(current.querySelector('.play'), false);
audio.ontimeupdate = () => current && audio.duration && current.querySelector('.ring').style.setProperty('--p', audio.currentTime / audio.duration * 100);
audio.onended = () => current && current.querySelector('.ring').style.setProperty('--p', 0);

// YouTube loads only when pressed
document.getElementById('ytBtn').onclick = function () {
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=UUzY0B1D-aGcYIlo43ZpuVEw&autoplay=1';
  f.title = 'itmusicman videos'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; this.replaceWith(f);
};

// Tab bar follows the section in view
const tabs = [...document.querySelectorAll('.tabbar a')];
function mark(id) { tabs.forEach(t => t.classList.toggle('on', t.getAttribute('href') === '#' + id)); }
const map = { top: 'top', today: 'top', apps: 'apps', music: 'music', watch: 'music', practice: 'practice', book: 'practice', contact: 'contact' };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && scrollY >= 120) mark(map[e.target.id]); }), { rootMargin: '-45% 0px -50% 0px' });
['today', 'apps', 'music', 'watch', 'practice', 'book', 'contact'].forEach(id => io.observe(document.getElementById(id)));
addEventListener('scroll', () => { if (scrollY < 120) mark('top'); else if (innerHeight + scrollY >= document.body.scrollHeight - 4) mark('contact'); }, { passive: true });
