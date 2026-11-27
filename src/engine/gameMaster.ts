import type {State} from './game';
import {campaignContent as data} from './campaignContent';
import {campaignHere,campaignOffer,campaignResultKnown,canInquire} from './campaign';

const names={free:'자유 행동',dialogue:'대화',encounter:'조우',challenge:'복합 과제',conflict:'충돌',long_activity:'장기 활동'};
/** Read-only selection. Never cast, roll, initialize, discover or consume an opportunity here. */
export function selectGameMaster(s:State){
 if(!s.player.alive||s.player.hp<=0||s.activity)return null;
 const c=s.campaign;
 if(c?.dismissed&&!c.focus)return null;
 const known=!!c?.clues.origin&&s.claims.some(f=>f.factId===c.clues.origin);
 let nodeId:string;
 if(!c){if(s.player.location!=='chengdu')return null;nodeId='sign';}
 else if(c.focus){
  const focused=data.nodes.find(n=>n.id===c.focus);
  nodeId=focused&&(!focused.person||campaignHere(s,focused.person))?focused.id:'approach';
 }else if(campaignResultKnown(s))nodeId=c.phase==='settled'?'aftermath':'closed';
 else if(c.runId)nodeId='waiting';
 else if(c.declined||s.player.location!=='chengdu')return null;
 else nodeId=known?'approach':'sign';
 const node=data.nodes.find(n=>n.id===nodeId)!;
 const options=data.choices.filter(choice=>{
  if(!known)return choice.kind==='discover';
  if(choice.kind==='discover')return false;
  if(choice.kind==='leave')return !!c;
  if(choice.kind==='review')return campaignResultKnown(s)&&!c?.focus;
  if(choice.kind==='report'||choice.kind==='continue')return nodeId==='aftermath'||nodeId==='closed';
  if(choice.kind==='inquire')return canInquire(s)&&!campaignResultKnown(s);
  if(choice.kind==='wait')return nodeId==='waiting';
  if(['aftermath','closed','waiting'].includes(nodeId))return false;
  if(choice.kind==='resolve')return !!c?.heard.includes('approach');
  if(choice.kind==='dialogue')return !c?.heard.includes(choice.node!)&&choice.requires.every(n=>c?.heard.includes(n));
  if(choice.kind==='plan')return choice.requires.every(n=>c?.heard.includes(n))&&nodeId!=='setback';
  return !c?.declined;
 }).map(choice=>({...campaignOffer(s,choice.id),intent:choice.intent,approach:choice.approach,risk:choice.risk,effect:choice.effect}))
  .filter(q=>!q.reason||['resolve','report'].includes(data.choices.find(c=>c.id===q.target)?.kind??''));
 if(!options.length)return null;
 // No internal phase, progress, pressure, goals, cast scores or unreceived result is projected.
 return {title:node.title,type:names[node.type],text:node.text,focused:!!c?.focus,
  participant:node.person?s.npcs[node.person].name:undefined,deadline:known&&!campaignResultKnown(s)?c?.deadline??null:null,
  check:known&&c?.outcome?({critical_success:'대성공',success:'성공',partial:'부분 성공',failure:'실패',critical_failure:'대실패',refused:'거절'}[c.outcome]):undefined,
  clues:known?Object.entries(c!.clues).filter(([,id])=>s.claims.some(f=>f.factId===id)).map(([key,id])=>({id,label:key==='invoice'?'두 장의 인수증':key==='wages'?'품삯과 인수 조건':'멈춘 약재 운송'})):[],options};
}
