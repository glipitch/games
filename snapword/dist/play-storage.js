// Copy an unfinished legacy puzzle into the single continuing game. Original
// saves remain available to older open tabs and are never removed by migration.
export function continuingGame(storage,prefix,valid,fresh){
 const read=key=>{try{return JSON.parse(storage.getItem(prefix+key));}catch{return null;}};
 const current=read('play');if(valid(current))return current;
 const candidates=[];
 try{
  const keys=Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(key=>key?.startsWith(prefix+'daily:')).sort().reverse();
  candidates.push(...keys.map(key=>read(key.slice(prefix.length))));
 }catch{}
 candidates.push(read('free'),read('practice'));
 const unfinished=candidates.filter(state=>state&&!state.done&&!state.finished&&valid(state));
 const old=unfinished.find(state=>state.started||state.moves||state.hints)||unfinished[0];
 return old?{...old,mode:'play',key:''}:fresh();
}
