import assert from 'node:assert/strict';
import {chromium,firefox} from '../sudoku/node_modules/playwright/index.mjs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173/games/';
const browser=process.env.BROWSER==='firefox'?await firefox.launch():await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
const puzzle='530070000600195000098000060800060003400803001700020006060000280000419005000080079';
try{
 for(const theme of ['light','dark'])for(const viewport of [{width:1440,height:1000},{width:320,height:740},{width:390,height:844},{width:844,height:390},{width:740,height:320}]){
  const context=await browser.newContext({viewport,colorScheme:theme});const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  const visible=async selector=>{const r=await page.locator(selector).boundingBox();assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,`${selector} fits ${viewport.width}×${viewport.height}: ${JSON.stringify(r)}`);};
  await page.goto(base+'sudoku/');await page.locator('#board button').first().waitFor();
  assert.ok(await page.locator('#board button').first().evaluate(el=>parseFloat(getComputedStyle(el).borderRightWidth)>=1),'Cell boundaries stay visible in Firefox');
  for(const selector of ['#board','#keypad','#new-game','#notes','#erase','#hint'])await visible(selector);
  await page.locator('#help').click();await visible('#close');await page.keyboard.press('Escape');
  await page.screenshot({path:`test-results/sudoku-${process.env.BROWSER||'chrome'}-${theme}-${viewport.width}.png`,fullPage:true});
  await page.goto(base+'sudoku-solver/');assert.equal(await page.locator('h1').innerText(),'sudoku solver.');
  for(const selector of ['#camera','#upload','#manual'])await visible(selector);
  await page.locator('#manual').click();assert.equal(await page.locator('.cell').count(),81);
  await page.keyboard.type('5');assert.equal(await page.locator('.cell').first().inputValue(),'5');
  await page.keyboard.press('ArrowRight');await page.keyboard.type('5');assert.equal(await page.locator('.cell.invalid').count(),2);
  await page.locator('#board').evaluate((el,puzzle)=>{const data=new DataTransfer();data.setData('text/plain',puzzle);const event=new Event('paste',{bubbles:true,cancelable:true});Object.defineProperty(event,'clipboardData',{value:data});el.dispatchEvent(event);},puzzle);
  for(const selector of ['#board','#solve','#clear'])await visible(selector);
  await page.locator('#solve').click();assert.equal(await page.locator('#status').innerText(),'Solved.');assert.ok(await page.locator('.cell.answer').count());await visible('#undo');
  await page.screenshot({path:`test-results/solver-${process.env.BROWSER||'chrome'}-${theme}-${viewport.width}.png`,fullPage:true});
  await page.locator('#undo').click();assert.equal(await page.locator('.cell').evaluateAll(cells=>cells.map(c=>c.value||'0').join('')),puzzle);
  await page.locator('#clear').click();assert.ok(await page.locator('#manual').isVisible());
  await page.locator('#photo').setInputFiles(new URL('../sudoku/tests/fixtures/sudoku.png',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
  await page.locator('#crop').waitFor({state:'visible'});
  for(const selector of ['#close-scan','#crop','#read','#rotate','#retake'])await visible(selector);
  await page.screenshot({path:`test-results/scanner-${process.env.BROWSER||'chrome'}-${theme}-${viewport.width}.png`,fullPage:true});
  if(theme==='light'&&viewport.width===1440){await page.locator('#read').click();await page.locator('#scan-dialog').waitFor({state:'hidden',timeout:90000});assert.equal(await page.locator('#status').innerText(),'Solved.');}
  await page.keyboard.press('Escape');assert.equal(await page.locator('#scan-dialog').evaluate(el=>el.open),false);
  assert.deepEqual(errors,[]);await context.close();
  console.log(`Both sudoku items: ${theme} ${viewport.width}×${viewport.height} usability passed`);
 }
}finally{await browser.close();}
