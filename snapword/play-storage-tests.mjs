import test from 'node:test';
import assert from 'node:assert/strict';
import {continuingGame} from './dist/play-storage.js';
const valid=s=>s?.ok===true;
function storage(values){const map=new Map(Object.entries(values).map(([key,value])=>[key,JSON.stringify(value)]));return {getItem:key=>map.get(key)??null,key:i=>[...map.keys()][i],get length(){return map.size;}};}
const fresh=()=>({ok:true,seed:'fresh'});
test('current play takes priority, including completed games',()=>{
 const current={ok:true,done:true};assert.deepEqual(continuingGame(storage({'g:play':current,'g:free':{ok:true,moves:5}}),'g:',valid,fresh),current);
});
test('migrates latest unfinished progressed puzzle without changing old saves',()=>{
 const old={ok:true,moves:3,mode:'daily',key:'2026-11-28'};
 const saved=storage({'g:daily:2026-11-28':old,'g:daily:2026-11-29':{ok:true,moves:0},'g:free':{ok:true,moves:2}});
 assert.deepEqual(continuingGame(saved,'g:',valid,fresh),{...old,mode:'play',key:''});
 assert.deepEqual(JSON.parse(saved.getItem('g:daily:2026-11-28')),old);
});
test('finished or invalid old games produce a fresh puzzle',()=>{
 assert.deepEqual(continuingGame(storage({'g:free':{ok:true,done:true},'g:daily:2026-11-28':{ok:false}}),'g:',valid,fresh),fresh());
});
test('unavailable or corrupt storage still permits play',()=>{
 assert.deepEqual(continuingGame(undefined,'g:',valid,fresh),fresh());
 assert.deepEqual(continuingGame({getItem:()=>'{',get length(){throw Error();}},'g:',valid,fresh),fresh());
});
