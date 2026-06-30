/**
 * Champions League 2026 — Dark / Light Mode
 * Persists preference in localStorage under key "cl2026-theme"
 */

(function () {
  const KEY = 'cl2026-theme';

  /* ── Apply theme before first paint (prevents flash) ── */
  const saved = localStorage.getItem(KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', initial);

  /* ── Inject toggle button into nav after DOM is ready ── */
  document.addEventListener('DOMContentLoaded', function () {
    const navInner = document.querySelector('.nav-inner');
    if (!navInner) return;

    const btn = document.createElement('button');
    btn.id = 'theme-toggle';
    btn.setAttribute('aria-label', 'Toggle dark/light mode');
    btn.title = 'Toggle Dark / Light Mode';
    btn.innerHTML = getIcon(document.documentElement.getAttribute('data-theme'));

    /* Insert before burger (or at end of nav-inner) */
    const burger = document.getElementById('burger');
    if (burger) {
      navInner.insertBefore(btn, burger);
    } else {
      navInner.appendChild(btn);
    }

    btn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(KEY, next);
      btn.innerHTML = getIcon(next);
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');

      /* Smooth transition flash */
      document.body.style.transition = 'background .35s, color .35s';
    });
  });

  function getIcon(theme) {
    if (theme === 'dark') {
      // Sun icon
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="5"/>
        <line x1="12" y1="1" x2="12" y2="3"/>
        <line x1="12" y1="21" x2="12" y2="23"/>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
        <line x1="1" y1="12" x2="3" y2="12"/>
        <line x1="21" y1="12" x2="23" y2="12"/>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
      </svg>`;
    }
    // Moon icon
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>`;
  }
})();
