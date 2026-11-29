import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {chromium} from '../sudoku/node_modules/playwright/index.mjs';
import {catalogue,escape} from './site-data.mjs';
import {makePuzzle} from '../snapword/dist/arcade-engine.js';
import {makeGame,makeRound,deck,random} from '../snapword/dist/puzzles.js';
import {generate} from '../sudoku-game/engine.js';
const root=new URL('../',import.meta.url),base=process.env.TEST_URL||'http://127.0.0.1:4173/games/';
const data=(bytes,type)=>`data:${type};base64,${Buffer.from(bytes).toString('base64')}`;
const icon=data(await readFile(new URL('icon.svg',root)),'image/svg+xml');
const font=data(await readFile(new URL('assets/fonts/manrope.ttf',root)),'font/ttf');
await mkdir(new URL('assets/previews/',root),{recursive:true});
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
try{
 for(const game of catalogue.filter(game=>!process.env.PREVIEW_IDS||process.env.PREVIEW_IDS.split(',').includes(game.id))){
  const context=await browser.newContext({viewport:{width:560,height:900},colorScheme:'light'});
  const state=game.id.startsWith('sudoku')?null:game.id==='snapword'?makeGame('play','',73):makePuzzle(game.id,'play','',73);
  if(game.id==='snapword')state.rounds[0]=makeRound(deck[0],random(73));
  if(state)await context.addInitScript(({id,state})=>localStorage.setItem(id==='snapword'?'snapword:v1:play':`clicks:v1:${id}:play`,JSON.stringify(state)),{id:game.id,state});
  if(game.id==='sudoku')await context.addInitScript(state=>localStorage.setItem('games:sudoku:play:v1',JSON.stringify(state)),generate(73));
  const page=await context.newPage();await page.goto(base+game.id+'/');
  const selector=game.id.startsWith('sudoku')?'#board':game.id==='snapword'?'#play-area':'#game-content';
  const board=page.locator(selector);await board.waitFor({state:'attached'});
  if(game.id==='sudoku-solver')await board.evaluate(el=>{const data=new DataTransfer();data.setData('text/plain','530070000600195000098000060800060003400803001700020006060000280000419005000080079');el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true}));});
  await board.waitFor({state:'visible'});
  await page.addStyleTag({content:'.quartet-word{min-height:78px;font-size:17px}.word-goal{padding:28px 18px}.big-word,.target-word{font-size:38px}.word-options{margin-top:18px}.word-option{font-size:23px;min-height:65px}.word-trail{margin:22px 0}.number-tile{font-size:54px;min-height:112px}.operator-buttons button{font-size:25px;min-height:60px}.operator-preview{margin:24px 0}.calculation-list{padding:22px 12px}'});
  await page.evaluate(()=>document.fonts.ready);
  const puzzle=data(await board.screenshot(),'image/png');
  await page.setViewportSize({width:1200,height:630});
  await page.setContent(`<style>@font-face{font-family:Manrope;src:url(${font})}*{box-sizing:border-box}body{margin:0;background:#17243a;color:#f5f6fa;font-family:Manrope,sans-serif}.card{width:1200px;height:630px;display:grid;grid-template-columns:480px 1fr;gap:44px;padding:52px 54px}.copy{display:flex;flex-direction:column;align-items:flex-start}.brand{display:flex;align-items:center;gap:13px;font-size:28px;font-weight:750;color:#becadd}.brand img{width:43px;height:43px}h1{font-size:${game.name.length>10?64:76}px;letter-spacing:-3px;line-height:1.12;margin:82px 0 22px;font-weight:800}p{font-size:29px;line-height:1.4;margin:0;color:${game.colour};max-width:450px}.board{height:526px;border-radius:22px;background:#f5f5f2;display:flex;align-items:center;justify-content:center;padding:23px;box-shadow:0 12px 35px #080f2044}.board img{max-width:100%;max-height:100%;object-fit:contain}.rule{margin-top:auto;width:72px;height:5px;background:${game.colour};border-radius:4px}</style><div class="card"><div class="copy"><div class="brand"><img src="${icon}">games</div><h1>${escape(game.name)}</h1><p>${escape(game.description)}</p><div class="rule"></div></div><div class="board"><img src="${puzzle}" alt=""></div></div>`);
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(image=>image.decode()));});
  await writeFile(new URL(game.image,root),await page.screenshot());
  console.log('Rendered '+game.name);await context.close();
 }
}finally{await browser.close();}
