// Tools drawer, shared by every page
(() => {
  const body = document.body, drawer = document.getElementById('drawer'), btn = document.getElementById('toolsBtn');
  if (!drawer || !btn) return;
  function setDrawer(open) {
    body.classList.toggle('open', open); drawer.setAttribute('aria-hidden', String(!open)); btn.setAttribute('aria-expanded', String(open));
    drawer.inert = !open; if (open) document.getElementById('closeBtn').focus(); else btn.focus();
  }
  drawer.inert = true;
  btn.onclick = () => setDrawer(true);
  document.getElementById('closeBtn').onclick = () => setDrawer(false);
  document.getElementById('scrim').onclick = () => setDrawer(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) setDrawer(false); });
  drawer.querySelectorAll('[data-close]').forEach(a => a.addEventListener('click', () => setDrawer(false)));
})();
function dayNumber(d = new Date()) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
// Header gets its glass background once the page scrolls; active tab is announced to screen readers.
(() => {
  const bar = document.getElementById('topbar'); if (!bar) return;
  const f = () => bar.classList.toggle('scrolled', scrollY > 8); addEventListener('scroll', f, { passive: true }); f();
  const sync = () => document.querySelectorAll('.tabbar a').forEach(a => a.classList.contains('on') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  new MutationObserver(sync).observe(document.querySelector('.tabbar'), { subtree: true, attributes: true, attributeFilter: ['class'] }); sync();
})();
