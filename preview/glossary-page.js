  const TINT = { foundations: '#0a84ff', vocalTechnique: '#ff4f9a', dynamics: '#ff7a59', expression: '#8e6cff', tempo: '#ffb547', rhythm: '#30d158', harmony: '#40c8e0', melody: '#ff4f9a', form: '#8e6cff', general: '#a1a1aa' };
  loadGlossary().then(({ all, byId }) => {
    const list = document.getElementById('list'), q = document.getElementById('q'), chips = document.getElementById('chips'), count = document.getElementById('count');
    q.placeholder = 'Search ' + all.length + ' terms';
    let cat = '';
    chips.innerHTML = [['', 'All'], ...Object.entries(CATS)].map(([k, v]) => '<button data-k="' + k + '" aria-pressed="' + (k === '') + '">' + v + '</button>').join('');
    chips.onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.k;
      chips.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); };
    function render() {
      const s = q.value.trim().toLowerCase();
      const hits = all.filter(t => (!cat || t.category === cat) && (!s || [t.term, t.definition, ...t.aliases].join(' ').toLowerCase().includes(s)))
                      .sort((a, b) => a.term.localeCompare(b.term));
      list.innerHTML = hits.map(t => cardHTML(t, byId, '').replace('class="term card"', 'class="term card" style="--tint:' + TINT[t.category] + '"')).join('');
      count.textContent = hits.length + (hits.length === 1 ? ' term' : ' terms');
    }
    q.oninput = render; render(); wireHear(list, byId);
    if (location.hash) setTimeout(() => byHash()?.scrollIntoView(), 50);
    addEventListener('hashchange', () => { q.value = ''; cat = ''; chips.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', String(i === 0))); render(); byHash()?.scrollIntoView(); });
  });
