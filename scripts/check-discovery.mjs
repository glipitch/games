import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pages,canonical,siteURL} from './site-data.mjs';
const root=new URL('../_site/',import.meta.url);
const xml=await readFile(new URL('sitemap.xml',root),'utf8');
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(urls,pages.map(canonical));
const images=new Set();
for(const page of pages){
 const url=canonical(page),html=await readFile(new URL((page.id?page.id+'/':'')+'index.html',root),'utf8');
 const head=html.match(/<head>([\s\S]*?)<\/head>/i)[1];
 assert.equal((head.match(/rel="canonical"/g)||[]).length,1);
 assert.ok(head.includes('<link rel="canonical" href="'+url+'">'),url);
 for(const [key,value] of Object.entries({'og:url':url,'og:image':siteURL+page.image,'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630','twitter:card':'summary_large_image','twitter:image':siteURL+page.image})){
  assert.ok(head.includes('="'+key+'" content="'+value+'"'),url+': '+key);
 }
 for(const key of ['og:title','og:description','og:image:alt','twitter:title','twitter:description','twitter:image:alt'])assert.equal((head.match(new RegExp('="'+key+'"','g'))||[]).length,1,url+': '+key);
 assert.ok(!/daily|free play|midnight/i.test(head),url);
 const png=await readFile(new URL(page.image.split('?')[0],root));
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
 assert.ok(!images.has(page.image));images.add(page.image);
 if(page.id&&!page.id.startsWith('sudoku'))assert.ok(html.includes('<base href="../library/">'));
 if(!['','snapword','sudoku','sudoku-solver'].includes(page.id)){
  assert.ok(html.includes('data-game="'+page.id+'"'));assert.ok(!html.includes('<h1 id="game-title"></h1>'));
 }
}
console.log('All ten sitemap pages have canonical URLs, complete sharing metadata and distinct 1200 × 630 PNG previews.');
