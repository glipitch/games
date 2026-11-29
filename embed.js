const gameFile = location.pathname.split('/').pop();
document.documentElement.dataset.game ||= location.pathname.includes('/sudoku-solver/') ? 'sudoku-solver' : location.pathname.includes('/sudoku/') ? 'sudoku' : gameFile === 'play.html' ? new URLSearchParams(location.search).get('game') : ({ 'index.html': 'snapword' }[gameFile] || 'snapword');
document.addEventListener('DOMContentLoaded', () => {
  if(window.parent===window){const header=document.querySelector('header');if(header)window.gamesTheme.mountToggle(header.querySelector('.header-right')||header);}
  const brandURL = new URL('../icon.svg?v=4', location.href);
  for (const mark of document.querySelectorAll('.collection-mark,.brand-icon')) {
    const image = document.createElement('img');
    image.src = brandURL.href;
    image.alt = '';
    mark.replaceChildren(image);
    mark.classList.add('collection-brand');
  }

});
if (window.parent !== window) {
  document.documentElement.classList.add('embedded');
  const send = data => parent.postMessage(data, location.origin);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    const file = url.pathname.split('/').pop();
    const ids = { 'index.html': 'snapword', '': 'snapword' };
    if (file === 'games.html' || url.pathname === new URL('../',location.href).pathname) { event.preventDefault(); send({ type: 'games:index' }); }
    else if (ids[file] || file === 'play.html') { event.preventDefault(); send({ type: 'games:navigate', id: file === 'play.html' ? url.searchParams.get('game') : ids[file] }); }
  });
}
