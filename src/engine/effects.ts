import {reactToExperience} from './characterPotential';
import {personal} from './control';
import {observeRelationship} from './social';
import {characterById} from './people';
import type {State} from './game';

const person=characterById;
export function getTrust(s:State,id:string,toward:string){
 return (toward==='player'?s.relations[id]:s.eventSystem.bonds[id+'>'+toward])??30;
}
export function changeTrust(s:State,id:string,delta:number,toward='player'){
 const value=Math.max(0,Math.min(100,getTrust(s,id,toward)+delta));
 if(toward==='player')s.relations[id]=value;
 else s.eventSystem.bonds[id+'>'+toward]=value;
}
export const availableHerbs=(s:State,id:string)=>Math.max(0,(person(s,id)?.herbs??0)-(person(s,id)?.alive?(s.g3?.reservations[id]??0):0));
export function changeHerbs(s:State,id:string,delta:number){
 const owner=person(s,id);
 if(!owner||(delta<0?availableHerbs(s,id):owner.herbs)+delta<0)throw Error('전달할 약초가 없습니다.');
 owner.herbs+=delta;
}
export function transferAsset(s:State,from:string,to:string,resource:'money'|'herbs',amount:number){
 const a=person(s,from),b=person(s,to);
 if(!a||!b||a===b||!Number.isInteger(amount)||amount<0||(resource==='herbs'?availableHerbs(s,from):a[resource])<amount)throw Error('이전할 자산이 부족합니다.');
 a[resource]-=amount;b[resource]+=amount;
}
export function learnFact(s:State,owner:string,factId:string,text:string,source:'experienced'|'received'|'witnessed'='experienced'){
 s.memories.push({owner,factId,at:s.now,text});
 observeRelationship(s,owner,factId);
 if(owner!=='player'&&!s.eventSystem.knowledge.some(k=>k.owner===owner&&k.factId===factId))
  s.eventSystem.knowledge.push({owner,factId,at:s.now,source});
 reactToExperience(s,owner,factId);
}
export function recordWorldFact(s:State,data:Omit<State['facts'][number],'id'|'at'>){
 const fact={id:'fact-'+s.nextId++,at:s.now,...data};s.facts.push(fact);return fact;
}
export function informPlayer(s:State,factId:string,text:string,source='직접 경험'){
 if(s.playerCharacterId!=='player'&&!s.eventSystem.knowledge.some(k=>k.owner===s.playerCharacterId&&k.factId===factId))learnFact(s,s.playerCharacterId,factId,text,source==='직접 경험'?'experienced':'received');
 if(!personal(s).claims.some(c=>c.factId===factId))personal(s).claims.push({factId,at:s.now,text,source});
 personal(s).lastResult=text;reactToExperience(s,s.playerCharacterId,factId);
}
