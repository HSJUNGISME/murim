import type {State,Command} from './game';
import type {Offer} from './actions';
import {allCharacters,characterById,travelling} from './people';
import {controlled,personal} from './control';
import {currentAge,processLifecycle} from './lifecycle';
import {initialGoals} from './goalState';
import {recordWorldFact,learnFact,informPlayer,transferAsset} from './effects';
import {knows} from './bonds';
import {queueNotice} from './family';
import {feeling} from './social';
import {roll} from './checks';
const physicalClaims=(s:State,id:string)=>id==='player'?s.claims:s.eventSystem.knowledge.filter(k=>k.owner===id).map(k=>({factId:k.factId,at:k.at,text:s.memories.find(m=>m.owner===id&&m.factId===k.factId)?.text??s.facts.find(f=>f.id===k.factId)!.text,source:'기존에 알고 있던 기억'}));
export function initializeMortality(s:State){for(const p of allCharacters(s))if(s.mortality.checked[p.id]===undefined)s.mortality.checked[p.id]=p.age}
function registerDeath(s:State,id:string){
 if(s.mortality.records.some(r=>r.person===id))return;
 const p=characterById(s,id)!,source=[...s.facts].reverse().find(f=>f.deaths?.includes(id));
 const root=source?.causeIds?.map(id=>s.facts.find(f=>f.id===id)).find(f=>f?.deaths?.includes(id))??source;
 const known=physicalClaims(s,id).filter(c=>c.at<=s.now).map(c=>c.factId);
 s.mortality.records.push({person:id,at:p.life?.death?.at??s.now,source:source?.id,cause:root?.deathCause??root?.kind??'unknown',worldFacts:s.facts.filter(f=>f.actorIds?.includes(id)).map(f=>f.id),knownFacts:[...new Set(known)]});
 s.mortality.estates.push({id:'estate_'+id,person:id,at:p.life?.death?.at??s.now,allocations:[]});
}
export function processMortality(s:State){
 initializeMortality(s);
 for(const p of allCharacters(s)){
  if(p.alive&&p.age>s.mortality.checked[p.id]){
   s.mortality.checked[p.id]=p.age;
   if(p.age>=70){p.hp=Math.max(1,p.hp-2);if(roll(s)===1){p.hp=0;p.alive=false;const f=recordWorldFact(s,{kind:'death',deathCause:'aging',text:p.name+'은 노쇠로 생애를 마쳤다.',actorIds:[p.id],deaths:[p.id]});learnFact(s,p.id,f.id,f.text);if(p.id===s.playerCharacterId)informPlayer(s,f.id,f.text)}}
  }
  if(p.alive)continue;
  const schedule=s.autonomy?.schedules[p.id];if(schedule?.task){p.money+=schedule.task.fee;schedule.task=null;schedule.next=Number.MAX_SAFE_INTEGER}
  if(p.id===s.playerCharacterId)personal(s).activity=null;
  processLifecycle(s);
  if(!s.mortality.records.some(r=>r.person===p.id)){
   const source=s.facts.find(f=>f.deaths?.includes(p.id));
   if(source&&source.kind!=='death'){
    const f=recordWorldFact(s,{kind:'death',text:p.name+'의 생애가 여기서 끝났다.',actorIds:[p.id],deaths:[p.id],causeIds:[source.id]});
    for(const who of allCharacters(s))if(knows(s,who.id,source.id)){learnFact(s,who.id,f.id,f.text);if(who.id===s.playerCharacterId)informPlayer(s,f.id,f.text)}
   }
   registerDeath(s,p.id);
  }
  const record=s.mortality.records.find(r=>r.person===p.id)!;
  if(!record.source){const f=recordWorldFact(s,{kind:'death',text:p.name+'의 사망을 확인했다. 자세한 원인은 확인되지 않았다.',actorIds:[p.id],deaths:[p.id]});record.source=f.id}
  const f=s.facts.find(f=>f.id===record.source)!;
  // Seeing a body is actual observation. Remote relatives wait for a real message.
  for(const witness of allCharacters(s))if(witness.alive&&witness.location===p.location&&!travelling(s,witness.id)&&!knows(s,witness.id,f.id)){
   learnFact(s,witness.id,f.id,f.text,'witnessed');if(witness.id===s.playerCharacterId)informPlayer(s,f.id,f.text,'현장 목격');
  }
  for(const link of s.family.links)if(link.kind==='spouse'&&[link.from,link.to].includes(p.id)&&link.endedAt===undefined){link.endedAt=record.at;link.endFact=record.source}
  for(const h of s.family.households)if([h.a,h.b].includes(p.id)&&h.endedAt===undefined)h.endedAt=record.at;
  for(const owner of allCharacters(s).filter(n=>n.alive&&n.id!==p.id)){
   const key=owner.id+'>'+p.id;if(!knows(s,owner.id,f.id)){
    const related=s.family.links.some(l=>[l.from,l.to].includes(owner.id)&&[l.from,l.to].includes(p.id));
    const from=allCharacters(s).find(n=>n.alive&&knows(s,n.id,f.id)&&(n.profile?.contact===owner.id||s.family.links.some(l=>[l.from,l.to].includes(owner.id)&&[l.from,l.to].includes(p.id)&&l.knownBy.includes(n.id))));
    if(related&&from&&!s.family.notices.some(n=>n.factId===f.id&&n.to===owner.id))queueNotice(s,f.id,from.id,owner.id);
    continue;
   }
   if(s.mortality.reactions.includes(key))continue;s.mortality.reactions.push(key);
   const e=feeling(s,owner.id,p.id),close=e.types.some(t=>t==='spouse'||t==='lover'||t==='friend')||s.family.links.some(l=>[l.from,l.to].includes(owner.id)&&[l.from,l.to].includes(p.id));
   if(close){if(e.types.some(t=>t==='spouse'||t==='lover')&&!e.types.includes('bereaved'))e.types.push('bereaved');e.types=e.types.filter(t=>t!=='spouse'&&t!=='lover');if(owner.profile){owner.profile.hook='loss';owner.profile.shortGoal='social'}owner.goal='남은 일상과 인연을 돌보며 자신의 삶을 이어간다.';}
  }
 }
}
export function legalHeirs(s:State,id:string){
 const record=s.mortality.records.find(r=>r.person===id);if(!record)return [];
 return [...new Set(s.family.links.filter(l=>l.kind==='parent'&&l.from===id||l.kind==='spouse'&&[l.from,l.to].includes(id)&&(l.endedAt===undefined||l.endedAt===record.at&&l.endFact===record.source)).map(l=>l.from===id?l.to:l.from))].filter(id=>characterById(s,id)?.alive).sort();
}
export function inheritanceOffer(s:State,actor:string,target:string):Offer{
 const id=target.split(':')[1],estate=s.mortality.estates.find(e=>e.id===id),p=characterById(s,actor),dead=estate&&characterById(s,estate.person),q:Offer={action:'social',target,label:'기록상 상속 몫을 인수한다',minutes:60,fee:0,detail:'실제 은량과 약초만 이전하며 무공·기억·관계는 옮기지 않는다.',reason:''};
 if(!estate||!p?.alive||!dead||dead.alive||p.location!==dead.location)q.reason='유산이 남은 거처에서 실제 당사자가 절차를 진행해야 합니다.';
 else if((currentAge(s,actor)??0)<6)q.reason='아직 단독으로 상속 절차를 진행할 수 없습니다.';
 else if(!legalHeirs(s,dead.id).includes(actor))q.reason='현재 확인된 상속 자격이 없습니다.';
 else if(!s.mortality.records.find(r=>r.person===dead.id)?.source||!knows(s,actor,s.mortality.records.find(r=>r.person===dead.id)!.source!))q.reason='실제로 사망 소식을 확인한 뒤에 진행할 수 있습니다.';
 else if(estate.plannedAt!==undefined&&!estate.allocations.some(a=>a.to===actor&&!a.receipt))q.reason='이미 자기 몫을 받았거나 배분 대상이 아닙니다.';
 return q;
}
export function inherit(s:State,cmd:Command){const actor=cmd.actorId??s.playerCharacterId,q=inheritanceOffer(s,actor,cmd.target!);if(q.reason)return q.reason;const e=s.mortality.estates.find(e=>e.id===cmd.target!.split(':')[1])!,dead=characterById(s,e.person)!;
 if(e.plannedAt===undefined){const heirs=legalHeirs(s,dead.id);e.plannedAt=s.now;e.allocations=heirs.map((id,i)=>({to:id,money:Math.floor(dead.money/heirs.length)+(i<dead.money%heirs.length?1:0),herbs:Math.floor(dead.herbs/heirs.length)+(i<dead.herbs%heirs.length?1:0)}))}
 const a=e.allocations.find(a=>a.to===actor&&!a.receipt);if(!a)return '미수령 몫이 없습니다.';if(dead.money<a.money||dead.herbs<a.herbs)return '실제 남은 유산이 다릅니다.';
 transferAsset(s,dead.id,actor,'money',a.money);transferAsset(s,dead.id,actor,'herbs',a.herbs);
 const f=recordWorldFact(s,{kind:'inheritance',text:characterById(s,actor)!.name+'은 남겨진 은량 '+a.money/100+'량과 약초 '+a.herbs+'묶음을 인수했다.',actorIds:[actor,dead.id]});a.receipt=f.id;learnFact(s,actor,f.id,f.text);if(actor===s.playerCharacterId)informPlayer(s,f.id,f.text);return '';
}
export function successors(s:State){const dead=controlled(s);if(dead.alive||s.mortality.ended)return [];
 return allCharacters(s).filter(p=>p.alive&&p.id!==dead.id&&(s.family.links.some(l=>l.kind==='parent'&&l.from===dead.id&&l.to===p.id&&l.knownBy.includes(dead.id))||s.social.proposals.some(r=>r.status==='accepted'&&(r.kind==='mentor'&&r.from===p.id&&r.to===dead.id)&&s.facts.some(f=>f.kind==='lesson'&&f.actorIds?.[0]===dead.id&&f.actorIds[1]===p.id||f.kind==='learn'&&f.actorIds?.[0]===p.id&&f.actorIds[1]===dead.id))));
}
export function succeed(s:State,id:string){const from=s.playerCharacterId;if(!successors(s).some(p=>p.id===id))return '현재 적격한 후계자가 아닙니다.';
 if(s.mortality.successions.some(r=>r.from===from))return '이미 계승한 생애입니다.';
 const p=characterById(s,id)!,a=s.autonomy?.schedules[id];if(a){if(a.task)p.money+=a.task.fee;a.task=null;a.next=Number.MAX_SAFE_INTEGER}
 const claims=physicalClaims(s,id);s.lives[id]??={claims:[...new Map(claims.map(c=>[c.factId,{...c}])).values()],goals:initialGoals(),activity:null,seen:{},newsSummary:[],lastResult:p.name+'의 삶을 이어간다.'};
 s.playerCharacterId=id;s.eventSystem.encounters.focus=null;s.dialogue.session=null;if(s.campaign)s.campaign.focus=null;
 const f=recordWorldFact(s,{kind:'succession',text:p.name+'의 시점으로 삶을 이어간다. 앞선 인물의 삶과 기억은 그 인물의 기록에 남았다.',actorIds:[id]});learnFact(s,id,f.id,f.text);informPlayer(s,f.id,f.text);s.mortality.successions.push({from,to:id,at:s.now,factId:f.id});return '';
}
export function mortalityError(s:State){const ids=new Set(allCharacters(s).map(p=>p.id)),facts=new Set(s.facts.map(f=>f.id));
 if(!ids.has(s.playerCharacterId)||s.playerCharacterId!=='player'&&!s.lives[s.playerCharacterId]||Object.keys(s.lives).some(id=>id==='player'||!ids.has(id)))return '조작 인물 참조 오류';
 for(const life of Object.values(s.lives))if(life.claims.some(c=>!facts.has(c.factId)||c.at>s.now)||Object.entries(life.seen).some(([id,r])=>!ids.has(id)||r.at>s.now)||life.goals.records.some(r=>!facts.has(r.factId)||r.ended>s.now))return '개인 생애 참조 오류';
 if(new Set(s.mortality.records.map(r=>r.person)).size!==s.mortality.records.length||s.mortality.records.some(r=>!ids.has(r.person)||characterById(s,r.person)!.alive||r.at>s.now||r.source&&!facts.has(r.source)||[...r.worldFacts,...r.knownFacts].some(id=>!facts.has(id))))return '열전 참조 오류';
 if(new Set(s.mortality.estates.map(e=>e.id)).size!==s.mortality.estates.length||s.mortality.estates.some(e=>!ids.has(e.person)||e.allocations.some(a=>!ids.has(a.to)||a.receipt&&!facts.has(a.receipt))||new Set(e.allocations.map(a=>a.to)).size!==e.allocations.length))return '상속 원장 참조 오류';
 let controller='player',last=-1;
 const used=new Set<string>(['player']);
 for(const r of s.mortality.successions){
  if(r.from!==controller||used.has(r.to)||!ids.has(r.to)||!s.lives[r.to]||characterById(s,r.from)!.alive||r.at>s.now||r.at<last||s.facts.find(f=>f.id===r.factId)?.kind!=='succession')return '계승 참조 오류';
  const eligible=s.family.links.some(l=>l.kind==='parent'&&l.from===r.from&&l.to===r.to&&l.at<=r.at&&l.knownBy.includes(r.from))||s.social.proposals.some(p=>p.kind==='mentor'&&p.from===r.to&&p.to===r.from&&p.status==='accepted'&&p.at<=r.at)&&s.facts.some(f=>f.at<=r.at&&(f.kind==='lesson'&&f.actorIds?.[0]===r.from&&f.actorIds[1]===r.to||f.kind==='learn'&&f.actorIds?.[0]===r.to&&f.actorIds[1]===r.from));
  if(!eligible)return '계승 자격 오류';controller=r.to;used.add(r.to);last=r.at;
 }
 if(controller!==s.playerCharacterId||Object.keys(s.lives).some(id=>!used.has(id)))return '조작 이력 오류';return '';
}
export function selectDeath(s:State){const p=controlled(s);if(p.alive)return null;const r=s.mortality.records.find(r=>r.person===p.id);return {name:p.name,age:p.age,at:r?.at??p.life?.death?.at??s.now,cause:r?.cause??'unknown',biography:(r?.knownFacts??physicalClaims(s,p.id).map(c=>c.factId)).map(id=>s.facts.find(f=>f.id===id)).filter((f):f is State['facts'][number]=>!!f).map(f=>({id:f.id,at:f.at,scope:f.actorIds?.includes(p.id)||f.deaths?.includes(p.id)?'직접 경험':'기억과 전언',text:physicalClaims(s,p.id).find(c=>c.factId===f.id)?.text??f.text})),successors:successors(s).map(p=>({id:p.id,name:p.name,age:p.age,profession:p.profession})),ended:s.mortality.ended}}
