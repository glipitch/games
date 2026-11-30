import {catalogue,collection,metadata,sitemap} from './site-data.mjs';
import {games as arcadeGames} from '../snapword/dist/arcade-data.js';
import { cp, mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const output = join(root, '_site');
if (output !== join(root, '_site')) throw Error('Unexpected build directory');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const name of ['index.html', 'googlef12cd3571964240e.html', 'style.css', 'app.js', 'icon.svg', 'favicon.ico', 'favicon-16.png', 'favicon-32.png', 'apple-touch-icon.png', 'share-card-v1.png', 'fonts.css', 'theme.js', 'theme-control.css', 'assets']) await cp(join(root, name), join(output, name), { recursive: true });
// IndexNow ownership files stay within this GitHub Pages project's URL scope.
for (const name of (await readdir(root)).filter(name => /^[a-f0-9]{32}\.txt$/.test(name))) {
  if ((await readFile(join(root, name), 'utf8')).trim() !== name.slice(0, -4)) throw Error('Invalid IndexNow verification file');
  await cp(join(root, name), join(output, name));
}
await writeFile(join(output, '.nojekyll'), '');
await mkdir(join(output, 'library'));
for (const name of ['app.js','play-storage.js','arcade-data.js','arcade-engine.js','arcade.css','arcade.js','compact.css','icon.svg','index.html','play.html','puzzles.js','style.css'])
  await cp(join(root, 'snapword/dist', name), join(output, 'library', name));
await mkdir(join(output, 'sudoku-solver'));
for (const name of ['index.html', 'style.css', 'app.js', 'automatic.js', 'solver.js', 'vision.js', 'icon.svg', 'vendor', 'LICENSE']) {
  await cp(join(root, 'sudoku', name), join(output, 'sudoku-solver', name), { recursive: true });
}
await cp(join(root,'sudoku-game'),join(output,'sudoku'),{recursive:true,filter:source=>!source.endsWith('.test.js')});
await cp(join(root,'sudoku/solver.js'),join(output,'sudoku/solver.js'));
for (const folder of ['library', 'sudoku-solver', 'sudoku']) {
  for (const name of ['embed.css', 'embed.js']) await cp(join(root, name), join(output, folder, name));
  for (const name of await readdir(join(output, folder))) {
    const file = join(output, folder, name);
    if (name.endsWith('.html')) {
      let html = await readFile(file, 'utf8');
      html = html.replace('arcade.js?v=8','arcade.js?v=10').replace('app.js?v=6','app.js?v=7').replace('compact.css?v=7','compact.css?v=8');
      html = html.replace('<head>', '<head><script src="../theme.js?v=5"></script><link rel="stylesheet" href="../fonts.css?v=2"><link rel="stylesheet" href="../theme-control.css?v=1">');
      const shared = '<link rel="stylesheet" href="./embed.css?v=11"><script src="./embed.js?v=10"></script>';
      html = html.replace('</head>', shared + '</head>');
      // Every game page shares the collection's approved icon, including direct links.
      html = html.replace(/<link\b[^>]*\brel=["'](?:icon|shortcut icon|apple-touch-icon)["'][^>]*>/gi, '');
      html = html.replace('</head>', '<link rel="icon" href="../icon.svg?v=4" type="image/svg+xml"><link rel="alternate icon" href="../favicon.ico?v=4"><link rel="apple-touch-icon" href="../apple-touch-icon.png?v=4"></head>');
      html = html.replaceAll('All 8 games', 'All games').replaceAll('all eight games', 'all games').replaceAll('8 games ↗', 'games ↗');
      await writeFile(file, html);
    }
    if (name.endsWith('.css')) {
      const css = (await readFile(file, 'utf8')).replace(/@import url\('https:\/\/fonts\.googleapis\.com[^']+'\);/g, '');
      await writeFile(file, css);
    }
  }
}
// Share links must include the GitHub Pages project path and the chosen game.
for (const [file, from, to] of [
  ['app.js', '${location.origin}${location.pathname}', '${new URL("../snapword/", location.href).href}'],
  ['arcade.js', '${location.origin}/play.html?game=${game.id}&v=6', '${new URL("../"+game.id+"/", location.href).href}']
]) {
  const path = join(output, 'library', file);
  const source = await readFile(path, 'utf8');
  if (!source.includes(from)) throw Error('Share link source changed: ' + file);
  await writeFile(path, source.replace(from, to));
}
await writeFile(join(output, 'library/games.html'), '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../"><title>games</title><a href="../">games</a>');
// Publish distinct static pages: query parameters cannot change initial HTML on GitHub Pages.
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pageFor=id=>catalogue.find(page=>page.id===id);
await writeFile(join(output,'index.html'),metadata(await readFile(join(output,'index.html'),'utf8'),collection));
await writeFile(join(output,'sitemap.xml'),sitemap());
let template=await readFile(join(output,'library/play.html'),'utf8');
await writeFile(join(output,'library/play.html'),metadata(template,collection));
for(const game of arcadeGames){
 let html=template.replace('<html lang="en">','<html lang="en" data-game="'+game.id+'">').replace('<head>','<head><base href="../library/">').replace('<h1 id="game-title"></h1>','<h1 id="game-title">'+escape(game.name)+'</h1>').replace('<p id="game-description"></p>','<p id="game-description">'+escape(game.description)+'</p>').replace('<span id="puzzle-instruction"></span>','<span id="puzzle-instruction">'+escape(game.instruction)+'</span>');
 await mkdir(join(output,game.id),{recursive:true});await writeFile(join(output,game.id,'index.html'),metadata(html,pageFor(game.id)));
}
let snapword=metadata(await readFile(join(output,'library/index.html'),'utf8'),pageFor('snapword'));
await writeFile(join(output,'library/index.html'),snapword);await mkdir(join(output,'snapword'));await writeFile(join(output,'snapword/index.html'),snapword.replace('<head>','<head><base href="../library/">'));
for(const id of ['sudoku','sudoku-solver']){const path=join(output,id,'index.html');await writeFile(path,metadata(await readFile(path,'utf8'),pageFor(id)));}
console.log('Built eight games and sudoku solver with sitemap and individual sharing metadata.');
