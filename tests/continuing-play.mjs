import assert from 'node:assert/strict';
import {chromium} from '../sudoku/node_modules/playwright/index.mjs';
import {catalogue} from '../scripts/site-data.mjs';
import {makePuzzle,nudge,checkSelection} from '../snapword/dist/arcade-engine.js';
import {makeGame} from '../snapword/dist/puzzles.js';
const base=process.env.TEST_URL||'http://127.0.0.1:4173/games/';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
try{
 for(const game of catalogue.filter(game=>!game.id.startsWith('sudoku'))){
  const id=game.id,snap=id==='snapword',prefix=snap?'snapword:v1:':`clicks:v1:${id}:`;
  const legacy=snap?makeGame('daily','2026-11-28',73):makePuzzle(id,'daily','2026-11-28',73);
  if(snap){legacy.started=1;legacy.rounds[0].picked=[0];}else{nudge(legacy);legacy.started=true;}
  const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'googlef12cd3571964240e.html');await page.evaluate(({prefix,legacy})=>localStorage.setItem(prefix+'daily:2026-11-28',JSON.stringify(legacy)),{prefix,legacy});
  await page.goto(base+id+'/');await page.locator('#new-game').waitFor();
  const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),prefix+'play');
  const fingerprint=state=>JSON.stringify(snap?state.rounds:state.seed);
  const migrated=await read();assert.equal(migrated.mode,'play');
  if(snap)assert.deepEqual(migrated.rounds,legacy.rounds);else assert.equal(migrated.seed,legacy.seed);
  assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),prefix+'daily:2026-11-28'),legacy);
  assert.equal(await page.locator('.mode-tabs,#mode-explanation').count(),0);
  await page.locator('#new-game').click();await page.locator('#keep-going').click();
  assert.equal(fingerprint(await read()),fingerprint(migrated));
  await page.locator('#new-game').click();await page.keyboard.press('Escape');
  assert.equal(fingerprint(await read()),fingerprint(migrated));
  await page.reload();await page.locator('#new-game').waitFor();
  assert.equal(fingerprint(await read()),fingerprint(migrated));
  await page.clock.install({time:new Date('2026-11-29T23:59:59Z')});
  await page.clock.fastForward(3000);
  assert.equal(fingerprint(await read()),fingerprint(migrated),'Midnight keeps the puzzle');
  await page.locator('#new-game').click();await page.locator('#confirm-new').click();
  assert.notEqual(fingerprint(await read()),fingerprint(migrated));
  const completed=snap?makeGame('play','',73):makePuzzle(id,'play','',73);
  if(snap){completed.rounds.forEach(r=>r.status='solved');completed.index=4;completed.finished=true;completed.recorded=true;}
  else for(let step=0;!completed.done&&step<100;step++){nudge(completed);if(['quartet','weave'].includes(id))checkSelection(completed);}
  await page.goto(base+'googlef12cd3571964240e.html');
  await page.evaluate(({key,state})=>localStorage.setItem(key,JSON.stringify(state)),{key:prefix+'play',state:completed});
  await page.goto(base+id+'/');await page.locator(snap?'#again-button':'#next').waitFor();
  assert.equal(await page.locator('#new-game').isVisible(),false);
  await page.locator(snap?'#share-button':'#share').click();
  const shared=await page.evaluate(()=>navigator.clipboard.readText());
  assert.ok(shared.includes(new URL(id+'/',base).href),`${id}: canonical game share URL`);
  assert.ok(!/daily|free play/i.test(shared));
  await page.locator(snap?'#again-button':'#next').click();
  assert.ok(await page.locator('#new-game').isVisible());
  assert.equal((await read())[snap?'finished':'done'],false);
  assert.deepEqual(errors,[]);await context.close();console.log(id+': migration, cancel, persistence, midnight, new game, next and share passed');
 }
}finally{await browser.close();}
