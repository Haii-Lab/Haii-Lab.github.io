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

    document.getElementById('copyShiEmail').addEventListener('click', () => copyText('lei.shi@newcastle.ac.uk', 'Copied: lei.shi@newcastle.ac.uk'));
    if (window.lucide) lucide.createIcons();
