import {checkAttribute,hasTrait} from './characterPotential';
import type {State,Command} from './game';
import type {Offer} from './actions';
import type {Combat,Technique} from './martialSchema';
import {allTechniques,artName} from './martialContent';
import {activeCombat,equipped,autoLoadout,injuryPenalty,experience,observeMartial,MARTIAL_LIMITS} from './martial';
import {characterById,travelling,allCharacters} from './people';
import {getTrust} from './effects';
import {relationship} from './social';
import {roll,classify,type Outcome} from './checks';
import {seedWord} from './creation';
const basics:Technique[]=[
 ['attack','기본 타격','attack',3,0,0,0,[0,0]],['guard','막으며 지킨다','guard',0,3,0,0,[0,2]],['advance','다가선다','advance',0,0,-1,0,[1,2]],['retreat','간격을 벌린다','retreat',0,1,1,0,[0,1]],['recover','호흡을 고른다','recover',0,0,0,1,[0,2]],['observe','움직임을 살핀다','observe',0,1,0,0,[0,2]],['protect','퇴로를 지킨다','protect',0,3,0,0,[0,2]],['negotiate','그만둘 뜻을 묻는다','negotiate',0,0,0,0,[0,2]],['leave','자리를 벗어난다','leave',0,0,0,0,[0,2]],['yield','패배를 인정한다','yield',0,0,0,0,[0,2]],['argue','배운 원리를 논한다','argue',4,0,0,0,[0,2]]
].map(([id,name,intent,power,guard,move,recover,range])=>({id:'basic_'+id,name,art:'basic',intent,power,guard,move,recover,range,cost:0,unlock:0,stance:'any',tag:'root',description:name} as Technique));
const names={critical_success:'대성공',success:'성공',partial:'부분 성공',failure:'실패',critical_failure:'대실패'};
export function technique(s:State,id:string){return [...basics,...allTechniques(s)].find(t=>t.id===id)}
export function cardCost(s:State,c:Combat,id:string,t:Technique){const p=characterById(s,id)!,foundation=equipped(s,id).foundation,prior=technique(s,c.postures[id].previous);return foundation&&(p.martial[foundation]??0)>=7&&prior?.tag==='breath'&&prior.intent==='recover'&&t.tag!=='breath'?Math.max(0,t.cost-1):t.cost}
export function cardReason(s:State,c:Combat,actor:string,t:Technique){const p=characterById(s,actor)!,other=c.actors.find(id=>id!==actor)!,post=c.postures[actor];
 if(!p.alive||p.location!==c.location||travelling(s,actor))return '지금 이 공방에 참여할 수 없습니다.';
 if(c.mode==='debate'&&!['argue','observe','negotiate','leave','yield','recover'].includes(t.intent))return '논검에서는 몸을 공격하지 않습니다.';
 if(c.mode!=='debate'&&t.intent==='argue')return '논검에서 다룰 원리입니다.';
 if(t.art!=='basic'&&(p.martial[t.art]===undefined||p.martial[t.art]<t.unlock||!equipped(s,actor).cards.includes(t.id)))return '습득·해금·편성이 필요합니다.';
 if(cardCost(s,c,actor,t)>p.qi)return '내공이 부족합니다.';
 if(c.distance<t.range[0]||c.distance>t.range[1])return '현재 거리에서는 운용할 수 없습니다.';
 if(t.stance!=='any'&&t.stance!==post.stance)return '자세 조건이 맞지 않습니다.';
 if(t.tool&&!s.wuxue.tools.some(x=>x.owner===actor&&x.kind===t.tool))return '실제로 지급받은 수련 도구가 필요합니다.';
 if(['attack','counter'].includes(t.intent)&&p.realm-characterById(s,other)!.realm<=-3)return '세 경지 이상 열세의 정면 대항은 불가능합니다.';
 if(t.requires==='guard'&&!['guard','protect'].includes(technique(s,post.previous)?.intent??''))return '직전 합에 방어를 준비해야 합니다.';
 if(t.requires==='observed_attack'&&!post.observed.includes('attack'))return '실제로 공격을 관측해야 합니다.';
 if(['attack','counter','advance'].includes(t.intent)&&injuryPenalty(s,actor)>=5)return '심한 부상을 치료해야 합니다.';
 if(t.intent==='recover'&&(p.qi>=p.maxQi||post.streak>=2&&technique(s,post.previous)?.intent==='recover'))return '회복할 여력과 호흡을 바꿀 시간이 필요합니다.';
 return '';
}
export function combatOptions(s:State,c:Combat,id:string){return [...basics,...allTechniques(s).filter(t=>equipped(s,id).cards.includes(t.id))].map(t=>({t,reason:cardReason(s,c,id,t)}))}
/** Decision is committed before the player submits a card. No player choice is an input. */
export function chooseIntent(s:State,c:Combat,id:string){const p=characterById(s,id)!,n=characterById(s,c.actors.find(a=>a!==id)!)!,personality=p.profile?.personality,e=relationship(s,id,n.id),post=c.postures[id];
 return combatOptions(s,c,id).filter(o=>!o.reason).map(({t})=>{let score=0;
 if(t.intent==='yield')score=c.mode!=='lethal'&&p.hp<30?100:-50;
 if(t.intent==='leave'){const dependents=s.family.links.some(l=>l.kind==='guardian'&&l.from===id&&l.knownBy.includes(id)&&!s.facts.some(f=>f.deaths?.includes(l.to)&&s.eventSystem.knowledge.some(k=>k.owner===id&&k.factId===f.id)));score=p.hp<(dependents?50:30)||post.observed.includes('attack')&&p.realm-n.realm<=-3?80:0;}
 if(t.intent==='negotiate')score=e.fear>=20||p.hp<45?45:0;
 if(t.intent==='attack'||t.intent==='argue')score=28+(personality?.courage??50)/10+(e.resentment/10)+(t.power??0);
 if(t.intent==='counter')score=(hasTrait(p,'mar_counter')?47:35)+(personality?.patience??50)/10;
 if(t.intent==='guard'||t.intent==='protect')score=18+(100-p.hp)/3+(personality?.loyalty??50)/15;
 if(t.intent==='advance')score=25;if(t.intent==='retreat')score=p.hp<60?35:10;
 if(t.intent==='recover')score=10+(p.maxQi-p.qi)*8;if(t.intent==='observe')score=post.observed.length?5:25;
 return {t,score:score+seedWord(s.seed+c.id+id+c.round+t.id)%7-(post.previous===t.id?12:0)};
 }).sort((a,b)=>b.score-a.score||(a.t.id<b.t.id?-1:a.t.id>b.t.id?1:0))[0]?.t.id??'basic_yield';
}
function commitNPC(s:State,c:Combat){for(const id of c.actors)if(id!==s.playerCharacterId)c.committed[id]=chooseIntent(s,c,id)}
export function boutOffer(s:State,actor:string,target?:string):Offer{const [mode,id,cause]=target?.split(':')??[],p=characterById(s,actor),n=characterById(s,id),q:Offer={action:'bout',target,label:mode==='debate'?'논검을 청한다':mode==='spar'?'무학공방으로 겨룬다':'생사결에 들어선다',minutes:0,fee:0,reason:'',detail:mode==='lethal'?'체력0은 기존 사망 처리로 이어집니다. 항복·협상·이탈도 선택할 수 있습니다.':'양측 의사와 실제 몸 상태에 따른 공방. 한 합은 세계1분.'};
 if(!['debate','spar','lethal'].includes(mode)||!p?.alive||!n?.alive||p===n||p.location!==n.location||travelling(s,id)||travelling(s,actor)||activeCombat(s,actor)||activeCombat(s,id)||s.autonomy?.schedules[id]?.task)q.reason='공방에 참여할 수 있는 두 인물이 같은 장소에 있어야 합니다.';
 else if(p.age<13||n.age<13)q.reason='독립적인 무학공방은13세부터 가능합니다.';
 else if(mode!=='lethal'&&(getTrust(s,id,actor)<15||n.hp<25||p.hp<25))q.reason='상대는 지금 겨룰 뜻이 없습니다.';
 else if(mode==='lethal'&&p.hp<10)q.detail+=' 현재 건강이 위태롭습니다.';
 else if(s.wuxue.combats.some(c=>c.status!=='active'&&c.mode===mode&&c.actors.includes(actor)&&c.actors.includes(id)&&s.now-(c.endedAt??c.at)<1440))q.reason='같은 상대와 겨룬 뒤 하루 동안 몸과 경험을 정리해야 합니다.';
 else if(cause&&!s.facts.some(f=>f.id===cause&&(actor==='player'?s.claims.some(k=>k.factId===cause):s.eventSystem.knowledge.some(k=>k.owner===actor&&k.factId===cause))))q.reason='알고 있는 사건에서만 공방을 이어갈 수 있습니다.';
 return q;
}
export function beginCombat(s:State,cmd:Command){const actor=cmd.actorId??s.playerCharacterId,q=boutOffer(s,actor,cmd.target);if(q.reason)return q.reason;const [mode,id,cause]=cmd.target!.split(':'),p=characterById(s,actor)!;
 for(const who of [actor,id])if(who!==s.playerCharacterId||!s.wuxue.loadouts[who])s.wuxue.loadouts[who]=autoLoadout(s,who);
 const c:Combat={id:'combat-'+s.nextId++,actors:[actor,id],mode:mode as Combat['mode'],location:p.location,at:s.now,deadline:s.now+60,round:1,distance:1,postures:Object.fromEntries([actor,id].map(id=>[id,{stance:'steady' as const,pressure:0,previous:'',observed:[],streak:0}])),committed:{},status:'active',exchanges:[],...(cause?{cause}:{} )};s.wuxue.combats.push(c);commitNPC(s,c);observeMartial(s,[actor,id],{kind:'combat_start',text:p.name+'과 '+characterById(s,id)!.name+'이 '+(mode==='debate'?'무학의 원리를 논하기로 했다.':mode==='spar'?'끝낼 뜻을 존중하며 겨루기로 했다.':'물러설 길을 확인하며 맞섰다.'),actorIds:[actor,id],...(cause?{causeIds:[cause]}:{})});return '';
}
function endCombat(s:State,c:Combat,result:NonNullable<Combat['result']>,winner?:string){if(c.status!=='active')return;c.status=result==='invalid'?'cancelled':'ended';c.result=result;c.winner=winner;c.endedAt=s.now;for(const id of c.actors){const a=s.autonomy?.schedules[id];if(a&&a.next<s.now)a.next=s.now;}
 const text=c.actors.map(id=>characterById(s,id)!.name).join(' · ')+'\n'+(result==='win'?(characterById(s,winner!)!.name+'이 '+(c.mode==='debate'?'문답의 맥을 짚었다.':'겨룸의 우위를 확인했다.')):result==='yield'?'더 잇지 않겠다는 뜻을 받아들였다.':result==='escape'?'간격을 벌려 공방에서 벗어났다.':result==='negotiated'?'서로 더 싸우지 않기로 했다.':result==='invalid'?'참여 조건이 달라져 공방이 끝났다.':'승부를 단정하지 않고 공방을 마쳤다.');
 const deaths=c.actors.filter(id=>!characterById(s,id)!.alive),f=observeMartial(s,c.actors,{kind:c.mode==='debate'?'martial_debate':c.mode==='spar'?'spar':'hostile',text,actorIds:[...c.actors],...(deaths.length?{deaths,deathCause:'conflict' as const}:{}),outcome:winner===c.actors[0]?'success':winner?'failure':'partial',...(c.cause?{causeIds:[c.cause]}:{})});c.factId=f.id;
 for(const who of c.actors){const p=characterById(s,who)!;if(p.alive&&p.profile){p.profile.fatigue=Math.min(100,p.profile.fatigue+5);if(p.hp<40)p.profile.shortGoal='survival'}for(const art of new Set(c.exchanges.map(e=>technique(s,e.choices[who])?.art).filter((a):a is string=>!!a&&a!=='basic')))experience(s,who,art,true)}
}
export function reconcileCombats(s:State){for(const c of s.wuxue.combats)if(c.status==='active'&&(c.deadline<=s.now||c.actors.some(id=>{const p=characterById(s,id);return !p?.alive||p.hp<=0||p.location!==c.location||travelling(s,id)})))endCombat(s,c,'invalid')}
export function combatOffer(s:State,actor:string,target?:string):Offer{const c=activeCombat(s,actor),t=technique(s,target??''),q:Offer={action:'exchange',target,label:t?.name??'공방',minutes:1,fee:0,reason:'',detail:t?(t.description+' · 내공 '+t.cost):''};if(!c||!t)q.reason='이어갈 공방과 행동이 없습니다.';else {q.reason=cardReason(s,c,actor,t);q.detail=t.description+' · 내공 '+cardCost(s,c,actor,t)}if(t?.intent==='observe')q.detail+=' · 다음 공세/이탈 판정에 관측 보정+2, 자동 성공은 아니다.';if(t&&['guard','protect'].includes(t.intent))q.detail+=' · 같은 방어를 세 번 이상 잇는 동안 방어 효과2 감소';if(c?.mode==='lethal'&&t?.intent==='yield'){q.label='항복을 청한다';q.detail='상대는 실제 관계와 성향에 따라 거절할 수 있다. 이 합의 위험이 사라지지 않는다.';}return q}
export function resolveExchange(s:State,cmd:Command){const actor=cmd.actorId??s.playerCharacterId,q=combatOffer(s,actor,cmd.target);if(q.reason)return q.reason;const c=activeCombat(s,actor)!,[a,b]=c.actors;const choices={...c.committed,[actor]:cmd.target!};for(const id of c.actors)if(!choices[id])choices[id]=chooseIntent(s,c,id);
 for(const id of c.actors){const t=technique(s,choices[id]);if(!t||cardReason(s,c,id,t))return '확정한 의도의 조건이 달라졌습니다.'}
 const hpBefore=Object.fromEntries(c.actors.map(id=>[id,characterById(s,id)!.hp]));const dice:Record<string,number>={},outcomes:Record<string,Outcome>={},mods:Record<string,number>={},damage:Record<string,number>={[a]:0,[b]:0};let movement=0;
 for(const id of c.actors){const p=characterById(s,id)!,other=id===a?b:a,n=characterById(s,other)!,t=technique(s,choices[id])!,defense=technique(s,choices[other])!,post=c.postures[id],against=c.postures[other];p.qi-=cardCost(s,c,id,t);
  const skill=t.art==='basic'?0:Math.min(5,Math.floor(p.martial[t.art]/7)+Math.floor((s.wuxue.techniqueUses[id]?.[t.id]??0)/5)),synergy=t.tag==='root'&&technique(s,post.previous)?.tag==='flow'?2:t.intent==='counter'&&['guard','protect'].includes(technique(s,post.previous)?.intent??'')?2:t.art!=='basic'&&equipped(s,id).foundation&&t.tag==='breath'?1:0;
  const read=post.observed.includes('read')&&['attack','counter','argue','negotiate','leave'].includes(t.intent)?2:0;
  const mod=skill+synergy+read-injuryPenalty(s,id)-Math.floor((p.profile?.fatigue??0)/40)+(post.stance==='open'?-1:0);mods[id]=mod;
  const checked=['attack','counter','argue','negotiate','leave'].includes(t.intent)&&!(t.intent==='leave'&&c.distance===2);
  const die=checked?roll(s):undefined;if(die)dice[id]=die;
  const realm=c.mode==='debate'||['leave','negotiate'].includes(t.intent)?0:4*(p.realm-n.realm);
  const attribute=t.intent==='leave'?'agility':t.intent==='negotiate'?'speech':t.intent==='argue'?'strategy':t.intent==='counter'?'agility':'strength';
  const own=checkAttribute(s,p,attribute);if(s.characterRules.contextual)mods[id]=mod+own+realm;
  const outcome=checked?classify(die!+own+mod+realm-(11+checkAttribute(s,n,t.intent==='argue'?'will':'agility')+(['attack','counter','argue'].includes(t.intent)?Math.max(0,defense.guard-(['guard','protect'].includes(defense.intent)&&against.streak>=2?2:0)):0))):'success';outcomes[id]=outcome;
  const success=['critical_success','success'].includes(outcome),partial=outcome==='partial';
  if(['attack','counter','argue'].includes(t.intent)){
   const force=t.intent==='counter'&&!['attack','counter'].includes(defense.intent)?0:success?t.power+(outcome==='critical_success'?2:0):partial?Math.max(1,Math.floor(t.power/2)):0;
   if(c.mode==='debate')against.pressure+=force;else{damage[other]+=force;if(outcome==='critical_failure')damage[id]+=2}
  }
  if(t.recover){p.qi=Math.min(p.maxQi,p.qi+t.recover);if(p.profile)p.profile.fatigue=Math.min(100,p.profile.fatigue+8)}
  if(read)post.observed=post.observed.filter(v=>v!=='read');movement+=t.move;if(t.intent==='observe'){for(const mark of ['stance','read'])if(!post.observed.includes(mark))post.observed.push(mark);}
  if(['attack','counter'].includes(defense.intent)&&!post.observed.includes('attack'))post.observed.push('attack');
  if(t.art!=='basic'){experience(s,id,t.art,outcome==='critical_success');const uses=s.wuxue.techniqueUses[id]??={};uses[t.id]=(uses[t.id]??0)+1;}
 }
 for(const id of c.actors){const p=characterById(s,id)!,t=technique(s,choices[id])!,post=c.postures[id];p.hp=Math.max(c.mode==='lethal'?0:1,p.hp-damage[id]);p.alive=p.hp>0;if(c.mode!=='debate')post.pressure+=damage[id];post.stance=['guard','protect'].includes(t.intent)?'guarded':outcomes[id]==='critical_failure'?'open':'steady';post.streak=t.intent===technique(s,post.previous)?.intent?post.streak+1:1;post.previous=t.id;if(p.profile)p.profile.fatigue=Math.max(0,Math.min(100,p.profile.fatigue+2-(t.fatigueRelief??0)))}
 c.distance=Math.max(0,Math.min(2,c.distance+movement));
 const text=c.round+'합 · '+c.actors.map(id=>characterById(s,id)!.name+'의 '+technique(s,choices[id])!.name+' — '+names[outcomes[id]]).join(' / ')+'\n'+c.actors.map(id=>{const p=characterById(s,id)!;return id===s.playerCharacterId?'내 체력에 '+(hpBefore[id]-p.hp)+'의 손상이 남았다. '+(c.postures[id].observed.includes('read')?'관측한 틈은 다음 공세나 이탈에 쓸 수 있다.':''):damage[id]>0?p.name+'의 몸에 일격이 닿았다.':p.name+'은 다음 움직임을 준비했다.'}).join(' ')+'\n'+(c.distance===0?'두 사람의 간격이 붙었다.':c.distance===1?'한 걸음 사이에서 다시 중심을 잡는다.':'두 걸음의 간격이 열렸다.');
 const f=observeMartial(s,c.actors,{kind:'combat_exchange',text,actorIds:[...c.actors]});c.exchanges.push({at:s.now,number:c.round,choices,outcomes,dice,publicModifiers:mods,text,factId:f.id});c.round++;
 if(c.mode==='lethal')for(const id of c.actors)if(damage[id]>=4){const kind=damage[id]>=8?'internal':'trauma',old=s.wuxue.injuries.find(i=>i.person===id&&i.kind===kind&&i.until>s.now);if(old){old.severity=Math.min(3,old.severity+1);old.until=Math.max(old.until,s.now+7*1440)}else s.wuxue.injuries.push({id:'injury-'+s.nextId++,person:id,kind:damage[id]>=8?'internal':'trauma',severity:damage[id]>=8?2:1,at:s.now,until:s.now+(damage[id]>=8?7:3)*1440,source:f.id,treated:false});}
 const dead=c.actors.filter(id=>!characterById(s,id)!.alive),yielded=c.actors.find(id=>technique(s,choices[id])!.intent==='yield'),left=c.actors.find(id=>technique(s,choices[id])!.intent==='leave'&&['success','critical_success'].includes(outcomes[id])),negotiator=c.actors.find(id=>technique(s,choices[id])!.intent==='negotiate'&&['success','critical_success'].includes(outcomes[id]));
 if(dead.length)endCombat(s,c,dead.length===2?'draw':'win',dead.length===1?c.actors.find(id=>id!==dead[0]):undefined);
 else if(c.actors.every(id=>technique(s,choices[id])!.intent==='yield'))endCombat(s,c,'draw');
 else if(yielded&&acceptsSurrender(s,c,c.actors.find(id=>id!==yielded)!,yielded,choices))endCombat(s,c,'yield',c.actors.find(id=>id!==yielded));
 else if(left)endCombat(s,c,'escape');
 else if(negotiator&&(c.mode!=='lethal'||relationship(s,c.actors.find(id=>id!==negotiator)!,negotiator).resentment<40))endCombat(s,c,'negotiated');
 else if(c.mode!=='lethal'&&c.actors.some(id=>c.postures[id].pressure>=12))endCombat(s,c,c.postures[a].pressure===c.postures[b].pressure?'draw':'win',c.postures[a].pressure===c.postures[b].pressure?undefined:c.postures[a].pressure<c.postures[b].pressure?a:b);
 else if(c.round>MARTIAL_LIMITS.maxExchanges)endCombat(s,c,'draw');else{if(yielded){const note=' 항복 의사는 전해졌지만 상대는 싸움을 멈추지 않았다.';c.exchanges.at(-1)!.text+=note;const last=s.facts.find(f=>f.id===c.exchanges.at(-1)!.factId)!;last.text+=note;for(const m of s.memories.filter(m=>m.factId===last.id))m.text=last.text;for(const claim of (s.playerCharacterId==='player'?s.claims:s.lives[s.playerCharacterId]?.claims??[]).filter(m=>m.factId===last.id))claim.text=last.text;if(c.actors.includes(s.playerCharacterId)){const life=s.playerCharacterId==='player'?s:s.lives[s.playerCharacterId];if(life)life.lastResult=last.text;}}c.committed={};commitNPC(s,c)}
 return '';
}
export function selectCombat(s:State){const c=activeCombat(s,s.playerCharacterId)??[...s.wuxue.combats].reverse().find(c=>c.actors.includes(s.playerCharacterId));if(!c)return null;const id=s.playerCharacterId,other=c.actors.find(a=>a!==id)!,p=characterById(s,other)!;return {id:c.id,active:activeCombat(s,id)?.id===c.id,opponentId:other,mode:({debate:'논검',spar:'비무',lethal:'생사결'})[c.mode],round:c.round,distance:['맞붙은 거리','한 걸음','두 걸음'][c.distance],stance:({steady:'중심을 세움',open:'자세가 열림',guarded:'몸을 지킴'})[c.postures[id].stance],opponent:p.name,sign:p.hp<30?'호흡이 거칠고 몸이 흔들린다.':c.postures[other].stance==='guarded'?'몸을 낮추고 중심을 지키는 모습이다.':'호흡과 발의 움직임을 살핀다.',history:c.exchanges.map(e=>({round:e.number,text:e.text,die:e.dice[id],modifier:e.publicModifiers[id],outcome:names[e.outcomes[id]]})),result:c.factId?(id==='player'?s.claims:s.lives[id]?.claims??[]).find(f=>f.factId===c.factId)?.text:undefined,options:activeCombat(s,id)?.id===c.id?combatOptions(s,c,id).map(({t})=>({...combatOffer(s,id,t.id),id:t.id,art:t.art,name:t.name,description:t.description,intent:t.intent,range:t.range,stance:t.stance,cost:cardCost(s,c,id,t)})):[]}}

export function nextCombat(s:State){return Math.min(Infinity,...s.wuxue.combats.filter(c=>c.status==='active').map(c=>c.actors.includes(s.playerCharacterId)?c.deadline:Math.min(c.deadline,(c.exchanges.at(-1)?.at??c.at)+1)))}
export function processNPCCombats(s:State){for(const c of s.wuxue.combats)if(c.status==='active'&&!c.actors.includes(s.playerCharacterId)&&(c.exchanges.at(-1)?.at??c.at)<s.now){const id=c.actors[0];const error=resolveExchange(s,{id:c.id+'-'+c.round,expectedRevision:s.revision,actorId:id,action:'exchange',target:c.committed[id]});if(error)endCombat(s,c,'invalid')}}

function acceptsSurrender(s:State,c:Combat,decider:string,yielded:string,choices:Record<string,string>){if(c.mode!=='lethal')return true;const intent=technique(s,choices[decider])!.intent;if(['yield','negotiate','leave'].includes(intent))return true;if(decider===s.playerCharacterId)return false;const p=characterById(s,decider)!,e=relationship(s,decider,yielded),v=p.profile!.personality;return e.resentment<40&&(v.mercy+v.order/2+e.respect/2+e.fear/2-v.pride/3>=75||e.types.some(t=>['friend','lover','spouse'].includes(t)));}
