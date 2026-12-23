const ALL_PUBS = window.HAII_DATA.publications;
    const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    function copyText(text, msg) {
      const done = () => {
        const t = document.getElementById('toast'), tt = document.getElementById('toastText');
        if (!t || !tt) return;
        tt.textContent = msg; t.classList.remove('hidden');
        clearTimeout(window.__tt); window.__tt = setTimeout(() => t.classList.add('hidden'), 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
      else { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch(e) {} ta.remove(); done(); }
    }

    const state = { q: '', cat: '', tier: '', topic: '', author: '', year: '', sort: 'newest' };

    // Counts
    const catCounts = new Map(), catLabels = new Map(), tierCounts = new Map(), topicCounts = new Map(), authorCounts = new Map(), yearCounts = new Map();
    ALL_PUBS.forEach(p => {
      catCounts.set(p.cat, (catCounts.get(p.cat) || 0) + 1);
      catLabels.set(p.cat, p.catLabel);
      (p.tierTags || []).forEach(t => tierCounts.set(t, (tierCounts.get(t) || 0) + 1));
      (p.topics || []).forEach(t => topicCounts.set(t, (topicCounts.get(t) || 0) + 1));
      (p.authors || []).forEach(a => authorCounts.set(a, (authorCounts.get(a) || 0) + 1));
      if (p.year) yearCounts.set(p.year, (yearCounts.get(p.year) || 0) + 1);
    });

    // Stats strip
    const statItems = [
      ['Total Entries', ALL_PUBS.length],
      ['Conferences', catCounts.get('conferences') || 0],
      ['Journals', catCounts.get('journals') || 0],
      ['Workshops', catCounts.get('workshops') || 0],
      ['Policy & Reports', (catCounts.get('policy_briefings') || 0) + (catCounts.get('technical_reports') || 0) + (catCounts.get('datasets') || 0)],
    ];
    document.getElementById('pubStatsStrip').innerHTML = statItems.map(([k, v]) => `
      <div class="rounded-2xl bg-white border border-rule px-5 py-4">
        <div class="font-display text-2xl sm:text-3xl font-medium text-ink">${esc(v)}</div>
        <div class="text-[11px] font-mono uppercase tracking-wider text-subtle mt-0.5">${esc(k)}</div>
      </div>`).join('');

    // Populate dropdowns
    const sortedAuthors = Array.from(authorCounts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    document.getElementById('pubAuthorSelect').innerHTML = '<option value="">All Authors (' + sortedAuthors.length + ')</option>' +
      sortedAuthors.map(([a, c]) => `<option value="${esc(a)}">${esc(a)} (${c})</option>`).join('');

    const sortedYears = Array.from(yearCounts.entries()).sort((a, b) => Number(b[0]) - Number(a[0]));
    document.getElementById('pubYearSelect').innerHTML = '<option value="">All Years</option>' +
      sortedYears.map(([y, c]) => `<option value="${esc(y)}">${esc(y)} (${c})</option>`).join('');

    const catOrder = ['conferences','journals','workshops','policy_briefings','datasets','technical_reports','media_coverage','thesis'];
    const pillCls = (active) => active
      ? 'px-3 py-1.5 rounded-full text-xs font-medium bg-teal text-white border border-teal transition-colors'
      : 'px-3 py-1.5 rounded-full text-xs font-medium bg-bone/70 text-muted border border-rule hover:border-teal hover:text-ink transition-colors';

    function renderFilterBars() {
      document.getElementById('pubCatFilters').innerHTML =
        `<button type="button" data-cat="" class="${pillCls(state.cat === '')}">All (${ALL_PUBS.length})</button>` +
        catOrder.filter(k => catCounts.has(k)).map(k =>
          `<button type="button" data-cat="${esc(k)}" class="${pillCls(state.cat === k)}">${esc(catLabels.get(k))} (${catCounts.get(k)})</button>`
        ).join('');

      const sortedTopics = Array.from(topicCounts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      document.getElementById('pubTopicFilters').innerHTML =
        `<button type="button" data-topic="" class="${pillCls(state.topic === '')}">All Topics</button>` +
        sortedTopics.map(([t, c]) =>
          `<button type="button" data-topic="${esc(t)}" class="${pillCls(state.topic === t)}">${esc(t)} (${c})</button>`
        ).join('');

      const topAuthors = sortedAuthors.filter(([a]) => a !== 'L. Shi').slice(0, 12);
      document.getElementById('pubAuthorChips').innerHTML =
        `<button type="button" data-author="" class="${pillCls(state.author === '')}">All Authors</button>` +
        topAuthors.map(([a, c]) =>
          `<button type="button" data-author="${esc(a)}" class="${pillCls(state.author === a)}">${esc(a)} (${c})</button>`
        ).join('');

      document.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { state.cat = b.dataset.cat; render(); }));
      document.querySelectorAll('[data-topic]').forEach(b => b.addEventListener('click', () => { state.topic = (!b.dataset.topic || state.topic === b.dataset.topic) ? '' : b.dataset.topic; render(); }));
      document.querySelectorAll('[data-author]').forEach(b => b.addEventListener('click', () => { state.author = (!b.dataset.author || state.author === b.dataset.author) ? '' : b.dataset.author; document.getElementById('pubAuthorSelect').value = state.author; render(); }));
    }

    function getFiltered() {
      const q = state.q.trim().toLowerCase();
      const list = ALL_PUBS.filter(p => {
        if (state.cat && p.cat !== state.cat) return false;
        
        if (state.topic && !(p.topics || []).includes(state.topic)) return false;
        if (state.author && !(p.authors || []).includes(state.author)) return false;
        if (state.year && p.year !== state.year) return false;
        if (q) {
          const hay = (p.text + ' ' + p.catLabel + ' ' + (p.topics || []).join(' ') + ' ' + (p.tierTags || []).join(' ') + ' ' + (p.authors || []).join(' ')).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (state.sort === 'newest') list.sort((a, b) => (b.yearNum - a.yearNum) || (a.n - b.n));
      else if (state.sort === 'oldest') list.sort((a, b) => (a.yearNum - b.yearNum) || (b.n - a.n));
      else list.sort((a, b) => (a.catOrder - b.catOrder) || (b.yearNum - a.yearNum) || (a.n - b.n));
      return list;
    }

    function renderActiveChips() {
      const active = [];
      if (state.cat) active.push(['Category: ' + catLabels.get(state.cat), () => { state.cat = ''; }]);
      
      if (state.topic) active.push(['Topic: ' + state.topic, () => { state.topic = ''; }]);
      if (state.author) active.push(['Author: ' + state.author, () => { state.author = ''; document.getElementById('pubAuthorSelect').value = ''; }]);
      if (state.year) active.push(['Year: ' + state.year, () => { state.year = ''; document.getElementById('pubYearSelect').value = ''; }]);
      if (state.q.trim()) active.push(['Search: "' + state.q.trim() + '"', () => { state.q = ''; document.getElementById('pubSearchInput').value = ''; }]);

      const wrap = document.getElementById('pubActiveFilters');
      wrap.innerHTML = active.map(([label], i) =>
        `<button type="button" data-rm="${i}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal/10 text-teal text-xs font-medium hover:bg-teal/20"><span>${esc(label)}</span><span>×</span></button>`
      ).join('');
      wrap.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { active[Number(b.dataset.rm)][1](); render(); }));
      document.getElementById('pubResetBtn').classList.toggle('hidden', active.length === 0);
    }

    function render() {
      renderFilterBars();
      renderActiveChips();
      const items = getFiltered();
      document.getElementById('pubResultCount').textContent = `Showing ${items.length} of ${ALL_PUBS.length} publications`;
      document.getElementById('pubEmptyState').classList.toggle('hidden', items.length > 0);
      const listEl = document.getElementById('pubList');
      listEl.innerHTML = items.map(p => `
        <article class="rounded-2xl bg-white border border-rule p-5 sm:p-6 hover:border-teal/60 transition-colors">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
              <span class="px-2 py-0.5 rounded-full bg-bone border border-rule text-ink font-medium">${esc(p.year || 'n.d.')}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-teal/10 text-teal font-medium">${esc(p.catLabel)}</span>
              ${(p.tierTags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">${esc(t)}</span>`).join('')}
              ${(p.topics || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-bone text-muted border border-rule">${esc(t)}</span>`).join('')}
            </div>
            <div class="flex items-center gap-3 text-xs shrink-0">
              ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" class="text-teal font-medium hover:underline">Link ↗</a>` : ''}
              <button type="button" data-copy-n="${p.n}" class="text-subtle hover:text-teal transition-colors">Copy</button>
            </div>
          </div>
          <h3 class="font-display text-lg sm:text-xl font-medium text-ink leading-snug">${esc(p.title)}</h3>
          ${p.venue ? `<p class="text-xs sm:text-sm text-muted mt-1 leading-relaxed">${esc(p.venue)}</p>` : ''}
          ${(p.authors && p.authors.length) ? `<div class="mt-3 flex flex-wrap items-center gap-1.5">${p.authors.map(a => `<button type="button" data-card-author="${esc(a)}" class="px-2 py-0.5 rounded-md text-[11px] border transition-colors ${state.author === a ? 'bg-teal text-white border-teal' : (a === 'L. Shi' ? 'bg-teal/5 text-teal border-teal/20 hover:border-teal' : 'bg-bone/70 text-muted border-rule hover:border-teal hover:text-ink')}">${esc(a)}</button>`).join('')}</div>` : ''}
        </article>`).join('');

      listEl.querySelectorAll('[data-copy-n]').forEach(b => b.addEventListener('click', () => {
        const pub = ALL_PUBS.find(x => String(x.n) === b.dataset.copyN);
        if (pub) copyText(pub.text, 'Citation copied');
      }));
      listEl.querySelectorAll('[data-card-author]').forEach(b => b.addEventListener('click', () => {
        state.author = state.author === b.dataset.cardAuthor ? '' : b.dataset.cardAuthor;
        document.getElementById('pubAuthorSelect').value = state.author;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
      if (window.lucide) lucide.createIcons();
    }

    document.getElementById('pubSearchInput').addEventListener('input', e => { state.q = e.target.value; render(); });
    document.getElementById('pubAuthorSelect').addEventListener('change', e => { state.author = e.target.value; render(); });
    document.getElementById('pubYearSelect').addEventListener('change', e => { state.year = e.target.value; render(); });
    document.getElementById('pubSortSelect').addEventListener('change', e => { state.sort = e.target.value; render(); });
    document.getElementById('pubResetBtn').addEventListener('click', () => {
      state.q = ''; state.cat = ''; state.tier = ''; state.topic = ''; state.author = ''; state.year = '';
      document.getElementById('pubSearchInput').value = '';
      document.getElementById('pubAuthorSelect').value = '';
      document.getElementById('pubYearSelect').value = '';
      render();
    });

    render();
