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
      const av = document.getElementById('memberAvatar'); av.textContent = m.initials; av.style.backgroundColor = color;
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


    let selPillar = null, selDomain = null, atlasMode = 'flow', hoverPillar = null, hoverDomain = null, hoverWorkId = null;
    function updateAtlasPreview() {
      const txt = document.getElementById('atlasPreviewText'), pills = document.getElementById('atlasPreviewPills');
      const hp = hoverPillar || selPillar, hd = hoverDomain || selDomain;
      if (hoverWorkId) {
        const w = works.find(x => x.id === hoverWorkId);
        if (w) { txt.innerHTML = `<span class="font-medium text-ink">${esc(w.title)}</span>`; pills.innerHTML = `<button type="button" id="apOpen" class="px-2.5 py-1 rounded-full bg-teal text-white font-medium">Open details</button>`; document.getElementById('apOpen').addEventListener('click', () => openDrawer(w.id)); return; }
      }
      const matched = works.filter(w => (!hp || w.pillars.includes(hp)) && (!hd || w.domains.includes(hd)));
      if (!hp && !hd) { txt.textContent = `Showing all ${works.length} lab projects across 4 research pillars and 6 application domains.`; pills.innerHTML = ''; return; }
      txt.innerHTML = `<span class="font-medium text-ink">${hp?pillars.find(p=>p.id===hp).label:'All Pillars'} × ${hd?domains.find(d=>d.id===hd).label:'All Domains'}</span> <span class="text-teal font-mono ml-1">(${matched.length})</span>`;
      pills.innerHTML = matched.slice(0,5).map(w => `<button type="button" data-apw="${w.id}" class="px-2.5 py-1 rounded-full bg-bone border border-rule text-ink hover:border-teal truncate max-w-[180px]">${esc(w.title.split(':')[0])}</button>`).join('');
      pills.querySelectorAll('[data-apw]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.apw)));
    }
    function renderFlowGraph() {
      const svg = document.getElementById('atlasFlowSvg');
      const W = 1000, H = 480, lx = 16, lw = 258, lh = 66, rx = W-16-238, rw = 238, rh = 48, x1 = lx+lw, x2 = rx, cp = (x2-x1)*0.48;
      const pPos = {}, dPos = {};
      pillars.forEach((p, i) => { const cy = 24 + i*((H-48)/pillars.length) + (H-48)/(2*pillars.length); pPos[p.id] = { cy, y: cy-lh/2, count: works.filter(w => w.pillars.includes(p.id)).length }; });
      domains.forEach((d, i) => { const cy = 24 + i*((H-48)/domains.length) + (H-48)/(2*domains.length); dPos[d.id] = { cy, y: cy-rh/2, count: works.filter(w => w.domains.includes(d.id)).length }; });
      const ap = hoverPillar || selPillar, ad = hoverDomain || selDomain, hf = Boolean(ap || ad);
      let rib = '';
      pillars.forEach((p, pi) => domains.forEach((d, di) => {
        const cnt = works.filter(w => w.pillars.includes(p.id) && w.domains.includes(d.id)).length;
        if (!cnt) return;
        const sy = pPos[p.id].cy + (di-2.5)*4.5, ty = dPos[d.id].cy + (pi-1.5)*5.5, ok = (!ap||ap===p.id)&&(!ad||ad===d.id);
        rib += `<path class="atlas-ribbon" d="M ${x1} ${sy} C ${x1+cp} ${sy}, ${x2-cp} ${ty}, ${x2} ${ty}" stroke="${pillarColors[p.id]}" stroke-width="${cnt*4+2}" stroke-opacity="${hf?(ok?0.8:0.06):0.24}" data-fp="${p.id}" data-fd="${d.id}"></path>`;
      }));
      const pn = pillars.map(p => {
        const pos = pPos[p.id], c = pillarColors[p.id], s = selPillar===p.id, a = s||hoverPillar===p.id, conn = ad && works.some(w => w.pillars.includes(p.id)&&w.domains.includes(ad));
        return `<g class="atlas-node" data-np="${p.id}" style="opacity:${hf&&!a&&!conn?0.35:1}"><rect x="${lx}" y="${pos.y}" width="${lw}" height="${lh}" rx="16" fill="${s?c:'#FBFBF9'}" stroke="${a?c:'#E4E2DC'}" stroke-width="${a?1.8:1}"></rect><rect x="${lx+10}" y="${pos.y+18}" width="4" height="${lh-36}" rx="2" fill="${s?'#fff':c}"></rect><text x="${lx+26}" y="${pos.y+27}" font-family="JetBrains Mono, monospace" font-size="10.5" fill="${s?'rgba(255,255,255,0.85)':'#6B6E70'}">PILLAR ${p.num}</text><text x="${lx+26}" y="${pos.y+46}" font-family="Inter, sans-serif" font-size="12.5" font-weight="600" fill="${s?'#fff':'#18181B'}">${esc(p.label)}</text><rect x="${lx+lw-40}" y="${pos.y+22}" width="28" height="22" rx="11" fill="${s?'rgba(255,255,255,0.2)':'#FFFFFF'}"></rect><text x="${lx+lw-26}" y="${pos.y+37}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${s?'#fff':c}">${pos.count}</text></g>`;
      }).join('');
      const dn = domains.map(d => {
        const pos = dPos[d.id], s = selDomain===d.id, a = s||hoverDomain===d.id, conn = ap && works.some(w => w.domains.includes(d.id)&&w.pillars.includes(ap));
        return `<g class="atlas-node" data-nd="${d.id}" style="opacity:${hf&&!a&&!conn?0.35:1}"><rect x="${rx}" y="${pos.y}" width="${rw}" height="${rh}" rx="14" fill="${s?'#18181B':'#FBFBF9'}" stroke="${a?'#18181B':'#E4E2DC'}" stroke-width="${a?1.8:1}"></rect><rect x="${rx+12}" y="${pos.y+13}" width="26" height="22" rx="11" fill="${s?'rgba(255,255,255,0.2)':'#FFFFFF'}"></rect><text x="${rx+25}" y="${pos.y+28}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${s?'#fff':'#18181B'}">${pos.count}</text><text x="${rx+48}" y="${pos.y+28}" font-family="Inter, sans-serif" font-size="12.5" font-weight="600" fill="${s?'#fff':'#18181B'}">${esc(d.label)}</text></g>`;
      }).join('');
      svg.innerHTML = `<text x="${lx+4}" y="18" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1.6" fill="#6B6E70">RESEARCH PILLARS</text><text x="${rx+rw-4}" y="18" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1.6" fill="#6B6E70">APPLICATION DOMAINS</text>` + rib + pn + dn;
      svg.querySelectorAll('[data-np]').forEach(el => { const id = el.getAttribute('data-np'); el.addEventListener('mouseenter', () => { hoverPillar = id; hoverDomain = null; renderFlowGraph(); updateAtlasPreview(); }); el.addEventListener('mouseleave', () => { hoverPillar = null; renderFlowGraph(); updateAtlasPreview(); }); el.addEventListener('click', () => { selPillar = selPillar===id?null:id; hoverPillar = null; renderAtlasAndWorks(); }); });
      svg.querySelectorAll('[data-nd]').forEach(el => { const id = el.getAttribute('data-nd'); el.addEventListener('mouseenter', () => { hoverDomain = id; hoverPillar = null; renderFlowGraph(); updateAtlasPreview(); }); el.addEventListener('mouseleave', () => { hoverDomain = null; renderFlowGraph(); updateAtlasPreview(); }); el.addEventListener('click', () => { selDomain = selDomain===id?null:id; hoverDomain = null; renderAtlasAndWorks(); }); });
      svg.querySelectorAll('[data-fp]').forEach(el => { const p = el.getAttribute('data-fp'), d = el.getAttribute('data-fd'); el.addEventListener('mouseenter', () => { hoverPillar = p; hoverDomain = d; renderFlowGraph(); updateAtlasPreview(); }); el.addEventListener('mouseleave', () => { hoverPillar = null; hoverDomain = null; renderFlowGraph(); updateAtlasPreview(); }); el.addEventListener('click', () => { if (selPillar===p&&selDomain===d) { selPillar=null; selDomain=null; } else { selPillar=p; selDomain=d; } hoverPillar=null; hoverDomain=null; renderAtlasAndWorks(); }); });
    }
    function renderMatrix() {
      const head = document.getElementById('matrixHead'), body = document.getElementById('matrixBody');
      head.innerHTML = `<tr><th class="text-left p-2 text-[11px] font-mono text-subtle">Pillar \ Domain</th>${domains.map(d => `<th class="p-2 ${selDomain&&selDomain!==d.id?'matrix-axis-dim':''}"><button type="button" data-dom="${d.id}" class="text-xs font-medium px-2.5 py-1 rounded-full ${selDomain===d.id?'bg-teal text-white':'text-muted hover:bg-bone'}">${d.label}</button></th>`).join('')}</tr>`;
      body.innerHTML = pillars.map(p => {
        const c = pillarColors[p.id];
        return `<tr><th class="text-left pr-2 ${selPillar&&selPillar!==p.id?'matrix-axis-dim':''}"><button type="button" data-pil="${p.id}" class="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium ${selPillar===p.id?'bg-teal text-white':'hover:bg-bone text-ink'}"><span class="w-2.5 h-2.5 rounded-full" style="background:${selPillar===p.id?'#fff':c}"></span>${p.num}. ${p.label}</button></th>${domains.map(d => {
          const m = works.filter(w => w.pillars.includes(p.id) && w.domains.includes(d.id));
          return `<td class="p-0.5"><div ${m.length?`data-cp="${p.id}" data-cd="${d.id}"`:''} class="h-14 rounded-xl border flex items-center justify-center flex-wrap gap-1.5 px-2 ${m.length?'bg-bone/60 border-rule cursor-pointer hover:border-teal':'border-rule/40'}">${m.length?m.map(w=>`<button type="button" data-dw="${w.id}" class="atlas-dot w-3 h-3 rounded-full" style="background:${c}"></button>`).join(''):'<span class="text-rule">·</span>'}</div></td>`;
        }).join('')}</tr>`;
      }).join('');
      head.querySelectorAll('[data-dom]').forEach(b => b.addEventListener('click', () => { selDomain = selDomain===b.dataset.dom?null:b.dataset.dom; renderAtlasAndWorks(); }));
      body.querySelectorAll('[data-pil]').forEach(b => b.addEventListener('click', () => { selPillar = selPillar===b.dataset.pil?null:b.dataset.pil; renderAtlasAndWorks(); }));
      body.querySelectorAll('[data-cp]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('[data-dw]')) return; const cp=el.dataset.cp, cd=el.dataset.cd; if(selPillar===cp&&selDomain===cd){selPillar=null;selDomain=null;}else{selPillar=cp;selDomain=cd;} renderAtlasAndWorks(); }));
      body.querySelectorAll('[data-dw]').forEach(d => { d.addEventListener('mouseenter', () => { hoverWorkId = d.dataset.dw; updateAtlasPreview(); }); d.addEventListener('mouseleave', () => { hoverWorkId = null; updateAtlasPreview(); }); d.addEventListener('click', e => { e.stopPropagation(); openDrawer(d.dataset.dw); }); });
    }
    function renderAtlas() {
      const fw = document.getElementById('flowContainer'), mw = document.getElementById('matrixContainer');
      const fb = document.getElementById('modeFlowBtn'), mb = document.getElementById('modeMatrixBtn');
      if (atlasMode === 'flow') { fw.classList.remove('hidden'); mw.classList.add('hidden'); fb.className='px-4 py-1.5 rounded-full font-medium bg-teal text-white'; mb.className='px-4 py-1.5 rounded-full font-medium text-muted hover:text-ink'; renderFlowGraph(); }
      else { fw.classList.add('hidden'); mw.classList.remove('hidden'); mb.className='px-4 py-1.5 rounded-full font-medium bg-teal text-white'; fb.className='px-4 py-1.5 rounded-full font-medium text-muted hover:text-ink'; renderMatrix(); }
      updateAtlasPreview();
    }
    function renderWorks() {
      const list = works.filter(w => (!selPillar||w.pillars.includes(selPillar)) && (!selDomain||w.domains.includes(selDomain)));
      const el = document.getElementById('worksGrid');
      el.innerHTML = list.map(w => `
        <article data-ow="${w.id}" class="work-card rounded-2xl bg-white border border-rule p-6 cursor-pointer flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3"><span class="text-[11px] font-mono text-teal">${esc(w.period)}</span><span class="w-2.5 h-2.5 rounded-full" style="background:${pillarColors[w.pillars[0]]}"></span></div>
            <h3 class="font-display text-2xl font-medium text-ink leading-snug mb-2">${esc(w.title)}</h3>
            <p class="text-sm text-muted leading-relaxed">${esc(w.teaser)}</p>
          </div>
          <div class="mt-5 pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-1.5">${w.members.map(mid => { const m=getMember(mid); return m?`<button type="button" data-wm="${m.id}" class="px-2 py-0.5 rounded-full bg-bone border border-rule text-[11px] text-ink hover:border-teal">${esc(m.short)}</button>`:''; }).join('')}</div>
            <span class="text-xs font-medium text-teal">Details →</span>
          </div>
        </article>`).join('');
      el.querySelectorAll('[data-ow]').forEach(c => c.addEventListener('click', e => { if (e.target.closest('[data-wm]')) return; openDrawer(c.dataset.ow); }));
      el.querySelectorAll('[data-wm]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); openMemberDrawer(b.dataset.wm); }));
    }
    function renderAtlasAndWorks() {
      renderAtlas();
      const ch = document.getElementById('activeChips'), rb = document.getElementById('resetAllBtn');
      const items = [];
      if (selPillar) items.push(`<button type="button" data-rm="p" class="px-3 py-1 rounded-full bg-teal text-white font-medium">${pillars.find(x=>x.id===selPillar).label} ×</button>`);
      if (selDomain) items.push(`<button type="button" data-rm="d" class="px-3 py-1 rounded-full bg-white border border-teal text-teal font-medium">${domains.find(x=>x.id===selDomain).label} ×</button>`);
      ch.innerHTML = items.length ? items.join('') : `<span class="text-subtle">Showing all ${works.length} projects.</span>`;
      rb.classList.toggle('hidden', !items.length);
      ch.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { if(b.dataset.rm==='p') selPillar=null; else selDomain=null; renderAtlasAndWorks(); }));
      renderWorks();
    }
    function renderSelectedPapers() {
      const el = document.getElementById('selectedPapersList');
      el.innerHTML = SELECTED_PAPERS.map((p, idx) => `
        <li id="paper-${p.id}" class="py-5 flex flex-col gap-2 transition-colors rounded-lg">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-mono text-subtle w-6">${String(idx+1).padStart(2,'0')}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-teal/10 text-teal font-medium">${esc(p.badge)}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-bone border border-rule text-muted">${esc(p.tier)}</span>
            </div>
            <div class="flex items-center gap-3 text-xs">
              ${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" class="link-clean inline-flex items-center gap-1">Link <i data-lucide="arrow-up-right" class="w-3 h-3"></i></a>`:''}
              <button type="button" data-cp="${idx}" class="text-subtle hover:text-teal font-medium">Copy</button>
            </div>
          </div>
          <p class="text-sm text-ink leading-relaxed sm:pl-8">${esc(p.text)}</p>
          <div class="flex flex-wrap items-center gap-1.5 sm:pl-8">
            <span class="text-[11px] font-mono text-subtle mr-1">Lab authors:</span>
            ${p.members.map(mid => { const m=getMember(mid); return m?`<button type="button" data-pm="${m.id}" class="px-2 py-0.5 rounded-full bg-bone border border-rule text-[11px] text-ink hover:border-teal">${esc(m.short)}</button>`:''; }).join('')}
          </div>
        </li>`).join('');
      el.querySelectorAll('[data-cp]').forEach(b => b.addEventListener('click', () => copyText(SELECTED_PAPERS[Number(b.dataset.cp)].text, 'Citation copied')));
      el.querySelectorAll('[data-pm]').forEach(b => b.addEventListener('click', () => openMemberDrawer(b.dataset.pm)));
    }
    function jumpToPaper(pid) {
      const el = document.getElementById('paper-' + pid);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('paper-flash'); void el.offsetWidth; el.classList.add('paper-flash');
    }
    document.getElementById('resetAllBtn').addEventListener('click', () => { selPillar=null; selDomain=null; renderAtlasAndWorks(); });
    document.querySelectorAll('[data-atlas-mode]').forEach(b => b.addEventListener('click', () => { atlasMode=b.dataset.atlasMode; renderAtlas(); }));
    renderAtlasAndWorks(); renderSelectedPapers();
    if (window.lucide) lucide.createIcons();
