const { selectedPapers: SELECTED_PAPERS, pillarColors, pillars, domains, members, works } = window.HAII_DATA;
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const getMember = (id) => members.find(m => m.id === id);
    const getMemberWorks = (id) => works.filter(w => w.members.includes(id));
    const getMemberPapers = (id) => SELECTED_PAPERS.filter(p => p.members.includes(id));
    let toastTimer = null;
    function showToast(msg) {
      const el = document.getElementById('toast');
      if (!el) return;
      document.getElementById('toastText').textContent = msg;
      el.classList.remove('hidden');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
    }
    function copyText(text, msg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => {
          const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); showToast(msg);
        });
      }
    }

    
    let activeDrawerId = null;
    function openDrawer(workId) {
      const w = works.find(x => x.id === workId);
      if (!w) return;
      activeDrawerId = workId;
      document.getElementById('drawerPlaceholder').textContent = 'PROJECT · ' + w.id.toUpperCase();
      document.getElementById('drawerMeta').textContent = w.period;
      document.getElementById('drawerTitle').textContent = w.title;
      document.getElementById('drawerLead').textContent = w.teaser;
      document.getElementById('drawerTags').innerHTML =
        w.pillars.map(pid => `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-teal text-white">${pillars.find(p => p.id === pid).label}</span>`).join('') +
        w.domains.map(did => `<span class="px-2.5 py-0.5 rounded-full text-[11px] bg-bone border border-rule text-muted">${domains.find(d => d.id === did).label}</span>`).join('');
      const cw = document.getElementById('drawerContributorsWrap'), cl = document.getElementById('drawerContributors');
      if (w.members.length) {
        cw.classList.remove('hidden');
        cl.innerHTML = w.members.map(mid => {
          const m = getMember(mid);
          return m ? `<button type="button" data-dm="${m.id}" class="px-3 py-1 rounded-full bg-bone border border-rule text-xs font-medium text-ink hover:border-teal hover:text-teal">${esc(m.name)}</button>` : '';
        }).join('');
        cl.querySelectorAll('[data-dm]').forEach(b => b.addEventListener('click', () => { closeDrawer(); openMemberDrawer(b.dataset.dm); }));
      } else cw.classList.add('hidden');
      document.getElementById('drawerOutcomes').innerHTML = w.outcomes.map(o => `<li>${esc(o)}</li>`).join('');
      document.getElementById('drawerLinks').innerHTML = w.links.map(l =>
        `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-bone border border-rule text-ink hover:border-teal hover:text-teal">${esc(l.label)} <i data-lucide="arrow-up-right" class="w-3 h-3"></i></a>`
      ).join('');
      closeMemberDrawer();
      const d = document.getElementById('projectDrawer'); d.classList.remove('hidden'); d.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }
    function renderDataDrivenPeopleSections() {
      const D = window.HAII_DATA;
      if (!D) return;

      const jc = document.getElementById('joinContainer');
      if (jc && D.recruitment) {
        const r = D.recruitment;
        jc.innerHTML = `
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div class="space-y-1.5">
              <p class="text-xs font-mono uppercase tracking-[0.18em] text-subtle">${esc(r.eyebrow)}</p>
              <h2 class="text-ink">${esc(r.title)}</h2>
              <p class="text-sm text-muted max-w-3xl leading-relaxed">${esc(r.description)}</p>
            </div>
            <a href="mailto:${esc(r.email)}" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal text-white text-xs font-medium hover:bg-teal-800 transition-colors shrink-0 self-start md:self-auto">
              <span>Email ${esc(r.email)}</span><i data-lucide="mail" class="w-3.5 h-3.5"></i>
            </a>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 text-sm">
            <div class="lg:col-span-2 rounded-2xl bg-white border border-rule p-6 space-y-3">
              <p class="text-xs font-mono uppercase tracking-wider text-subtle">Application Documents</p>
              <p class="text-xs text-muted">Email Dr Lei Shi to discuss potential research themes with the following attached:</p>
              <ul class="space-y-2 text-xs text-ink list-disc pl-4">${(r.documents || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="rounded-2xl bg-white border border-rule p-6 space-y-4 flex flex-col justify-between">
              <div class="space-y-2">
                <p class="text-xs font-mono uppercase tracking-wider text-subtle">Key Links &amp; Code</p>
                <p class="text-xs text-muted leading-relaxed">Official project listing: <strong class="text-ink font-mono">${esc(r.projectCode)}</strong> (<em>${esc(r.projectTitle)}</em>).</p>
              </div>
              <div class="space-y-2 text-xs">${(r.links || []).map(l => `<a href="${esc(l.url)}" ${l.external?'target="_blank" rel="noopener noreferrer"':''} class="block px-3.5 py-2 rounded-xl bg-bone border border-rule text-ink hover:border-ink/40 transition-colors">${esc(l.label)}</a>`).join('')}</div>
            </div>
          </div>`;
      }

      const cpl = document.getElementById('completedPhdList');
      if (cpl && D.alumni && D.alumni.completedPhd) {
        cpl.innerHTML = D.alumni.completedPhd.map(a => `
          <div class="rounded-xl bg-bone/60 border border-rule p-4">
            <strong class="text-ink">${esc(a.name)}</strong>
            <span class="text-xs font-mono text-subtle ml-1">${esc(a.period)}${a.tag ? ' · ' + esc(a.tag) : ''}</span>
            <p class="text-xs text-muted mt-1">${esc(a.note)}</p>
          </div>`).join('');
      }
      const vfl = document.getElementById('visitingAndFundingList');
      if (vfl && D.alumni) {
        const vsHtml = (D.alumni.formerVisitingScholars || []).map(v => `
          <div class="rounded-xl bg-bone/60 border border-rule p-4">
            <strong class="text-ink">${esc(v.name)}</strong>
            <span class="text-xs font-mono text-subtle ml-1">${esc(v.period)}</span>
            <p class="text-xs text-muted mt-1">${esc(v.note)}</p>
          </div>`).join('');
        const vpItems = (D.alumni.formerVisitingPhd || []).map(v =>
          `<li><strong>${esc(v.name)}</strong> (${v.affiliation ? esc(v.affiliation) + ', ' : ''}${esc(v.period)}) - ${esc(v.note)}</li>`
        ).join('');
        const fsItems = (D.alumni.fundedStudentships || []).map(s =>
          `<li><strong>${esc(s.amount)}</strong> ${esc(s.funder)} (${esc(s.period)}): ${esc(s.topic)}</li>`
        ).join('');
        vfl.innerHTML = vsHtml
          + `<div class="rounded-xl bg-bone/60 border border-rule p-4"><strong class="text-ink">Former Visiting PhD Students (${(D.alumni.formerVisitingPhd || []).length})</strong><ul class="text-xs text-muted mt-1.5 space-y-1 list-disc pl-4">${vpItems}</ul></div>`
          + `<div class="rounded-xl bg-bone/60 border border-rule p-4"><strong class="text-ink">Funded PhD Studentships (${(D.alumni.fundedStudentships || []).length})</strong><ul class="text-xs text-muted mt-1.5 space-y-1 list-disc pl-4">${fsItems}</ul></div>`;
      }

      const cg = document.getElementById('collaboratorsGrid');
      if (cg && D.collaborators) {
        cg.innerHTML = D.collaborators.map(c => `
          <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" class="group rounded-2xl bg-white border border-rule p-5 hover:border-ink/40 transition-colors flex flex-col justify-between">
            <div><h3 class="text-ink font-medium group-hover:underline underline-offset-2">${esc(c.name)}</h3><p class="text-xs text-muted mt-1">${esc(c.affiliation)}</p></div>
            <span class="mt-3 text-xs font-mono text-subtle group-hover:text-ink">Profile ↗</span>
          </a>`).join('');
      }

      const pcc = document.getElementById('pastCohortsContainer');
      if (pcc && D.alumni) {
        const chipList = (title, arr) => `<div><p class="font-mono uppercase tracking-wider text-subtle mb-2.5">${title} (${arr.length})</p><div class="flex flex-wrap gap-2">${arr.map(x => `<span class="px-3 py-1 rounded-full bg-bone border border-rule">${esc(x)}</span>`).join('')}</div></div>`;
        pcc.innerHTML = chipList('MSc Students & Projects', D.alumni.msc || [])
          + chipList('BSc Projects', D.alumni.bsc || [])
          + chipList('Research Interns', D.alumni.interns || []);
      }
    }
    renderDataDrivenPeopleSections();
    if (window.lucide) lucide.createIcons();
    function closeDrawer() {
      activeDrawerId = null;
      const d = document.getElementById('projectDrawer'); d.classList.add('hidden'); d.classList.remove('flex');
    }
    function cycleDrawer(dir) {
      if (!activeDrawerId) return;
      const idx = works.findIndex(w => w.id === activeDrawerId);
      openDrawer(works[(idx + dir + works.length) % works.length].id);
    }
    function openMemberDrawer(memberId) {
      const m = getMember(memberId);
      if (!m) return;
      const color = pillarColors[m.primaryPillar] || '#18181B';
      const av = document.getElementById('memberAvatar');
      const psrc = (window.HAII_DATA.memberPhotos && window.HAII_DATA.memberPhotos[m.id]) || m.photo || '';
      if (psrc) { av.innerHTML = `<img src="${esc(psrc)}" alt="${esc(m.name)}" class="w-full h-full object-cover rounded-full" onerror="this.parentElement.textContent='${esc(m.initials)}';" />`; av.style.backgroundColor = 'transparent'; }
      else { av.textContent = m.initials; av.style.backgroundColor = color; }
      document.getElementById('memberName').textContent = m.name;
      const badge = document.getElementById('memberBadge');
      if (m.isDirector) { badge.textContent = 'Director'; badge.classList.remove('hidden'); } else badge.classList.add('hidden');
      document.getElementById('memberRole').textContent = `${m.role} · ${m.since}`;
      document.getElementById('memberAffil').textContent = m.affiliation;
      const mWorks = getMemberWorks(m.id), mPapers = getMemberPapers(m.id);
      let body = `<p class="text-ink leading-relaxed">${esc(m.bio)}</p>`;
      body += `<div><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-1.5">Research Focus</p><p>${esc(m.focus)}</p></div>`;
      if (m.education) body += `<div><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-2">Education</p><ul class="space-y-1.5 list-disc pl-4">${m.education.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
      if (m.datasets) body += `<div><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-2">Key Datasets &amp; Models</p><ul class="space-y-1.5 list-disc pl-4">${m.datasets.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>`;
      if (m.highlights) body += `<div><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-2">Highlights &amp; Recognition</p><ul class="space-y-1.5 list-disc pl-4">${m.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>`;
      if (mWorks.length) body += `<div><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-2">Connected Projects (${mWorks.length})</p><div class="flex flex-wrap gap-1.5">${mWorks.map(w => `<button type="button" data-mdw="${w.id}" class="px-3 py-1 rounded-full bg-bone border border-rule text-xs font-medium text-ink hover:border-teal hover:text-teal">${esc(w.title)}</button>`).join('')}</div></div>`;
      if (mPapers.length) body += `<div><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-2">Selected Papers (${mPapers.length})</p><ul class="space-y-2">${mPapers.map(p => `<li class="text-xs"><span class="font-mono text-teal mr-1.5">${esc(p.badge)}</span><span class="text-ink">${esc(p.shortTitle)}</span></li>`).join('')}</ul></div>`;
      if (m.email || (m.links && m.links.length)) {
        body += `<div class="pt-4 border-t border-rule flex flex-wrap gap-2 text-xs">`;
        if (m.email) body += `<button type="button" data-mde="${esc(m.email)}" class="px-3 py-1.5 rounded-full bg-teal text-white font-medium hover:bg-teal-800">${esc(m.email)}</button>`;
        (m.links || []).forEach(l => {
          const ext = l.url.startsWith('http');
          body += `<a href="${esc(l.url)}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ''} class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-bone border border-rule text-ink hover:border-teal hover:text-teal">${esc(l.label)} <i data-lucide="arrow-up-right" class="w-3 h-3"></i></a>`;
        });
        body += `</div>`;
      }
      const bEl = document.getElementById('memberDrawerBody'); bEl.innerHTML = body;
      bEl.querySelectorAll('[data-mdw]').forEach(b => b.addEventListener('click', () => { closeMemberDrawer(); openDrawer(b.dataset.mdw); }));
      bEl.querySelectorAll('[data-mde]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.mde, 'Copied: ' + b.dataset.mde)));
      closeDrawer();
      const d = document.getElementById('memberDrawer'); d.classList.remove('hidden'); d.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }
    function closeMemberDrawer() {
      const d = document.getElementById('memberDrawer'); d.classList.add('hidden'); d.classList.remove('flex');
    }
    document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
    document.getElementById('prevProjectBtn').addEventListener('click', () => cycleDrawer(-1));
    document.getElementById('nextProjectBtn').addEventListener('click', () => cycleDrawer(1));
    document.getElementById('projectDrawer').addEventListener('click', e => { if (e.target === e.currentTarget) closeDrawer(); });
    document.getElementById('closeMemberDrawerBtn').addEventListener('click', closeMemberDrawer);
    document.getElementById('memberDrawer').addEventListener('click', e => { if (e.target === e.currentTarget) closeMemberDrawer(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeDrawer(); closeMemberDrawer(); }
      else if (activeDrawerId && e.key === 'ArrowLeft') cycleDrawer(-1);
      else if (activeDrawerId && e.key === 'ArrowRight') cycleDrawer(1);
    });


    // Photo URLs map for current members (add verified URLs or local paths e.g. 'assets/people/lei_shi.jpg')
    const MEMBER_PHOTOS = window.HAII_DATA.memberPhotos;

    function avatarHtml(m, sizeClass = 'w-14 h-14', textClass = 'text-lg', ringColor = null) {
      const c = ringColor || pillarColors[m.primaryPillar] || '#18181B';
      const src = MEMBER_PHOTOS[m.id] || m.photo || '';
      const fallback = `<div class="${sizeClass} rounded-full flex items-center justify-center font-display ${textClass} font-medium shrink-0 border-2 bg-white" style="color:${c};border-color:${c}33;background:${c}12" aria-label="${esc(m.name)} portrait placeholder">${esc(m.initials)}</div>`;
      if (!src) return fallback;
      return `<div class="${sizeClass} rounded-full overflow-hidden shrink-0 border-2 relative" style="border-color:${c}44">
        <img src="${esc(src)}" alt="${esc(m.name)}" class="w-full h-full object-cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
        <div class="w-full h-full items-center justify-center font-display ${textClass} font-medium hidden" style="color:${c};background:${c}12">${esc(m.initials)}</div>
      </div>`;
    }

    const activeMembers = members.filter(m => ['lead','phd','visiting'].includes(m.group));
    const leadMembers = members.filter(m => m.group === 'lead');
    const phdMembers = members.filter(m => m.group === 'phd');
    const raMembers = members.filter(m => m.group === 'visiting');

    let activeTeamFilter = 'all';
    function renderTeam() {
      const tabs = [
        {id:'all', label:`All Current (${activeMembers.length})`},
        {id:'lead', label:`Director & PDRA (${leadMembers.length})`},
        {id:'phd', label:`PhD Researchers (${phdMembers.length})`},
        {id:'visiting', label:`Research Assistant (${raMembers.length})`}
      ];
      const te = document.getElementById('teamFilterTabs');
      te.innerHTML = tabs.map(t => `<button type="button" data-tt="${t.id}" class="px-3.5 py-1.5 rounded-full font-medium transition-colors ${activeTeamFilter===t.id?'bg-teal text-white':'text-muted hover:text-ink'}">${t.label}</button>`).join('');
      te.querySelectorAll('[data-tt]').forEach(b => b.addEventListener('click', () => { activeTeamFilter = b.dataset.tt; renderTeam(); }));
      const sp = document.getElementById('teamSpotlight'), gr = document.getElementById('teamGrid');
      if (activeTeamFilter === 'all' || activeTeamFilter === 'lead') {
        const shi = getMember('shi'), max = getMember('kalameyets');
        sp.innerHTML = `<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article data-om="shi" class="rounded-3xl bg-bone/60 border-2 border-teal/35 p-6 sm:p-8 cursor-pointer hover:border-teal transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-5 mb-4">
                ${avatarHtml(shi, 'w-20 h-20', 'text-2xl', '#18181B')}
                <div>
                  <div class="flex flex-wrap items-center gap-2"><h2 class="font-display text-2xl sm:text-3xl font-medium">${esc(shi.name)}</h2><span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-teal text-white">Director</span></div>
                  <p class="text-xs font-mono text-teal mt-1">Senior Lecturer in Human-Centred AI · Newcastle University</p>
                </div>
              </div>
              <p class="text-sm text-muted leading-relaxed">${esc(shi.bio)}</p>
            </div>
            <div class="mt-5 pt-4 border-t border-rule flex items-center justify-between text-xs"><a href="lei_shi.html" onclick="event.stopPropagation()" class="font-medium text-teal hover:underline">Open full CV page →</a><span class="font-mono text-subtle">${getMemberWorks('shi').length} projects · ${getMemberPapers('shi').length} papers</span></div>
          </article>
          <article data-om="kalameyets" class="rounded-3xl bg-bone/60 border border-rule p-6 sm:p-8 cursor-pointer hover:border-teal transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between gap-3 mb-4">
                <div class="flex items-center gap-5">
                  ${avatarHtml(max, 'w-20 h-20', 'text-2xl', '#18181B')}
                  <div>
                    <h2 class="font-display text-2xl sm:text-3xl font-medium">${esc(max.name)}</h2>
                    <p class="text-xs font-mono text-teal mt-1">Research Associate · CEO, Cyberlytica Ltd</p>
                  </div>
                </div>
                <a href="https://www.kmax.science/" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="text-xs font-mono text-teal hover:underline shrink-0">kmax.science ↗</a>
              </div>
              <p class="text-sm text-muted leading-relaxed">${esc(max.focus)}. Creator of FAMOUS, LLM HR Bias, ARElight, and MKPHOTO2023.</p>
            </div>
            <div class="mt-5 pt-4 border-t border-rule flex items-center justify-between text-xs"><span class="font-mono text-teal">${getMemberWorks('kalameyets').length} projects · ${getMemberPapers('kalameyets').length} papers</span><span class="font-medium text-ink">View bio &amp; datasets →</span></div>
          </article>
        </div>`;
      } else sp.innerHTML = '';
      const rest = activeTeamFilter === 'all' ? activeMembers.filter(m => m.group !== 'lead') : (activeTeamFilter === 'lead' ? [] : activeMembers.filter(m => m.group === activeTeamFilter));
      gr.innerHTML = rest.map(m => {
        const wc = getMemberWorks(m.id).length, pc = getMemberPapers(m.id).length;
        return `<article data-om="${m.id}" class="rounded-2xl bg-bone/50 border border-rule p-5 cursor-pointer hover:border-teal hover:bg-white transition-all flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-4 mb-3.5">
              ${avatarHtml(m, 'w-16 h-16', 'text-xl')}
              <div>
                <h3 class="text-base font-semibold text-ink">${esc(m.name)}</h3>
                <p class="text-[11px] font-mono text-muted mt-0.5">${esc(m.role)} · ${esc(m.since)}</p>
              </div>
            </div>
            <p class="text-xs text-muted leading-relaxed">${esc(m.focus)}</p>
          </div>
          <div class="mt-4 pt-3 border-t border-rule flex items-center justify-between text-[11px]"><span class="font-mono text-teal">${(wc||pc)?`${wc} project${wc===1?'':'s'} · ${pc} paper${pc===1?'':'s'}`:'Ongoing doctoral research'}</span><span class="text-subtle">Profile →</span></div>
        </article>`;
      }).join('');
      document.querySelectorAll('[data-om]').forEach(el => el.addEventListener('click', () => openMemberDrawer(el.dataset.om)));
    }
    renderTeam();
    if (window.lucide) lucide.createIcons();
