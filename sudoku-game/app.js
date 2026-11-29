import {generate,enter,undo,hint,complete,conflicts,peers,valid} from './engine.js';
const $=selector=>document.querySelector(selector),key='games:sudoku:play:v1';
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
let state;try{state=JSON.parse(localStorage.getItem(key));}catch{}
if(!valid(state))state=generate(seed());
let selected=state.values.findIndex(n=>!n),pencil=false,message='';
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const board=$('#board'),modal=$('#modal');
board.innerHTML=Array.from({length:9},(_,r)=>`<div class="sudoku-row" role="row">${Array.from({length:9},(_,c)=>`<button class="sudoku-cell" role="gridcell" data-cell="${r*9+c}"></button>`).join('')}</div>`).join('');
const cells=[...board.querySelectorAll('[data-cell]')];
$('#keypad').innerHTML=Array.from({length:9},(_,i)=>`<button data-number="${i+1}" aria-label="Enter ${i+1}">${i+1}</button>`).join('');
function render(){
 const bad=conflicts(state.values),done=complete(state),value=state.values[selected];
 cells.forEach((cell,i)=>{
  const n=state.values[i],notes=state.notes[i];
  cell.className='sudoku-cell'+(state.givens[i]?' given':'')+(selected===i?' selected':selected>=0&&peers(i,selected)?' peer':'')+(value&&n===value?' same':'')+(bad.has(i)?' invalid':'');
  cell.tabIndex=i===(selected<0?0:selected)?0:-1;cell.setAttribute('aria-selected',String(i===selected));
  cell.setAttribute('aria-readonly',String(Boolean(state.givens[i]||done)));
  cell.setAttribute('aria-invalid',String(bad.has(i)));
  cell.setAttribute('aria-label',`Row ${Math.floor(i/9)+1}, column ${i%9+1}: ${n||'empty'}${state.givens[i]?', given':notes.length?', notes '+notes.join(', '):''}${bad.has(i)?', conflict':''}`);
  cell.innerHTML=n?String(n):notes.length?'<span class="pencil" aria-hidden="true">'+Array.from({length:9},(_,j)=>'<span>'+(notes.includes(j+1)?j+1:'')+'</span>').join('')+'</span>':'';
 });
 $('#progress').textContent=state.values.filter(Boolean).length+' / 81 filled';
 $('#notes').setAttribute('aria-pressed',String(pencil));
 $('#notes').textContent=pencil?'Notes on':'Notes off';
 $('#undo').disabled=!state.history.length;$('#erase').disabled=done||selected<0||Boolean(state.givens[selected]);$('#hint').disabled=done;$('#notes').disabled=done;
 $('#message').textContent=message;$('#completion').hidden=!done;$('#new-game').hidden=done;
 document.querySelectorAll('[data-number]').forEach(button=>{button.disabled=done;button.classList.toggle('active',Number(button.dataset.number)===value);});
}
function select(i,focus=false){selected=i;render();if(focus)cells[i].focus({preventScroll:true});}
function input(n){if(enter(state,selected,n,pencil)){message='';save();render();if(complete(state))$('#next').focus({preventScroll:true});}}
board.addEventListener('click',event=>{const cell=event.target.closest('[data-cell]');if(cell)select(Number(cell.dataset.cell));});
$('#keypad').addEventListener('click',event=>{const button=event.target.closest('[data-number]');if(button)input(Number(button.dataset.number));});
$('#notes').addEventListener('click',()=>{pencil=!pencil;message=pencil?(state.values[selected]?'Notes on. Select an empty square.':'Notes on.'):'Notes off.';render();});
$('#erase').addEventListener('click',()=>input(0));
$('#undo').addEventListener('click',()=>{if(undo(state)){message='';save();render();}});
$('#hint').addEventListener('click',()=>{const i=hint(state,selected);if(i>=0){selected=i;message=`Row ${Math.floor(i/9)+1}, column ${i%9+1} is ${state.solution[i]}.`;save();render();}});
function open(title,content){$('#modal-title').textContent=title;$('#modal-content').innerHTML=content;modal.showModal();}
function confirm(title,text,label,action){
 open(title,`<p>${text}</p><div class="dialog-actions"><button id="confirm" class="primary">${label}</button><button id="cancel">Keep playing</button></div>`);
 $('#confirm').addEventListener('click',()=>{modal.close();action();});$('#cancel').addEventListener('click',()=>modal.close());
}
function fresh(){state=generate(seed());selected=state.values.findIndex(n=>!n);pencil=false;message='';save();render();}
function newGame(){const progressed=state.values.some((n,i)=>n!==state.givens[i])||state.notes.some(n=>n.length);if(progressed&&!complete(state))confirm('Start a new game?','This replaces your current puzzle.','New game',fresh);else fresh();}
$('#new-game').addEventListener('click',newGame);$('#next').addEventListener('click',fresh);
$('#restart').addEventListener('click',()=>confirm('Restart this puzzle?','Clear your entries and notes, keeping the same puzzle.','Restart',()=>{state.values=[...state.givens];state.notes=Array.from({length:81},()=>[]);state.history=[];message='';save();render();}));
$('#help').addEventListener('click',()=>open('How to play','<p>Fill every row, column and 3 × 3 box with the numbers 1 to 9, once each. The bold numbers are fixed.</p><p>Select a square, then choose a number or type it. Use Notes for pencil marks; entering a number removes that note from its row, column and box. Erase clears a square. Undo restores your previous entry and notes.</p><p>Hint fills the selected square, or another unfinished square if it is already correct. A red square means a number is repeated in its row, column or box.</p><p>Arrow keys move between squares. N toggles notes, Delete clears a square, and Ctrl+Z undoes. Progress stays in this browser.</p>'));
$('#close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',event=>{if(event.target===modal){const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close();}});
document.addEventListener('keydown',event=>{
 if(modal.open||event.altKey||['INPUT','TEXTAREA'].includes(event.target.tagName))return;
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();$('#undo').click();return;}
 if(event.ctrlKey||event.metaKey)return;
 if(/^[1-9]$/.test(event.key)){event.preventDefault();input(Number(event.key));}
 else if(['Backspace','Delete','0'].includes(event.key)){event.preventDefault();input(0);}
 else if(event.key.toLowerCase()==='n'){event.preventDefault();$('#notes').click();}
 else if(event.target.closest('#board')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){
  event.preventDefault();const r=Math.floor(selected/9),c=selected%9;const [dr,dc]={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[event.key];select(((r+dr+9)%9)*9+(c+dc+9)%9,true);
 }
});
save();render();
