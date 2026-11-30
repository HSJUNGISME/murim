import {knows} from './bonds';
import type {State} from './game';
import {quote,type Offer} from './actions';
import {controlled,personal} from './control';
import {g3Fact,g3Known,g3Present,g3Witness} from './g3Facts';
import {boutOffer,beginCombat} from './combat';
import {characterById} from './people';
import {activeCombat} from './martial';
import {learnFact,informPlayer} from './effects';
const DAY=1440;
const tour=(s:State)=>s.g3?.tournament;
function anchor(s:State){const first=s.story?.history?.find(h=>h.chapter==='sichuan_01');return first?s.g3!.started:s.story?.chapter==='sichuan_01'?s.story.anchor:s.g3!.started}
const eligible=(s:State,id:string)=>g3Present(s,id,'chengdu')&&(characterById(s,id)?.age??0)>=13&&(characterById(s,id)?.hp??0)>=50;
export function nextTournament(s:State){if(!s.g3||!s.story||s.story.phase==='prologue')return Infinity;const t=tour(s);if(!t){const at=anchor(s)+16*DAY;return at>s.now?at:s.now+1}if(t.phase==='registration')return t.deadline;return Math.min(Infinity,...t.matches.filter(m=>m.status==='pending').map(m=>m.at>s.now?m.at:m.at+DAY))}
function announce(s:State){const host=s.npcs.seo_yeon,at=anchor(s),able=eligible(s,'seo_yeon')&&host.money>=100&&host.profile!.fatigue<70;
 const entry=g3Fact(s,able?'tournament_notice':'tournament_cancelled',able?'서연이 자신의 품과 비용으로 성도연무회를 열 뜻을 밝혔다. 최대 네 사람의 자발적인 비무이며 상금·사문 대표 권한은 없다. 불참과 기권도 유효하다.':'이번 시점에는 주최자의 몸·자원·장소가 갖춰지지 않아 연무회 제안이 열리지 않았다.',host.alive?['seo_yeon']:[],[s.g3!.entry],able&&g3Witness(s,['seo_yeon']));
 s.g3!.tournament={announced:s.now,entry,deadline:Math.max(s.now+DAY,at+32*DAY),phase:able?'registration':'cancelled',registered:[],matches:[],...(!able?{result:entry}:{})};
 if(!able)return;host.money-=100;
 // Each resident decides for themselves; no teleport, no compulsory registration.
 for(const id of ['jin_mugyeol','yu_jin','yun_sobaek'])if(eligible(s,id)&&s.npcs[id].profile!.personality.courage>=30&&s.npcs[id].profile!.shortGoal!=='survival'){s.g3!.tournament.registered.push(id);learnFact(s,id,entry,s.facts.find(f=>f.id===entry)!.text,'witnessed')}
}
export function tournamentOffer(s:State,input:string):Offer{const [verb,informant='seo_yeon']=input.split(':');const t=tour(s),p=controlled(s),q:Offer={action:'g3',target:'t:'+input,label:'성도연무회',minutes:15,fee:0,reason:'',detail:'실제 공방 결과만 기록합니다. 불참·기권·무승부와 취소도 허용합니다.'};
 if(!t){q.reason='아직 실제 개최 제안이 없습니다.';return q}
 if(verb==='notice'){q.label=(characterById(s,informant)?.name??'당사자')+'에게 연무회의 현재 소식을 묻는다';if(informant===p.id||!['seo_yeon',...t.registered].includes(informant)||!g3Present(s,informant)||p.location!=='chengdu')q.reason='성도에서 실제 당사자를 만나야 합니다.';return q}
 if(!g3Known(s,t.entry)){q.reason='실제로 개최 소식을 들어야 합니다.';return q}
 if(verb==='register'){q.label='내 뜻으로 연무회에 등록한다';q.minutes=30;if(t.phase!=='registration'||s.now>=t.deadline||t.registered.includes(p.id)||t.registered.length>=4||!eligible(s,p.id)||!g3Present(s,'seo_yeon','chengdu'))q.reason='등록 기한·인원·현재 몸과 주최자 조건을 확인하세요.';return q}
 if(verb==='withdraw'){q.label='남은 경기를 기권한다';q.minutes=0;if(!t.registered.includes(p.id)||['ended','cancelled'].includes(t.phase)||activeCombat(s,p.id))q.reason='진행 중인 공방은 항복/이탈로 마쳐야 합니다.';return q}
 if(verb==='enter'){q.label='현재 대진의 실제 비무에 들어간다';q.minutes=0;const m=t.matches.find(m=>m.status==='pending'&&m.actors.includes(p.id));if(!m||m.at>s.now)q.reason='아직 나의 출전 시각이 아닙니다.';else q.reason=boutOffer(s,p.id,'spar:'+m.actors.find(id=>id!==p.id)+':'+t.entry).reason;return q}
 if(verb==='watch'){q.label='하루 동안 현장의 실제 공방을 지켜본다';q.minutes=DAY;if(!['registration','matches'].includes(t.phase)||p.location!=='chengdu')q.reason='지금 성도 현장에서 기다릴 경기가 없습니다.';return q}
 q.reason='지원하지 않는 연무회 명령입니다.';return q;
}
export function performTournament(s:State,input:string){const [verb,informant='seo_yeon']=input.split(':');const q=tournamentOffer(s,input);if(q.reason)return q.reason;const t=tour(s)!,p=controlled(s);
 if(verb==='notice'){const received:string[]=[];for(const id of [t.entry,t.result,...t.matches.flatMap(m=>[m.draw,m.result])].filter((id):id is string=>!!id&&knows(s,informant,id))){const f=s.facts.find(f=>f.id===id)!;if(!g3Known(s,id)){learnFact(s,p.id,id,f.text,'received');informPlayer(s,id,f.text,characterById(s,informant)!.name+'의 행사 기록');received.push(id)}}g3Fact(s,'tournament_inquiry','현장 당사자에게 연무회의 소식을 물었다. '+(received.length?'상대가 실제로 아는 기록을 전해 들었다.':'이미 들은 이야기와 아직 확인하지 못한 일을 나누어 두었다.'),[p.id,informant],[t.entry,...received].filter(id=>knows(s,informant,id)),true);return ''}
 if(verb==='register'){t.registered.push(p.id);g3Fact(s,'tournament_registration','내 의사로 성도연무회 참가를 등록했다. 승리나 상금은 약속되지 않았다.',[p.id,'seo_yeon'],[t.entry],true);return ''}
 if(verb==='withdraw'){const result=g3Fact(s,'tournament_withdrawal','참가자가 출전하지 않겠다는 뜻을 전했다. 아직 대진이 없는 경우에도 이 의사는 기록한다. 실제 겨루지 않은 승패를 만들지는 않는다.',[p.id],[t.entry],true);t.registered=t.registered.filter(id=>id!==p.id);for(const m of t.matches)if(m.status==='pending'&&m.actors.includes(p.id)){m.status='cancelled';m.result=result}return ''}
 if(verb==='enter'){const m=t.matches.find(m=>m.status==='pending'&&m.actors.includes(p.id))!;const err=beginCombat(s,{id:m.id,expectedRevision:s.revision,action:'bout',target:'spar:'+m.actors.find(id=>id!==p.id)+':'+t.entry});if(err)return err;m.combat=activeCombat(s,p.id)!.id;m.status='active';return ''}
 return '';
}
function match(s:State,actors:string[],at:number,id:string,draw?:string){return {id:'g3-'+id,actors,at,...(draw?{draw}:{}),status:'pending' as const}}
export function processTournament(s:State){if(!s.g3||!s.story||s.story.phase==='prologue')return;let t=tour(s);if(!t&&s.now>=anchor(s)+16*DAY){announce(s);t=tour(s)}if(!t)return;
 if(t.phase==='registration'&&s.now>=t.deadline){const entrants=t.registered.filter(id=>eligible(s,id));t.registered=entrants;if(entrants.length<2){t.phase='cancelled';t.result=g3Fact(s,'tournament_result','실제 출전 가능한 인원이 부족해 연무회를 취소했다. 상금이나 가짜 승패는 남기지 않는다.',['seo_yeon'].filter(id=>s.npcs[id].alive),[t.entry],g3Witness(s,['seo_yeon']));return}
  t.phase='matches';t.matches=[match(s,entrants.slice(0,2),s.now,'semi-a')];if(entrants.length===4)t.matches.push(match(s,entrants.slice(2),s.now+DAY,'semi-b'));
  const draw=g3Fact(s,'tournament_draw',entrants.map(id=>characterById(s,id)!.name).join(' · ')+'의 실제 등록과 현재 출전 조건을 확인했다. 미확정 결승 상대는 아직 정하지 않는다.',entrants,[t.entry],g3Witness(s,entrants));for(const m of t.matches)m.draw=draw;
 }
 if(t.phase!=='matches')return;
 for(const m of t.matches){if(m.status==='active'){const c=s.wuxue.combats.find(c=>c.id===m.combat);if(c&&c.status!=='active'){m.status=c.status==='cancelled'?'cancelled':'ended';m.result=c.factId;m.winner=c.winner;if(c.factId&&g3Present(s,'seo_yeon','chengdu')&&!knows(s,'seo_yeon',c.factId))learnFact(s,'seo_yeon',c.factId,s.facts.find(f=>f.id===c.factId)!.text,'witnessed')}}
  if(m.status==='pending'&&m.at<=s.now){if(m.actors.some(id=>!characterById(s,id)?.alive||characterById(s,id)!.location!=='chengdu')||s.now>=m.at+DAY){m.status='cancelled';m.result=g3Fact(s,'tournament_match_cancelled','출전 조건이나 시각이 달라 해당 대진은 열리지 않았다.',[...m.actors.filter(id=>g3Present(s,id,'chengdu')),...(g3Present(s,'seo_yeon','chengdu')?['seo_yeon']:[])],[t.entry],g3Witness(s,[...m.actors.filter(id=>g3Present(s,id,'chengdu')),...(g3Present(s,'seo_yeon','chengdu')?['seo_yeon']:[])]));continue}
   if(!m.actors.includes(s.playerCharacterId)&&m.actors.every(id=>eligible(s,id))){const a=m.actors[0],b=m.actors[1],q=boutOffer(s,a,'spar:'+b+':'+t.entry);if(!q.reason){const e=beginCombat(s,{id:m.id,expectedRevision:s.revision,actorId:a,action:'bout',target:'spar:'+b+':'+t.entry});if(!e){m.combat=activeCombat(s,a)!.id;m.status='active'}}}
  }
 }
 const semis=t.matches.filter(m=>!m.id.endsWith('final')),settled=semis.every(m=>['ended','cancelled'].includes(m.status));
 if(settled&&!t.matches.some(m=>m.id.endsWith('final'))){const winners=semis.flatMap(m=>m.winner?[m.winner]:[]);if(t.registered.length===3)winners.push(t.registered[2]);if(winners.length===2&&winners[0]!==winners[1]&&winners.every(id=>eligible(s,id))){const draw=g3Fact(s,'tournament_final',winners.map(id=>characterById(s,id)!.name).join(' · ')+'이 실제 결승 대진을 확인했다.',[...winners,...(g3Present(s,'seo_yeon','chengdu')?['seo_yeon']:[])],[t.entry,...semis.flatMap(m=>m.result?[m.result]:[])],g3Witness(s,winners));t.matches.push(match(s,winners,s.now+DAY,'final',draw));return}}
 if(t.matches.every(m=>['ended','cancelled'].includes(m.status))){t.phase='ended';const final=t.matches.find(m=>m.id.endsWith('final')),winner=final?.winner??(t.registered.length===2?t.matches[0].winner:undefined);t.result=g3Fact(s,'tournament_result','성도연무회를 마쳤다. '+(winner?characterById(s,winner)!.name+'이 실제 공방의 마지막 승자로 남았다.':'무승부·기권·대진 취소를 포함한 실제 결과만 기록했다. 승자를 억지로 정하지 않았다.'),[...t.registered.filter(id=>g3Present(s,id,'chengdu')),...(g3Present(s,'seo_yeon','chengdu')?['seo_yeon']:[])],[t.entry,...t.matches.flatMap(m=>m.result?[m.result]:[])],g3Witness(s,[...t.registered.filter(id=>g3Present(s,id,'chengdu')),...(g3Present(s,'seo_yeon','chengdu')?['seo_yeon']:[])]));}
}
export function selectTournament(s:State){const t=tour(s);if(!t)return null;const known=g3Known(s,t.entry),providers=['seo_yeon',...t.registered].filter(id=>id!==s.playerCharacterId&&controlled(s).location==='chengdu'&&g3Present(s,id));if(!known&&!providers.length)return null;const result=t.result&&personal(s).claims.find(c=>c.factId===t.result)?.text;return {known,title:'성도연무회',deadline:known?t.deadline:null,result:result||'',status:known?(result?({registration:'등록 중',matches:'경기 중',ended:'종료',cancelled:'취소'})[t.phase]:s.now<t.deadline?'등록 중':'등록 기한 경과 · 결과 미확인'):'현장 당사자에게 확인할 수 있다',options:[...providers.map(id=>quote(s,s.playerCharacterId,'g3','t:notice:'+id)),...(known?['register','enter','watch','withdraw'].map(v=>quote(s,s.playerCharacterId,'g3','t:'+v)):[])],matches:known?t.matches.filter(m=>m.result&&g3Known(s,m.result)||m.actors.includes(s.playerCharacterId)&&g3Known(s,m.draw??t.entry)).map(m=>({id:m.id,names:m.actors.map(id=>characterById(s,id)!.name),at:m.at,status:m.result&&g3Known(s,m.result)?'기록 확인됨':activeCombat(s,s.playerCharacterId)?.id===m.combat?'공방 중':'알려진 대진 · 결과 미확인',result:m.result&&personal(s).claims.find(c=>c.factId===m.result)?.text||''})):[]}}
