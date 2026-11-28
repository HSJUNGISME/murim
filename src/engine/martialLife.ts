import {creationOffer,createArt} from './martialCreation';
import type {State,Command} from './game';
import type {Offer} from './actions';
import {characterById,travelling} from './people';
import {content} from './content';
import {allTechniques,artName} from './martialContent';
import {activeCombat,teaching,experience,healInjuries,observeMartial} from './martial';
import {getTrust} from './effects';
import {relationship} from './social';
export function canTransmit(s:State,id:string,art:string){const p=characterById(s,id);return !!p?.alive&&(p.martial[art]??-1)>=7&&(content.martial.some(m=>m.id===art&&m.teacher===id)||s.wuxue.creations.some(c=>c.id===art&&c.creator===id)||s.wuxue.teachings.some(t=>t.student===id&&t.art===art&&t.allowTeaching))}
export function lifeMartialOffer(s:State,actor:string,target?:string,prepaid=0):Offer{const [op,id,other]=target?.split(':')??[],p=characterById(s,actor),n=characterById(s,other??id),q:Offer={action:'wuxia',target,label:'무학 연구',minutes:1440,fee:0,reason:'',detail:''};
 if(op==='create')return creationOffer(s,actor,target,prepaid);
 if(!p?.alive||activeCombat(s,actor)||travelling(s,actor)){q.reason='지금 무학 활동을 할 수 없습니다.';return q}
 if(op==='tool'){
  q.label='수련 도구를 지급받는다';q.fee=50;q.minutes=60;q.detail='실제 목검 또는 연습도를 지급받는다. 장비 상점 전체는 아니다.';
  if(!['sword','blade'].includes(id)||s.wuxue.tools.some(t=>t.owner===actor&&t.kind===id)||!n?.alive||n.location!==p.location||travelling(s,n.id)||s.autonomy?.schedules[n.id]?.task||!content.martial.some(m=>m.teacher===n.id&&m.playable&&m.kind===(id==='sword'?'검법':'도법'))||getTrust(s,n.id,actor)<20)q.reason='적격 전수자와 미보유 수련 도구가 필요합니다.';
 }else if(op==='permission'){
  q.label='재전수 허락을 청한다';q.minutes=60;
  if(!n?.alive||n.location!==p.location||travelling(s,n.id)||!canTransmit(s,n.id,id)||p.martial[id]===undefined||!relationship(s,actor,n.id).types.includes('disciple')||getTrust(s,n.id,actor)<40)q.reason='실제 사승·신뢰와 해당 무학의 전수권자가 필요합니다.';
  else if(canTransmit(s,actor,id))q.reason='이미 가진 전수 허락입니다.';
 }else if(op==='learn'||op==='teach'){
  const teacher=op==='learn'?n:p,student=op==='learn'?p:n;q.label=op==='learn'?'실제 전수자에게 배운다':'배운 무학을 전한다';q.detail='지식·자원·위치·의사를 확인하고 하루 지도한다.';
  if(!teacher?.alive||!student?.alive||teacher.id===student.id||teacher.age<18||student.age<6||teacher.location!==student.location||travelling(s,teacher.id)||travelling(s,student.id)||s.autonomy?.schedules[other]?.task||!canTransmit(s,teacher.id,id)||student.martial[id]!==undefined||getTrust(s,student.id,teacher.id)<20||getTrust(s,teacher.id,student.id)<20)q.reason='적격 전수자·실제 권한·배우려는 인물의 시간과 의사가 필요합니다.';
 }else if(op==='reflect'){
  q.label='실제 공방을 되짚는다';q.fee=100;q.detail='기억하는 공방과 일곱 날 이상의 자신의 수련으로 이해를 다듬는다.';
  const history=s.wuxue.combats.filter(c=>c.status==='ended'&&c.actors.includes(actor)&&c.exchanges.some(e=>allTechniques(s).some(t=>t.id===e.choices[actor]&&t.art===id)));
  if((p.martial[id]??-1)<7||!history.length||s.now-(s.wuxue.research[actor+'>'+id]??-1e9)<7*1440)q.reason='최근 되짚지 않은 자신의 수련·공방 경험이 필요합니다.';
 }else if(op==='observe'){
  q.label='직접 본 권리를 재구성한다';q.fee=200;q.minutes=7*1440;q.detail='공개된 기초 권리만 두 번의 실제 관측과 연구로 입문한다.';
  if(id!=='fist'||p.martial.fist!==undefined||p.insight<7||s.wuxue.combats.filter(c=>c.status==='ended'&&c.actors.includes(actor)&&c.exchanges.some(e=>{const other=c.actors.find(x=>x!==actor)!;return allTechniques(s).some(t=>t.id===e.choices[other]&&t.art==='fist')})).length<2)q.reason='서로 다른 실제 공방의 관측과 오성7이 필요합니다.';
 }else if(op==='treat'){
  q.label='부상을 치료한다';q.minutes=60;q.fee=100;q.detail='약초1묶음과 실제 의술을 사용해 회복 기간을 줄인다.';
  if(!n?.alive||p.medicine<1||p.herbs<1||n.location!==p.location||travelling(s,n.id)||!s.wuxue.injuries.some(i=>i.person===n.id&&i.until>s.now))q.reason='치료할 실제 부상·의술·약초와 가까이 있는 환자가 필요합니다.';
 }else q.reason='지원하지 않는 무학 활동입니다.';
 if(!q.reason&&op==='tool')q.label=n!.name+' · '+(id==='sword'?'목검':'연습도')+'를 지급받는다';
 if(!q.reason&&op==='teach')q.label=n!.name+'에게 '+artName(s,id)+'을 전한다';
 if(!q.reason&&op==='learn')q.label=n!.name+'에게 '+artName(s,id)+'을 배운다';
 if(!q.reason&&op==='reflect')q.label=artName(s,id)+'의 실제 공방을 되짚는다';
 if(!q.reason&&op==='treat')q.label=n!.name+'의 부상을 치료한다';
 if(p.money+prepaid<q.fee)q.reason='실제 은량이 부족합니다.';return q;
}
export function performLifeMartial(s:State,cmd:Command,prepaid=0){const actor=cmd.actorId??s.playerCharacterId;if(cmd.target?.startsWith('create:'))return createArt(s,cmd,prepaid);const q=lifeMartialOffer(s,actor,cmd.target,prepaid);if(q.reason)return q.reason;const [op,id,other]=cmd.target!.split(':'),p=characterById(s,actor)!,n=characterById(s,other??id);p.money-=q.fee-prepaid;
 if(op==='tool'){if(n!.id!==actor)n!.money+=q.fee;s.wuxue.tools.push({id:'tool-'+s.nextId++,owner:actor,issuer:n!.id,kind:id as 'sword',at:s.now});observeMartial(s,[actor,n!.id],{kind:'martial_tool',text:p.name+'은 '+n!.name+'에게서 '+(id==='sword'?'목검':'연습도')+'를 지급받았다.',actorIds:[actor,n!.id]})}
 if(op==='learn'||op==='teach'){const teacher=op==='learn'?n!:p,student=op==='learn'?p:n!;student.martial[id]=0;const f=observeMartial(s,[teacher.id,student.id],{kind:'learn',text:student.name+'은 '+teacher.name+'에게 '+artName(s,id)+'의 입문을 배웠다. 숙련과 내공은 전수받지 않는다.',actorIds:[student.id,teacher.id]});teaching(s,teacher.id,student.id,id,f.id)}
 if(op==='permission'){const f=observeMartial(s,[actor,n!.id],{kind:'martial_permission',text:n!.name+'은 '+p.name+'에게 배운 무학을 책임 있게 전할 허락을 주었다.',actorIds:[actor,n!.id]});s.wuxue.teachings.push({id:'license-'+s.nextId++,teacher:n!.id,student:actor,art:id,cards:[],at:s.now,factId:f.id,allowTeaching:true})}
 if(op==='reflect'){experience(s,actor,id,true);s.wuxue.research[actor+'>'+id]=s.now;observeMartial(s,[actor],{kind:'martial_insight',text:p.name+'은 실제 '+artName(s,id)+' 공방의 흐트러진 호흡과 보폭을 되짚었다.',actorIds:[actor]})}
 if(op==='observe'){p.martial.fist=0;observeMartial(s,[actor],{kind:'martial_observation',text:p.name+'은 두 번의 실제 관측을 비교하고 평산권의 기초를 재구성했다. 정식 사승이 성립한 것은 아니다.',actorIds:[actor]})}
 if(op==='treat'){p.herbs--;healInjuries(s,n!.id,true);n!.hp=Math.min(100,n!.hp+10);observeMartial(s,[actor,n!.id],{kind:'care',text:p.name+'은 '+n!.name+'의 실제 부상을 살피고 치료했다.',actorIds:actor===n!.id?[actor]:[actor,n!.id]})}
 return '';
}

export const martialActivityMinutes=(target?:string)=>['create','observe'].includes(target?.split(':')[0]??'')?7*1440:['tool','treat','permission'].includes(target?.split(':')[0]??'')?60:1440;
export const martialActivityFee=(target?:string)=>({create:300,observe:200,reflect:100,tool:50,treat:100}[target?.split(':')[0] as 'create']??0);
