import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from '../sudoku/node_modules/playwright/index.mjs';
const root=new URL('../',import.meta.url);
const icon=await readFile(new URL('icon.svg',root),'utf8');
const uri='data:image/svg+xml;base64,'+Buffer.from(icon).toString('base64');
const card=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#17243a"/><image x="80" y="160" width="270" height="270" href="${uri}"/><text x="408" y="280" font-family="Arial,sans-serif" font-size="112" font-weight="bold" letter-spacing="-5" fill="#f5f6fa">games</text><text x="414" y="353" font-family="Arial,sans-serif" font-size="36" fill="#f6ce72">Words. Numbers.</text><text x="414" y="401" font-family="Arial,sans-serif" font-size="36" fill="#a6bddc">One more go.</text><path d="M80 524H1120" stroke="#48546b"/><text x="80" y="572" font-family="Arial,sans-serif" font-size="22" fill="#b8c3d5">Eight small browser games.</text><text x="1120" y="572" text-anchor="end" font-family="Arial,sans-serif" font-size="22" fill="#b8c3d5">glipitch.github.io/games</text></svg>`;
await writeFile(new URL('share-card-v1.svg',root),card+'\n');
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
try{
 const page=await browser.newPage();const pngs=[];
 for(const size of [16,32,48,180]){
  await page.setViewportSize({width:size,height:size});
  await page.setContent(`<style>body{margin:0}img{display:block;width:100vw;height:100vh}</style><img src="${uri}">`);
  await page.locator('img').evaluate(img=>img.decode());
  const png=await page.screenshot({omitBackground:true});
  if(size===180)await writeFile(new URL('apple-touch-icon.png',root),png);
  else{pngs.push({size,png});if(size!==48)await writeFile(new URL(`favicon-${size}.png`,root),png);}
 }
 const header=Buffer.alloc(6+pngs.length*16);header.writeUInt16LE(1,2);header.writeUInt16LE(pngs.length,4);let offset=header.length;
 pngs.forEach(({size,png},i)=>{const at=6+i*16;header[at]=size;header[at+1]=size;header.writeUInt16LE(1,at+4);header.writeUInt16LE(32,at+6);header.writeUInt32LE(png.length,at+8);header.writeUInt32LE(offset,at+12);offset+=png.length;});
 await writeFile(new URL('favicon.ico',root),Buffer.concat([header,...pngs.map(item=>item.png)]));
 await page.setViewportSize({width:1200,height:630});
 await page.setContent(`<style>body{margin:0}img{display:block}</style><img width="1200" height="630" src="data:image/svg+xml;base64,${Buffer.from(card).toString('base64')}">`);
 await page.locator('img').evaluate(img=>img.decode());
 await page.screenshot({path:new URL('share-card-v1.png',root).pathname.replace(/^\/([A-Za-z]:)/,'$1')});
}finally{await browser.close();}
