import assert from 'node:assert/strict';
import {chromium,firefox} from '../sudoku/node_modules/playwright/index.mjs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173/games/';
const browser=process.env.BROWSER==='firefox'?await firefox.launch():await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
try{
 for(const theme of ['light','dark'])for(const viewport of [{width:320,height:740},{width:844,height:390},{width:1440,height:1000}]){
  const page=await browser.newPage({viewport,colorScheme:theme});const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'sudoku/');await page.locator('#board button').first().waitFor();
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('games:sudoku:play:v1')));
  const original=await saved(),i=original.givens.findIndex(n=>!n),n=original.solution[i];
  await page.locator(`[data-cell="${i}"]`).click();
  assert.equal(await page.locator('#notes').innerText(),'Notes off');
  const inactive=await page.locator('#notes').evaluate(el=>getComputedStyle(el).backgroundColor);
  await page.locator('#notes').click();
  assert.equal(await page.locator('#notes').innerText(),'Notes on');assert.equal(await page.locator('#notes').getAttribute('aria-pressed'),'true');
  assert.notEqual(await page.locator('#notes').evaluate(el=>getComputedStyle(el).backgroundColor),inactive);
  assert.equal(await page.locator('#message').innerText(),'Notes on.');
  await page.screenshot({path:`test-results/notes-on-${process.env.BROWSER||'chrome'}-${theme}-${viewport.width}.png`,fullPage:true});
  await page.keyboard.press('n');assert.equal(await page.locator('#notes').innerText(),'Notes off');
  await page.locator('#notes').click();await page.locator(`[data-number="${n}"]`).click();
  assert.deepEqual((await saved()).notes[i],[n]);assert.equal((await saved()).values[i],0);
  await page.reload();await page.locator('#board button').first().waitFor();assert.deepEqual((await saved()).notes[i],[n]);
  await page.locator(`[data-cell="${i}"]`).click();await page.keyboard.press(String(n));assert.equal((await saved()).values[i],n);
  await page.keyboard.press('Control+z');assert.equal((await saved()).values[i],0);assert.deepEqual((await saved()).notes[i],[n]);
  await page.locator('#new-game').click();await page.locator('#cancel').click();assert.equal((await saved()).seed,original.seed);
  await page.locator('#new-game').click();await page.keyboard.press('Escape');assert.equal((await saved()).seed,original.seed);
  await page.locator('#restart').click();await page.locator('#confirm').click();assert.deepEqual((await saved()).values,original.givens);assert.ok((await saved()).notes.every(n=>!n.length));
  await page.locator(`[data-cell="${i}"]`).click();await page.locator('#hint').click();assert.equal((await saved()).values[i],n);await page.locator('#undo').click();assert.equal((await saved()).values[i],0);
  await page.locator(`[data-cell="${i}"]`).click();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('[role=gridcell][aria-selected=true]').getAttribute('data-cell'),String(Math.floor(i/9)*9+(i%9+1)%9));
  // Finish through the same keyboard inputs used in play, not by modifying the saved state.
  for(let cell=0;cell<81;cell++)if(!original.givens[cell]){await page.locator(`[data-cell="${cell}"]`).click();await page.keyboard.press(String(original.solution[cell]));}
  assert.ok(await page.locator('#completion').isVisible());assert.equal(await page.locator('#new-game').isVisible(),false);
  await page.reload();await page.locator('#completion').waitFor();await page.locator('#next').click();assert.notEqual((await saved()).seed,original.seed);assert.equal(await page.locator('#completion').isVisible(),false);
  await page.locator('#help').click();assert.ok((await page.locator('#modal-content').innerText()).includes('Notes'));await page.keyboard.press('Escape');
  assert.deepEqual(errors,[]);await page.screenshot({path:`test-results/sudoku-play-${viewport.width}.png`,fullPage:true});await page.close();
  console.log(`sudoku ${theme} ${viewport.width} × ${viewport.height}: notes feedback, keyboard, undo, persistence, cancel, restart, hint, completion and next passed`);
 }
}finally{await browser.close();}
