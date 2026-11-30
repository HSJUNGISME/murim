import {practice} from './characterPotential';
import {beginCombat,boutOffer} from './combat';
import {characterById} from './people';
import {controlled,personal} from './control';
import type {Command,State} from './game';
import type {Offer} from './actions';
import {quote,performAction} from './actions';
import {encounters,playableEpisodes as expansionEncounters,allEncounters,type EncounterTemplate,type SceneEffect} from './encounterContent';
import {matches} from './eventConditions';
import {bindRoles} from './correspondence';
import {weightedPick} from './events';
import {nextRandomWord} from './random';
import {roll,classify} from './checks';
import {travelling} from './people';
import {recordWorldFact,informPlayer,learnFact,transferAsset,availableHerbs,changeTrust,getTrust} from './effects';
type Instance=State['eventSystem']['encounters']['instances'][number];
type Step=EncounterTemplate['steps'][number];
const byId=(s:State,id:string)=>characterById(s,id)!;
const instances=(s:State)=>[...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes];
const catalog=(i:Instance)=>allEncounters().find(t=>t.id===i.template)!;
const known=(s:State,id:string)=>personal(s).claims.some(c=>c.factId===id);
function fill(s:State,i:Instance,text:string){return text.replace(/\{([a-z_]+)\}(으로|로|은|는|이|가|을|를|과|와)?/g,(_,r:string,particle?:string)=>{
 const name=byId(s,i.bindings[r]??(r==='player'?(i.owner??s.playerCharacterId):r))?.name??'';if(!particle||!name)return name;
 const last=name.charCodeAt(name.length-1)-0xac00,final=last>=0&&last<=11171?last%28:0;
 const pair=['은는','이가','을를','과와'].find(p=>p.includes(particle));return name+(pair?pair[final?0:1]:final&&final!==8?'으로':'로');
})}
function available(s:State,i:Instance,away?:string,allowRoutine=false){return (!i.owner||byId(s,i.owner)?.alive)&&Object.values(i.bindings).every(id=>{
 const p=byId(s,id);return p?.alive&&p.hp>0&&p.location===i.location&&!travelling(s,id)&&away!==id&&(allowRoutine||!s.autonomy?.schedules[id]?.task);
})}
function affordable(s:State,i:Instance,effects:SceneEffect[]){
 const balances=new Map<string,number>();
 for(const e of effects)if(e.op==='practice'){const id=e.who==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.who]??e.who);if(byId(s,id)?.martial[e.art]===undefined)return false;}else if(e.op==='asset'){
  const from=e.from==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.from]??e.from),to=e.to==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.to]??e.to),p=byId(s,from);
  if(!p)return false;const key=from+'>'+e.resource,balance=(balances.get(key)??(e.resource==='herbs'?availableHerbs(s,from):p[e.resource]))-e.amount;
  if(balance<0)return false;balances.set(key,balance);
  if(to!=='sink'){const q=byId(s,to);if(!q)return false;const key=to+'>'+e.resource;balances.set(key,(balances.get(key)??q[e.resource])+e.amount)}
 }
 return true;
}
function apply(s:State,i:Instance,effects:SceneEffect[]){
 if(!affordable(s,i,effects))throw Error('실제로 낼 수 있는 자원이 달라졌습니다.');
 for(const e of effects){
  if(e.op==='asset'){
   const from=e.from==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.from]??e.from),to=e.to==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.to]??e.to);
   if(to==='sink')byId(s,from)[e.resource]-=e.amount;else transferAsset(s,from,to,e.resource,e.amount);
  }else if(e.op==='relation')changeTrust(s,e.who==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.who]??e.who),e.amount,e.toward==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.toward]??e.toward));
  else {const p=byId(s,e.who==='player'?(i.owner??s.playerCharacterId):(i.bindings[e.who]??e.who));if(!p?.alive||p.hp<=0)continue;
   if(e.op==='practice')practice(s,p,e.art,e.days);
   else if(e.op==='purpose'){p.goal=e.goal;if(e.profession)p.profession=e.profession;if(p.profile){p.profile.longGoal=e.goal;p.profile.shortGoal=e.motive}}
   else if(e.op==='health')p.hp=Math.max(1,Math.min(100,p.hp+e.amount));
   else if(p.profile)p.profile.fatigue=Math.max(0,Math.min(100,p.profile.fatigue+e.amount));
  }
 }
}
function emit(s:State,i:Instance,kind:string,text:string,visible:boolean,causes:string[]=[],outcome?:Instance['outcome'],playerActs=true){
 const f=recordWorldFact(s,{kind,text:fill(s,i,text),actorIds:[...new Set([...(playerActs?[i.owner??s.playerCharacterId]:[]),...Object.values(i.bindings)])],causeIds:[i.sign,...causes].filter(Boolean),...(outcome&&outcome!=='refused'?{outcome}:{})});
 for(const id of Object.values(i.bindings))if(byId(s,id)?.alive&&byId(s,id).hp>0&&byId(s,id).location===i.location&&!travelling(s,id))learnFact(s,id,f.id,f.text);
 if(visible){informPlayer(s,f.id,f.text,'현장');learnFact(s,s.playerCharacterId,f.id,f.text)}
 return f;
}
export function observeEncounters(s:State,cmd:Command){
 if(cmd.actorId&&cmd.actorId!==s.playerCharacterId||personal(s).activity||!controlled(s).alive||controlled(s).hp<=0||s.now<1440)return;
 const es=s.eventSystem.encounters;
 if(es.instances.some(i=>i.status==='active')||es.instances.some(i=>s.now-i.started<2*1440))return;
 const possible=encounters.flatMap(t=>{
  if(t.location!==controlled(s).location||!t.triggers.some(tr=>tr.action===cmd.action&&(!tr.target||tr.target===cmd.target)&&(!tr.topic||s.dialogue.session?.topic===tr.topic)))return [];
  const bindings=bindRoles(s,t.roles,0);if(!bindings)return [];
  if(es.instances.some(i=>i.template===t.id&&(t.repeat==='once_world'||i.bindings.principal===bindings.principal)))return [];
  if(!t.conditions.every(c=>matches(s,bindings.principal,c,s.playerCharacterId)))return [];
  return [{template:t,bindings,weight:t.weight}];
 });
 if(!possible.length)return;
 s.rng=nextRandomWord(s.rng);const selected=weightedPick(possible,s.rng/4294967296,1);if(!selected)return;
 const t=selected.template;
 const i:Instance={id:'scene-'+s.nextId++,template:t.id,bindings:selected.bindings,location:t.location,started:s.now,deadline:s.now+t.duration,
  sign:'',status:'active',progress:0,clues:{},done:[],attempts:[],intent:null,snoozedUntil:0,hidden:false,participation:'offered'};
 if(!available(s,i)||!affordable(s,i,t.onStart))return;
 const source=[...s.facts].reverse().find(f=>known(s,f.id)&&f.actorIds?.includes(s.playerCharacterId));if(source)i.source=source.id;
 const previous=personal(s).lastResult;apply(s,i,t.onStart);
 const sign=emit(s,i,'encounter_sign',t.sign,true,i.source?[i.source]:[]);i.sign=sign.id;es.instances.push(i);personal(s).lastResult=previous;
}
function untold(s:State,t:EncounterTemplate){return !instances(s).some(i=>i.template===t.id)&&!s.eventSystem.encounters.retired.includes(t.id)}
function startEpisode(s:State,t:EncounterTemplate,bindings:Record<string,string>,visible:boolean){
 const i:Instance={id:'scene-'+s.nextId++,template:t.id,bindings,location:t.followPrincipal?byId(s,bindings.principal).location:t.location,started:s.now,deadline:s.now+t.duration,sign:'',status:'active',progress:0,clues:{},done:[],attempts:[],intent:null,snoozedUntil:0,hidden:!visible,participation:'offered'};
 if(!available(s,i)||!affordable(s,i,t.onStart))return null;
 const predecessor=t.conditions.filter(c=>c.op==='episode').map(c=>instances(s).find(j=>j.template===c.id)?.result).find(Boolean)??(t.category==='campaign'?s.campaign?.resultFact:undefined);
 const prerequisite=t.conditions.find(c=>c.op==='knows_fact'&&c.who==='player');
 if(predecessor)i.source=predecessor;else if(prerequisite?.op==='knows_fact')i.source=s.facts.find(f=>f.kind===prerequisite.kind&&known(s,f.id))?.id;
 apply(s,i,t.onStart);const prior=personal(s).lastResult;i.sign=emit(s,i,'encounter_sign',t.sign,visible,i.source?[i.source]:[],undefined,false).id;personal(s).lastResult=prior;
 s.eventSystem.encounters.episodes.push(i);return i;
}
/** World fronts share the existing scheduler. Inaccessible casts are retired, never resurrected. */
function openFronts(s:State,away?:string){for(const t of expansionEncounters){
 if(!t.worldAt||s.now<t.worldAt||!untold(s,t))continue;
 const bindings=bindRoles(s,t.roles,0);
 if(!bindings||!t.conditions.every(c=>matches(s,bindings.principal,c,s.playerCharacterId))||!startEpisode(s,t,bindings,away!==s.playerCharacterId&&controlled(s).location===(t.followPrincipal?byId(s,bindings.principal).location:t.location)))s.eventSystem.encounters.retired.push(t.id);
}}
export function nextEncounter(s:State){return Math.min(instances(s).reduce((n,i)=>i.status==='active'?Math.min(n,i.deadline):n,Infinity),...expansionEncounters.filter(t=>t.worldAt&&untold(s,t)).map(t=>Math.max(s.now,t.worldAt!)))}
export function processEncounters(s:State,away?:string){
 openFronts(s,away);
 const es=s.eventSystem.encounters;
 for(const i of instances(s)){
  if(i.status!=='active')continue;
  const t=catalog(i),valid=available(s,i,away,!!t.category),expired=s.now>=i.deadline;
 if(!expired&&valid)continue;
  const actor=i.bindings[t.independent.role];
  const canResolve=expired&&valid&&matches(s,actor,t.independent.conditions[0]??{op:'alive',who:'role'})&&t.independent.conditions.every(c=>matches(s,actor,c))&&affordable(s,i,t.independent.effects);
  if(canResolve){apply(s,i,t.independent.effects);i.progress=t.goal;i.status='resolved'}
  else i.status=expired?'expired':'cancelled';
  const text=canResolve?t.independent.text:expired?t.independent.otherwise:t.cancelled;
  // A remote outcome is a fact, not automatically player knowledge.
  const visible=controlled(s).alive&&controlled(s).hp>0&&controlled(s).location===i.location&&away!==s.playerCharacterId;
  i.result=emit(s,i,'encounter_end',text,visible,[],undefined,false).id;
  if(es.focus===i.id)es.focus=null;
 }
}
function evidence(s:State,step:Step){
 if(!step.evidence)return undefined;
 const requirement=step.evidence;if('factKind' in requirement)return s.facts.find(f=>f.kind===requirement.factKind&&f.actorIds?.includes(s.playerCharacterId)&&known(s,f.id))?.id;
 return s.dialogue.receipts.find(r=>r.actor===s.playerCharacterId&&r.topic===requirement.topic&&r.choice===requirement.choice&&known(s,r.factId))?.factId;
}
function costs(st:Step):SceneEffect[]{return [
 ...(st.fee?[{op:'asset' as const,from:'player',to:st.paymentRole,resource:'money' as const,amount:st.fee}]:[]),
 ...(st.herbs?[{op:'asset' as const,from:'player',to:st.paymentRole,resource:'herbs' as const,amount:st.herbs}]:[])
]}
function preparation(s:State,i:Instance,step:Step){
 const a=step.check?.attribute==='agility'?controlled(s).profile?.attributes.agility??controlled(s).insight:controlled(s).insight;
 const gifts=s.facts.filter(f=>f.kind==='gift'&&f.actorIds?.includes(s.playerCharacterId)&&f.actorIds.includes(i.bindings[step.role])).length;
 return [step.id,a,controlled(s).realm,gifts,step.check?.skill==='medicine'?controlled(s).medicine:0,...i.done.slice().sort(),...Object.keys(i.clues).sort()].join('|');
}
function parse(s:State,target?:string){const [id,choice]=target?.split(':')??[];return {i:instances(s).find(i=>i.id===id),choice}}
export function encounterOffer(s:State,target?:string):Offer{
 const q:Offer={action:'encounter',target,label:'상황에 응하다',minutes:0,fee:0,detail:'',reason:''};
 if(target?.startsWith('discover:')){
  const t=expansionEncounters.find(t=>t.id===target.slice(9));const bindings=t&&bindRoles(s,t.roles,0);
  q.label=t?.discovery??'주변을 살핀다';q.minutes=15;
  const existing=instances(s).find(i=>i.template===t?.id);
  if(existing&&!known(s,existing.sign)){
   if(controlled(s).location!==existing.location||!Object.values(existing.bindings).some(id=>s.npcs[id]?.alive&&s.npcs[id].hp>0&&s.npcs[id].location===controlled(s).location&&!travelling(s,id)&&!s.autonomy?.schedules[id]?.task&&s.eventSystem.knowledge.some(k=>k.owner===id&&k.factId===existing.sign)))q.reason='지금 현장의 사정을 전해 줄 사람이 없습니다.';
   return q;
  }
  if(!t||!untold(s,t)||!bindings||controlled(s).location!==(t.followPrincipal?byId(s,bindings.principal).location:t.location)||!t.conditions.every(c=>matches(s,bindings.principal,c.op==='episode'?{...c,scope:'known'}:c,s.playerCharacterId))||s.eventSystem.encounters.episodes.some(i=>i.status==='active'&&!i.hidden))q.reason='지금 이 기회를 확인할 수 없습니다.';
  return q;
 }
 const {i,choice}=parse(s,target);if(i?.owner&&i.owner!==s.playerCharacterId&&choice!=='inquire'){q.reason='이전 인물이 진행하던 사건입니다.';return q;}if(!i||!known(s,i.sign)){q.reason='알고 있는 조우가 아닙니다.';return q}
 if(['resume','leave','defer','decline','finish_scene'].includes(choice)){
  q.label=({resume:'이 상황으로 돌아간다',leave:'자리를 떠나 내 일을 한다',defer:'하루 뒤 다시 살펴본다',decline:'이번 일은 맡지 않겠다고 말한다',finish_scene:'이야기를 마치고 다음 일을 한다'} as Record<string,string>)[choice];q.minutes=choice==='decline'?15:0;
  if(choice==='decline'&&(i.participation==='declined'||controlled(s).location!==i.location||!available(s,i)))q.reason='지금 새로 거절의 뜻을 전할 수 없습니다.';
  if(choice==='resume'&&(controlled(s).location!==i.location||i.status==='active'&&!available(s,i)))q.reason='지금 이 구성으로 돌아갈 수 없습니다.';
  if(choice!=='resume'&&choice!=='finish_scene'&&i.status!=='active')q.reason='이미 끝난 상황입니다.';
  return q;
 }
 const t=catalog(i);
 if(choice==='inquire'){
  q.label='현장의 당사자에게 그 뒤를 묻는다';q.minutes=15;
  if(!i.result||known(s,i.result)||!Object.values(i.bindings).some(id=>s.npcs[id]?.alive&&s.npcs[id].hp>0&&s.npcs[id].location===controlled(s).location&&!travelling(s,id)&&s.eventSystem.knowledge.some(k=>k.owner===id&&k.factId===i.result)))q.reason='지금 결과를 전해 줄 당사자가 없습니다.';
  return q;
 }
 if(choice?.startsWith('intent_')){
  const intent=t.intents.find(j=>j.id===choice.slice(7));q.label=intent?.label??'';
  if(i.status!=='active'||!intent||!available(s,i)||controlled(s).location!==i.location||s.now>=i.deadline)q.reason='지금 이 목적을 이어갈 수 없습니다.';
  return q;
 }
 const step=t.steps.find(st=>st.id===choice);
 if(!step){q.reason='선택할 수 없는 접근입니다.';return q}
 q.label=step.label;q.minutes=step.minutes;q.fee=step.fee+(step.result?.effects.filter(e=>e.op==='asset'&&e.from==='player'&&e.resource==='money').reduce((n,e)=>n+(e.op==='asset'?e.amount:0),0)??0);q.detail=step.approach+' · '+step.effect+(step.herbs?' · 약초 '+step.herbs+'묶음':'')+(step.result?.effects.some(e=>e.op==='asset'&&e.from==='player'&&e.resource==='herbs')?' · 실제 약초 1묶음 필요':'');
 if(i.status!=='active'||s.now>=i.deadline||controlled(s).location!==i.location||!available(s,i))q.reason='장소·인물·일정 또는 기한이 달라졌습니다.';
 else if(!i.intent||step.kind!=='inspect'&&step.intent!=='any'&&step.intent!==i.intent)q.reason='먼저 이번 상황에서의 목적을 고르세요.';
 else if(step.requires.some(c=>!i.clues[c]))q.reason='먼저 현장의 준비와 단서를 확인하세요.';
 else if(i.done.includes(step.id))q.reason='이미 마친 접근입니다.';
 else if(i.attempts.includes(preparation(s,i,step)))q.reason='같은 준비로 이미 시도했습니다. 다른 준비나 접근이 필요합니다.';
 else if(step.evidence&&!evidence(s,step))q.reason='실제로 전해 듣고 기억하는 문답이 필요합니다.';
 else if(step.art&&controlled(s).martial[step.art]===undefined)q.reason='먼저 해당 무공을 배워야 합니다.';
 else if(controlled(s).money<step.fee||controlled(s).herbs<step.herbs)q.reason='실제로 낼 자원이 부족합니다.';
 else if((step.outcomes?Object.values(step.outcomes):step.result?[step.result]:[]).some(r=>!affordable(s,i,[...costs(step),...r.effects])))q.reason='필요한 자원을 지금 확보할 수 없습니다.';
 else if(step.kind==='social'||step.kind==='attack'||step.kind==='spar')q.reason=quote(s,s.playerCharacterId,step.kind==='attack'?'hostile':step.kind==='spar'?'spar':'persuade',i.bindings[step.role]).reason;
 return q;
}
export function performEncounter(s:State,cmd:Command):string{
 const q=encounterOffer(s,cmd.target);if(q.reason)return q.reason;
 if(cmd.target?.startsWith('discover:')){const t=expansionEncounters.find(t=>t.id===cmd.target!.slice(9))!;
  const existing=instances(s).find(i=>i.template===t.id);
  if(existing){for(const id of [existing.sign,existing.result].filter((id):id is string=>!!id)){
   if(!Object.values(existing.bindings).some(owner=>s.npcs[owner]?.alive&&s.npcs[owner].hp>0&&s.npcs[owner].location===controlled(s).location&&!travelling(s,owner)&&!s.autonomy?.schedules[owner]?.task&&s.eventSystem.knowledge.some(k=>k.owner===owner&&k.factId===id)))continue;
   const f=s.facts.find(f=>f.id===id)!;informPlayer(s,id,f.text,'현장 당사자의 증언');learnFact(s,s.playerCharacterId,id,f.text,'received');
  }existing.hidden=false;s.eventSystem.encounters.focus=existing.id;return ''}
  const i=startEpisode(s,t,bindRoles(s,t.roles,0)!,true);if(!i)return '현장의 조건이 달라졌습니다.';s.eventSystem.encounters.focus=i.id;personal(s).lastResult=fill(s,i,t.sign);return ''}
 const {i:i0,choice}=parse(s,cmd.target),i=i0!,t=catalog(i),es=s.eventSystem.encounters;
 if(choice==='finish_scene'||choice==='leave'||choice==='defer'||choice==='decline'){
  es.focus=null;i.hidden=true;i.snoozedUntil=choice==='defer'?s.now+1440:0;
  i.participation=choice==='decline'?'declined':'left';
  if(choice==='decline')emit(s,i,'encounter_declined','이번 일은 맡지 않겠다고 전했다. 상대는 그 말을 듣고 자신의 일을 이어갈 준비를 했다.',true);
  personal(s).lastResult=choice==='decline'?'이번 일은 맡지 않겠다고 전했다. 상대의 시간은 계속 흐른다.':choice==='defer'?'하루 뒤 다시 볼 여지를 남겼다. 기한은 멈추지 않는다.':'현재 이야기를 마치고 내 일로 돌아간다.';
  return '';
 }
 if(choice==='resume'){es.focus=i.id;i.hidden=false;i.snoozedUntil=0;return ''}
 if(choice==='inquire'){
  const id=Object.values(i.bindings).find(id=>s.npcs[id]?.alive&&s.npcs[id].location===controlled(s).location&&s.eventSystem.knowledge.some(k=>k.owner===id&&k.factId===i.result))!;
  const f=s.facts.find(f=>f.id===i.result)!;informPlayer(s,f.id,f.text,s.npcs[id].name+'의 증언');learnFact(s,s.playerCharacterId,f.id,f.text,'received');es.focus=i.id;return '';
 }
 es.focus=i.id;i.hidden=false;i.owner??=s.playerCharacterId;i.participation='involved';
 if(choice!.startsWith('intent_')){i.intent=choice!.slice(7);return ''}
 const st=t.steps.find(st=>st.id===choice)!;
 if(t.category&&st.kind==='support'&&getTrust(s,i.bindings[st.role],s.playerCharacterId)<25||st.kind==='social'&&getTrust(s,i.bindings[st.role],s.playerCharacterId)<12||st.kind==='delegate'&&(getTrust(s,i.bindings[st.role],s.playerCharacterId)<25||byId(s,i.bindings[st.role]).hp<30||(byId(s,i.bindings[st.role]).profile?.fatigue??0)>=75)){
  i.attempts.push(preparation(s,i,st));i.outcome='refused';emit(s,i,'encounter_refused','상대는 지금 그 부탁을 맡을 뜻이 없다고 말했다.',true);return '';
 }
 apply(s,i,costs(st));
 const ev=evidence(s,st),causes=ev?[ev]:[];
 let resolved=st.result!,outcome:Exclude<Instance['outcome'],'refused'>,check:State['facts'][number]['check'];
 if(st.kind==='social'||st.kind==='attack'||st.kind==='spar'){
  const before=s.facts.length,error=performAction(s,{...cmd,action:st.kind==='attack'?'hostile':st.kind==='spar'?'spar':'persuade',target:i.bindings[st.role]},{scheduled:true});if(error)return error;
  const f=s.facts.slice(before).find(f=>f.outcome);
  if(!f){i.outcome='refused';i.attempts.push(preparation(s,i,st));emit(s,i,'encounter_refused','상대는 제안을 받아들이지 않았다. 판정 실패와는 다른 거절이었다.',true);return ''}
  outcome=f.outcome;check=f.check;causes.push(f.id);resolved=st.outcomes![outcome!];
 }else if(st.check){
  const a=st.check.attribute==='agility'?controlled(s).profile?.attributes.agility??controlled(s).insight:controlled(s).insight;
  check={die:roll(s),modifier:a+(st.check.skill==='medicine'?controlled(s).medicine:0),dc:st.check.dc};
  outcome=classify(check.die+check.modifier-check.dc);resolved=st.outcomes![outcome];
 }
 i.attempts.push(preparation(s,i,st));
 apply(s,i,resolved.effects);
 if(st.shareSource&&i.source&&known(s,i.source)){const f=s.facts.find(f=>f.id===i.source)!;for(const owner of Object.values(i.bindings))if(!s.eventSystem.knowledge.some(k=>k.owner===owner&&k.factId===f.id))learnFact(s,owner,f.id,f.text,'received')}
 if(ev&&st.shareSource){const f=s.facts.find(f=>f.id===ev)!;for(const owner of Object.values(i.bindings))if(!s.eventSystem.knowledge.some(k=>k.owner===owner&&k.factId===ev))learnFact(s,owner,ev,f.text,'received')}
 const result=emit(s,i,st.check?.skill==='medicine'?'scene_medicine':'encounter_step',resolved.text,true,causes,outcome);
 if(check)result.check=check;
 i.outcome=outcome;i.progress=Math.min(t.goal,i.progress+resolved.progress);
 if(st.clue)i.clues[st.clue]=result.id;
 if(!outcome||!['failure','critical_failure'].includes(outcome))i.done.push(st.id);
 if(Object.values(i.bindings).some(id=>!byId(s,id).alive||byId(s,id).hp<=0)||!controlled(s).alive){i.status='cancelled';i.result=emit(s,i,'encounter_end','현장의 생존과 신체 상태가 달라졌다. 이전 구성으로 이어갈 이야기는 끝났다.',true,[result.id]).id}
 else if(i.progress>=t.goal){i.status='resolved';i.result=emit(s,i,'encounter_end',t.conclusion,true,[result.id]).id}
 else if(resolved.terminal){i.status='failed';i.result=emit(s,i,'encounter_end',t.failure,true,[result.id]).id}
 if(check){const names={critical_success:'대성공',success:'성공',partial:'부분 성공',failure:'실패',critical_failure:'대실패'};
  const publicCheck=st.check?`D20 ${check.die} + 알려진 보정 ${check.modifier} / 난도 ${check.dc}`:`D20 ${check.die} + 나의 오성 ${controlled(s).insight} · 상대 판단은 비공개`;
  personal(s).lastResult=publicCheck+' · '+names[outcome!]+'\n'+personal(s).lastResult;
 }
 return '';
}
export function selectEncounterScene(s:State,id?:string){
 const es=s.eventSystem.encounters;
 const i=id?instances(s).find(i=>i.id===id):instances(s).find(i=>i.id===es.focus)??instances(s).filter(i=>!i.hidden&&i.snoozedUntil<=s.now&&known(s,i.sign)&&((i.status==='active'&&available(s,i))||!!i.result&&known(s,i.result))).sort((a,b)=>catalog(b).priority-catalog(a).priority||a.started-b.started)[0];
 if(!i||!known(s,i.sign)||controlled(s).location!==i.location)return null;
 const t=catalog(i),ended=i.status!=='active';
 const result=i.result&&known(s,i.result)?s.facts.find(f=>f.id===i.result):undefined;
 const options:Offer[]=[];
 const targets:string[]=ended?[...(result?(t.autoContinue?[]:['finish_scene']):['inquire','leave'])]:!available(s,i)?['leave']:
  [...t.intents.map(j=>'intent_'+j.id),...(i.intent?t.steps.filter(st=>(st.kind==='inspect'||st.intent==='any'||st.intent===i.intent)&&st.requires.every(c=>!!i.clues[c])&&!i.done.includes(st.id)&&!i.attempts.includes(preparation(s,i,st))&&(!st.evidence||!!evidence(s,st))).map(st=>st.id):[]),'defer','decline','leave'];
 if(result&&i.status==='resolved'){const q=quote(s,s.playerCharacterId,t.next.action,t.next.role?i.bindings[t.next.role]:t.next.target);if(!q.reason)options.push({...q,label:t.next.label})}
 for(const st of t.steps.filter(st=>['attack','spar'].includes(st.kind))){const q=encounterCombatOffer(s,i.id+':'+st.id);if(!q.reason)options.push(q)}
 for(const c of targets.filter(c=>c!=='decline'||i.participation!=='declined')){const q=encounterOffer(s,i.id+':'+c);if(!q.reason||!['inquire'].includes(c))options.push(q)}
 const latest=[...personal(s).claims].reverse().find(c=>s.facts.some(f=>f.id===c.factId&&f.causeIds?.includes(i.sign)&&['encounter_step','scene_medicine','encounter_refused'].includes(f.kind)));
 return {instanceId:i.id,title:t.title,type:ended?'결과':t.type==='conflict'?'충돌':'복합 과제',text:result?.text??(!available(s,i)?'함께할 인물이나 일정이 달라졌다. 지금 이 구성의 이야기를 이어갈 수 없다.':ended?'그 뒤의 일을 아직 전해 듣지 못했다.':latest?.text??fill(s,i,i.intent?t.brief:t.sign)),focused:es.focus===i.id,
  participant:Object.values(i.bindings).filter(id=>s.npcs[id]?.alive&&s.npcs[id].location===controlled(s).location).map(id=>s.npcs[id].name).join(' · '),
  deadline:ended?null:i.deadline,check:i.outcome?({critical_success:'대성공',success:'성공',partial:'부분 성공',failure:'실패',critical_failure:'대실패',refused:'거절'}[i.outcome]):undefined,
  clues:Object.values(i.clues).filter(id=>known(s,id)).map(id=>({id,label:s.facts.find(f=>f.id===id)!.text})),options:options.map(q=>{
   const st=t.steps.find(st=>st.id===q.target?.split(':')[1]);return {...q,intent:st?t.intents.find(j=>j.id===(st.intent==='any'?i.intent:st.intent))?.label:undefined,approach:st?.approach??'선택',risk:st?.risk??'',effect:st?.effect??''};
  }),recent:latest?.text};
}
export function encounterOpportunities(s:State){return [...instances(s).filter(i=>known(s,i.sign)&&i.snoozedUntil<=s.now&&controlled(s).location===i.location&&(i.status==='active'||!!i.result&&!known(s,i.result))).map(i=>({...encounterOffer(s,i.id+':resume'),label:catalog(i).title})),...expansionEncounters.filter(t=>t.discovery).map(t=>encounterOffer(s,'discover:'+t.id)).filter(q=>!q.reason)]}

/** Optional detailed resolution reuses the existing step and its effect table exactly once. */
export function encounterCombatOffer(s:State,target?:string):Offer{const q=encounterOffer(s,target),{i,choice}=parse(s,target),st=i&&catalog(i).steps.find(st=>st.id===choice);q.action='encounter_bout';q.label='공방으로 — '+q.label;q.minutes=0;
 if(!i||!st||!['attack','spar'].includes(st.kind))q.reason='현재 공방으로 풀 접근이 없습니다.';
 if(!q.reason){const opening=boutOffer(s,s.playerCharacterId,(st!.kind==='spar'?'spar':'lethal')+':'+i!.bindings[st!.role]+':'+i!.sign);q.reason=opening.reason;q.detail+=' · 합별 공방 결과로 이 접근의 후속 효과를 한 번 처리합니다.';}return q;
}
export function openEncounterCombat(s:State,cmd:Command){const q=encounterCombatOffer(s,cmd.target);if(q.reason)return q.reason;const {i:i0,choice}=parse(s,cmd.target),i=i0!,st=catalog(i).steps.find(st=>st.id===choice)!;
 const error=beginCombat(s,{...cmd,action:'bout',target:(st.kind==='spar'?'spar':'lethal')+':'+i.bindings[st.role]+':'+i.sign});if(error)return error;apply(s,i,costs(st));i.owner??=s.playerCharacterId;i.participation='involved';s.wuxue.combats.at(-1)!.scene={instance:i.id,step:st.id,settled:false};return '';
}
export function settleEncounterCombats(s:State){for(const c of s.wuxue.combats){if(!c.scene||c.scene.settled||c.status==='active')continue;c.scene.settled=true;const i=instances(s).find(i=>i.id===c.scene!.instance);if(!i||i.status!=='active'||i.owner!==s.playerCharacterId||i.deadline<=s.now||!controlled(s).alive)continue;const t=catalog(i),st=t.steps.find(st=>st.id===c.scene!.step);if(!st||i.done.includes(st.id)||i.attempts.includes(preparation(s,i,st)))continue;
 const own=c.actors[0],last=c.exchanges.at(-1)?.outcomes[own],won=c.winner===own;
 const outcome=c.result==='win'||c.result==='yield'?(won?(last==='critical_success'?'critical_success':'success'):(last==='critical_failure'?'critical_failure':'failure')):c.result==='escape'?'failure':'partial';
 const resolved=st.outcomes?.[outcome]??st.result;if(!resolved)continue;const effects=resolved.effects.filter(e=>e.op!=='health'||!c.actors.includes(i.bindings[e.who]??(e.who==='player'?own:e.who)));if(!affordable(s,i,effects)){emit(s,i,'encounter_refused','공방은 끝났으나 현재 자원으로 후속 약속을 이행할 수 없었다.',true,c.factId?[c.factId]:[]);continue}
 apply(s,i,effects);i.attempts.push(preparation(s,i,st));i.outcome=outcome;i.progress=Math.min(t.goal,i.progress+resolved.progress);const f=emit(s,i,'encounter_step',resolved.text,true,c.factId?[c.factId]:[],outcome);if(st.clue)i.clues[st.clue]=f.id;if(!['failure','critical_failure'].includes(outcome))i.done.push(st.id);
 if(i.progress>=t.goal){i.status='resolved';i.result=emit(s,i,'encounter_end',t.conclusion,true,[f.id]).id}else if(resolved.terminal){i.status='failed';i.result=emit(s,i,'encounter_end',t.failure,true,[f.id]).id}
 }}
