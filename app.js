const games = [
  { id: 'flip', name: 'Flip', symbol: '☼', path: 'flip/' },
  { id: 'quartet', name: 'Quartet', symbol: '▦', path: 'quartet/' },
  { id: 'shift', name: 'Shift', symbol: '⇢', path: 'shift/' },
  { id: 'slide', name: 'Slide', symbol: '▧', path: 'slide/' },
  { id: 'snapword', name: 'Snapword', symbol: '↔', path: 'snapword/' },
  { id: 'sudoku', name: 'sudoku', symbol: '▤', path: 'sudoku/' },
  { id: 'twentyfour', name: 'Twenty Four', symbol: '24', path: 'twentyfour/' },
  { id: 'weave', name: 'Weave', symbol: '⋈', path: 'weave/' }
];
const nav = document.querySelector('#game-index');
const frame = document.querySelector('#game-frame');
const gameMenu = document.querySelector('#game-menu');
const gamesToggle = document.querySelector('#games-toggle');
nav.innerHTML = games.map(g => `<a href="./${g.path}" data-game="${g.id}" title="${g.name}" aria-label="${g.name}"><span class="symbol" aria-hidden="true">${g.symbol}</span><span class="nav-label">${g.name}</span></a>`).join('');
let current = '';
function show() {
  const id = location.hash.slice(1).split('/')[0];
  const game = games.find(g => g.id === id) || games[0];
  for (const link of nav.children) {
    if (link.dataset.game === game.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  frame.title = game.name;
  document.title = 'games';
  if (game.id !== current) { current = game.id; frame.src = './' + game.path; }
}

gamesToggle.addEventListener('click', () => gameMenu.showModal());
document.querySelector('#close-games').addEventListener('click', () => gameMenu.close());
nav.addEventListener('click', event => { const link=event.target.closest('a[data-game]'); if(!link||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return; event.preventDefault(); location.hash=link.dataset.game; gameMenu.close(); });
gameMenu.addEventListener('click', event => {
  if (event.target !== gameMenu) return;
  const bounds = gameMenu.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) gameMenu.close();
});
const themeToggle = document.querySelector('#theme-toggle');
function themeLabel() {
  const dark = window.gamesTheme.get() === 'dark';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Use light mode' : 'Use dark mode');
  themeToggle.title = dark ? 'Use light mode' : 'Use dark mode';
  themeToggle.querySelector('.nav-label').textContent = dark ? 'Light mode' : 'Dark mode';
  frame.contentWindow?.postMessage({ type: 'games:theme', theme: window.gamesTheme.get() }, location.origin);
}
themeToggle.addEventListener('click', () => window.gamesTheme.set(window.gamesTheme.get() === 'dark' ? 'light' : 'dark'));
window.addEventListener('games:theme', themeLabel);
frame.addEventListener('load', themeLabel);
themeLabel();
const modesDialog = document.querySelector('#modes-dialog');
document.querySelector('#modes-help').addEventListener('click', () => { gameMenu.close(); modesDialog.showModal(); });
document.querySelector('#close-modes').addEventListener('click', () => modesDialog.close());
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#game').focus();
});
window.addEventListener('hashchange', show);
window.addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
  if (event.data?.type === 'games:navigate' && games.some(g => g.id === event.data.id)) location.hash = event.data.id;
  if (event.data?.type === 'games:index') {
    gameMenu.showModal();
    nav.querySelector('[aria-current]')?.focus();
  }
});
show();
document.querySelector('#games-introduction').hidden=true;
