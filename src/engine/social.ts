import {inheritanceOffer,inherit} from './mortality';
import {controlled,personal} from './control';
import {familyVerbs,familyOffer,performFamily} from './family';
import {bondVerbs,bondOffer,performBond,processProposals,knows} from './bonds';
import type {State,Command} from './game';
import {characterById} from './people';
import {recordWorldFact,learnFact,informPlayer,transferAsset,getTrust,changeTrust} from './effects';
import {feelingSchema,type relationType} from './socialSchema';
import {travelling} from './people';
import type {Offer} from './actions';
const DAY=1440;
export function relationship(s:State,from:string,to:string){const e=s.social.edges[from+'>'+to]??feelingSchema.parse({}),types=[...e.types];for(const l of s.family?.links??[])if(l.knownBy.includes(from)&&[l.from,l.to].includes(from)&&[l.from,l.to].includes(to)){if(l.kind==='spouse'&&l.endedAt!==undefined&&l.endFact&&knows(s,from,l.endFact))continue;const type=l.kind==='parent'?(l.from===from?'parent':'child'):l.kind==='guardian'?(l.from===from?'guardian':'child'):l.kind==='spouse'?'spouse':null;if(type&&!types.includes(type))types.push(type)}return {trust:getTrust(s,from,to),...e,types}}
export function feeling(s:State,from:string,to:string){return s.social.edges[from+'>'+to]??=feelingSchema.parse({})}
export function changeFeeling(s:State,from:string,to:string,delta:Partial<Record<'trust'|'affection'|'respect'|'liking'|'fear'|'resentment',number>>){
 if(from===to||!characterById(s,from)||!characterById(s,to))throw Error('관계 당사자 오류');
 const e=feeling(s,from,to);for(const key of ['trust','affection','respect','liking','fear','resentment'] as const){if(delta[key]===undefined)continue;if(key==='trust')changeTrust(s,from,delta[key]!,to);else e[key]=Math.max(0,Math.min(100,e[key]+delta[key]!))}
 e.lastAt=s.now;
}
/** Recipient-specific observation, never replays old facts during migration. Trust stays in its original single storage cell. */
export function observeRelationship(s:State,owner:string,factId:string){
 const f=s.facts.find(f=>f.id===factId),key=owner+'>'+factId;if(!f||s.social.receipts.includes(key)||!f.actorIds?.includes(owner)||!characterById(s,owner))return;
 const other=f.actorIds.find(id=>id!==owner);if(!other||!characterById(s,other))return;
 s.social.receipts.push(key);const e=feeling(s,owner,other),p=characterById(s,owner)!,positive=!f.outcome||['critical_success','success','partial'].includes(f.outcome);
 const recent=s.social.edges[owner+'>'+other]?.sources.map(id=>s.facts.find(f=>f.id===id)).some(prior=>prior&&prior.id!==f.id&&prior.kind===f.kind&&s.now-prior.at<7*DAY);
 if(!e.types.includes('acquaintance'))e.types.push('acquaintance');e.sources.push(f.id);e.lastAt=s.now;
 if(f.kind==='gift'&&!recent){changeFeeling(s,owner,other,{liking:2});if(f.actorIds[1]===owner)addObligation(s,owner,other,f.id,'gratitude',0)}
 if(['talk','dialogue','company','counsel','interest'].includes(f.kind)&&!recent)changeFeeling(s,owner,other,{liking:3,respect:f.kind==='counsel'?3:0});
 if(['care','aid','help','learn','lesson'].includes(f.kind)&&positive&&!recent){changeFeeling(s,owner,other,{respect:5,liking:2});if(f.actorIds[1]===owner)addObligation(s,owner,other,f.id,'gratitude',0)}
 if(f.kind==='spar'&&!recent){const pride=p.profile?.personality.pride??50;changeFeeling(s,owner,other,pride>75?{respect:2,resentment:3}:{respect:5});if(!e.types.includes('rival'))e.types.push('rival')}
 if((['hostile','threaten'].includes(f.kind)||f.kind==='deceive'&&!['critical_success','success'].includes(f.outcome??''))&&f.actorIds[1]===owner){changeFeeling(s,owner,other,{fear:4,resentment:7,liking:-5});addObligation(s,owner,other,f.id,'grudge',0)}
}
export function addObligation(s:State,from:string,to:string,cause:string,kind:'gratitude'|'promise'|'grudge',amount:number){
 if(s.social.obligations.some(o=>o.cause===cause&&o.from===from&&o.to===to&&o.kind===kind))return;
 const id='obligation-'+s.nextId++;s.social.obligations.push({id,from,to,cause,at:s.now,kind,amount,resource:kind==='promise'?'money':undefined,deadline:kind==='promise'?s.now+7*DAY:undefined,knownBy:[from,to],status:'open'});
}
export const socialVerbs={promise:'은량 한 냥을 갚기로 약속한다',repay:'약속한 자원을 지급한다',forgive:'의무를 면제한다',dispute:'이행에 이의를 제기한다',reconcile:'갈등을 풀기 위해 대화한다',return_favor:'은혜에 보답한다'};
export function socialOffer(s:State,actor:string,target?:string,prepaid=0):Offer{
 const [verb,id]=target?.split(':')??[];if(verb==='inherit')return inheritanceOffer(s,actor,target!);if(verb&&Object.hasOwn(familyVerbs,verb))return familyOffer(s,actor,target!,undefined,prepaid);if(verb&&Object.hasOwn(bondVerbs,verb))return bondOffer(s,actor,target!);const q:Offer={action:'social',target,label:socialVerbs[verb as keyof typeof socialVerbs]??'관계 교류',minutes:60,fee:0,reason:'',detail:'직접 만나 당사자의 의사를 확인한다.'};
 const p=characterById(s,actor),o=s.social.obligations.find(o=>o.id===id),to=o?(o.from===actor?o.to:o.from):id,n=characterById(s,to??'');
 if(!Object.hasOwn(socialVerbs,verb??'')||!p?.alive||!n?.alive||p===n||p.location!==n.location||travelling(s,n.id)||s.autonomy?.schedules[n.id]?.task)q.reason='이곳에서 대화할 수 있는 당사자가 필요합니다.';
 else if(['repay','forgive','dispute'].includes(verb)&&(!o||!o.knownBy.includes(actor)||!['open','disputed'].includes(o.status)))q.reason='진행 중인 알려진 의무가 아닙니다.';
 else if(verb==='repay'&&(o!.kind!=='promise'||o!.from!==actor||p[o!.resource??'money']<o!.amount))q.reason='본인이 약속한 자원이 부족합니다.';
 else if(verb==='forgive'&&o!.to!==actor)q.reason='의무를 면제할 권한이 없습니다.';
 else if(verb==='return_favor'&&(p.money<100||!s.social.obligations.some(o=>o.kind==='gratitude'&&o.from===actor&&o.to===to&&o.status==='open')))q.reason='알려진 은혜와 보답할 은량 한 냥이 필요합니다.';
 else if(verb==='promise'&&s.social.obligations.some(o=>o.from===actor&&o.to===to&&o.kind==='promise'&&['open','disputed'].includes(o.status)))q.reason='먼저 기존 약속을 정리해야 합니다.';
 return q;
}
export function performSocial(s:State,cmd:Command,prepaid=0){
 const actor=cmd.actorId??s.playerCharacterId;if(cmd.target?.startsWith('inherit:'))return inherit(s,cmd);if(Object.hasOwn(familyVerbs,cmd.target?.split(':')[0]??''))return performFamily(s,cmd,prepaid);if(Object.hasOwn(bondVerbs,cmd.target?.split(':')[0]??''))return performBond(s,cmd);const q=socialOffer(s,actor,cmd.target);if(q.reason)return q.reason;
 const [verb,id]=cmd.target!.split(':'),o=s.social.obligations.find(o=>o.id===id),other=o?(o.from===actor?o.to:o.from):id,p=characterById(s,actor)!,n=characterById(s,other)!;
 const f=recordWorldFact(s,{kind:verb,text:p.name+' · '+n.name+'\n'+q.label+'.',actorIds:[actor,other]});
 if(verb==='promise')addObligation(s,actor,other,f.id,'promise',100);
 if(verb==='repay'){transferAsset(s,actor,other,o!.resource!,o!.amount);o!.status='fulfilled';o!.resolution=f.id;changeFeeling(s,other,actor,{trust:3,respect:3})}
 if(verb==='forgive'){o!.status='forgiven';o!.resolution=f.id}
 if(verb==='dispute')o!.status='disputed';
 if(verb==='return_favor'){transferAsset(s,actor,other,'money',100);const debt=s.social.obligations.find(o=>o.kind==='gratitude'&&o.from===actor&&o.to===other&&o.status==='open')!;debt.status='fulfilled';debt.resolution=f.id;changeFeeling(s,other,actor,{respect:2})}
 if(verb==='reconcile'){const ready=getTrust(s,other,actor)>=20&&(n.profile?.personality.mercy??50)>35;f.text+=ready?' 서로의 불만을 듣기로 했다.':' 상대는 아직 이야기를 나눌 뜻이 없다.';if(ready)changeFeeling(s,other,actor,{resentment:-5,fear:-2})}
 for(const who of [actor,other])learnFact(s,who,f.id,f.text);if([actor,other].includes(s.playerCharacterId))informPlayer(s,f.id,f.text);return '';
}
export function processSocial(s:State){processProposals(s);for(const o of s.social.obligations)if(o.deadline!==undefined&&o.deadline<=s.now&&o.status==='open')o.status='disputed'}
export function socialError(s:State){const people=new Set([s.player.id,...Object.keys(s.npcs)]),facts=new Set(s.facts.map(f=>f.id));
 if(Object.entries(s.social.edges).some(([key,e])=>{const ids=key.split('>');return ids.length!==2||ids[0]===ids[1]||ids.some(id=>!people.has(id))||e.sources.some(id=>!facts.has(id))||e.lastAt>s.now||new Set(e.types).size!==e.types.length}))return '관계 참조 오류';
 if(new Set(s.social.obligations.map(o=>o.id)).size!==s.social.obligations.length||s.social.obligations.some(o=>!people.has(o.from)||!people.has(o.to)||o.from===o.to||!facts.has(o.cause)||o.at>s.now||o.knownBy.some(id=>!people.has(id))||o.resolution&&!facts.has(o.resolution)))return '은원 참조 오류';if(new Set(s.social.proposals.map(p=>p.id)).size!==s.social.proposals.length||s.social.proposals.some(p=>p.from===p.to||!people.has(p.from)||!people.has(p.to)||!facts.has(p.factId)||p.at>s.now||p.closedAt!==undefined&&p.closedAt>s.now||p.expires<=p.at)||Object.values(s.social.boundaries).some(id=>!facts.has(id)))return '관계 제안 참조 오류';return '';
}
export function observedAttitude(s:State,from:string,to:string){const e=relationship(s,from,to);return e.fear>=20?'거리를 두려 한다':e.resentment>=20?'불만이 남아 있다':e.respect>=20?'말에 귀를 기울인다':e.liking>=15?'편하게 말을 건넨다':'서로 알아가는 중'}

export function initializeSocial(s:State){if(s.social.initialized)return;for(const m of s.memories){s.social.receipts.push(m.owner+'>'+m.factId);const f=s.facts.find(f=>f.id===m.factId),other=f?.actorIds?.find(id=>id!==m.owner);if(other&&f!.actorIds!.includes(m.owner)){const e=feeling(s,m.owner,other);if(!e.types.includes('acquaintance'))e.types.push('acquaintance')}}s.social.receipts=[...new Set(s.social.receipts)];s.social.initialized=true}

export function knownRelationLabels(s:State,from:string,to:string){
 return relationship(s,from,to).types.filter(t=>t!=='acquaintance').map(t=>({friend:'친구',colleague:'동료',rival:'경쟁자',enemy:'적대하는 인물',mentor:'가르치는 제자',disciple:'사사한 스승',lover:'연인',spouse:'배우자',parent:'자녀',child:'부모',guardian:'돌보는 가족',sibling:'형제자매',bereaved:'사별한 인연'}[t]));
}
