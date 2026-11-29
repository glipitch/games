import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,enter,undo,hint,complete,valid,conflicts,peers} from './engine.js';
import {solve} from '../sudoku/solver.js';
test('generated puzzles are varied, deterministic and have exactly one solution',()=>{
 const seen=new Set();
 for(let seed=0;seed<80;seed++){
  const state=generate(seed),result=solve(state.givens);
  assert.equal(result.kind,'unique');assert.deepEqual(result.solution,state.solution);assert.equal(conflicts(state.solution).size,0);
  assert.ok(state.givens.filter(Boolean).length>=33);assert.ok(state.givens.filter(Boolean).length<50);
  assert.ok(state.givens.every((n,i)=>Boolean(n)===Boolean(state.givens[80-i])));
  assert.ok(valid(state));assert.ok(!complete(state));seen.add(state.givens.join(''));
 }
 assert.equal(seen.size,80);assert.deepEqual(generate(73),generate(73));
});
test('entries preserve clues, notes toggle and undo restores notes removed from peers',()=>{
 const state=generate(73),i=state.givens.findIndex(n=>!n),j=state.givens.findIndex((n,j)=>!n&&j!==i&&peers(i,j)),given=state.givens.findIndex(Boolean),n=state.solution[i];
 assert.equal(enter(state,given,0),false);assert.equal(enter(state,-1,3),false);
 enter(state,j,n,true);assert.deepEqual(state.notes[j],[n]);enter(state,j,n,true);assert.deepEqual(state.notes[j],[]);enter(state,j,n,true);
 enter(state,i,n);assert.equal(state.values[i],n);assert.deepEqual(state.notes[j],[]);
 undo(state);assert.equal(state.values[i],0);assert.deepEqual(state.notes[j],[n]);
 enter(state,j,0);assert.deepEqual(state.notes[j],[]);undo(state);assert.deepEqual(state.notes[j],[n]);
});
test('hints correct entries and finish every generated puzzle',()=>{
 for(let seed=0;seed<10;seed++){
  const state=generate(seed),i=state.values.findIndex(n=>!n);enter(state,i,state.solution[i]%9+1);assert.equal(hint(state,i),i);assert.equal(state.values[i],state.solution[i]);
  while(!complete(state))assert.ok(hint(state,-1)>=0);
  assert.equal(hint(state,-1),-1);assert.ok(undo(state));assert.equal(complete(state),false);
 }
});
test('saved puzzles round-trip and malformed or altered clues are rejected',()=>{
 const state=generate(73);assert.ok(valid(JSON.parse(JSON.stringify(state))));assert.equal(valid(null),false);
 const i=state.givens.findIndex(Boolean);state.values[i]=0;assert.equal(valid(state),false);
});
