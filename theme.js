(() => {
  const query = matchMedia('(prefers-color-scheme: dark)');
  const stored = () => { try { return localStorage.getItem('games:theme'); } catch { return null; } };
  function apply(theme) {
    document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1c2028' : '#f5f5f2');
    window.dispatchEvent(new Event('games:theme'));
  }
  window.gamesTheme = {
    set(theme) { try { localStorage.setItem('games:theme', theme); } catch {} apply(theme); },
    get() { return document.documentElement.dataset.theme; },
    mountToggle(host,button=document.createElement('button')) {
      button.type='button';button.classList.add('theme-toggle');
      button.innerHTML='<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14a8.5 8.5 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z"/></svg>';
      const label=()=>{const dark=window.gamesTheme.get()==='dark';button.setAttribute('aria-label',dark?'Use light mode':'Use dark mode');button.title=dark?'Use light mode':'Use dark mode';button.setAttribute('aria-pressed',String(dark));};
      button.addEventListener('click',()=>window.gamesTheme.set(window.gamesTheme.get()==='dark'?'light':'dark'));
      window.addEventListener('games:theme',label);label();host.append(button);return button;
    }
  };
  apply(stored() || (query.matches ? 'dark' : 'light'));
  document.addEventListener('DOMContentLoaded',()=>{for(const button of document.querySelectorAll('[data-theme-toggle]'))window.gamesTheme.mountToggle(button.parentElement,button);});
  window.addEventListener('storage', e => { if (e.key === 'games:theme') apply(e.newValue || (query.matches ? 'dark' : 'light')); });
  query.addEventListener('change', () => { if (!stored()) apply(query.matches ? 'dark' : 'light'); });
  window.addEventListener('message', e => {
    if (e.origin === location.origin && e.source === parent && e.data?.type === 'games:theme') apply(e.data.theme);
  });
})();
