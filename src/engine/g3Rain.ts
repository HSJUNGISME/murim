import {knows} from './bonds';
import {relationship} from './social';
import type {State} from './game';
import {quote,type Offer} from './actions';
import {controlled,personal} from './control';
import {g3Fact,g3Known,g3Present,g3Witness} from './g3Facts';
import {characterById,travelling} from './people';
import {availableHerbs,transferAsset,learnFact,informPlayer,getTrust} from './effects';
import {roll,classify} from './checks';
import {checkAttribute} from './characterPotential';
const DAY=1440;
const outcomes={E01:'다시 열린 길',E02:'도움의 조건',E03:'그날의 몫',E04:'닫힌 창고',E05:'다시 준비하는 사람들'};
const rain=(s:State)=>s.g3?.rain;
export function startRain(s:State){if(!s.g3||s.g3.rain)return;const han=s.npcs.han_seok,actors=['han_seok','seo_yeon'].filter(id=>s.npcs[id].alive&&s.npcs[id].location==='chengdu'),need=han.alive&&han.hp>0&&han.location==='chengdu'?6:0;
 const entry=g3Fact(s,'rain_cause',need?'비가 그친 뒤 짐의 통행이 제한되었다. 한석은 기존 처방과 구분되는 지원 약재 여섯 묶음의 새 접수를 열었다. 물량 확보와 환자의 치료 성공은 별개의 일이다.':'약방의 담당자가 수요를 확인할 수 없어 새로운 지원 접수는 보류되었다.',actors,[s.story!.entry],g3Witness(s,actors));
 s.g3.rain={entry,started:s.now,deadline:s.now+10*DAY,phase:'open',need,route:'limited',knownBy:actors,contracts:[],attempts:[]};
 for(const id of ['jang_sebok','tang_munhyeok']){const n=s.npcs[id];if(n.alive)s.g3.reservations[id]=Math.min(2,n.herbs)}
}
const allocated=(s:State)=>rain(s)?.contracts.reduce((n,c)=>n+c.allocated,0)??0;
const supplier=(s:State)=>controlled(s).location==='tang'?'tang_munhyeok':'jang_sebok';
const termKey=(s:State,id:string)=>'terms:'+id+':'+s.playerCharacterId;
export function rainOffer(s:State,verb:string):Offer{const r=rain(s),p=controlled(s),id=supplier(s),n=characterById(s,id),q:Offer={action:'g3',target:'rain:'+verb,label:'雨後의 일',minutes:60,fee:0,reason:'',detail:'실제로 합의하고 출고한 물량만 운송합니다. 도착 전에는 배정하지 않습니다.'};
 if(!r){q.reason='아직 새로운 수요가 발생하지 않았습니다.';return q}
 if(verb==='report'){q.label='약방에서 실제 인수·배정 기록을 확인한다';q.minutes=30;if(!g3Present(s,'han_seok','chengdu')||p.location!=='chengdu')q.reason='성도 약방에서 담당자를 만나야 합니다.';return q}
 if(r.phase!=='open'||s.now>=r.deadline){q.reason='이번 접수의 기한이 끝났습니다. 기록과 후일담은 남아 있습니다.';return q}
 if(verb==='ask'){q.label='한석에게 새 수요와 현재의 인수 기록을 묻는다';if(!g3Present(s,'han_seok','chengdu')||p.location!=='chengdu')q.reason='성도에서 담당자를 만날 수 있어야 합니다.';return q}
 if(!g3Known(s,r.entry)){q.reason='먼저 실제 담당자나 도착한 소식으로 새 수요를 확인해야 합니다.';return q}
 if(verb==='survey'){q.label='기존 길에서 짐이 통과할 조건을 조사한다';q.minutes=DAY;q.detail='1일 · D20+감각 기준15 · 성공 시 이후 출고의 소요3일→2일. 같은 조건 재판정 없음.';if(p.location!=='chengdu'&&p.location!=='tang')q.reason='해당 길의 거점에서 조사할 수 있습니다.';else if(r.attempts.includes('survey'))q.reason='같은 조사를 반복하지 않습니다.';return q}
 if(verb==='terms'){q.label=n?.name+'에게 처분 가능한 몫과 조건을 묻는다';if(!g3Present(s,id))q.reason='실제 공급 당사자를 직접 만나야 합니다.';else if(r.attempts.includes(termKey(s,id)))q.reason='이미 현재 조건을 확인했습니다. 실제 계약 여부를 선택할 수 있습니다.';return q}
 if(verb==='buy'||verb==='grant'){
  const who=verb==='buy'?'jang_sebok':'tang_munhyeok',owner=s.npcs[who],max=verb==='buy'?4:2,amount=Math.min(max,availableHerbs(s,who));q.label=verb==='buy'?'장세복의 가용 약재를 계약해 약방으로 보낸다':'당문혁의 제한된 지원을 받아 약방으로 보낸다';q.minutes=60;
  if(!g3Present(s,who)||r.attempts.includes('dispatch:'+who))q.reason='같은 계약을 반복하거나 지금 만날 수 없는 당사자와 계약할 수 없습니다.';
  else if(getTrust(s,who,p.id)<25||relationship(s,who,p.id).fear>=10||relationship(s,who,p.id).resentment>=20)q.reason='상대가 지금 자발적으로 이 계약에 동의하지 않습니다.';
  else if(!r.attempts.includes(termKey(s,who)))q.reason='먼저 지금의 물량과 조건을 확인하세요.';
  else if(amount<=0)q.reason='출고할 수 있는 실제 약재가 없습니다.';
  else if(!s.npcs.han_seok.alive||s.npcs.han_seok.location!=='chengdu')q.reason='실제 수령 담당자와 약방 주소를 확인해야 합니다.';
  q.fee=verb==='buy'?amount*100:0;if(p.money<q.fee)q.reason='계약 대금을 마련해야 합니다.';
  const days=r.route==='surveyed'?2:3;
  q.detail=r.attempts.includes(termKey(s,who))?amount+'묶음 · '+q.fee/100+'량 · 도착까지'+days+'일. '+(verb==='grant'&&!r.attempts.includes('unrestricted')?'사용 기록을 공급자에게 공개하는 조건입니다. 진료 대상의 선택권까지 이전하지 않습니다.':'물량 사용에 추가 제한이 없습니다.'):'당사자의 실제 조건을 먼저 확인하세요.';return q;
 }
 if(verb==='negotiate'){q.label='당문혁에게 사용 기록 조건의 수정을 요청한다';q.detail='D20+화술 기준18 · 신뢰와 자발적 의사가 갖춰져야 독립 지원. 판정 성공만으로 상대의 의사를 무효화하지 않습니다.';if(!g3Present(s,'tang_munhyeok')||!r.attempts.includes(termKey(s,'tang_munhyeok'))||r.attempts.includes('negotiate'))q.reason='현재 조건을 확인한 뒤 한 번 요청할 수 있습니다.';return q}
 if(verb==='donate'){q.label='내가 가진 약초를 직접 접수한다';q.minutes=60;q.detail='보유 약초 중 최대6묶음 · 실제 한석에게 직접 인수 · 환자의 치료 성공과 구분';if(!g3Present(s,'han_seok')||p.location!=='chengdu'||availableHerbs(s,p.id)<1||r.attempts.includes('dispatch:'+p.id))q.reason='실제 인수 담당자와 보유 약초·중복 접수 조건을 확인하세요.';return q}
 if(verb==='followup'){q.label='후속 공급 의사를 새로 협의한다';q.minutes=60;if(!g3Present(s,'jang_sebok')||!g3Present(s,'han_seok'))q.reason='두 당사자가 함께 결정할 수 있어야 합니다.';else if(allocated(s)<r.need||!r.need)q.reason='실제 배정 결과를 먼저 확인해야 합니다.';else if(r.followup)q.reason='이미 후속 의사를 확인했습니다.';return q}
 q.reason='지원하지 않는 공급 명령입니다.';return q;
}
export function performRain(s:State,verb:string){const q=rainOffer(s,verb);if(q.reason)return q.reason;const r=rain(s)!,p=controlled(s),owner=supplier(s);
 if(verb==='ask'||verb==='report'){
  for(const fact of [r.entry,r.result,...r.contracts.map(c=>c.receipt)].filter((id):id is string=>!!id&&knows(s,'han_seok',id))){const f=s.facts.find(f=>f.id===fact)!;if(!g3Known(s,fact)){learnFact(s,p.id,fact,f.text,'received');informPlayer(s,fact,f.text,'한석의 인수 기록')}}
  const id=g3Fact(s,'rain_inquiry','한석에게 새 수요'+r.need+'묶음과 실제 배정'+allocated(s)+'묶음을 확인했다. 도착하지 않은 물량은 포함하지 않는다.',[p.id,'han_seok'],[r.entry],true);r.inquiry??=id;return '';
 }
 if(verb==='terms'){const n=s.npcs[owner];const amount=Math.min(owner==='jang_sebok'?4:2,availableHerbs(s,owner));g3Fact(s,'rain_terms',n.name+'이 지금 처분할 수 있는 약재는 '+amount+'묶음이다. '+(owner==='jang_sebok'?'묶음당1량을 요구한다.':'사용 기록을 확인하는 조건을 제안한다. 가문 전체 재고의 처분 권한은 아니다.'),[p.id,owner],[r.entry],true);if(!r.attempts.includes(termKey(s,owner)))r.attempts.push(termKey(s,owner));return ''}
 if(verb==='survey'||verb==='negotiate'){
  const check={die:roll(s),modifier:checkAttribute(s,p,verb==='survey'?'perception':'speech'),dc:verb==='survey'?15:18},outcome=classify(check.die+check.modifier-check.dc),passed=['success','critical_success'].includes(outcome);r.attempts.push(verb);
  const allowed=verb==='survey'?passed:passed&&getTrust(s,'tang_munhyeok',p.id)>=40&&relationship(s,'tang_munhyeok',p.id).fear<10&&relationship(s,'tang_munhyeok',p.id).resentment<20;
  if(allowed){if(verb==='survey')r.route='surveyed';else r.attempts.push('unrestricted')}
  const id=g3Fact(s,'rain_check',(verb==='survey'?'짐이 통과할 조건을 조사했다. ':'조건 수정을 제안했다. ')+(allowed?(verb==='survey'?'이후 출고는 확인한 경로 조건에 따라2일이 걸린다.':'당문혁이 자신의 몫에 한해 사용 기록 조건을 거두었다.'):'현재의 시간·지원 조건은 바뀌지 않았다. 다른 접근과 거절의 길은 남아 있다.'),[p.id,...(verb==='negotiate'?['tang_munhyeok']:[])],[r.entry],true);const f=s.facts.find(f=>f.id===id)!;f.check=check;f.outcome=outcome;return '';
 }
 if(verb==='donate'){const amount=Math.min(6,availableHerbs(s,p.id));p.herbs-=amount;const fact=g3Fact(s,'rain_dispatch','내가 보유한 약초'+amount+'묶음을 한석에게 직접 접수했다. 인수와 배정은 담당자의 실제 확인 뒤에 남는다.',[p.id,'han_seok'],[r.entry],true);r.contracts.push({id:'rain-contract-'+s.nextId++,supplier:p.id,receiver:'han_seok',amount,reserved:amount,at:s.now,arrival:s.now+1,fee:0,condition:'independent',status:'transit',fact,allocated:0});r.attempts.push('dispatch:'+p.id);return ''}
 if(verb==='buy'||verb==='grant'){
  const who=verb==='buy'?'jang_sebok':'tang_munhyeok',n=s.npcs[who],amount=Math.min(verb==='buy'?4:2,availableHerbs(s,who)),condition=verb==='buy'||r.attempts.includes('unrestricted')?'independent' as const:'restricted' as const;
  if(q.fee)transferAsset(s,p.id,who,'money',q.fee);n.herbs-=amount;
  const fact=g3Fact(s,'rain_dispatch',n.name+'이 약재'+amount+'묶음을 성도 약방의 한석에게 발송했다. 아직 도착하거나 배정된 물건은 아니다.',[p.id,who],[r.entry],true);
  r.contracts.push({id:'rain-contract-'+s.nextId++,supplier:who,receiver:'han_seok',amount,reserved:amount,at:s.now,arrival:s.now+(r.route==='surveyed'?2:3)*DAY,fee:q.fee,condition,status:'transit',fact,allocated:0});r.attempts.push('dispatch:'+who);return '';
 }
 if(verb==='followup'){const han=s.npcs.han_seok,jang=s.npcs.jang_sebok,accepted=han.hp>=50&&jang.hp>=50&&(han.profile?.fatigue??0)<80&&(jang.profile?.fatigue??0)<80&&['han_seok','jang_sebok'].every(id=>getTrust(s,id,p.id)>=30&&relationship(s,id,p.id).fear<10&&relationship(s,id,p.id).resentment<20);
 r.followup=g3Fact(s,accepted?'rain_followup':'rain_followup_refused',accepted?'한석과 장세복이 새 물량·가격을 별도로 확인한 뒤 후속 공급을 다시 협의하기로 했다. 미존재 물량의 지급이나 자동 정기 배송 계약은 아니다.':'당사자가 지금은 후속 의사를 약속하지 않았다.',[p.id,'han_seok','jang_sebok'],[r.entry,...r.contracts.flatMap(c=>c.receipt?[c.receipt]:[])],true);return ''}
 return '';
}
export function nextRain(s:State){const r=rain(s);const inquiry=r?.phase==='open'&&!r.attempts.includes('independent_enquiry')?r.started+Math.max(2,Math.floor((s.now-r.started)/DAY)+1)*DAY:Infinity;return r?Math.min(r.phase==='open'?r.deadline:Infinity,inquiry,...r.contracts.filter(c=>c.status==='transit').map(c=>c.arrival)):Infinity}
export function processRain(s:State){const r=rain(s);if(!r)return;
 // Expiry is settled first, including when an arrival shares exactly the deadline.
 if(r.phase==='open'&&s.now>=r.deadline){const A=allocated(s),N=r.need,restricted=r.contracts.some(c=>c.allocated>0&&c.condition==='restricted'),agreed=r.followup&&s.facts.find(f=>f.id===r.followup)?.kind==='rain_followup';r.phase='closed';r.allocatedAtClose=A;if(N>0)r.outcome=A===0?'E04':A<N?'E03':restricted?'E02':agreed?'E01':'E05';r.result=g3Fact(s,'rain_result',(r.outcome?outcomes[r.outcome]:'확인하지 못한 수요')+' · 기한 내 적격 배정'+A+'/'+N+'. '+(restricted?'사용 기록에 관한 조건이 남았다.':'실제로 성립한 조건만 남겼다.')+' 늦게 도착한 물량은 이 집계에 소급하지 않는다.',['han_seok'].filter(id=>s.npcs[id].alive),[r.entry,...r.contracts.flatMap(c=>c.receipt?[c.receipt]:[])],g3Witness(s,['han_seok']));}
 if(r.phase==='open'&&s.now>=r.started+2*DAY&&!r.attempts.includes('independent_enquiry')){const han=s.npcs.han_seok,jang=s.npcs.jang_sebok,amount=Math.min(4,availableHerbs(s,jang.id));if(r.attempts.includes('dispatch:'+jang.id)||s.now>=r.started+6*DAY)r.attempts.push('independent_enquiry');else if(g3Present(s,han.id,'chengdu')&&g3Present(s,jang.id,'chengdu')&&han.profile?.values.includes('협의')&&getTrust(s,jang.id,han.id)>=25&&relationship(s,jang.id,han.id).fear<10&&relationship(s,jang.id,han.id).resentment<20&&amount>0&&han.money>=amount*100){transferAsset(s,han.id,jang.id,'money',amount*100);jang.herbs-=amount;const fact=g3Fact(s,'rain_npc_dispatch','한석이 자기 돈으로 장세복의 가용 약재'+amount+'묶음을 계약해 성도 약방으로 보내도록 했다. 플레이어의 지원으로 기록하지 않는다.',[han.id,jang.id],[r.entry],g3Witness(s,[han.id]));r.contracts.push({id:'rain-contract-'+s.nextId++,supplier:jang.id,receiver:han.id,amount,reserved:amount,at:s.now,arrival:s.now+3*DAY,fee:amount*100,condition:'independent',status:'transit',fact,allocated:0});r.attempts.push('independent_enquiry','dispatch:'+jang.id)}}
 for(const c of r.contracts)if(c.status==='transit'&&c.arrival<=s.now){const n=s.npcs[c.receiver],valid=n?.alive&&n.hp>0&&n.location==='chengdu'&&!travelling(s,n.id);c.status=valid?'received':'failed';
  c.receipt=g3Fact(s,valid?'rain_received':'rain_delivery_failed',valid?'한석이 실제 약재'+c.amount+'묶음을 인수했다.':'수령자의 생존·주소 조건이 달라 약재 인수가 실패했다. 물량은 운송 계약의 미인수 몫으로 남아 있다.',valid?[c.receiver]:[],[c.fact],valid&&g3Witness(s,[c.receiver]));
  if(valid){n.herbs+=c.amount;if(r.phase==='open'&&n.hp>=50&&n.profile?.values.includes('협의')){c.allocated=Math.min(c.amount,Math.max(0,r.need-allocated(s)));n.herbs-=c.allocated;const allocation=g3Fact(s,'rain_allocated','한석이 새 접수에 약재'+c.allocated+'묶음을 적격 배정했다. 치료 성공이나 환자의 회복을 대신 판정한 것은 아니다.',[n.id],[c.receipt],g3Witness(s,[n.id]));c.receipt=allocation;}}
 }
}
export function selectRain(s:State){const r=rain(s);if(!r)return null;const known=g3Known(s,r.entry);if(!known&&!g3Present(s,'han_seok'))return null;const result=r.result&&personal(s).claims.find(c=>c.factId===r.result)?.text;return {known,title:'비가 그친 뒤',deadline:known?r.deadline:null,result:result||'',status:known?(r.phase==='open'?'접수 중':'접수 종료'):'담당자에게 확인할 수 있는 새 상황',options:(known?['ask','terms','survey','buy','grant','negotiate','donate','followup','report']:['ask']).map(t=>quote(s,s.playerCharacterId,'g3','rain:'+t)).filter(q=>!q.reason),contracts:known?r.contracts.filter(c=>g3Known(s,c.fact)||!!c.receipt&&g3Known(s,c.receipt)).map(c=>({id:c.id,amount:c.amount,status:c.receipt&&g3Known(s,c.receipt)?(c.status==='received'?'인수됨':'인수 실패'):'출고 이후 상태 미확인',arrival:c.arrival,allocated:c.receipt&&g3Known(s,c.receipt)?c.allocated:null})):[]}}
export function rainError(s:State){const r=rain(s);if(!r)return '';const fs=new Map(s.facts.map(f=>[f.id,f]));if(r.deadline!==r.started+10*DAY||r.started>s.now||!fs.has(r.entry)||r.contracts.some(c=>!characterById(s,c.supplier)||!characterById(s,c.receiver)||!fs.has(c.fact)||c.at>s.now||c.arrival<=c.at||c.amount!==c.reserved||c.allocated>c.amount||c.status==='transit'&&c.allocated>0||c.receipt&&!fs.has(c.receipt))||allocated(s)>r.need||r.result&&!fs.has(r.result)||new Set(r.contracts.map(c=>c.id)).size!==r.contracts.length)return '공급/운송 원장 참조 오류';return ''}
