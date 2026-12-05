// Contact form. Messages go to tee@teetimemusic.com through a form service, so the address never appears on the page.
// FORM_KEY comes from the form service (owner signs up with tee@teetimemusic.com). Until it is set, the form explains that.
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const FORM_KEY = '';
(() => {
  const f = document.getElementById('contactForm'); if (!f) return;
  const status = document.getElementById('cf-status'), send = document.getElementById('cf-send');
  const say = (t, cls) => { status.textContent = t; status.className = 'status ' + (cls || ''); };
  f.addEventListener('submit', async e => {
    e.preventDefault();
    let first = null;
    f.querySelectorAll('[required]').forEach(el => { const bad = !el.checkValidity(); el.setAttribute('aria-invalid', String(bad)); if (bad && !first) first = el; });
    if (first) { say('Please fill in ' + f.querySelector(`label[for="${first.id}"]`).textContent.toLowerCase() + '.', 'err'); first.focus(); return; }
    if (f.botcheck.value) return; // a bot filled the hidden field
    if (!FORM_KEY) { say('The form isn’t switched on yet. Please try again soon.', 'err'); return; }
    send.disabled = true; say('Sending…');
    try {
      const data = { access_key: FORM_KEY, subject: 'TeeTimeMusic: ' + f.topic.value, from_name: 'teetimemusic.com',
        name: f.name.value.trim(), email: f.email.value.trim(), topic: f.topic.value, message: f.message.value.trim(), botcheck: '' };
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.success !== false) { f.reset(); say('Thanks! Your message is on its way. Tee will reply to the email you gave.', 'ok'); }
      else say('Sorry, that didn’t send. Please try again in a minute.', 'err');
    } catch { say('Sorry, that didn’t send. Check your connection and try again.', 'err'); }
    send.disabled = false;
  });
  f.querySelectorAll('[required]').forEach(el => el.addEventListener('input', () => el.removeAttribute('aria-invalid')));
})();
