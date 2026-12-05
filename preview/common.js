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
