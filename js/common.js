(function () {
  window.HAII_UTILS = {
    esc(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },
    showToast(msg) {
      const el = document.getElementById('toast');
      const tt = document.getElementById('toastText');
      if (!el || !tt) return;
      tt.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(window.__haiiToastTimer);
      window.__haiiToastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
    },
    copyText(text, msg) {
      const done = () => window.HAII_UTILS.showToast(msg);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        ta.remove();
        done();
      }
    },
    initIcons() {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
  };
})();
