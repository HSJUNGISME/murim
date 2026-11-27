import {classify} from './checks';
import { nextRandomWord } from './random';
import { bindRoles, roleRule, expireCorrespondence, receiveEffects, receiptEffect, runsSchema, route, learnFact, changeTrust, changeHerbs, canReceive, nextCorrespondence, deliverCorrespondence } from './correspondence';
import { z } from 'zod';
import raw from '../data/events.json';
import rawStorylets from '../data/storylets.json';
import rawCareOutcomes from '../data/care_outcomes.json';
import rawCasting from '../data/casting.json';
import peopleCatalog from '../data/content.json';
import type { State, Outcome } from './game';

const int=z.number().int();
const requestPhase=z.enum(['scheduled','open','helped','declined','expired']);
const clockName=z.enum(['trust','pressure','support']);
const Condition=z.discriminatedUnion('op',[
 z.object({op:z.literal('alive'),who:z.literal('role')}),z.object({op:z.literal('same_location'),who:z.literal('role')}),
 z.object({op:z.literal('flag'),name:z.enum(['met','pressure','decision','trial']),value:z.boolean()}),
 z.object({op:z.enum(['memory','no_memory']),who:z.literal('role'),text:z.string()}),
 z.object({op:z.literal('request'),value:z.enum(['scheduled','open','helped','declined','expired'])}),
 z.object({op:z.literal('request_in'),values:z.array(requestPhase).min(1)}),
 z.object({op:z.literal('scenario'),value:z.enum(['commoner','aspirant'])}),
 z.object({op:z.literal('clock_at_least'),clock:z.enum(['trust','pressure','support']),value:int}),
 z.object({op:z.literal('relation_at_least'),value:int}),
 z.object({op:z.literal('knows_fact'),who:z.enum(['player','role']),kind:z.string().min(1)}),
 z.object({op:z.literal('has_herbs'),who:z.enum(['player','role']),minimum:int.nonnegative()}),
]);
const Effect=z.discriminatedUnion('op',[
 z.object({op:z.literal('set_flag'),name:z.enum(['met','pressure','decision','trial','decisionDelivered']),value:z.boolean()}),
 z.object({op:z.literal('record'),kind:z.string(),text:z.string(),known:z.boolean()}),
 z.object({op:z.literal('memory'),owner:z.literal('role'),text:z.string()}),
 z.object({op:z.literal('relation'),who:z.literal('role'),amount:int}),
 z.object({op:z.literal('clock'),clock:z.enum(['trust','pressure','support']),amount:int}),
 z.object({op:z.literal('request'),value:z.enum(['scheduled','open','helped','declined','expired'])}),
 z.object({op:z.literal('schedule'),job:z.enum(['request_letter','decision_letter','deadline','decision']),delay:int.nonnegative(),delivery:z.boolean().default(false)}),
 z.object({op:z.literal('inform'),fact:z.string(),text:z.string().optional(),memory:z.string().optional(),source:z.string(),mode:z.enum(['append','replace']),flag:z.literal('decisionDelivered').optional()}),
 z.object({op:z.literal('receipt'),cargo:int.min(0).max(1),kind:z.string(),text:z.string(),effects:z.array(receiptEffect),clock:clockName.optional()}),
 z.object({op:z.literal('apply_received'),effects:z.array(receiptEffect),clock:clockName}),
 z.object({op:z.literal('player_hp'),amount:int}),
 z.object({op:z.literal('dispatch'),kind:z.enum(['item','decline'])}),
 z.object({op:z.literal('sender_memory'),text:z.string()}),
 ...(['fail_delivery','return_item'] as const).map(op=>z.object({op:z.literal(op)})),
 z.object({op:z.literal('decide'),kind:z.string(),resourceThreshold:int.nonnegative(),supportClock:clockName,pressureClock:clockName,supportMemories:z.array(z.string()),decisionMemory:z.string(),options:z.array(z.object({id:z.string(),base:z.number(),relationWeight:z.number(),supportWeight:z.number(),memoryWeight:z.number(),goalWeight:z.number(),resourceWeight:z.number(),pressureWeight:z.number(),minMoney:int.nonnegative(),goalIncludes:z.string(),profession:z.string(),affiliation:z.string(),goal:z.string(),location:z.enum(['chengdu','tang','qingcheng']),text:z.string(),consumeHerb:z.boolean()})).min(1)}),
 z.object({op:z.literal('contest'),outcomes:z.record(z.enum(['critical_success','success','partial','failure','critical_failure']),z.object({text:z.string(),damage:int.nonnegative()}))}),
 z.object({op:z.literal('trial'),dc:int,outcomes:z.record(z.enum(['critical_success','success','partial','failure','critical_failure']),z.object({text:z.string(),affiliation:z.string()}))}),
 z.object({op:z.literal('purchase'),kind:z.string(),sellerMemory:z.string(),seller:z.string(),price:int.nonnegative(),successText:z.string(),failureText:z.string(),successMemory:z.string(),failureMemory:z.string()}),

]).and(z.object({when:z.array(Condition).optional()}));
export const TemplateSchema=z.object({id:z.string().min(1),trigger:z.string().min(1),role:z.string().min(1),priority:int,weight:z.number().nonnegative(),repeat:z.enum(['once','once_world','once_character','once_pair','cooldown','repeatable']),lifecycle:z.enum(['instant','deadline']).default('instant'),cooldown:int.nonnegative().optional(),conditions:z.array(Condition),effects:z.array(Effect)});
export const TemplatesSchema=z.array(TemplateSchema).superRefine((all,ctx)=>{const ids=all.map(x=>x.id);if(new Set(ids).size!==ids.length)ctx.addIssue({code:'custom',message:'중복 사건 ID'});for(const t of all){if(!peopleCatalog.npcs.some(n=>n.id===t.role))ctx.addIssue({code:'custom',message:`등장인물 참조 오류: ${t.role}`});if(!['talk','request','request_letter','deadline','decision','trial','care','send_item','send_decline','ask_help','item_arrival','decline_arrival','decision_arrival','delivery_failed','delivery_return','spar'].includes(t.trigger))ctx.addIssue({code:'custom',message:`알 수 없는 trigger: ${t.trigger}`});if(t.repeat==='cooldown'&&t.cooldown===undefined)ctx.addIssue({code:'custom',message:'재발 대기 시간 없음'});for(const e of t.effects){if(e.op==='schedule'&&!all.some(x=>x.trigger===(e.job==='decision_letter'?'decision_arrival':e.job)))ctx.addIssue({code:'custom',message:`후속 사건 없음: ${e.job}`});if(e.op==='purchase'&&!peopleCatalog.npcs.some(n=>n.id===e.seller))ctx.addIssue({code:'custom',message:`거래 상대 참조 오류: ${e.seller}`})}}});
export const templates=TemplatesSchema.parse(raw);
const careRules=z.object({attribute:z.literal('insight'),skill:z.literal('medicine'),dc:int,outcomes:z.record(z.enum(['critical_success','success','partial','failure','critical_failure']),z.array(Effect))}).parse(rawCareOutcomes);
const careOutcomes=careRules.outcomes;
const CastingSchema=z.object({candidateIds:z.array(z.string()),excludedIds:z.array(z.string()),professionContains:z.string(),minimumHerbs:int.nonnegative(),herbsWeight:z.number(),relationWeight:z.number()}).superRefine((spec,ctx)=>{if(new Set(spec.candidateIds).size!==spec.candidateIds.length||[...spec.candidateIds,...spec.excludedIds].some(id=>!peopleCatalog.npcs.some(n=>n.id===id)))ctx.addIssue({code:'custom',message:'잘못된 배역 후보'});});
export const assistanceCasting=CastingSchema.parse(rawCasting);
export function castCandidates(s:State,value:unknown){
  const spec=CastingSchema.parse(value);
  return spec.candidateIds.filter(id=>!spec.excludedIds.includes(id)).filter(id=>{
    const role=roleRule.parse({name:'helper',person:id,nearby:true,minHerbs:spec.minimumHerbs});
    return bindRoles(s,[role]) && s.npcs[id].profession.includes(spec.professionContains);
  }).map(id=>({id,score:s.npcs[id].herbs*spec.herbsWeight+(s.relations[id]??30)*spec.relationWeight}))
    .sort((a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0));
}

export const storylets=z.array(z.object({action:z.enum(['help','care','ask_help','decline']),label:z.string(),detail:z.string(),requires:z.enum(['herb','soyeon','helper','none'])})).parse(rawStorylets);
export function availableStorylets(s:State){const f=s.facts.find(f=>f.kind==='request');if(s.request!=='open'||!f||!s.claims.some(c=>c.factId===f.id))return [];const pending=s.eventSystem.jobs.some(j=>j.kind==='item'||j.kind==='decline');return storylets.filter(choice=>choice.requires!=='soyeon'||s.npcs.tang_soyeon.alive&&s.npcs.tang_soyeon.location===s.player.location).filter(choice=>choice.requires!=='helper'||castCandidates(s,assistanceCasting).length>0).map(choice=>({...choice,disabled:pending?'응답이 전달 중입니다.':choice.requires==='herb'&&s.player.herbs<1?'약초가 필요합니다.':''}));}
const Job=z.object({origin:z.enum(['chengdu','tang','qingcheng']).optional(),sentAt:int.nonnegative().optional(),id:z.string(),at:int.nonnegative(),kind:z.enum(['request','request_letter','deadline','decision','item','decline','decision_letter','return_item']),from:z.string().optional(),to:z.string().optional(),destination:z.enum(['chengdu','tang','qingcheng']).optional(),factId:z.string().optional(),item:z.literal('herb').optional()});
const Instance=z.object({actorId:z.string().optional(),id:z.string(),templateId:z.string(),at:int.nonnegative(),role:z.string(),status:z.enum(['active','resolved','expired','cancelled']),deadline:int.nonnegative().optional(),outcome:z.enum(['critical_success','success','partial','failure','critical_failure']).optional()});
const RecordSchema=z.object({id:z.string(),instanceId:z.string(),effectIndex:int.nonnegative(),at:int.nonnegative()});
export const EventStateSchema=z.object({bonds:z.record(z.string(),int.min(0).max(100)).default({}),runs:runsSchema.default([]),instances:z.array(Instance),records:z.array(RecordSchema),jobs:z.array(Job),completedJobs:z.array(z.string()),knowledge:z.array(z.object({owner:z.string(),factId:z.string(),at:int.nonnegative(),source:z.enum(['experienced','received','migrated','witnessed'])})),clocks:z.object({trust:int.min(0).max(10),pressure:int.min(0).max(10),support:int.min(0).max(10)})}).superRefine((e,ctx)=>{for(const list of [e.instances,e.records,e.jobs])if(new Set(list.map(x=>x.id)).size!==list.length)ctx.addIssue({code:'custom',message:'중복 사건 ID'});if(new Set(e.completedJobs).size!==e.completedJobs.length||e.jobs.some(j=>e.completedJobs.includes(j.id)))ctx.addIssue({code:'custom',message:'이미 처리한 예약 사건'});if(e.records.some(r=>r.id!==`${r.instanceId}:${r.effectIndex}`||!e.instances.some(i=>i.id===r.instanceId&&i.at<=r.at)))ctx.addIssue({code:'custom',message:'사건 기록 참조 오류'});if(e.records.some(r=>{const instance=e.instances.find(i=>i.id===r.instanceId);const template=templates.find(t=>t.id===instance?.templateId);const effects=template?.id==='care'&&instance?.outcome?careOutcomes[instance.outcome]:template?.effects;return !effects||r.effectIndex>=effects.length}))ctx.addIssue({code:'custom',message:'알 수 없는 효과 기록'});if(new Set(e.knowledge.map(k=>k.owner+'>'+k.factId)).size!==e.knowledge.length)ctx.addIssue({code:'custom',message:'중복 지식 기록'});if(e.jobs.some(j=>j.kind==='item'&&(!j.from||!j.to||!j.destination||!j.factId||j.item!=='herb')||j.kind==='decline'&&(!j.from||!j.to||!j.destination||!j.factId)||j.kind==='return_item'&&(!j.from||j.item!=='herb')||j.kind==='decision_letter'&&(!j.from||!j.to||!j.factId)))ctx.addIssue({code:'custom',message:'잘못된 배송 일정'});if(e.instances.some(i=>i.deadline!==undefined&&i.deadline<i.at))ctx.addIssue({code:'custom',message:'사건 기한 오류'});if(e.instances.some(i=>!templates.some(t=>t.id===i.templateId&&t.role===i.role)))ctx.addIssue({code:'custom',message:'사건 템플릿 참조 오류'})});
export type EventState=z.infer<typeof EventStateSchema>;
type Template=z.infer<typeof TemplateSchema>;type E=z.infer<typeof Effect>;type C=z.infer<typeof Condition>;type JobType=z.infer<typeof Job>;
const DAY=1440;
const newId=(s:State,p:string)=>`${p}-${s.nextId++}`;
const actor=(s:State,id:string)=>id==='player'?s.player:s.npcs[id];
function record(s:State,kind:string,text:string,known:boolean,provenance?:{actorIds?:string[];causeIds?:string[]}){const f={id:newId(s,'fact'),at:s.now,kind,text,...provenance};s.facts.push(f);if(known){s.claims.push({factId:f.id,at:s.now,text,source:'직접 경험'});s.lastResult=text}return f.id}
export const rememberFact=learnFact;
const addMemory=learnFact;
function schedule(s:State,job:Omit<JobType,'id'>){s.eventSystem.jobs.push({id:newId(s,'job'),...job})}
export function initialEvents(now=0):EventState{return{bonds:{},runs:[],instances:[],records:[],completedJobs:[],knowledge:[],jobs:now<2*DAY?[{id:'job-initial-request',at:2*DAY,kind:'request'}]:[],clocks:{trust:0,pressure:0,support:0}}}
function eligible(s:State,t:Template,role:string,actorId:string){const target=actor(s,role);if(!target)return false;const prior=s.eventSystem.instances.filter(i=>i.templateId===t.id&&(t.repeat==='once_world'||i.role===role)&&(t.repeat!=='once_pair'||(i.actorId??'player')===actorId)&&i.status!=='cancelled');if(['once','once_world','once_character','once_pair'].includes(t.repeat)&&prior.length)return false;if(t.repeat==='cooldown'&&prior.some(i=>s.now-i.at<(t.cooldown??0)))return false;return t.conditions.every(c=>matches(s,role,c,actorId))}
function matches(s:State,role:string,c:C,actorId='player'){
 const target=actor(s,role);
 switch(c.op){case 'alive':return target.alive&&target.hp>0;case 'same_location':return target.location===actor(s,actorId)?.location;case 'flag':return s[c.name]===c.value;case 'memory':return s.memories.some(m=>m.owner===role&&m.text===c.text);case 'no_memory':return !s.memories.some(m=>m.owner===role&&m.text===c.text);case 'request_in':return c.values.includes(s.request);case 'request':return s.request===c.value;case 'scenario':return s.scenario===c.value;case 'clock_at_least':return s.eventSystem.clocks[c.clock]>=c.value;case 'relation_at_least':return (s.relations[role]??30)>=c.value;case 'has_herbs':return (c.who==='player'?s.player:target).herbs>=c.minimum;case 'knows_fact':return c.who==='player'?s.claims.some(claim=>s.facts.some(f=>f.id===claim.factId&&f.kind===c.kind)):s.eventSystem.knowledge.some(k=>k.owner===role&&s.facts.some(f=>f.id===k.factId&&f.kind===c.kind))}
}
export function availableEvents(s:State,trigger:string,role?:string,actorId='player'){return templates.filter(t=>t.trigger===trigger&&(!role||role===t.role)&&eligible(s,t,t.role,actorId)).sort((a,b)=>b.priority-a.priority||(a.id<b.id?-1:a.id>b.id?1:0))}
function random(s:State,max:number){s.rng=nextRandomWord(s.rng);return s.rng%max}
export function weightedPick<T extends {weight:number}>(items:T[],unitDraw:number,noEventWeight=0):T|undefined{if(!Number.isFinite(unitDraw)||unitDraw<0||unitDraw>=1||!Number.isFinite(noEventWeight)||noEventWeight<0||items.some(x=>!Number.isFinite(x.weight)||x.weight<0))throw Error('가중치 또는 추첨값 오류');const total=items.reduce((n,t)=>n+t.weight,noEventWeight);if(total<=0)return undefined;let draw=unitDraw*total;if(draw<noEventWeight)return undefined;draw-=noEventWeight;return items.find(t=>(draw-=t.weight)<0)}
function choose(s:State,candidates:Template[],noEventWeight=0){if(!candidates.length)return undefined;const top=candidates.filter(t=>t.priority===candidates[0].priority&&t.weight>0);if(top.length===1&&noEventWeight===0)return top[0];if(!top.length)return undefined;return weightedPick(top,random(s,1000000)/1000000,noEventWeight)}

function finishRequest(s:State,status:'resolved'|'expired'|'cancelled'){const active=s.eventSystem.instances.find(i=>i.templateId==='request'&&i.status==='active');if(active)active.status=status}
function apply(s:State,instanceId:string,index:number,e:E,role:string,context:{factId:string;sender?:string;actorId?:string;job?:JobType}){const key=`${instanceId}:${index}`;if(s.eventSystem.records.some(r=>r.id===key))return;const target=actor(s,role)!;
 if(e.when&&!e.when.every(c=>matches(s,role,c,context.actorId)))return;
 switch(e.op){
 case 'set_flag':s[e.name]=e.value;break;
 case 'record':{const sender=context.sender?actor(s,context.sender):undefined;context.factId=record(s,e.kind,e.text.replaceAll('{sender}',sender?.name??''),e.known);break}
 case 'memory':if(!context.factId)throw Error('기억에 사실이 필요합니다.');addMemory(s,role,context.factId,e.text);break;
 case 'relation':changeTrust(s,role,e.amount);break;
 case 'clock':s.eventSystem.clocks[e.clock]=Math.max(0,Math.min(10,s.eventSystem.clocks[e.clock]+e.amount));break;
 case 'request':s.request=e.value;if(e.value==='helped'||e.value==='declined')finishRequest(s,'resolved');else if(e.value==='expired')finishRequest(s,'expired');break;
 case 'schedule':{schedule(s,e.delivery?{...route(s,role,'player',e.delay),kind:e.job,factId:context.factId}:{at:s.now+e.delay,kind:e.job});if(e.job==='deadline'){const active=s.eventSystem.instances.find(i=>i.id===instanceId);if(active)active.deadline=s.now+e.delay}}break;
 case 'inform':{
  const fact=s.facts.find(f=>context.job?.factId?f.id===context.job.factId:f.kind===e.fact);
  if(!fact || s.claims.some(c=>c.factId===fact.id))break;
  const text=e.text??fact.text;
  s.claims.push({factId:fact.id,at:s.now,text,source:e.source});
  if(e.memory)addMemory(s,'player',fact.id,e.memory);
  if(e.flag)s[e.flag]=true;
  s.lastResult=e.mode==='append'?s.lastResult+'\n\n'+text:text;
  break;
 }
 case 'purchase':{
  const seller=s.npcs[e.seller];
  const canBuy=seller.alive&&seller.hp>0&&seller.location===target.location&&seller.herbs>0&&target.money>=e.price;
  if(canBuy){
   target.money-=e.price;
   seller.money+=e.price;
   changeHerbs(s,seller.id,-1);
   changeHerbs(s,role,1);
  }
  context.factId=record(s,e.kind,canBuy?e.successText:e.failureText,false);
  addMemory(s,role,context.factId,canBuy?e.successMemory:e.failureMemory);
  if(canBuy)addMemory(s,seller.id,context.factId,e.sellerMemory);
  break;
 }
 case 'sender_memory':{const sender=context.sender?actor(s,context.sender):undefined;if(!sender||!context.factId)throw Error('전달자 또는 의뢰 사실이 없습니다.');addMemory(s,sender.id,context.factId,e.text);break}
 case 'dispatch':{const sender=context.sender?actor(s,context.sender):undefined;if(!sender||!sender.alive||!context.factId)throw Error('전달자가 없습니다.');if(e.kind==='item'){if(sender.herbs<1)throw Error('전달할 약초가 없습니다.');changeHerbs(s,sender.id,-1)}schedule(s,{...route(s,sender.id,role,DAY),kind:e.kind,factId:context.factId,...(e.kind==='item'?{item:'herb' as const}:{})});break}
 case 'receipt':case 'apply_received':{
  if(e.op==='receipt'){
   if(e.cargo)changeHerbs(s,role,e.cargo);
   context.factId=record(s,e.kind,e.text,false,{actorIds:[role,...(context.job?.from?[context.job.from]:[])],causeIds:context.job?.factId?[context.job.factId]:[]});
  }
  const tick=(delta:number)=>{
   if(!e.clock)throw Error('진행도 효과에 시계가 필요합니다.');
   s.eventSystem.clocks[e.clock]=Math.min(10,s.eventSystem.clocks[e.clock]+delta);
  };
  receiveEffects(s,role,context.factId,e.effects,tick);
  break;
 }
 case 'fail_delivery':{record(s,'delivery_failed','전달할 상대가 없거나 자리를 옮겨 전달이 실패했다.',false);const job=context.job;if(job?.item&&job.from)schedule(s,{at:s.now+DAY,kind:'return_item',from:job.from,item:'herb'});break}
 case 'return_item':{const sender=context.job?.from?actor(s,context.job.from):undefined;if(sender?.alive){sender.herbs++;record(s,'delivery_returned','전달하지 못한 약초가 돌아왔다.',sender.id==='player')}break}
 case 'player_hp':s.player.hp=Math.max(1,Math.min(100,s.player.hp+e.amount));break;
 case 'decide':{const trust=s.relations[role]??30;const helped=s.memories.some(m=>m.owner===role&&e.supportMemories.includes(m.text));const options=e.options.filter(o=>target.money>=o.minMoney).map(o=>({o,score:o.base+trust*o.relationWeight+s.eventSystem.clocks[e.supportClock]*o.supportWeight+(helped?o.memoryWeight:0)+(o.goalIncludes&&target.goal.includes(o.goalIncludes)?o.goalWeight:0)+(target.money>=e.resourceThreshold?o.resourceWeight:0)+s.eventSystem.clocks[e.pressureClock]*o.pressureWeight})).sort((a,b)=>b.score-a.score||(a.o.id<b.o.id?-1:a.o.id>b.o.id?1:0));const choice=options[0]?.o;if(!choice)throw Error('결정 가능한 진로가 없습니다.');target.profession=choice.profession;target.affiliation=choice.affiliation;target.goal=choice.goal;target.location=choice.location;if(target.profile){target.profile.home=choice.location;target.profile.longGoal=choice.goal}if(choice.consumeHerb&&target.herbs>0)target.herbs--;context.factId=record(s,e.kind,choice.text,false);addMemory(s,role,context.factId,e.decisionMemory);break}
 case 'contest':{
  const challenger=actor(s,context.actorId??'player');
  const margin=random(s,20)+1+challenger.insight+4*(challenger.realm-target.realm)-(11+target.insight);
  const result=classify(margin);
  const instance=s.eventSystem.instances.find(i=>i.id===instanceId);
  if(instance)instance.outcome=result;
  const out=e.outcomes[result];
  challenger.hp=Math.max(1,challenger.hp-out.damage);
  const text=challenger===s.player?out.text:challenger.name+' · '+target.name+'의 비무가 끝났다.';
  const f=record(s,'spar',text,challenger===s.player,{actorIds:[challenger.id,target.id]});
  addMemory(s,role,f,'함께 비무했다.');
  if(challenger!==s.player)addMemory(s,challenger.id,f,'함께 비무했다.');
  break;
 }
 case 'trial':{s.trial=true;const margin=random(s,20)+1+s.player.insight-e.dc;const result:Outcome=margin>=5?'critical_success':margin>=0?'success':margin>=-3?'partial':margin>=-7?'failure':'critical_failure';const instance=s.eventSystem.instances.find(i=>i.id===instanceId);if(instance)instance.outcome=result;const out=e.outcomes[result];s.player.affiliation=out.affiliation;record(s,'trial',out.text,true);break}
 }
 s.eventSystem.records.push({id:key,instanceId,effectIndex:index,at:s.now});
}
export function triggerEvent(s:State,trigger:string,role?:string,options:{actorId?:string;sender?:string;job?:JobType;noEventWeight?:number}={}):boolean{const t=choose(s,availableEvents(s,trigger,role,options.actorId),options.noEventWeight??0);if(!t)return false;const instance={actorId:options.actorId??'player',id:newId(s,'event'),templateId:t.id,at:s.now,role:t.role,status:(t.lifecycle==='deadline'?'active':'resolved') as 'active'|'resolved'};s.eventSystem.instances.push(instance);const context:{factId:string;sender?:string;actorId?:string;job?:JobType}={factId:'',...options};t.effects.forEach((effect,i)=>apply(s,instance.id,i,effect,t.role,context));return true}
export function sendResponse(s:State,kind:'item'|'decline',from='player'){const target=s.npcs.tang_soyeon;if(!target.alive||target.hp<=0)throw Error('상대가 응답을 받을 수 없습니다.');if(s.request!=='open'||!s.claims.some(c=>s.facts.some(f=>f.id===c.factId&&f.kind==='request')))throw Error('응답할 수 있는 요청이 없습니다.');if(s.eventSystem.jobs.some(j=>j.kind==='item'||j.kind==='decline'))throw Error('이미 응답이 전달 중입니다.');const sender=actor(s,from);if(!sender?.alive||sender.hp<=0)throw Error('전달자가 행동할 수 없습니다.');if(kind==='item'&&sender.herbs<1)throw Error('전달할 약초가 없습니다.');if(!triggerEvent(s,kind==='item'?'send_item':'send_decline',target.id,{sender:from}))throw Error('응답을 보낼 수 없습니다.');}

export function directCare(s:State,roll:()=>number){const t=s.npcs.tang_soyeon;if(!t.alive||t.hp<=0||t.location!==s.player.location||s.request!=='open'||!s.claims.some(c=>s.facts.some(f=>f.id===c.factId&&f.kind==='request')))throw Error('환자와 당소연을 이곳에서 도울 수 없습니다.');const template=availableEvents(s,'care',t.id)[0];if(!template)throw Error('지금은 치료할 수 없습니다.');const margin=roll()+s.player[careRules.attribute]+s.player[careRules.skill]-careRules.dc;const result:Outcome=margin>=5?'critical_success':margin>=0?'success':margin>=-3?'partial':margin>=-7?'failure':'critical_failure';const instance={id:newId(s,'event'),templateId:template.id,at:s.now,role:t.id,status:'resolved' as const,outcome:result};s.eventSystem.instances.push(instance);const context={factId:''};careOutcomes[result].forEach((effect,i)=>apply(s,instance.id,i,effect,t.id,context));return result}

export function askThirdParty(s:State){const selected=castCandidates(s,assistanceCasting)[0];const h=selected?s.npcs[selected.id]:undefined,t=s.npcs.tang_soyeon;if(!h)throw Error('이곳에 도움을 줄 수 있는 의원과 약초가 필요합니다.');if(!t.alive||t.hp<=0||s.request!=='open'||!s.claims.some(c=>s.facts.some(f=>f.id===c.factId&&f.kind==='request')))throw Error('의뢰할 수 있는 요청이 없습니다.');if(s.eventSystem.jobs.some(j=>j.kind==='item'||j.kind==='decline'))throw Error('이미 응답이 전달 중입니다.');if(!triggerEvent(s,'ask_help',t.id,{sender:h.id}))throw Error('도움을 요청할 수 없습니다.');}

export function nextScheduled(s:State):number|undefined{return Math.min(nextCorrespondence(s),...s.eventSystem.jobs.map(j=>j.at))}
const jobPriority:Record<JobType['kind'],number>={
 deadline:0,decision:1,request:2,request_letter:3,item:4,decline:4,decision_letter:5,return_item:6
};

function resolveJob(s:State,job:JobType,traveller?:string){
 // An older v2 letter can lack a fixed address. Keep its original delivery semantics.
 if(job.to&&job.destination&&!canReceive(s,job.to,job.destination,traveller)){
  triggerEvent(s,'delivery_failed',undefined,{job});
  return;
 }
 switch(job.kind){
  case 'deadline':
   if(!triggerEvent(s,job.kind)&&s.request==='open'){
    s.request='expired';
    finishRequest(s,'cancelled');
   }
   break;
  case 'request':case 'request_letter':case 'decision':
   triggerEvent(s,job.kind,undefined,{job});
   break;
  case 'decision_letter':triggerEvent(s,'decision_arrival',undefined,{job});break;
  case 'return_item':triggerEvent(s,'delivery_return',undefined,{job});break;
  case 'item':triggerEvent(s,'item_arrival',undefined,{job});break;
  case 'decline':triggerEvent(s,'decline_arrival',undefined,{job});break;
 }
}
export function processScheduled(s:State,traveller?:string):boolean{
 expireCorrespondence(s);
 let processed=0;
 const before=s.claims.length;
 while(true){
  const job=s.eventSystem.jobs.filter(j=>j.at<=s.now)
   .sort((a,b)=>a.at-b.at||jobPriority[a.kind]-jobPriority[b.kind]||(a.id<b.id?-1:a.id>b.id?1:0))[0];
  if(!job)break;
  if(++processed>100)throw Error('예약 사건 처리 한도 초과');
  s.eventSystem.jobs=s.eventSystem.jobs.filter(j=>j.id!==job.id);
  if(s.eventSystem.completedJobs.includes(job.id))continue;
  resolveJob(s,job,traveller);
  s.eventSystem.completedJobs.push(job.id);
 }
 return deliverCorrespondence(s,traveller)||s.claims.length>before;
}
