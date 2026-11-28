import {controlled,personal} from './control';
import {socialFee} from './socialSchema';
import type {State,Command} from './game';
import type {Offer} from './actions';
import {allCharacters,characterById,travelling} from './people';
import {currentAge,YEAR,initializeLifecycle} from './lifecycle';
import {seedWord} from './creation';
import {addPerson} from './population';
import {knows,willingness} from './bonds';
import {relationship,feeling} from './social';
import {recordWorldFact,learnFact,informPlayer} from './effects';
import {beginStory} from './correspondence';
const DAY=1440;
export const familyVerbs={marry:'혼인과 공동생활을 제안한다',household:'거처와 생활 부담을 합의한다',family_plan:'자녀 계획의 의사를 묻는다',educate:'읽기와 생업의 기초를 가르친다',protect:'돌봄과 생활을 지원한다',end_marriage:'혼인을 끝내겠다고 전한다'};
export function initializeFamily(s:State,creating=false){
 if(s.family.initialized)return;s.family.initialized=true;s.family.nextCareAt=s.now+30*DAY;
 for(const p of allCharacters(s)){p.education??={reading:0,trade:0};if(p.sex===undefined)p.sex=p.id==='tang_soyeon'&&creating?'female':p.id.startsWith('resident_')?(seedWord(s.seed+'-sex-'+p.id)%2?'male':'female'):'unknown'}
}
function share(s:State,a:string,b:string,kind:string,text:string){const f=recordWorldFact(s,{kind,text,actorIds:[a,b]});for(const who of [a,b])learnFact(s,who,f.id,text);if([a,b].includes(s.playerCharacterId))informPlayer(s,f.id,text);return f}
const spouse=(s:State,a:string,b:string)=>s.family.links.some(l=>l.kind==='spouse'&&l.endedAt===undefined&&[l.from,l.to].includes(a)&&[l.from,l.to].includes(b));
export function wantsChildren(s:State,id:string,other:string){const p=characterById(s,id)!;return id===s.playerCharacterId||!!p.profile?.values.includes('가족')&&seedWord(s.seed+'-family-choice-'+id)%4!==0||relationship(s,id,other).affection>=10&&seedWord(s.seed+'-family-choice-'+id)%4!==0}
export function familyOffer(s:State,actor:string,target:string,ignoreProposal?:string,prepaid=0):Offer{
 const [verb,id]=target.split(':'),p=characterById(s,actor),n=characterById(s,id),q:Offer={action:'social',target,label:familyVerbs[verb as keyof typeof familyVerbs]??'가족',minutes:60,fee:socialFee(target),reason:'',detail:target.startsWith('household:')?'각자 은량 한 냥을 생활 준비에 쓰며 별도 자산을 유지한다.':'각자의 삶과 자산을 유지한다.'};
 if(!p?.alive||!n?.alive||p===n||p.location!==n.location||s.autonomy?.schedules[n.id]?.task)q.reason='이곳에서 만날 수 있는 살아 있는 당사자가 필요합니다.';
 else if(['marry','household','family_plan','end_marriage'].includes(verb)&&((currentAge(s,actor)??0)<18||(currentAge(s,id)??0)<18))q.reason='성인 당사자의 독립적인 의사가 필요합니다.';
 else if(['marry','family_plan'].includes(verb)&&closeKin(s,actor,id))q.reason='관계와 가족 기록을 먼저 확인해야 합니다.';
 else if(verb==='marry'&&(!relationship(s,actor,id).types.includes('lover')||s.family.links.some(l=>l.kind==='spouse'&&l.endedAt===undefined&&[l.from,l.to].some(v=>v===actor||v===id))))q.reason='기존 연애와 혼인 상태를 먼저 확인해야 합니다.';
 else if(verb==='marry'&&s.social.proposals.some(r=>r.id!==ignoreProposal&&r.kind==='spouse'&&[r.from,r.to].includes(actor)&&[r.from,r.to].includes(id)&&(r.status==='pending'||s.now-r.at<30*DAY)))q.reason='이미 전한 혼인 의사를 반복하지 않습니다.';
 else if(['household','family_plan','end_marriage'].includes(verb)&&!spouse(s,actor,id))q.reason='현재 성립한 혼인 관계가 아닙니다.';
 else if(verb==='household'&&(p.money+prepaid<100||n.money<100||s.family.households.some(h=>[h.a,h.b].includes(actor)&&[h.a,h.b].includes(id)&&h.endedAt===undefined)))q.reason='양측의 은량 한 냥과 아직 정하지 않은 공동생활 합의가 필요합니다.';
 else if(verb==='family_plan'){
  const carrier=p.sex==='female'?p:n.sex==='female'?n:undefined,other=carrier===p?n:p;
  if(!wantsChildren(s,actor,id))q.reason='현재 자신의 삶에서는 자녀 계획을 원하지 않습니다.';
  else if(s.social.proposals.some(r=>r.id!==ignoreProposal&&r.kind==='family'&&[r.from,r.to].includes(actor)&&[r.from,r.to].includes(id)&&(r.status==='pending'||s.now-r.at<180*DAY)))q.reason='이미 나눈 자녀 계획의 의사를 반복해서 요구하지 않습니다.';
  else if(!carrier||other.sex!=='male'||(currentAge(s,carrier.id)??99)>45||carrier.hp<70||p.money+n.money<300)q.reason='확인된 출생 조건·건강·생활 자원이 필요합니다.';
  else if(!s.family.households.some(h=>[h.a,h.b].includes(actor)&&[h.a,h.b].includes(id)&&h.endedAt===undefined))q.reason='거처와 생활 부담부터 함께 정해야 합니다.';
  else if(s.family.pregnancies.some(g=>[g.carrier,g.other].some(v=>v===actor||v===id)&&(g.status==='gestating'||s.now-g.at<2*YEAR))||s.family.links.filter(l=>l.kind==='parent'&&l.from===carrier.id).length>=2)q.reason='기존 돌봄과 회복을 먼저 지킬 시간이 필요합니다.';
  else if(!relationship(s,actor,id).types.includes('spouse'))q.reason='당사자들의 현재 관계를 다시 확인해야 합니다.';
 }
 else if(['educate','protect'].includes(verb)){
  if(!s.family.links.some(l=>['parent','guardian','adoptive_parent'].includes(l.kind)&&l.from===actor&&l.to===id&&l.endedAt===undefined)||(currentAge(s,actor)??0)<18)q.reason='실제로 책임을 맡은 성인 보호자가 필요합니다.';
  else if(p.money+prepaid<50)q.reason='돌봄과 배움에 쓸 은량 반 냥이 필요합니다.';
  else if(verb==='protect'&&n.hp>=95&&(n.profile?.fatigue??0)<=10)q.reason='지금은 건강과 휴식에 급한 도움이 필요하지 않습니다.';
  else if(verb==='educate'&&s.facts.some(f=>f.kind==='educate'&&f.actorIds?.[0]===actor&&f.actorIds[1]===id&&s.now-f.at<DAY))q.reason='최근 배운 내용을 익힐 시간이 필요합니다.';
  else if(verb==='educate'&&(currentAge(s,id)??0)<6)q.reason='아직 읽기와 생업을 함께 배울 나이가 아닙니다.';
 }
 return q;
}
export function registerMarriage(s:State,a:string,b:string,factId:string){
 if(spouse(s,a,b))return;
 s.family.links.push({id:'family-'+s.nextId++,from:a,to:b,kind:'spouse',at:s.now,factId,knownBy:[a,b]});for(const [from,to] of [[a,b],[b,a]]){const e=feeling(s,from,to);if(!e.types.includes('spouse'))e.types.push('spouse')}
}
export function performFamily(s:State,cmd:Command,prepaid=0){
 const actor=cmd.actorId??s.playerCharacterId,q=familyOffer(s,actor,cmd.target!,undefined,prepaid);if(q.reason)return q.reason;const [verb,id]=cmd.target!.split(':'),p=characterById(s,actor)!,n=characterById(s,id)!;
 if(verb==='marry'||verb==='family_plan'){
  const decision=id===s.playerCharacterId?{status:'pending' as const,reason:'당사자의 직접 응답을 기다린다.'}:willingness(s,id,actor,'lover');
  const wantsFamily=verb!=='family_plan'||wantsChildren(s,id,actor);
  const response=wantsFamily?decision:{status:'refused' as const,reason:'지금은 자녀를 두고 싶지 않다고 한다.'};
  const f=share(s,actor,id,'family_proposal',p.name+' · '+n.name+'\n'+q.label+'. '+response.reason),proposal={id:'proposal-'+s.nextId++,from:actor,to:id,kind:verb==='marry'?'spouse' as const:'family' as const,at:s.now,expires:s.now+7*DAY,status:response.status,factId:f.id,reason:response.reason,closedAt:response.status==='pending'?undefined:s.now};s.social.proposals.push(proposal);
  if(response.status==='accepted')finishFamilyProposal(s,proposal);return '';
 }
 if(verb==='household'&&willingness(s,id,actor,'friend').status!=='accepted'){share(s,actor,id,'refused',n.name+'은 생활 합의를 아직 정하지 않겠다고 했다.');p.money+=prepaid;return ''}
 const f=share(s,actor,id,verb,p.name+' · '+n.name+'\n'+q.label+'.');
 if(verb==='household'){
  p.money-=100-prepaid;n.money-=100;s.family.households.push({id:'home-'+s.nextId++,a:actor,b:id,home:p.location,at:s.now,factId:f.id});
 }
 if(verb==='educate'){p.money-=50-prepaid;n.education??={reading:0,trade:0};const prior=Math.floor(n.education.reading/10);n.education.reading=Math.min(100,n.education.reading+1);n.education.trade=Math.min(100,n.education.trade+1);if(Math.floor(n.education.reading/10)>prior){n.insight=Math.min(8,n.insight+1);if(n.profile)n.profile.attributes.speech=Math.min(8,n.profile.attributes.speech+1)}}
 if(verb==='protect'){p.money-=50-prepaid;n.hp=Math.min(100,n.hp+10);if(n.profile)n.profile.fatigue=Math.max(0,n.profile.fatigue-10)}
 if(verb==='end_marriage'){for(const l of s.family.links)if(l.kind==='spouse'&&[l.from,l.to].includes(actor)&&[l.from,l.to].includes(id)&&l.endedAt===undefined){l.endedAt=s.now;l.endFact=f.id}for(const h of s.family.households)if([h.a,h.b].includes(actor)&&[h.a,h.b].includes(id))h.endedAt=s.now;for(const [a,b] of [[actor,id],[id,actor]])feeling(s,a,b).types=feeling(s,a,b).types.filter(t=>t!=='spouse'&&t!=='lover')}
 return '';
}
export function finishFamilyProposal(s:State,p:State['social']['proposals'][number]){
 if(p.kind==='spouse'){registerMarriage(s,p.from,p.to,p.factId);return}
 if(p.kind!=='family'||s.family.pregnancies.some(g=>g.factId===p.factId))return;
 const a=characterById(s,p.from)!,b=characterById(s,p.to)!,carrier=a.sex==='female'?a:b,other=carrier===a?b:a;
 s.family.pregnancies.push({id:'pregnancy-'+s.nextId++,carrier:carrier.id,other:other.id,at:s.now,due:s.now+270*DAY,factId:p.factId,status:'gestating'});
}
function birth(s:State,g:State['family']['pregnancies'][number]){
 const carrier=characterById(s,g.carrier)!,other=characterById(s,g.other)!;
 if(!carrier.alive||carrier.hp<20){g.status='lost';const f=recordWorldFact(s,{kind:'pregnancy_end',text:carrier.name+'의 임신이 끝났다. 당시의 건강과 생존 상태로 출생에 이르지 못했다.',actorIds:[carrier.id]});learnFact(s,carrier.id,f.id,f.text);if(carrier.id===s.playerCharacterId)informPlayer(s,f.id,f.text);return}
 const id='child_'+s.nextId++,suffix=['소하','연수','지오','도현','서우'][seedWord(s.seed+id)%5];let name=carrier.name.slice(0,1)+suffix;if(allCharacters(s).some(p=>p.name===name))name+=String(s.family.pregnancies.length);
 const child=addPerson(s,id,name,0,carrier.location,seedWord(s.seed+id)%2?'male':'female',carrier.id,s.now);g.status='born';g.childId=id;carrier.hp=Math.max(1,carrier.hp-10);
 const f=recordWorldFact(s,{kind:'birth',text:child.name+'이 태어났다. 돌봄과 앞으로의 삶은 새로 시작된다.',actorIds:[carrier.id,other.id,id]});
 const siblings=s.family.links.filter(l=>l.kind==='parent'&&l.from===carrier.id).map(l=>characterById(s,l.to)!).filter(p=>p.alive&&p.location===carrier.location&&p.age>=6&&!travelling(s,p.id)).map(p=>p.id);
 const informed=[carrier.id,id,...siblings,...(other.alive&&other.location===carrier.location?[other.id]:[])];
 for(const from of [carrier.id,other.id])for(const kind of ['parent','guardian'] as const)s.family.links.push({id:'family-'+s.nextId++,from,to:id,kind,at:s.now,factId:f.id,knownBy:[...informed]});
 for(const who of informed)learnFact(s,who,f.id,f.text);if(informed.includes(s.playerCharacterId))informPlayer(s,f.id,f.text);if(other.alive&&!informed.includes(other.id))queueNotice(s,f.id,carrier.id,other.id);
}
export function queueNotice(s:State,factId:string,from:string,to:string){s.family.notices.push({id:'notice-'+s.nextId++,factId,from,to,at:s.now,expires:s.now+7*DAY,status:'pending'})}
export function nextFamily(s:State){return Math.min(s.family.nextCareAt,...s.family.pregnancies.filter(g=>g.status==='gestating').map(g=>g.due),...s.family.notices.filter(n=>n.status==='pending').map(n=>n.at))}
export function processFamily(s:State){
 for(const g of s.family.pregnancies)if(g.status==='gestating'&&(!characterById(s,g.carrier)?.alive||g.due<=s.now))birth(s,g);
 for(const link of s.family.links.filter(l=>l.kind==='parent'&&!l.knownBy.includes(l.from))){
  const parent=characterById(s,link.from)!,child=characterById(s,link.to)!;
  const speaker=link.knownBy.map(id=>characterById(s,id)).find(p=>p?.alive&&p.id!==child.id&&p.id!==parent.id&&p.location===parent.location&&knows(s,p.id,link.factId));
  if(parent.alive&&child.location===parent.location&&speaker){const origin=s.facts.find(f=>f.id===link.factId)!;learnFact(s,parent.id,origin.id,speaker.name+'에게 전해 들은 소식 · '+origin.text,'received');for(const l of s.family.links.filter(l=>l.factId===link.factId))if(!l.knownBy.includes(parent.id))l.knownBy.push(parent.id);if(parent.id===s.playerCharacterId)informPlayer(s,origin.id,origin.text,speaker.name+'의 전언')}
 }
 for(const n of s.family.notices){
  if(n.status==='sent'){const r=s.eventSystem.runs.find(r=>r.id===n.runId);if(r?.status==='resolved'){n.status='delivered';for(const l of s.family.links.filter(l=>l.factId===n.factId))if(!l.knownBy.includes(n.to))l.knownBy.push(n.to)}else if(r&&r.status!=='active')n.status='failed';continue}
  if(n.status!=='pending'||n.at>s.now)continue;
  if(n.expires<=s.now||!characterById(s,n.from)?.alive||!characterById(s,n.to)?.alive){n.status='failed';continue}
  const kind=s.facts.find(f=>f.id===n.factId)!.kind,story=kind==='birth'?'family_birth_notice':'family_death_notice';
  if(beginStory(s,story,{initiator:n.from,context:'social',bindings:{author:n.from,reader:n.to},causes:[n.factId]})){n.status='sent';n.runId=s.eventSystem.runs.at(-1)!.id}else n.at=s.now+DAY;
 }
 if(s.family.nextCareAt<=s.now){
  s.family.nextCareAt=s.now+30*DAY;
  for(const child of allCharacters(s).filter(p=>p.alive&&(currentAge(s,p.id)??99)<13)){
   const caregiver=s.family.links.filter(l=>['parent','guardian','adoptive_parent'].includes(l.kind)&&l.to===child.id&&l.endedAt===undefined&&l.knownBy.includes(l.from)).map(l=>characterById(s,l.from)).find(p=>p?.alive&&p.location===child.location&&p.money>=50);
   if(caregiver){caregiver.money-=50;s.family.careRecords.push({child:child.id,guardian:caregiver.id,at:s.now,amount:50});if(child.profile)child.profile.fatigue=Math.max(0,child.profile.fatigue-5)}else{child.hp=Math.max(0,child.hp-5);child.alive=child.hp>0;if(!child.alive){const f=recordWorldFact(s,{kind:'death',deathCause:'neglect',text:child.name+'은 돌봄을 받지 못해 생애가 끝났다.',actorIds:[child.id],deaths:[child.id]});learnFact(s,child.id,f.id,f.text);if(child.id===s.playerCharacterId)informPlayer(s,f.id,f.text)}}
  }
 }
}
export function birthStart(s:State){
 const mother=addPerson(s,'guardian_mother','서온',27,'chengdu','female','player'),father=addPerson(s,'guardian_father','윤정',29,'chengdu','male','player');
 s.player.location='chengdu';s.player.profile!.home='chengdu';s.player.profile!.origin='성도의 출생 가정';s.player.profile!.values=['가족','자유'];s.player.medicine=0;s.player.money=0;s.player.profession='어린아이';s.player.insight=2;s.player.qi=0;s.player.maxQi=0;s.player.education={reading:0,trade:0};s.player.goal='돌봄 속에서 자기 길을 찾는다';s.player.affiliation='성도 가정';Object.assign(s.characterDefinitions.player.initial,{profession:s.player.profession,affiliation:s.player.affiliation,goal:s.player.goal,origin:s.player.profile!.origin,values:[...s.player.profile!.values]});
 for(const key of Object.keys(s.player.profile!.attributes) as (keyof NonNullable<State['player']['profile']>['attributes'])[])s.player.profile!.attributes[key]=2;
 s.characterDefinitions.player.birth={minute:0,provenance:'observed_birth'};
 const f=recordWorldFact(s,{kind:'birth',text:s.player.name+'은 성도의 한 가정에서 태어났다. 부모와 보호자는 실제 인물로 이 세계에 산다.',actorIds:[mother.id,father.id,'player']});
 registerMarriage(s,mother.id,father.id,f.id);s.family.households.push({id:'home-'+s.nextId++,a:mother.id,b:father.id,home:'chengdu',at:0,factId:f.id});
 for(const parent of [mother,father])for(const kind of ['parent','guardian'] as const)s.family.links.push({id:'family-'+s.nextId++,from:parent.id,to:'player',kind,at:0,factId:f.id,knownBy:[mother.id,father.id,'player']});
 for(const who of [mother.id,father.id,'player'])learnFact(s,who,f.id,f.text);informPlayer(s,f.id,f.text);
}
export function familyError(s:State){
 const ids=new Set(allCharacters(s).map(p=>p.id)),facts=new Set(s.facts.map(f=>f.id)),parents=s.family.links.filter(l=>l.kind==='parent');
 if(!s.family.initialized&&(s.family.links.length||s.family.pregnancies.length||s.family.households.length||s.family.careRecords.length))return '미초기화 가족 원장 오류';
 if(s.family.initialized&&s.family.nextCareAt<s.now)return '가족 일정이 과거입니다.';
 const activeSpouses=s.family.links.filter(l=>l.kind==='spouse'&&l.endedAt===undefined).flatMap(l=>[l.from,l.to]);if(new Set(activeSpouses).size!==activeSpouses.length)return '중복 혼인 오류';
 if(new Set(s.family.links.map(l=>l.kind+'>'+l.from+'>'+l.to+'>'+l.at)).size!==s.family.links.length)return '중복 가족 연결';
 for(const p of Object.values(s.npcs).filter(p=>p.id.startsWith('child_')))if(new Set(parents.filter(l=>l.to===p.id).map(l=>l.from)).size!==2)return '자녀 부모 참조 오류';
 for(const l of s.family.links){if(l.from===l.to||!ids.has(l.from)||!ids.has(l.to)||!facts.has(l.factId)||!s.facts.find(f=>f.id===l.factId)!.actorIds?.includes(l.from)||!s.facts.find(f=>f.id===l.factId)!.actorIds?.includes(l.to)||l.at>s.now||l.endedAt!==undefined&&(l.endedAt<l.at||l.endedAt>s.now)||l.endFact&&!facts.has(l.endFact)||l.knownBy.some(id=>!ids.has(id)))return '가족 참조 오류';if(l.kind==='parent'){const a=s.characterDefinitions[l.from],b=s.characterDefinitions[l.to];if(a&&b&&(b.birth.minute-a.birth.minute<18*YEAR||l.at<b.birth.minute))return '부모 나이/출생 오류';const visit=(id:string,seen:Set<string>):boolean=>{if(id===l.from)return true;if(seen.has(id))return false;seen.add(id);return parents.filter(p=>p.from===id).some(p=>visit(p.to,seen))};if(visit(l.to,new Set()))return '혈연 순환 오류'}}
 for(const c of s.family.careRecords)if(!ids.has(c.child)||!ids.has(c.guardian)||c.at>s.now)return '돌봄 원장 참조 오류';
 for(const n of s.family.notices)if(!ids.has(n.from)||!ids.has(n.to)||!facts.has(n.factId)||n.status==='pending'&&n.at<s.now)return '소식 예약 참조 오류';
 for(const h of s.family.households)if(!ids.has(h.a)||!ids.has(h.b)||h.a===h.b||!facts.has(h.factId)||h.at>s.now)return '공동생활 참조 오류';
 for(const g of s.family.pregnancies)if(!ids.has(g.carrier)||!ids.has(g.other)||g.at>s.now||g.due!==g.at+270*DAY||g.status==='gestating'&&g.due<s.now||g.childId&&!ids.has(g.childId)||!facts.has(g.factId))return '출생 일정 참조 오류';
 return '';
}
export function selectFamily(s:State,owner=s.playerCharacterId){
 const links=s.family.links.filter(l=>[l.from,l.to].includes(owner)&&l.knownBy.includes(owner));
 const people=new Map<string,Set<string>>();
 const add=(id:string,type:string)=>{const types=people.get(id)??new Set<string>();types.add(type);people.set(id,types)};
 for(const l of links){const id=l.from===owner?l.to:l.from;
  add(id,l.kind==='spouse'?(l.endedAt===undefined?'배우자':l.endFact&&knows(s,owner,l.endFact)?'이전 배우자':'배우자'):l.from===owner?(l.kind==='parent'?'자녀':'보호하는 가족'):(l.kind==='parent'?'부모':'보호자'));
 }
 const parents=links.filter(l=>l.kind==='parent'&&l.to===owner).map(l=>l.from);
 for(const l of s.family.links)if(l.kind==='parent'&&parents.includes(l.from)&&l.to!==owner&&l.knownBy.includes(owner))add(l.to,'형제자매');
 return [...people].map(([id,types])=>{const p=characterById(s,id)!,near=p.location===characterById(s,owner)!.location&&!travelling(s,id),death=s.facts.find(f=>f.deaths?.includes(id)&&knows(s,owner,f.id));return {id:'family-'+id,personId:id,name:p.name,type:[...types].join(' · '),location:near?p.location:'행방 미확인',status:death?'사망 소식 확인':near&&p.alive?'이곳에 있음':'마지막 인연 기록',education:near&&p.alive?p.education:null,actions:['educate','protect','household','family_plan','end_marriage'].map(v=>familyOffer(s,owner,v+':'+id)).filter(q=>!q.reason)}})
}

export function closeKin(s:State,a:string,b:string){const links=s.family.links.filter(l=>['parent','guardian','adoptive_parent'].includes(l.kind));return links.some(l=>l.from===a&&l.to===b||l.from===b&&l.to===a)||links.filter(l=>l.to===a).some(x=>links.some(y=>y.to===b&&x.from===y.from))}
