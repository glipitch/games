import {games as arcadeGames} from '../snapword/dist/arcade-data.js';
import { cp, mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const output = join(root, '_site');
if (output !== join(root, '_site')) throw Error('Unexpected build directory');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const name of ['index.html', 'sitemap.xml', 'googlef12cd3571964240e.html', 'style.css', 'app.js', 'icon.svg', 'favicon.ico', 'favicon-16.png', 'favicon-32.png', 'apple-touch-icon.png', 'share-card-v1.png', 'fonts.css', 'theme.js', 'assets']) await cp(join(root, name), join(output, name), { recursive: true });
await writeFile(join(output, '.nojekyll'), '');
await mkdir(join(output, 'library'));
for (const name of ['app.js','arcade-data.js','arcade-engine.js','arcade.css','arcade.js','compact.css','icon.svg','index.html','play.html','puzzles.js','style.css'])
  await cp(join(root, 'snapword/dist', name), join(output, 'library', name));
await mkdir(join(output, 'sudoku'));
for (const name of ['index.html', 'style.css', 'app.js', 'automatic.js', 'solver.js', 'vision.js', 'icon.svg', 'vendor', 'LICENSE']) {
  await cp(join(root, 'sudoku', name), join(output, 'sudoku', name), { recursive: true });
}
for (const folder of ['library', 'sudoku']) {
  for (const name of ['embed.css', 'embed.js']) await cp(join(root, name), join(output, folder, name));
  for (const name of await readdir(join(output, folder))) {
    const file = join(output, folder, name);
    if (name.endsWith('.html')) {
      let html = await readFile(file, 'utf8');
      html = html.replace('arcade.js?v=8','arcade.js?v=9');
      html = html.replace('<head>', '<head><script src="../theme.js?v=4"></script><link rel="stylesheet" href="../fonts.css?v=2">');
      const shared = '<link rel="stylesheet" href="./embed.css?v=8"><script src="./embed.js?v=7"></script>';
      html = html.replace('</head>', shared + '</head>');
      // Every game page shares the collection's approved icon, including direct links.
      html = html.replace(/<link\b[^>]*\brel=["'](?:icon|shortcut icon|apple-touch-icon)["'][^>]*>/gi, '');
      html = html.replace('</head>', '<link rel="icon" href="../icon.svg?v=4" type="image/svg+xml"><link rel="alternate icon" href="../favicon.ico?v=4"><link rel="apple-touch-icon" href="../apple-touch-icon.png?v=4"></head>');
      html = html.replaceAll('All 9 games', 'All games').replaceAll('all nine games', 'all games').replaceAll('9 games ↗', 'games ↗');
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
  ['app.js', '${location.origin}${location.pathname}', '${new URL("../", location.href).href}#snapword'],
  ['arcade.js', '${location.origin}/play.html?game=${game.id}&v=6', '${new URL("../", location.href).href}#${game.id}']
]) {
  const path = join(output, 'library', file);
  const source = await readFile(path, 'utf8');
  if (!source.includes(from)) throw Error('Share link source changed: ' + file);
  await writeFile(path, source.replace(from, to));
}
await writeFile(join(output, 'library/games.html'), '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../"><title>games</title><a href="../">games</a>');
// Publish distinct static pages: query parameters cannot change initial HTML on GitHub Pages.
const origin='https://glipitch.github.io/games/';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const setMetadata=(html,id,name,description)=>html.replace(/<title>[^<]*<\/title>/,'<title>'+escape(name)+' — games</title>').replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+escape(description)+'">').replace(/<link rel="canonical"[^>]*>/g,'').replace('</head>','<link rel="canonical" href="'+origin+id+'/"></head>');
for(const game of arcadeGames){
 let html=await readFile(join(output,'library/play.html'),'utf8');
 html=html.replace('<html lang="en">','<html lang="en" data-game="'+game.id+'">').replace('<head>','<head><base href="../library/">').replace('<h1 id="game-title"></h1>','<h1 id="game-title">'+escape(game.name)+'</h1>').replace('<p id="game-description"></p>','<p id="game-description">'+escape(game.description)+'</p>').replace('<span id="puzzle-instruction"></span>','<span id="puzzle-instruction">'+escape(game.instruction)+'</span>');
 await mkdir(join(output,game.id),{recursive:true});await writeFile(join(output,game.id,'index.html'),setMetadata(html,game.id,game.name,game.description));
}
let snapword=await readFile(join(output,'library/index.html'),'utf8');snapword=setMetadata(snapword,'snapword','Snapword','A daily word puzzle. Guess the word and return for a fresh challenge.');
await writeFile(join(output,'library/index.html'),snapword);await mkdir(join(output,'snapword'));await writeFile(join(output,'snapword/index.html'),snapword.replace('<head>','<head><base href="../library/">'));
const sudokuPath=join(output,'sudoku/index.html');await writeFile(sudokuPath,setMetadata(await readFile(sudokuPath,'utf8'),'sudoku','sudoku','Scan, solve and play Sudoku in your browser.'));
const arcadePath=join(output,'library/arcade.js');let arcade=await readFile(arcadePath,'utf8');arcade=arcade.replace("const id=new URLSearchParams(location.search).get('game')||'shift';","const id=document.documentElement.dataset.game||new URLSearchParams(location.search).get('game')||'shift';").replace("document.title=game.name+' — Little Clicks';","document.title=game.name+' — games';\nlet canonical=document.querySelector('link[rel=canonical]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href='https://glipitch.github.io/games/'+game.id+'/';");await writeFile(arcadePath,arcade);
console.log('Built eight games with distinct initial content, titles and canonical URLs.');
