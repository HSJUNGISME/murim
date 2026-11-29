import {potentialUtility,potentialOffer} from './characterPotential';
import {creationChoices} from './martialCreation';
import {canTransmit} from './martialLife';
import {activeCombat} from './martial';
import {allCharacters} from './people';
import {controlled,personal} from './control';
import {familyOffer} from './family';
import {sharedExperiences,willingness} from './bonds';
import {currentAge} from './lifecycle';
import {relationship} from './social';
import {npcAction} from './autonomySchema';
import type {State,Command} from './game';
import {quote,performAction,routes,breakthroughCondition,type Offer} from './actions';
import {seedWord} from './creation';
import {getTrust,beginStory,stories} from './correspondence';
import {traits,type Profile} from './characters';
import {content} from './content';

const DAY=1440;
export function initializeAutonomy(s:State){
 if(s.autonomy)return;
 s.autonomy={version:1,completed:{},nextHookAt:s.now,decisions:0,failures:0,schedules:Object.fromEntries(Object.values(s.npcs).map((p,i)=>[p.id,{
  next:s.now+(i<5?7*DAY:3*DAY)+i*23,task:null,serial:0,lastAction:'',goal:p.profile!.shortGoal,cooldown:0,cycles:0
 }]))};
}
export {travelling} from './people';
import {travelling} from './people';
export function nextAutonomy(s:State,exclude?:string){
 return s.autonomy?Math.min(...Object.entries(s.autonomy.schedules).filter(([id])=>id!==exclude&&id!==s.playerCharacterId&&!activeCombat(s,id)).map(([,a])=>a.next)):Infinity;
}
type Choice=Offer&{amount?:number;score:number;motive:Profile['shortGoal']};
export function candidates(s:State,id:string,away?:string):Choice[]{
 const p=s.npcs[id],profile=p?.profile;
 if(!p?.alive||p.hp<=0||!profile)return [];
 const schedule=s.autonomy?.schedules[id];
 const knownFacts=new Set(s.eventSystem.knowledge.filter(k=>k.owner===id).map(k=>k.factId));
 const conversations=new Set(s.facts.filter(f=>knownFacts.has(f.id)&&f.kind==='talk'&&s.now-f.at<30*DAY).flatMap(f=>f.actorIds??[]));
 const possible:{action:string;target?:string;amount?:number;motive:Profile['shortGoal'];base:number}[]=[
  {action:'wait',motive:'survival',base:7+profile.fatigue/4},
  {action:'work',motive:'wealth',base:Math.max(0,(600-p.money)/14)},
  {action:'rest',motive:'survival',base:(100-p.hp)+profile.fatigue/2-15}
 ];
 for(const target of ['memory','body','compare','opportunity'])if(!potentialOffer(s,id,target).reason)possible.push({action:'character',target,motive:target==='memory'?'social':'study',base:target==='memory'?50:target==='compare'?35:20});
 for(const m of content.martial){
  if(p.martial[m.id]!==undefined)possible.push({action:'train',target:m.id,amount:1,motive:'study',base:22-(p.martial[m.id]%7)});
  else if(s.npcs[m.teacher].location===p.location)possible.push({action:'learn',target:m.id,motive:'study',base:18});
 }
 for(const c of creationChoices(s,id).filter(q=>!q.reason).slice(0,1))possible.push({action:'wuxia',target:c.target,motive:'study',base:45});
 if(s.wuxue.injuries.some(i=>i.person===id&&i.until>s.now))possible.push({action:'wuxia',target:'treat:'+id,motive:'survival',base:70});
 for(const c of s.wuxue.creations)if(p.martial[c.id]!==undefined)possible.push({action:'train',target:c.id,amount:1,motive:'study',base:25});
 for(const [art,kind] of [['sword','sword'],['escort_blade','blade']])if(p.martial[art]!==undefined&&!s.wuxue.tools.some(t=>t.owner===id&&t.kind===kind))for(const teacher of Object.values(s.npcs).filter(n=>n.alive&&n.location===p.location))possible.push({action:'wuxia',target:'tool:'+kind+':'+teacher.id,motive:'study',base:24});
 if(breakthroughCondition(p).ready)possible.push({action:'breakthrough',motive:'study',base:40});
 const targets=allCharacters(s).filter(n=>n.id!==id&&n.id!==away&&n.alive&&n.hp>0&&n.location===p.location&&!travelling(s,n.id))
  .sort((a,b)=>a.id<b.id?-1:1);
 for(const target of targets){
  for(const art of Object.keys(p.martial))if(canTransmit(s,id,art)&&target.martial[art]===undefined&&relationship(s,id,target.id).types.includes('mentor'))possible.push({action:'wuxia',target:'teach:'+art+':'+target.id,motive:'study',base:35});
  if(Object.values(s.wuxue.experience[id]??{}).some(e=>e.uses>0)&&profile.shortGoal==='study')possible.push({action:'bout',target:'spar:'+target.id,motive:'study',base:28});
  const known=getTrust(s,id,target.id),emotion=relationship(s,id,target.id);
  if(emotion.types.some(t=>t==='lover'||t==='spouse')&&(emotion.fear>=10||emotion.resentment>=35))possible.push({action:'social',target:(emotion.types.includes('spouse')?'end_marriage':'separate')+':'+target.id,motive:'survival',base:90});
  if(emotion.fear>=30&&profile.personality.courage<65)continue;
  if(relationship(s,id,target.id).types.some(t=>t==='lover'||t==='spouse')&&profile.values.includes('가족')&&emotion.affection<10)possible.push({action:'social',target:'company:'+target.id,motive:'social',base:42});
  if(relationship(s,id,target.id).types.includes('lover')){for(const verb of ['marry','household','family_plan'])possible.push({action:'social',target:verb+':'+target.id,motive:'social',base:profile.values.includes('가족')?42:30})}
  for(const link of s.family.links.filter(l=>l.from===id&&l.to===target.id&&l.kind==='guardian'&&l.knownBy.includes(id)&&l.endedAt===undefined))for(const verb of ['protect','educate'])possible.push({action:'social',target:verb+':'+target.id,motive:'aid',base:verb==='protect'&&target.hp<70?70:32});
  if(known>=30&&profile.shortGoal==='social'&&sharedExperiences(s,id,target.id).length>=2){
   for(const verb of ['company','counsel','friend','mentor'])possible.push({action:'social',target:verb+':'+target.id,motive:verb==='mentor'?'study':'social',base:verb==='company'?25:verb==='counsel'?20:15});
   if((currentAge(s,id)??0)>=18&&(currentAge(s,target.id)??0)>=18&&sharedExperiences(s,id,target.id).length>=2&&seedWord(s.seed+'-romance-choice-'+id)%5!==0){
    for(const verb of ['interest','boundaries'])possible.push({action:'social',target:verb+':'+target.id,motive:'social',base:29});
    if(willingness(s,id,target.id,'lover').status==='accepted')possible.push({action:'social',target:'lover:'+target.id,motive:'social',base:42});
   }
  }
  if(s.social.obligations.some(o=>o.from===id&&o.to===target.id&&o.kind==='gratitude'&&o.status==='open'))possible.push({action:'social',target:'return_favor:'+target.id,motive:'social',base:34});
  for(const debt of s.social.obligations.filter(o=>o.from===id&&o.to===target.id&&o.kind==='promise'&&o.status==='open'))possible.push({action:'social',target:'repay:'+debt.id,motive:'social',base:38});
  if(known<60)possible.push({action:'talk',target:target.id,motive:'social',base:15+(known<50?4:0)});
  if(known>=20&&known<60)possible.push({action:'persuade',target:target.id,motive:'social',base:8});
  if(p.money<100&&profile.personality.ambition>65&&profile.personality.order<35)possible.push({action:'deceive',target:target.id,motive:'wealth',base:20});
  if(Object.keys(p.martial).length&&/무인|표사|제자/.test(target.profession)&&known>=30)possible.push({action:'spar',target:target.id,motive:'study',base:14});
  if(p.money<100&&profile.personality.pride>75&&profile.personality.courage>75&&profile.personality.order<35)possible.push({action:'threaten',target:target.id,motive:'wealth',base:18});
  if(known<15&&profile.personality.courage>75&&profile.personality.mercy<30)possible.push({action:'hostile',target:target.id,motive:'survival',base:15});
  if(p.herbs===0&&profile.shortGoal==='aid'&&(target.id===s.playerCharacterId||target.profession.includes('의원')||target.profession.includes('약재')))possible.push({action:'aid',target:target.id,motive:'aid',base:29});
  if(p.herbs>0&&target.hp<80)possible.push({action:'gift',target:target.id,motive:'aid',base:40+(80-target.hp)});
  if(target.profession==='의원'&&p.herbs===0&&profile.shortGoal==='aid')possible.push({action:'buy',target:target.id,motive:'aid',base:24});
 }
 for(const e of s.mortality.estates)if(knownFacts.has(s.mortality.records.find(r=>r.person===e.person)?.source??''))possible.push({action:'social',target:'inherit:'+e.id,motive:'wealth',base:40});
 for(const r of s.eventSystem.runs.filter(r=>r.story==='social_invitation'))for(const m of r.messages)if(m.to===id&&m.status==='delivered'&&knownFacts.has(m.factId)&&s.now-m.at<14*DAY&&p.location!==m.origin&&getTrust(s,id,m.from)>=30)possible.push({action:'travel',target:m.origin,motive:'social',base:32});
 if(p.location==='chengdu'&&p.herbs<2&&profile.shortGoal==='aid')possible.push({action:'explore',motive:'aid',base:26});
 if(profile.home!==p.location&&profile.knownHubs.includes(profile.home)){
  const leg=routes.find(r=>r.ends.includes(p.location)&&r.ends.includes(profile.home));
  possible.push({action:'travel',target:leg?profile.home:'chengdu',motive:'travel',base:36});
 }
 return possible.flatMap(c=>{
  const offer=quote(s,id,c.action,c.target,c.amount);
  if(offer.reason)return [];
  const longGoal=c.motive==='study'&&/무공|무학|산문/.test(profile.longGoal)?12:
    c.motive==='aid'&&/환자|의술/.test(profile.longGoal)?12:c.motive==='wealth'&&/품삯|생계|돈/.test(profile.longGoal)?10:0;
  const need=longGoal+(c.motive===profile.shortGoal?22:0)+(c.motive==='wealth'&&p.money<100?40:0);
  const value=c.motive==='study'&&profile.values.includes('무학')?12:c.motive==='aid'&&profile.values.includes('협의')?12:0;
  const personality=c.motive==='social'?profile.personality.sociability/5:c.motive==='aid'?profile.personality.altruism/6:
   c.motive==='study'?profile.personality.patience/6:c.motive==='wealth'?profile.personality.ambition/9:0;
  const trait=profile.traits.reduce((n,id)=>n+(traits.find(t=>t.id===id)?.motive===c.motive?traits.find(t=>t.id===id)!.weight:0),0);
  const conversation=conversations.has(c.target??'');
  const repeated=(c.action==='talk'&&conversation?24:0)+(schedule?.lastAction===c.action&&schedule.lastTarget===c.target?27:0);
  const tired=c.action==='work'||c.action==='train'?profile.fatigue/2:0;
  const risk=['hostile','deceive','threaten','spar'].includes(c.action)?(100-profile.personality.courage)/2+Math.max(0,75-p.hp):0;
  const emotion=c.target?relationship(s,id,c.target):null;
  const cost=offer.fee/20+offer.minutes/DAY+risk+(emotion?emotion.fear/8+emotion.resentment/8:0);
  const respect=c.action==='spar'?(emotion?.respect??0)/4:0;
  // Stable seed-derived opportunity changes only when this character has finished an action.
  const aptitude=(profile.attributes.strategy+(c.motive==='social'?profile.attributes.speech:c.motive==='travel'?profile.attributes.agility:profile.attributes.will))/8;
  const loyalty=c.target===profile.contact?profile.personality.loyalty/9:0;
  const opportunity=loyalty+aptitude+seedWord(s.seed+id+c.action+(c.target??'')+(schedule?.serial??0))%9;
  return [{...offer,amount:c.amount,motive:c.motive,score:potentialUtility(p,c.action,c.target)+c.base+respect+need+value+personality+trait+opportunity-repeated-tired-cost}];
 }).sort((a,b)=>b.score-a.score||((a.action+(a.target??''))<(b.action+(b.target??''))?-1:1));
}
function reviseGoal(s:State,id:string){
 const p=s.npcs[id],a=s.autonomy!.schedules[id],profile=p.profile!;
 const known=new Set(s.eventSystem.knowledge.filter(k=>k.owner===id).map(k=>k.factId));
 const dependent=s.family.links.find(l=>l.kind==='guardian'&&l.from===id&&l.knownBy.includes(id)&&(currentAge(s,l.to)??99)<13&&!s.facts.some(f=>known.has(f.id)&&f.deaths?.includes(l.to)));
 if(dependent){const home=s.family.households.find(h=>h.endedAt===undefined&&[h.a,h.b].includes(id))?.home??profile.home;profile.home=home;profile.shortGoal=p.hp<40?'survival':p.location!==home?'travel':p.money<300?'wealth':'aid';a.goal=profile.shortGoal;return;}
 else if(s.facts.some(f=>known.has(f.id)&&f.deaths?.some(dead=>dead!==id))){
  profile.hook='loss';profile.shortGoal='social';
 }else if(p.hp<70||profile.fatigue>65)profile.shortGoal='survival';
 else if(p.money<100)profile.shortGoal='wealth';
 else if(a.cycles>0&&a.cycles%4===0){
  const goals:Profile['shortGoal'][]=profile.values.includes('무학')?['study','travel','social']:
    profile.values.includes('협의')?['aid','wealth','social']:['wealth','travel','social'];
  profile.shortGoal=goals[seedWord(s.seed+id+a.serial)%goals.length];
  if(profile.shortGoal==='travel')profile.home=profile.knownHubs[seedWord(id+a.serial)%profile.knownHubs.length];
 }
 a.goal=profile.shortGoal;
}
export function processAutonomy(s:State,exclude?:string,away?:string){
 if(!s.autonomy)return;
 const ids=Object.keys(s.autonomy.schedules).sort();
 for(const id of ids){
  if(id===exclude||id===s.playerCharacterId||activeCombat(s,id))continue;
  const a=s.autonomy.schedules[id],p=s.npcs[id];
  if(a.next>s.now)continue;
  if(!p.alive||p.hp<=0){a.task=null;a.next=Number.MAX_SAFE_INTEGER;continue}
  if(a.task){
   const task=a.task;a.task=null;
   const cmd:Command={id:'npc-'+id+'-'+a.serial,expectedRevision:s.revision,actorId:id,action:task.action,target:task.target,amount:task.amount};
   const error=away!==undefined&&task.target===away?'상대가 이동 중입니다.':p.location!==task.origin?'일정의 출발 장소가 달라졌습니다.':performAction(s,cmd,{scheduled:true,prepaid:task.fee});
   if(error){p.money+=task.fee;s.autonomy.failures++}
   else{
    s.autonomy.completed[task.action]=(s.autonomy.completed[task.action]??0)+1;
    const fatigue=p.profile!.fatigue;
    p.profile!.fatigue=Math.max(0,Math.min(100,fatigue+(task.action==='rest'?-25:task.action==='wait'?-25:task.action==='train'||task.action==='work'?24:7)));
   }
   if(!error&&task.action==='travel'&&p.location===controlled(s).location&&away!==s.playerCharacterId){
    const fact=s.facts.at(-1)!;
    if(fact.kind==='travel'&&fact.actorIds?.includes(id)){
     const text=p.name+'이 길에서 돌아왔다. '+fact.text;
     personal(s).claims.push({factId:fact.id,at:s.now,text,source:'현장 목격'});
     personal(s).lastResult=text;personal(s).seen[id]={affiliation:p.affiliation,location:p.location,at:s.now};
    }
   }
   a.lastAction=task.action;a.lastTarget=task.target;a.cycles++;
   a.next=s.now+6*DAY;
   continue;
  }
  reviseGoal(s,id);
  const choice=candidates(s,id,away)[0];
  if(!choice){a.next=s.now+DAY;s.autonomy.failures++;continue}
  a.serial++;s.autonomy.decisions++;
  p.money-=choice.fee;
  a.task={action:npcAction.parse(choice.action),target:choice.target,amount:choice.amount,started:s.now,at:s.now+Math.max(15,choice.minutes),origin:p.location,fee:choice.fee};
  a.next=a.task.at;
  if(s.now>=a.cooldown&&(p.profile!.hook==='loss'||s.now>=s.autonomy.nextHookAt)){
   for(const story of stories.filter(t=>t.autonomous&&!t.intent)){
    if(beginStory(s,story.id,{initiator:id,observerAway:away===s.playerCharacterId})){a.cooldown=s.now+30*DAY;s.autonomy.nextHookAt=s.now+3*DAY;break}
   }
  }
 }
}
