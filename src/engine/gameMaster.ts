import {excursionScene} from './excursions';
import {controlled,personal} from './control';
import type {State} from './game';
import {campaignContent as data} from './campaignContent';
import {campaignHere,campaignOffer,campaignResultKnown,canInquire} from './campaign';

const names={free:'자유 행동',dialogue:'대화',encounter:'조우',challenge:'복합 과제',conflict:'충돌',long_activity:'장기 활동'};
/** Read-only selection. Never cast, roll, initialize, discover or consume an opportunity here. */
function campaignScene(s:State){
 if(s.playerCharacterId!=='player')return null;
 if(!controlled(s).alive||controlled(s).hp<=0||personal(s).activity)return null;
 const c=s.campaign;
 if(c?.dismissed&&!c.focus)return null;
 const known=!!c?.clues.origin&&personal(s).claims.some(f=>f.factId===c.clues.origin);
 let nodeId:string;
 if(!c){if(controlled(s).location!=='chengdu')return null;nodeId='sign';}
 else if(campaignResultKnown(s))nodeId=c.phase==='settled'?'aftermath':'closed';
 else if(c.focus){
  const focused=data.nodes.find(n=>n.id===c.focus);
  nodeId=focused&&(!focused.person||campaignHere(s,focused.person))?focused.id:'approach';
 }else if(c.runId)nodeId='waiting';
 else if(c.declined||controlled(s).location!=='chengdu')return null;
 else nodeId=known?'approach':'sign';
 const node=data.nodes.find(n=>n.id===nodeId)!;
 const options=data.choices.filter(choice=>{
  if(!known&&!campaignResultKnown(s))return choice.kind==='discover';
  if(choice.kind==='discover')return false;
  if(choice.kind==='leave')return !!c;
  if(choice.kind==='review')return campaignResultKnown(s)&&!c?.focus;
  if(choice.kind==='report'||choice.kind==='continue')return (nodeId==='aftermath'||nodeId==='closed')&&!(choice.kind==='report'&&c?.reportId);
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
 return {nodeId,title:node.title,type:names[node.type],text:node.text,focused:!!c?.focus,
  participant:node.person?s.npcs[node.person].name:undefined,deadline:known&&!campaignResultKnown(s)?c?.deadline??null:null,
  check:known&&c?.outcome?({critical_success:'대성공',success:'성공',partial:'부분 성공',failure:'실패',critical_failure:'대실패',refused:'거절'}[c.outcome]):undefined,
  clues:known?Object.entries(c!.clues).filter(([,id])=>personal(s).claims.some(f=>f.factId===id)).map(([key,id])=>({id,label:key==='invoice'?'두 장의 인수증':key==='wages'?'품삯과 인수 조건':'멈춘 약재 운송'})):[],options};
}

// Providers share presentation and timing rules; each domain retains its own canonical state.
import {selectEncounterScene} from './encounters';
import {selectDialogue} from './dialogue';
import {quote,type Offer} from './actions';
import {availableStorylets} from './events';
import {stories} from './correspondence';
import {travelling} from './people';
import type {Command} from './game';
export type GMScene={id:string;nodeId?:string;source:'campaign'|'encounter'|'dialogue'|'request'|'message'|'activity';title:string;type:string;text:string;focused:boolean;participant?:string;deadline:number|null;check?:string;clues:{id:string;label:string}[];options:(Offer&{intent?:string;approach:string;risk?:string;effect?:string})[]};
const decorate=(q:Offer,approach='선택')=>({...q,approach,intent:q.detail,risk:''});
function allowedFact(s:State,id:string){return !s.eventSystem.encounters.dismissed.includes(id)&&(s.eventSystem.encounters.deferred[id]??0)<=s.now}
export function sceneControlOffer(s:State,target?:string):Offer{
 const [op,id]=target?.split(':')??[];return {action:'scene',target,label:op==='defer'?'하루 뒤 다시 생각한다':'이 소식을 읽고 내 일로 돌아간다',minutes:0,fee:0,detail:'세계의 시간과 기한은 멈추지 않는다.',reason:['dismiss','defer'].includes(op)&&personal(s).claims.some(c=>c.factId===id)?'':'알고 있는 소식만 정리할 수 있습니다.'};
}
export function performSceneControl(s:State,cmd:Command):string{
 const q=sceneControlOffer(s,cmd.target);if(q.reason)return q.reason;
 const [op,id]=cmd.target!.split(':');const m=s.eventSystem.encounters;
 if(op==='defer')m.deferred[id]=s.now+1440;else if(!m.dismissed.includes(id))m.dismissed.push(id);
 return '';
}
export function selectSceneCandidates(s:State):{priority:number;scene:GMScene}[]{
 if(!controlled(s).alive||controlled(s).hp<=0||controlled(s).age<6||personal(s).activity)return [];
 const candidates:{priority:number;scene:GMScene}[]=[];
 const add=(priority:number,scene:GMScene|null)=>{if(scene)candidates.push({priority,scene})};
 const d=selectDialogue(s);
 if(d)add(120,{id:'dialogue',source:'dialogue',title:'대화 · '+d.speaker,type:'대화',text:d.speech,focused:true,participant:d.speaker,deadline:null,clues:[],options:[...d.topics,...d.options].map(q=>decorate(q,'대화'))});
 const start=personal(s).claims.find(c=>s.facts.some(f=>f.id===c.factId&&f.kind==='start'));
 if(s.scenario==='aspirant'&&controlled(s).location==='qingcheng'&&start&&allowedFact(s,start.factId)&&!personal(s).claims.some(c=>s.facts.some(f=>f.id===c.factId&&['dialogue','learn','trial'].includes(f.kind)))){
  const teacher=s.npcs.qing_mu;if(teacher.alive&&teacher.hp>0&&teacher.location==='qingcheng'&&!travelling(s,teacher.id)&&!s.autonomy?.schedules[teacher.id]?.task)add(35,{id:start.factId,source:'activity',title:'산문에서 묻는 까닭',type:'첫 만남',text:'청무는 들고 온 짐보다 산문을 두드린 까닭을 먼저 물었다. 어떤 무공을 배우고 싶은지, 아직 모르겠는지 말할 수 있다. 먼저 생업을 구하거나 다른 길로 떠나도 산문의 시간은 흐른다.',participant:teacher.name,focused:false,deadline:null,clues:[],options:[decorate(quote(s,s.playerCharacterId,'talk',teacher.id),'내 뜻을 말한다'),decorate(quote(s,s.playerCharacterId,'learn','steps'),'기초 보법을 청한다'),decorate(sceneControlOffer(s,'dismiss:'+start.factId),'다른 삶을 선택한다')]});
 }
 const journey=excursionScene(s);if(journey&&allowedFact(s,journey.fact.id))add(90,{id:journey.fact.id,source:'activity',title:journey.definition.name+'에서 확인한 것',type:'발견 이후',text:journey.fact.text,focused:false,deadline:null,clues:[{id:journey.fact.id,label:'직접 왕복하며 확인한 길과 배움'}],options:[decorate(sceneControlOffer(s,'dismiss:'+journey.fact.id),'내 일로 돌아간다')]});
 const c=campaignScene(s);
 if(c)add(c.focused?110:s.campaign?.runId||s.campaign?.resultFact?85:30,{...c,id:'campaign',source:'campaign'});
 const e=selectEncounterScene(s);
 if(e)add(e.focused?115:60,{...e,id:e.instanceId,source:'encounter'});
 const request=s.facts.find(f=>f.kind==='request');
 if(request&&personal(s).claims.some(c=>c.factId===request.id)&&s.request==='open'&&s.now<request.at+7*1440&&!s.facts.some(f=>f.deaths?.includes('tang_soyeon')&&personal(s).claims.some(c=>c.factId===f.id))&&!s.eventSystem.jobs.some(j=>['item','decline'].includes(j.kind))){
  const choices=availableStorylets(s);if(choices.length)add(80,{id:request.id,source:'request',title:'당소연의 부탁',type:'대화와 돌봄',text:'전해 받은 약초 부탁에 응답하거나 내 일을 이어갈 수 있다.',focused:false,deadline:request.at+7*1440,clues:[],options:choices.map(c=>decorate(quote(s,s.playerCharacterId,c.action),'응답'))});
 }
 const known=new Set(personal(s).claims.map(c=>c.factId));
 const runs=s.eventSystem.runs.filter(r=>!stories.find(t=>t.id===r.story)?.context?.includes('campaign'));
 for(const r of runs){
  const message=[...r.messages].reverse().find(m=>m.to===s.playerCharacterId&&m.status==='delivered'&&known.has(m.factId));
  if(!message||!allowedFact(s,message.factId)||s.now-message.at>3*1440)continue;
  const template=stories.find(t=>t.id===r.story)!;if(template.intent&&s.now>=r.deadline)continue;
  const from=s.npcs[message.from],options:GMScene['options']=[];
  if(from?.alive&&from.hp>0&&from.location===controlled(s).location&&!travelling(s,from.id)){
   if(template.intent)for(const action of ['gift','decline_aid'])options.push(decorate(quote(s,s.playerCharacterId,action,from.id),'부탁에 응답'));
   else options.push(decorate(quote(s,s.playerCharacterId,'talk',from.id),'답신 뒤 대화'));
  }
  for(const op of ['defer','dismiss'])options.push(decorate(sceneControlOffer(s,op+':'+message.factId)));
  add(template.intent?75:40,{id:message.factId,source:'message',title:template.title,type:template.intent?'부탁':'서신 뒤의 상황',text:personal(s).claims.find(c=>c.factId===message.factId)!.text,focused:false,participant:from?.name,deadline:template.intent?r.deadline:null,clues:[],options});
 }
 const activity=[...s.facts].reverse().find(f=>known.has(f.id)&&allowedFact(s,f.id)&&s.now-f.at<1440&&f.actorIds?.some(id=>id!==s.playerCharacterId)&&['travel','hostile','spar'].includes(f.kind)&&f.text!==personal(s).lastResult);
 if(activity){
  const actor=activity.actorIds?.map(id=>s.npcs[id]).find(p=>p?.alive&&p.hp>0&&p.location===controlled(s).location&&!travelling(s,p.id));
  if(actor)add(10,{id:activity.id,source:'activity',title:'그 뒤에 남은 사람',type:'인지한 활동',text:activity.text,focused:false,participant:actor.name,deadline:null,clues:[],options:[decorate(quote(s,s.playerCharacterId,'talk',actor.id),'후속 대화'),decorate(sceneControlOffer(s,'dismiss:'+activity.id))]});
 }
 return candidates.sort((a,b)=>b.priority-a.priority||(a.scene.id<b.scene.id?-1:a.scene.id>b.scene.id?1:0));
}
/** Pure provider selection. No world mutation, casting or RNG on read. */
export function selectGameMaster(s:State){return selectSceneCandidates(s)[0]?.scene??null}

/** A thread is a projection of known cause IDs, not an additional narrative state. */
export function selectStoryThread(s:State,sceneId?:string){const known=new Map(personal(s).claims.map(c=>[c.factId,c]));const facts=new Map(s.facts.map(f=>[f.id,f]));const i=[...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes].find(i=>i.id===sceneId);const root=i?(i.result&&known.has(i.result)?i.result:i.sign):sceneId==='campaign'?s.campaign?.resultFact??s.campaign?.clues.origin:sceneId&&facts.has(sceneId)?sceneId:personal(s).claims.at(-1)?.factId;const visited=new Set<string>(),result:{id:string;at:number;text:string}[]=[];
 function visit(id:string,depth:number){if(depth>5||visited.has(id)||!known.has(id))return;visited.add(id);const f=facts.get(id);if(!f)return;for(const source of f.causeIds??[])visit(source,depth+1);result.push({id,at:f.at,text:known.get(id)!.text});}if(root)visit(root,0);return result.slice(-5);
}
