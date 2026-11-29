import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const origin='https://glipitch.github.io/games/';
const sitemap=await readFile(new URL('../_site/sitemap.xml',import.meta.url),'utf8');
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.equal(urls.length,9);assert.equal(new Set(urls).size,9);
for(const url of urls){
 const pathname=url.slice(origin.length),html=await readFile(new URL('../_site/'+pathname+'index.html',import.meta.url),'utf8');
 assert.ok(html.includes('<link rel="canonical" href="'+url+'">'),url);
 assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
 assert.ok(!html.includes('<title>Little Clicks'));
 if(pathname&&pathname!=='sudoku/')assert.ok(html.includes('<base href="../library/">'));
 if(!['','snapword/','sudoku/'].includes(pathname)){
  assert.ok(html.includes('data-game="'+pathname.slice(0,-1)+'"'));
  assert.ok(!html.includes('<h1 id="game-title"></h1>'));
 }
}
console.log('All nine sitemap pages have distinct initial content and canonical URLs.');
