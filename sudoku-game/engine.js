import {solve,conflicts} from '../sudoku/solver.js';
export {conflicts};
const copy=value=>JSON.parse(JSON.stringify(value));
export const peers=(a,b)=>Math.floor(a/9)===Math.floor(b/9)||a%9===b%9||(Math.floor(a/27)===Math.floor(b/27)&&Math.floor(a%9/3)===Math.floor(b%9/3));
function random(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(values,rng){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function generate(seed){
 const rng=random(seed),solution=Array(81).fill(0),rows=Array(9).fill(0),cols=Array(9).fill(0),boxes=Array(9).fill(0);
 function fill(){
  let cell=-1,options=[];
  for(let i=0;i<81;i++)if(!solution[i]){
   const r=Math.floor(i/9),c=i%9,b=Math.floor(r/3)*3+Math.floor(c/3);
   const allowed=[1,2,3,4,5,6,7,8,9].filter(n=>!((rows[r]|cols[c]|boxes[b])&(1<<n)));
   if(!allowed.length)return false;
   if(cell<0||allowed.length<options.length){cell=i;options=allowed;if(options.length===1)break;}
  }
  if(cell<0)return true;
  const r=Math.floor(cell/9),c=cell%9,b=Math.floor(r/3)*3+Math.floor(c/3);
  for(const n of shuffle(options,rng)){const bit=1<<n;solution[cell]=n;rows[r]|=bit;cols[c]|=bit;boxes[b]|=bit;if(fill())return true;solution[cell]=0;rows[r]&=~bit;cols[c]&=~bit;boxes[b]&=~bit;}
  return false;
 }
 fill();const givens=[...solution];let count=81;
 for(const i of shuffle(Array.from({length:41},(_,i)=>i),rng)){
  const j=80-i,removed=i===j?1:2;if(count-removed<33)continue;
  const a=givens[i],b=givens[j];givens[i]=givens[j]=0;
  if(solve(givens).kind==='unique')count-=removed;else{givens[i]=a;givens[j]=b;}
 }
 return{version:1,seed:seed>>>0,givens,solution,values:[...givens],notes:Array.from({length:81},()=>[]),history:[]};
}
export const complete=state=>state.values.every((n,i)=>n===state.solution[i]);
export function enter(state,index,value,pencil=false){
 if(index<0||index>80||state.givens[index]||!Number.isInteger(value)||value<0||value>9||complete(state))return false;
 const previous={values:[...state.values],notes:copy(state.notes)};
 if(pencil&&value){
  if(state.values[index])return false;
  const notes=state.notes[index];state.notes[index]=notes.includes(value)?notes.filter(n=>n!==value):[...notes,value].sort();
 }else{
  if(state.values[index]===value&&!state.notes[index].length)return false;
  state.values[index]=value;state.notes[index]=[];
  if(value)for(let i=0;i<81;i++)if(peers(i,index))state.notes[i]=state.notes[i].filter(n=>n!==value);
 }
 state.history.push(previous);if(state.history.length>200)state.history.shift();return true;
}
export function undo(state){const previous=state.history.pop();if(!previous)return false;Object.assign(state,previous);return true;}
export function hint(state,index){
 if(complete(state))return -1;
 if(index<0||state.givens[index]||state.values[index]===state.solution[index])index=state.values.findIndex((n,i)=>n!==state.solution[i]);
 return enter(state,index,state.solution[index])?index:-1;
}
export function valid(state){
 const digits=a=>Array.isArray(a)&&a.length===81&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=9);
 if(state?.version!==1||!Number.isInteger(state.seed)||!digits(state.givens)||!digits(state.solution)||!digits(state.values)||!Array.isArray(state.notes)||state.notes.length!==81||!state.notes.every(notes=>Array.isArray(notes)&&notes.every(n=>Number.isInteger(n)&&n>=1&&n<=9))||!Array.isArray(state.history))return false;
 if(state.solution.some(n=>!n)||conflicts(state.solution).size)return false;
 return state.givens.every((n,i)=>!n||(n===state.solution[i]&&n===state.values[i]));
}
