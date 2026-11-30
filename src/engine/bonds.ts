import {canTransmit} from './martialLife';
import {allTechniques,artName} from './martialContent';
import {teaching} from './martial';
import {controlled,personal} from './control';
import {finishFamilyProposal,familyOffer,closeKin} from './family';
import {z} from 'zod';
import lines from '../data/bond_content.json';
import {seedWord} from './creation';
import {characterById} from './people';
import {relationship,feeling,changeFeeling} from './social';
import {getTrust,recordWorldFact,learnFact,informPlayer} from './effects';
import {beginStory} from './correspondence';
import {currentAge} from './lifecycle';
import {content} from './content';
import type {State,Command} from './game';
import type {Offer} from './actions';
const DAY=1440;
export const bondContent=z.array(z.object({id:z.string(),person:z.string(),required:z.array(z.string()),title:z.string(),intro:z.string(),boundary:z.string(),commit:z.string()})).parse(lines);
export const bondVerbs={invite:'서신으로 초대한다',lesson:'배운 기초를 가르친다',company:'함께 시간을 보낸다',counsel:'고민을 듣는다',interest:'개인적인 관심을 전한다',boundaries:'서로 지킬 선을 의논한다',friend:'친구가 되기를 제안한다',mentor:'정식 사사를 청한다',lover:'연애 관계를 제안한다',accept:'제안을 받아들인다',decline:'제안을 거절한다',separate:'관계를 끝내겠다고 전한다',letter:'안부 서신을 보낸다'};
type KnowledgeIndex={knowledge:State['eventSystem']['knowledge'];claims:State['claims'];k:number;c:number;owners:Map<string,Set<string>>;public:Set<string>};
const knowledgeIndexes=new WeakMap<State,KnowledgeIndex>();
/** Append-only knowledge lookup cache; excluded from world/save state and never consumes RNG. */
export function knows(s:State,who:string,id:string){
 let cache=knowledgeIndexes.get(s);const knowledge=s.eventSystem.knowledge,claims=s.claims;
 if(!cache||cache.knowledge!==knowledge||cache.claims!==claims||cache.k>knowledge.length||cache.c>claims.length){cache={knowledge,claims,k:0,c:0,owners:new Map(),public:new Set()};knowledgeIndexes.set(s,cache)}
 while(cache.k<knowledge.length){const k=knowledge[cache.k++];let ids=cache.owners.get(k.owner);if(!ids){ids=new Set();cache.owners.set(k.owner,ids)}ids.add(k.factId)}
 while(cache.c<claims.length)cache.public.add(claims[cache.c++].factId);
 return who==='player'?cache.public.has(id):cache.owners.get(who)?.has(id)??false;
}
const experienceIndexes=new WeakMap<State,{facts:State['facts'];length:number;pairs:Map<string,State['facts']>}>();
export function sharedExperiences(s:State,a:string,b:string){
 let cache=experienceIndexes.get(s);if(!cache||cache.facts!==s.facts||cache.length>s.facts.length){cache={facts:s.facts,length:0,pairs:new Map()};experienceIndexes.set(s,cache)}
 while(cache.length<s.facts.length){const f=s.facts[cache.length++],actors=[...new Set(f.actorIds??[])];for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){const key=[actors[i],actors[j]].sort().join('>');let list=cache.pairs.get(key);if(!list){list=[];cache.pairs.set(key,list)}list.push(f)}}
 return (cache.pairs.get([a,b].sort().join('>'))??[]).filter(f=>f.actorIds?.includes(a)&&f.actorIds.includes(b)&&knows(s,a,f.id)&&knows(s,b,f.id)&&!['gift','buy','promise','interest','reconcile','refused','proposal','answer'].includes(f.kind));
}
const pair=(a:string,b:string)=>[a,b].sort().join('>');
export function exclusiveOther(s:State,a:string,b:string){return Object.entries(s.social.edges).some(([key,e])=>e.types.some(t=>t==='lover'||t==='spouse')&&((key.startsWith(a+'>')&&!key.endsWith('>'+b))||(key.endsWith('>'+a)&&!key.startsWith(b+'>'))))}
export function willingness(s:State,recipient:string,actor:string,kind:string){
 const n=characterById(s,recipient)!,p=characterById(s,actor)!,e=relationship(s,recipient,actor),history=sharedExperiences(s,recipient,actor);
 if(['lover','spouse','family'].includes(kind)&&closeKin(s,recipient,actor))return {status:'refused' as const,reason:'지금은 그러한 관계를 맺을 수 없다고 한다.'};
 if(!n?.alive||!p?.alive)return {status:'refused' as const,reason:'상대가 응답할 수 없다.'};
 if(e.fear>=10||e.resentment>=20||s.social.obligations.some(o=>o.kind==='promise'&&[o.from,o.to].includes(actor)&&[o.from,o.to].includes(recipient)&&o.status==='open'))return {status:'refused' as const,reason:'압박이나 미해결 의무와 사적인 동의를 분리하고 싶다고 한다.'};
 if(n.hp<50||(n.profile?.fatigue??0)>70||n.profile?.shortGoal==='survival')return {status:'conditional' as const,reason:'지금은 몸과 생활을 먼저 돌보고 싶다고 한다.'};
 if(kind==='mentor'){
  const qualified=canMentor(s,recipient,actor);
  return qualified&&getTrust(s,recipient,actor)>=30?{status:'accepted' as const,reason:'실제 가르침과 자신의 전수 자격을 확인하고 사사를 받아들였다.'}:{status:'conditional' as const,reason:'실제 가르침과 전수 자격부터 확인하자고 한다.'};
 }
 const types=new Set(history.map(f=>f.kind));
 if(types.size<2||getTrust(s,recipient,actor)<30)return {status:'conditional' as const,reason:'함께 겪은 일을 더 쌓으며 서로 알아가고 싶다고 한다.'};
 if(kind==='friend')return {status:'accepted' as const,reason:'각자의 일을 지키며 벗으로 지내기로 했다.'};
 if((currentAge(s,actor)??0)<18||(currentAge(s,recipient)??0)<18)return {status:'refused' as const,reason:'성인 간의 상호 의사가 필요한 관계다.'};
 const others=exclusiveOther(s,recipient,actor)||exclusiveOther(s,actor,recipient);
 if(others)return {status:'refused' as const,reason:'현재 맺고 있는 관계를 먼저 지키겠다고 한다.'};
 if(seedWord(s.seed+'-romance-choice-'+recipient+((currentAge(s,recipient)??0)>=30?'-'+Math.floor(currentAge(s,recipient)!/10):''))%5===0)return {status:'refused' as const,reason:'함께한 시간은 소중하지만 연애를 원하는 것은 아니라고 한다.'};
 const values=p.profile?.values??[],compatible=n.profile?.values.some(v=>values.includes(v))||history.some(f=>f.kind==='spar'||f.kind==='care');
 if(new Set(history.map(f=>Math.floor(f.at/DAY))).size<2)return {status:'conditional' as const,reason:'한 번의 만남으로 정하기보다 서로의 일상을 더 알아가고 싶다고 한다.'};
 if(!compatible||!s.social.boundaries[pair(actor,recipient)]||!s.facts.some(f=>f.kind==='interest'&&f.actorIds?.[0]===actor&&f.actorIds[1]===recipient&&knows(s,recipient,f.id)))return {status:'conditional' as const,reason:'각자의 바람과 지킬 선을 먼저 이야기하고 싶다고 한다.'};
 return {status:'accepted' as const,reason:'도움의 대가가 아닌 자신의 의사로 관계를 선택했다.'};
}
export function bondOffer(s:State,actor:string,target:string):Offer{
 const [verb,id]=target.split(':'),q:Offer={action:'social',target,label:bondVerbs[verb as keyof typeof bondVerbs]??'인연',minutes:60,fee:0,reason:'',detail:'상대는 받아들이거나 조건을 말하거나 거절할 수 있다.'};
 const proposal=s.social.proposals.find(p=>p.id===id),other=proposal?(proposal.from===actor?proposal.to:proposal.from):id,p=characterById(s,actor),n=characterById(s,other);
 if(!p?.alive||!n?.alive||actor===other)q.reason='살아 있는 다른 당사자가 필요합니다.';
 else if(!['letter','invite'].includes(verb)&&(p.location!==n.location||s.autonomy?.schedules[n.id]?.task))q.reason='직접 만날 수 있는 시간을 먼저 마련하세요.';
 else if(['accept','decline'].includes(verb)&&(!proposal||proposal.to!==actor||proposal.status!=='pending'||proposal.expires<=s.now))q.reason='현재 응답할 수 있는 제안이 아닙니다.';
 else if(['accept','lover'].includes(verb)&&(verb==='lover'||proposal?.kind==='lover')&&(exclusiveOther(s,actor,other)||exclusiveOther(s,other,actor)))q.reason='양측이 현재 맺고 있는 관계를 먼저 확인해야 합니다.';
 else if(verb==='accept'&&proposal?.kind==='lover'&&(closeKin(s,actor,other)||[actor,other].some(id=>(currentAge(s,id)??0)<18||relationship(s,id,id===actor?other:actor).fear>=10||relationship(s,id,id===actor?other:actor).resentment>=20)))q.reason='제안 이후 달라진 성인·관계·압박 조건을 확인해야 합니다.';
 else if(verb==='mentor'&&!canMentor(s,other,actor))q.reason='실제 가르침과 전수 자격을 먼저 확인해야 합니다.';
 else if(verb==='lesson'&&!lessonArt(s,actor,other)&&!(p.medicine>=2&&(currentAge(s,other)??0)>=6&&n.medicine<p.medicine))q.reason='가르칠 수 있는 기초와 적격 학습자가 필요합니다.';
 else if(['lover','interest'].includes(verb)&&closeKin(s,actor,other))q.reason='관계와 가족 기록을 먼저 확인해야 합니다.';
 else if(['lover','interest'].includes(verb)&&((currentAge(s,actor)??0)<18||(currentAge(s,other)??0)<18))q.reason='양측 모두18세 이상이어야 합니다.';
 else if(['friend','mentor','lover'].includes(verb)&&relationship(s,actor,other).types.includes((verb==='mentor'?'disciple':verb) as 'friend'|'disciple'|'lover'))q.reason='이미 맺은 관계를 다시 보상으로 받지 않습니다.';
 else if(['friend','mentor','lover'].includes(verb)&&s.social.proposals.some(r=>r.kind===verb&&[r.from,r.to].includes(actor)&&[r.from,r.to].includes(other)&&(r.status==='pending'||s.now-r.at<30*DAY)))q.reason='이미 전한 의사를 반복해서 요구하지 않습니다.';
 else if(['company','counsel','interest','boundaries'].includes(verb)&&s.facts.some(f=>f.kind===verb&&f.actorIds?.[0]===actor&&f.actorIds[1]===other&&s.now-f.at<7*DAY))q.reason='최근 나눈 이야기를 그대로 반복하지 않습니다.';
 else if(verb==='boundaries'&&sharedExperiences(s,actor,other).length===0)q.reason='실제로 함께 겪은 일부터 이야기할 수 있습니다.';
 else if(['letter','invite'].includes(verb)&&!s.memories.some(m=>m.owner===actor&&s.facts.some(f=>f.id===m.factId&&f.actorIds?.includes(other)))&&!personal(s).claims.some(c=>actor===s.playerCharacterId&&s.facts.some(f=>f.id===c.factId&&f.actorIds?.includes(other))))q.reason='이미 알고 있는 상대에게만 안부를 전할 수 있습니다.';
 else if(verb==='separate'&&relationship(s,actor,other).types.includes('spouse'))q.reason='혼인 관계 종료 절차를 먼저 진행하세요.';
 else if(verb==='separate'&&!relationship(s,actor,other).types.some(t=>['friend','lover','spouse','mentor','disciple'].includes(t)))q.reason='정리할 공식 관계가 없습니다.';
 return q;
}
function share(s:State,a:string,b:string,kind:string,text:string){const f=recordWorldFact(s,{kind,text,actorIds:[a,b]});for(const who of [a,b])learnFact(s,who,f.id,text);if([a,b].includes(s.playerCharacterId))informPlayer(s,f.id,text);return f}
function establish(s:State,a:string,b:string,kind:string){
 const forward=kind==='mentor'?'disciple':kind,backward=kind==='mentor'?'mentor':kind;
 for(const [from,to,type] of [[a,b,forward],[b,a,backward]]){const e=feeling(s,from,to);if(!e.types.includes(type as typeof e.types[number]))e.types.push(type as typeof e.types[number]);if(kind==='lover')changeFeeling(s,from,to,{affection:5})}
}
export function performBond(s:State,cmd:Command){
 const actor=cmd.actorId??s.playerCharacterId,q=bondOffer(s,actor,cmd.target!);if(q.reason)return q.reason;const [verb,id]=cmd.target!.split(':'),p=characterById(s,actor)!;
 if(['letter','invite'].includes(verb))return beginStory(s,verb==='invite'?'social_invitation':'social_letter',{initiator:actor,context:'social',bindings:{author:actor,reader:id}})?'':'최근 서신이나 전달 조건으로 발송할 수 없습니다.';
 const prior=s.social.proposals.find(r=>r.id===id),other=prior?(prior.from===actor?prior.to:prior.from):id,n=characterById(s,other)!;
 if(verb==='lesson'){if((currentAge(s,actor)??0)<18||(currentAge(s,other)??0)<6)return '가르침의 연령 조건이 맞지 않습니다.';const art=lessonArt(s,actor,other);if(art)n.martial[art]??=0;else n.medicine=Math.min(p.medicine,n.medicine+1);const f=share(s,actor,other,'lesson',p.name+'이 '+n.name+'에게 '+(art?artName(s,art):'기초 의술')+'을 가르쳤다.');if(art)teaching(s,actor,other,art,f.id);return ''}
 if(['accept','decline'].includes(verb)){
  if(verb==='accept'&&prior!.kind==='mentor'&&!canMentor(s,prior!.to,prior!.from))return '가르침과 자격 조건이 달라졌습니다.';
  if(verb==='accept'&&['spouse','family'].includes(prior!.kind)){const offer=familyOffer(s,prior!.from,(prior!.kind==='spouse'?'marry':'family_plan')+':'+prior!.to,prior!.id);if(offer.reason&&offer.reason!=='이미 전한 혼인 의사를 반복하지 않습니다.')return offer.reason;}
  if(verb==='accept'&&prior!.kind==='lover'&&((currentAge(s,actor)??0)<18||(currentAge(s,other)??0)<18))return '성인 관계 조건을 다시 확인해야 합니다.';
  prior!.status=verb==='accept'?'accepted':'refused';prior!.closedAt=s.now;const f=share(s,actor,other,'answer',p.name+' · '+n.name+'\n'+(verb==='accept'?'자신의 의사로 제안을 받아들였다.':'제안을 거절하고 각자의 뜻을 존중하기로 했다.'));prior!.factId=f.id;if(verb==='accept'){if(['spouse','family'].includes(prior!.kind))finishFamilyProposal(s,prior!);else establish(s,prior!.from,prior!.to,prior!.kind);}return '';
 }
 if(['friend','mentor','lover'].includes(verb)){
  const response=other===s.playerCharacterId?{status:'pending' as const,reason:'직접 응답을 기다린다.'}:willingness(s,other,actor,verb);
  const f=share(s,actor,other,'proposal',p.name+' · '+n.name+'\n'+q.label+'. '+response.reason);
  s.social.proposals.push({id:'proposal-'+s.nextId++,from:actor,to:other,kind:verb as 'friend'|'mentor'|'lover',at:s.now,expires:s.now+7*DAY,status:response.status,factId:f.id,reason:response.reason,closedAt:response.status==='pending'?undefined:s.now});
  if(response.status==='accepted')establish(s,actor,other,verb);return '';
 }
 if(verb==='separate'){for(const [a,b] of [[actor,other],[other,actor]])feeling(s,a,b).types=feeling(s,a,b).types.filter(t=>!['friend','lover','spouse','mentor','disciple'].includes(t));delete s.social.boundaries[pair(actor,other)];share(s,actor,other,'separation',p.name+' · '+n.name+'\n관계를 이어가지 않겠다는 뜻을 전했다. 서로의 직업과 삶은 각자에게 남았다.');return ''}
 if(getTrust(s,other,actor)<20||relationship(s,other,actor).fear>=10){share(s,actor,other,'refused',n.name+'은 지금 사적인 이야기를 나누고 싶지 않다고 했다.');return ''}
 let text=p.name+' · '+n.name+'\n'+q.label+'. '+(verb==='counsel'?'상대가 말할 뜻이 있는 현재의 고민을 듣는다.':verb==='boundaries'?'각자의 일·거처·수입을 강제로 정하지 않기로 했다.':'각자의 일정을 남겨 둔 채 시간을 나누었다.');
 const authored=bondContent.find(c=>c.person===actor||c.person===other),history=sharedExperiences(s,actor,other);
 const stage=verb==='company'?'intro':verb==='boundaries'?'boundary':verb==='interest'&&relationship(s,actor,other).types.includes('lover')?'commit':null;
 if(authored&&stage&&history.some(f=>authored.required.includes(f.kind))){const key=pair(actor,other)+'>'+authored.id+'>'+stage;if(!s.social.sceneReceipts.includes(key)){text+='\n'+authored[stage];s.social.sceneReceipts.push(key)}}
 const f=share(s,actor,other,verb,text);if(verb==='boundaries')s.social.boundaries[pair(actor,other)]=f.id;
 if(verb==='company'&&relationship(s,actor,other).types.includes('lover')){changeFeeling(s,actor,other,{affection:1});changeFeeling(s,other,actor,{affection:1})}
 if(verb==='interest')changeFeeling(s,actor,other,{affection:2});return '';
}
export function processProposals(s:State){for(const p of s.social.proposals)if(p.status==='pending'&&(p.expires<=s.now||!characterById(s,p.from)?.alive||!characterById(s,p.to)?.alive)){p.status=p.expires<=s.now?'expired':'cancelled';p.closedAt=s.now}}

export function lessonArt(s:State,id:string,student?:string){return allTechniques(s).find(t=>canTransmit(s,id,t.art)&&(!student||characterById(s,student)?.martial[t.art]===undefined))?.art}
export function canMentor(s:State,teacher:string,student:string){const p=characterById(s,teacher),n=characterById(s,student);return !!p?.alive&&!!n?.alive&&(currentAge(s,teacher)??0)>=18&&sharedExperiences(s,teacher,student).some(f=>f.kind==='learn'&&f.actorIds?.[0]===student&&f.actorIds[1]===teacher||f.kind==='lesson'&&f.actorIds?.[0]===teacher&&f.actorIds[1]===student)&&(content.martial.some(m=>m.teacher===teacher&&n.martial[m.id]!==undefined)||!!lessonArt(s,teacher)||p.medicine>=2)}
