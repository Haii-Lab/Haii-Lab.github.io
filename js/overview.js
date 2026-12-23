function initCanvas() {
      const c = document.getElementById('constellation'); if (!c) return;
      const ctx = c.getContext('2d'); let w, h, nodes = [], ptr = { x:-999, y:-999 };
      function resize() { w = c.width = c.offsetWidth; h = c.height = c.offsetHeight; nodes = Array.from({length:36}, () => ({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-0.5)*0.3,vy:(Math.random()-0.5)*0.3,r:Math.random()*1.8+1})); }
      c.addEventListener('mousemove', e => { const r=c.getBoundingClientRect(); ptr.x=e.clientX-r.left; ptr.y=e.clientY-r.top; });
      c.addEventListener('mouseleave', () => { ptr.x=-999; ptr.y=-999; });
      c.addEventListener('click', e => { const r=c.getBoundingClientRect(), cx=e.clientX-r.left, cy=e.clientY-r.top; nodes.forEach(n => { const dx=n.x-cx, dy=n.y-cy, d=Math.hypot(dx,dy)||1; if(d<220){n.vx+=(dx/d)*1.4; n.vy+=(dy/d)*1.4;} }); });
      function tick() {
        ctx.clearRect(0,0,w,h);
        for (let i=0; i<nodes.length; i++) {
          const a=nodes[i]; a.x+=a.vx; a.y+=a.vy; a.vx*=0.996; a.vy*=0.996;
          if(a.x<0||a.x>w) a.vx*=-1; if(a.y<0||a.y>h) a.vy*=-1;
          ctx.beginPath(); ctx.arc(a.x,a.y,a.r,0,Math.PI*2); ctx.fillStyle='rgba(24,24,27,0.22)'; ctx.fill();
          for (let j=i+1; j<nodes.length; j++) { const b=nodes[j], d=Math.hypot(a.x-b.x,a.y-b.y); if(d<130){ ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.strokeStyle=`rgba(24,24,27,${(1-d/130)*0.07})`; ctx.stroke(); } }
          const dp=Math.hypot(a.x-ptr.x,a.y-ptr.y); if(dp<150){ ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(ptr.x,ptr.y); ctx.strokeStyle=`rgba(24,24,27,${(1-dp/150)*0.16})`; ctx.stroke(); }
        }
        requestAnimationFrame(tick);
      }
      resize(); window.addEventListener('resize', resize); tick();
    }

    const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

    function renderPortfolioCharts() {
      const D = window.HAII_DATA;
      if (!D || !D.works || !D.pillars || !D.domains) return;
      const pCounts = {}, dCounts = {};
      D.works.forEach(w => {
        (w.pillars || []).forEach(id => { pCounts[id] = (pCounts[id] || 0) + 1; });
        (w.domains || []).forEach(id => { dCounts[id] = (dCounts[id] || 0) + 1; });
      });
      const pMax = Math.max(1, ...D.pillars.map(p => pCounts[p.id] || 0));
      const dMax = Math.max(1, ...D.domains.map(d => dCounts[d.id] || 0));

      const pEl = document.getElementById('overviewPillarBars');
      if (pEl) {
        pEl.innerHTML = D.pillars.map(p => {
          const c = pCounts[p.id] || 0;
          const pct = Math.round((c / pMax) * 100);
          return `<a href="projects.html" class="block group">
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-ink font-medium group-hover:underline">${esc(p.num)}. ${esc(p.label)}</span>
              <span class="font-mono text-subtle">${c}</span>
            </div>
            <div class="w-full h-2 rounded-full bg-bone overflow-hidden border border-rule/60">
              <div class="h-full rounded-full bg-ink transition-all" style="width:${pct}%"></div>
            </div>
          </a>`;
        }).join('');
      }

      const dEl = document.getElementById('overviewDomainBars');
      if (dEl) {
        const sortedDomains = [...D.domains].sort((a, b) => (dCounts[b.id] || 0) - (dCounts[a.id] || 0));
        dEl.innerHTML = sortedDomains.map(d => {
          const c = dCounts[d.id] || 0;
          const pct = Math.round((c / dMax) * 100);
          return `<a href="projects.html" class="block group">
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-ink font-medium group-hover:underline">${esc(d.label)}</span>
              <span class="font-mono text-subtle">${c}</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-bone overflow-hidden border border-rule/60">
              <div class="h-full rounded-full bg-muted transition-all" style="width:${pct}%"></div>
            </div>
          </a>`;
        }).join('');
      }
    }

    function renderNews() {
      const el = document.getElementById('newsList');
      if (!el || !window.HAII_DATA || !window.HAII_DATA.news) return;
      el.innerHTML = window.HAII_DATA.news.map(item => `
        <li class="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-8">
          <span class="text-xs font-mono text-teal shrink-0 sm:w-28 pt-0.5">${esc(item.date)}</span>
          <div class="space-y-1">
            <p class="text-sm sm:text-base font-medium text-ink">${esc(item.title)}</p>
            <p class="text-sm text-muted leading-relaxed">${esc(item.summary)}${item.url ? ` <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="link-clean font-medium whitespace-nowrap ml-1">Details ↗</a>` : ''}</p>
          </div>
        </li>`).join('');
    }

    renderPortfolioCharts();
    renderNews();
    if (window.lucide) lucide.createIcons();
    window.addEventListener('load', initCanvas);
