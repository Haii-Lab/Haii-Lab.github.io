const TEACHING_MODULES = window.HAII_DATA.modules;
    const openMods = new Set(['csc8611']);
    const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    function card(m, feat) {
      const open = openMods.has(m.id);
      return `<article class="rounded-2xl border border-rule bg-bone/60 p-6 sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3"><span class="text-xs font-mono text-teal font-medium">${esc(m.code)} · ${esc(m.institution)} · ${esc(m.level)}</span><span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium ${feat?'bg-teal text-white':'bg-white border border-rule text-muted'}">${feat?'Current Module':'Durham Module'}</span></div>
        <h3 class="font-display ${feat?'text-2xl sm:text-3xl':'text-xl sm:text-2xl'} font-medium text-ink mb-1">${esc(m.title)}</h3>
        <p class="text-[11px] font-mono text-subtle mb-2.5">${esc(m.lead)}</p>
        <p class="text-sm text-muted leading-relaxed">${esc(m.summary)}</p>
        ${open ? `<div class="mt-5 pt-5 border-t border-rule grid grid-cols-1 ${feat?'lg:grid-cols-12':''} gap-5">
          <div class="${feat?'lg:col-span-5':''}"><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-2">Key Topics</p><div class="flex flex-wrap gap-1.5">${m.topics.map(t=>`<span class="px-2.5 py-1 rounded-full bg-white border border-rule text-xs text-ink">${esc(t)}</span>`).join('')}</div></div>
          <div class="${feat?'lg:col-span-7':''}"><p class="text-[11px] font-mono uppercase tracking-wider text-teal mb-2">Expected Learning Outcomes</p><ul class="list-disc pl-4 space-y-1 text-sm text-muted">${m.outcomes.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>
        </div>` : ''}
        <button type="button" data-tm="${m.id}" class="mt-5 inline-flex items-center gap-1 text-xs font-medium text-ink hover:text-teal"><span>${open?'Hide syllabus details':'View key topics & outcomes'}</span><i data-lucide="${open?'chevron-up':'chevron-down'}" class="w-3.5 h-3.5"></i></button>
      </article>`;
    }
    function render() {
      document.getElementById('teachingCurrent').innerHTML = TEACHING_MODULES.filter(m=>m.status==='current').map(m=>card(m,true)).join('');
      document.getElementById('teachingPast').innerHTML = TEACHING_MODULES.filter(m=>m.status==='past').map(m=>card(m,false)).join('');
      document.querySelectorAll('[data-tm]').forEach(b => b.addEventListener('click', () => { const id=b.dataset.tm; if(openMods.has(id)) openMods.delete(id); else openMods.add(id); render(); if(window.lucide) lucide.createIcons(); }));
    }
    render();
    
    function renderTrainingProgrammes() {
      const el = document.getElementById('trainingProgrammesGrid');
      if (!el || !window.HAII_DATA || !window.HAII_DATA.trainingProgrammes) return;
      el.innerHTML = window.HAII_DATA.trainingProgrammes.map(p => `
        <article class="rounded-2xl bg-bone border border-rule p-6 sm:p-7 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-mono text-subtle">${esc(p.period)} · ${esc(p.institution)}</span>
            <span class="px-2.5 py-0.5 rounded-full bg-white border border-rule text-xs font-mono text-ink">${esc(p.status)}</span>
          </div>
          <h3 class="text-ink">${esc(p.title)}</h3>
          <p class="text-sm text-muted leading-relaxed">${esc(p.summary)}</p>
          <div class="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span class="text-subtle">Programme Lead: <strong class="text-ink">${esc(p.lead)}</strong></span>
            <div class="flex flex-wrap gap-2">
              ${(p.links || []).map(l => `<a href="${esc(l.url)}" ${l.external?'target="_blank" rel="noopener noreferrer"':''} class="px-3.5 py-1.5 rounded-full bg-white border border-rule text-ink hover:border-ink/40 transition-colors">${esc(l.label)}</a>`).join('')}
            </div>
          </div>
        </article>`).join('');
    }
    renderTrainingProgrammes();
    if (window.lucide) lucide.createIcons();
