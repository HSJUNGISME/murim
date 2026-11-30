import {g3Offer,performG3} from './g3';
import {folioOffer,performFolio} from './folio';
import {storyActionReason} from './storyDirector';
import {excursionOffer,excursionClue,completeExcursion} from './excursions';
import {checkAttribute,practice,potentialAfterAction,potentialOffer,performPotential,traitAmount,traitCheckBonus} from './characterPotential';
import {lifeMartialOffer,performLifeMartial} from './martialLife';
import {activeCombat,performMartial,martialOffer,teaching,healInjuries,injuryPenalty} from './martial';
import {beginCombat,boutOffer,resolveExchange,combatOffer} from './combat';
import {controlled,personal} from './control';
import {socialOffer,performSocial} from './social';
import {characterById} from './people';
import {ageRestriction} from './lifecycle';
import {sceneControlOffer,performSceneControl} from './gameMaster';
import {encounterOffer,performEncounter,encounterCombatOffer,openEncounterCombat,observeEncounters,processEncounters} from './encounters';
import {goalOffer,performGoal,processGoals} from './goals';
import {dialogueOffer,performDialogue,openDialogue} from './dialogue';
import {campaignOffer,performCampaign,observeCampaignDialogue,processCampaign} from './campaign';
import {recordWorldFact,transferAsset,availableHerbs} from './effects';
import {travelling} from './people';
import {z} from 'zod';
import prose from '../data/action_text.json';
import authored from '../data/action_outcomes.json';
import type {Command,State} from './game';
import {advance} from './time';
import {content} from './content';
import {classify,roll} from './checks';
import {changeTrust, getTrust, learnFact, beginStory,invitations,stories} from './correspondence';
import {triggerEvent,availableEvents,availableStorylets,sendResponse,directCare,askThirdParty} from './events';

type Person=State['player'];
type Hub=Person['location'];
export const routes:ReadonlyArray<{ends:[Hub,Hub];days:number;fare:number}>=[
  {ends:['chengdu','tang'],days:1,fare:50}, {ends:['chengdu','qingcheng'],days:2,fare:100}
];
export const periods=[1,7,30,90] as const;
const kinds=['aid','persuade','deceive','threaten','hostile','spar'] as const;
const outcomes=z.enum(['critical_success','success','partial','failure','critical_failure']);
const number=z.number().int();
const effect=z.object({text:z.string(),trust:number,herbs:number.nonnegative().default(0),cash:number.nonnegative().default(0),
  hurt:number.nonnegative().default(0),backlash:number.nonnegative().default(0)});
const social=z.record(z.enum(kinds),z.object({label:z.string(),detail:z.string(),outcomes:z.record(outcomes,effect)})).parse(authored);
type Contest=keyof typeof social;
const contest=(id:string):id is Contest=>Object.hasOwn(social,id);
type Definition={label:string;target:'person'|'hub'|'art'|'here'|'event';minutes:number;fee?:number};
const personAction=(label:string,minutes=60):Definition=>({label,target:'person',minutes});
export const definitions:Record<string,Definition>={g3:{label:'사천의 이야기',target:'event',minutes:0},folio:{label:'견문첩',target:'event',minutes:0},excursion:{label:'단서를 따라 다녀온다',target:'event',minutes:0},character:{label:'자신의 경험을 살핀다',target:'event',minutes:60},encounter_bout:{label:'사연의 공방',target:'event',minutes:0},wuxia:{label:'무학 활동',target:'event',minutes:0},bout:{label:'무학공방',target:'event',minutes:0},exchange:{label:'합을 잇는다',target:'event',minutes:1},martial:{label:'무학편성',target:'event',minutes:0},
  grow:{label:'성장의 시간을 보낸다',target:'here',minutes:360*1440},
 social:{label:'인연과 은원',target:'event',minutes:60},
  scene:{label:'상황 정리',target:'event',minutes:0},
  encounter:{label:'상황에 응하다',target:'event',minutes:0},goal:{label:'개인 목표',target:'event',minutes:0},
  dialogue:{label:'대화 응답',target:'event',minutes:0},
  campaign:{label:'상황에 응하다',target:'event',minutes:0},
  story:{label:'사연에 참여',target:'event',minutes:60},trial:{label:'입문 시험에 응하다',target:'event',minutes:1440},
  ...Object.fromEntries(['help','decline','care','ask_help'].map(id=>[id,{label:id,target:'event',minutes:60} as Definition])),
  decline_aid:personAction('도움 요청을 거절하기',15),talk:personAction('대화'),gift:personAction('약초 건네기',15),buy:personAction('약초를 사다',30),
  ...Object.fromEntries(kinds.map(id=>[id,personAction(social[id].label)])),
  visit:{label:'마지막으로 본 거처를 방문한다',target:'person',minutes:0},
  travel:{label:'이동',target:'hub',minutes:0},learn:{label:'전수받기',target:'art',minutes:1440},
  train:{label:'수련 시작',target:'art',minutes:0},breakthrough:{label:'경지 돌파 시도',target:'here',minutes:1440},
  work:{label:'생업에 힘쓰다',target:'here',minutes:1440},rest:{label:'쉬어 가다',target:'here',minutes:1440,fee:100},
  explore:{label:'산길을 살피다',target:'here',minutes:1440},wait:{label:'시간을 보내다',target:'here',minutes:1440}
};
export const personById=characterById;
export function breakthroughCondition(p:Person){
  const practice=p.realm===0?7:21,capacity=p.realm===0?5:12;
  const detail=p.realm>=2?'이류에 도달했다.':`기초토납과 다른 무공 각각 ${practice}일 · 최대 내공 ${capacity}${p.realm===1?' · 체력 80 이상':''}`;
  const ready=p.realm<2&&(p.martial.breathing??0)>=practice&&p.maxQi>=capacity&&(p.realm===0||p.hp>=80)
    &&Object.entries(p.martial).some(([id,n])=>id!=='breathing'&&n>=practice);
  return {ready,detail};
}
export type Offer={action:string;label:string;target?:string;minutes:number;fee:number;reason:string;detail:string};
export function quote(s:State,actorId:string,action:string,target?:string,amount?:number,options:{completing?:boolean;prepaid?:number}={}):Offer {
 const q=rawQuote(s,actorId,action,target,amount,options);if(!q.reason&&!options.completing)q.reason=storyActionReason(s,actorId,action,q.minutes);
 if(!q.reason&&actorId===s.playerCharacterId&&action==='train'&&s.story?.phase==='development')q.detail+=' · 이야기 경계에서 정확히 멈추고 남은 수련을 보존한다.';return q;
}
function rawQuote(s:State,actorId:string,action:string,target?:string,amount?:number,options:{completing?:boolean;prepaid?:number}={}):Offer {
  const def=Object.hasOwn(definitions,action)?definitions[action]:undefined;
  const p=personById(s,actorId);
  const q:Offer={action,label:def?.label??'',target,minutes:action==='train'?(amount??0)*1440:def?.minutes??0,fee:def?.fee??0,reason:'',detail:contest(action)?social[action].detail:''};
  if(!def||!p?.alive||p.hp<=0)q.reason='행동할 수 없는 상태입니다.';
  else if(activeCombat(s,actorId)&&action!=='exchange')q.reason='현재 무학공방을 마치거나 이탈하세요.';
  else if(injuryPenalty(s,actorId)>=5&&['train','hostile','spar','work','travel'].includes(action))q.reason='심한 부상을 치료하거나 회복해야 합니다.';
  else if(ageRestriction(s,actorId,action))q.reason=ageRestriction(s,actorId,action);
  else if(actorId===s.playerCharacterId&&personal(s).activity)q.reason='멈춘 활동을 먼저 마무리하세요.';
  else if(s.autonomy?.schedules[actorId]?.task&&!options.completing)q.reason='진행 중인 일정이 있습니다.';
  else if(action==='grow'&&target==='stage'){const next=p.age<6?6:p.age<13?13:18;const d=s.characterDefinitions[p.id];q.minutes=d?d.birth.minute+next*360*1440-s.now:360*1440;q.detail=next+'세까지 같은 세계의 시간을 보낸다.';if(p.age>=18||q.minutes<=0)q.reason='이미 성인의 삶을 시작했습니다.';}
  else if(action==='grow'&&p.age>=18)q.reason='성인이 된 뒤에는 자신의 행동으로 시간을 보냅니다.';
  else if(action==='visit'){
    const location=actorId===s.playerCharacterId?personal(s).seen[target??'']?.location:undefined;
    if(!location||location===p.location)q.reason='알고 있는 다른 거처가 있어야 방문할 수 있습니다.';
    else {const leg=routes.find(r=>r.ends.includes(p.location)&&r.ends.includes(location));if(!leg)q.reason='먼저 연결된 거점으로 이동해야 합니다.';else {q.minutes=leg.days*1440;q.fee=leg.fare;q.detail='마지막으로 확인한 거처로 간다. 상대의 현재 행방과 만남은 보장되지 않는다.';}}
  }
  else if(action==='g3'){if(actorId!==s.playerCharacterId)q.reason='현재 인물의 이야기입니다.';else return g3Offer(s,target);}
  else if(action==='folio'){if(actorId!==s.playerCharacterId)q.reason='현재 인물의 견문첩입니다.';else return folioOffer(s,target);}
  else if(action==='excursion')return excursionOffer(s,actorId,target);
  else if(action==='character')return potentialOffer(s,actorId,target,options.prepaid??0);
  else if(action==='wuxia')return lifeMartialOffer(s,actorId,target,options.prepaid??0);
  else if(action==='bout')return boutOffer(s,actorId,target);
  else if(action==='exchange')return combatOffer(s,actorId,target);
  else if(action==='martial')return martialOffer(s,actorId,target);
  else if(action==='social')return socialOffer(s,actorId,target,options.prepaid??0);
  else if(def.target==='event'){
    if(actorId!==s.playerCharacterId)q.reason='플레이어가 받은 사건입니다.';
    else if(s.playerCharacterId!=='player'&&['trial','care','help','decline','ask_help'].includes(action))q.reason='이전 인물의 사연입니다.';
    else if(action==='scene')return sceneControlOffer(s,target);
    else if(action==='encounter_bout')return encounterCombatOffer(s,target);
    else if(action==='encounter')return encounterOffer(s,target);
    else if(action==='goal')return goalOffer(s,target);
    else if(action==='dialogue')return dialogueOffer(s,target);
    else if(action==='campaign')return campaignOffer(s,target);
    else if(action==='story'){
      const invitation=invitations(s).find(x=>x.id===target);
      if(invitation){q.label=invitation.title;q.detail=invitation.invitation}
      else q.reason='지금은 이 사건에 참여할 수 없습니다.';
    }else if(action==='trial'){
      if(!availableEvents(s,'trial','qing_mu').length)q.reason='지금은 입문 시험을 볼 수 없습니다.';
    }else{
      const choice=availableStorylets(s).find(x=>x.action===action);
      if(choice){q.label=choice.label;q.detail=choice.detail;q.reason=choice.disabled}
      else q.reason='지금은 응답할 수 없습니다.';
    }
  }else if(def.target==='person'){
    const other=personById(s,target??'');
    if(activeCombat(s,target??''))q.reason='상대는 실제 공방에 참여 중입니다.';
    else if(!other?.alive||other.hp<=0||other===p||other.location!==p.location||travelling(s,other.id))q.reason='이곳에서 만날 수 없는 상대입니다.';
    else if(action==='gift'&&availableHerbs(s,p.id)<1)q.reason='건넬 약초 한 묶음이 필요합니다.';
    else if(action==='buy'){q.fee=50;if(availableHerbs(s,other.id)<1)q.reason='살 수 있는 약초가 없습니다.'}
    else if(action==='spar'&&!Object.keys(p.martial).some(id=>content.martial.some(m=>m.id===id&&m.playable)))q.reason='먼저 무공을 배워야 합니다.';
    else if(['spar','hostile'].includes(action)&&p.realm-other.realm<=-3)q.reason='경지 차이로 정면 대항이 불가능합니다.';
    if(action==='gift')q.detail='약초 1묶음 · 직접 전달';
  }else if(def.target==='art'){
    const art=content.martial.find(x=>x.id===target);
    if(!art&&s.wuxue.creations.some(c=>c.id===target)&&action==='train'){if(p.martial[target!]===undefined)q.reason='실제로 배운 무학만 수련합니다.';else if(!periods.some(n=>n===amount))q.reason='수련 기간을 선택하세요.';return q}
    if(!art)q.reason='존재하지 않는 무공입니다.';
    else if(!art.playable)q.reason='설정 등록 무공입니다. 현재 전수·수련·사용은 미개방입니다.';
    else if(action==='learn'){
      const teacher=s.npcs[art.teacher];
      if(p.martial[art.id]!==undefined)q.reason='이미 습득했습니다.';
      else if(art.episode&&!s.eventSystem.encounters.episodes.some(i=>i.template===art.episode&&i.status==='resolved'&&!!i.result&&(actorId===s.playerCharacterId?personal(s).claims.some(k=>k.factId===i.result):s.eventSystem.knowledge.some(k=>k.owner===actorId&&k.factId===i.result))))q.reason='전수자와 실제 후속 사연을 마치고 그 결과를 알아야 합니다.';
      else if(!teacher.alive||teacher.hp<=0||teacher===p||teacher.location!==p.location||travelling(s,teacher.id))q.reason='전수자를 만나야 합니다.';
    }else{
      if(p.martial[art.id]===undefined)q.reason='먼저 무공을 배워야 합니다.';
      else if(!periods.some(n=>n===amount))q.reason='수련 기간을 선택하세요.';
      q.minutes=(amount??0)*1440;
    }
  }else if(def.target==='hub'){
    const path=routes.find(r=>r.ends.includes(p.location)&&r.ends.some(h=>h===target)&&p.location!==target);
    if(!path)q.reason='직접 연결된 길이 없습니다.';
    else{q.minutes=path.days*1440;q.fee=path.fare}
  }else if(target!==undefined&&target!==p.location)q.reason='현재 위치에서만 가능합니다.';
  else if(action==='explore'&&p.location!=='chengdu')q.reason='성도에서 산길로 향할 수 있습니다.';
  else if(action==='breakthrough'&&!breakthroughCondition(p).ready)q.reason=breakthroughCondition(p).detail;
  if(action==='rest'&&s.characterRules.difficulty!=='normal')q.fee=s.characterRules.difficulty==='easy'?80:120;
  if(['work','rest'].includes(action)&&amount!==undefined){if(!Number.isInteger(amount)||amount<1||amount>30)q.reason='활동 기간은1~30일입니다.';q.minutes=1440*amount;q.fee*=amount;}
  if(!q.reason&&p&&p.money+(options.prepaid??0)<q.fee)q.reason='은량이 부족합니다.';
  return q;
}
function record(s:State,p:Person,other:Person|undefined,kind:string,text:string,outcome?:ReturnType<typeof classify>,check?:State['facts'][number]['check']){
  if(p!==controlled(s)&&!other&&['work','rest','train','explore','wait'].includes(kind))return;
  const actors=other?[p,other]:[p];
  const deaths=actors.filter(a=>!a.alive).map(a=>a.id);
  const {id}=recordWorldFact(s,{kind,text,actorIds:actors.map(a=>a.id),outcome,...(check?{check}:{}),...(deaths.length?{deaths}:{})});
  if(deaths.length){
    const witness=Object.values(s.npcs).filter(n=>n.alive&&n.hp>0&&n.location===p.location&&!travelling(s,n.id)&&!actors.includes(n))
      .sort((a,b)=>a.id<b.id?-1:1)[0];
    if(witness)learnFact(s,witness.id,id,text,'witnessed');
  }
  const hiddenDeceit=kind==='deceive'&&['critical_success','success'].includes(outcome??'');
  const receipt=hiddenDeceit?recordWorldFact(s,{kind:'exchange',text,actorIds:actors.map(a=>a.id),outcome}):undefined;
  for(const a of actors)if(a.id!=='player')learnFact(s,a.id,hiddenDeceit&&a===other?receipt!.id:id,text);
  if(actors.includes(controlled(s))){
    personal(s).claims.push({factId:hiddenDeceit&&other===controlled(s)?receipt!.id:id,at:s.now,text,source:'직접 경험'});personal(s).lastResult=text;
  }
}
function resolveContest(s:State,p:Person,n:Person,id:Contest,preserveCheck=false){
  if(id==='aid'&&p.id!==s.playerCharacterId&&n.id===s.playerCharacterId){
    const template=stories.find(t=>t.intent==='aid');
    if(template)beginStory(s,template.id,{initiator:p.id});
    return;
  }
  const trust=getTrust(s,n.id,p.id);
  if((id==='aid'&&availableHerbs(s,n.id)===0)||(id==='spar'&&(trust<15||n.hp<25))){
    record(s,p,n,id,`${n.name} · ${id==='aid'?'지금은 내어 줄 약초가 없다며 사양했다.':'지금은 겨룰 뜻이 없다며 사양했다.'}`);return;
  }
  if(id==='spar'&&(s.playerCharacterId==='player'||p.id!==s.playerCharacterId)&&triggerEvent(s,'spar',n.id,{actorId:p.id}))return;
  const physical=id==='spar'||id==='hostile';
  const willingness=Math.max(-4,Math.min(4,Math.floor((trust-30)/10)+(n.affiliation===p.affiliation?1:0)
    +(id==='aid'&&n.goal.includes('환자')?2:0)));
  const attribute=(who:Person,a:Parameters<typeof checkAttribute>[2])=>preserveCheck?who.insight:checkAttribute(s,who,a);
  const check={die:roll(s),modifier:attribute(p,physical?'strength':id==='deceive'?'strategy':id==='threaten'?'will':'speech')+(physical?4*(p.realm-n.realm):willingness)+(preserveCheck?0:traitCheckBonus(p,id)),dc:11+attribute(n,physical?'agility':'will')};
  const margin=check.die+check.modifier-check.dc;
  const result=classify(margin);
  applyContest(s,p,n,id,result,check);
}
function applyContest(s:State,p:Person,n:Person,id:Contest,result:ReturnType<typeof classify>,check:NonNullable<State['facts'][number]['check']>){
  const e=social[id].outcomes[result];
  const cash=Math.min(e.cash,n.money);
  p.money+=cash;n.money-=cash;const herbs=Math.min(e.herbs,availableHerbs(s,n.id));p.herbs+=herbs;n.herbs-=herbs;
  changeTrust(s,n.id,e.trust,p.id);
  const floor=id==='spar'?1:0;
  p.hp=Math.max(floor,p.hp-e.backlash);n.hp=Math.max(floor,n.hp-e.hurt);
  p.alive=p.hp>0;n.alive=n.hp>0;
  let text=e.cash>0&&cash===0?'건넬 은전이 없어 두 사람은 빈손으로 헤어졌다.':e.text;
  if(cash)text+=` 은량 ${cash/100}량이 오갔다.`;
  if(!p.alive||!n.alive)text+=` ${p.alive?n.name:p.name}의 생애가 여기서 끝났다.`;
  record(s,p,n,id,`${p.name} · ${n.name}\n${text}`,result,check);
}
function narrate(key:keyof typeof prose,values:Record<string,string>={}){
  return prose[key].replace(/\{(actor|target|art|place|fare)\}/g,(_,field:string)=>values[field]??'');
}
export function performAction(s:State,cmd:Command,options:{scheduled?:boolean;prepaid?:number;preserveCheck?:boolean}={}):string{if(!options.scheduled&&['work','rest'].includes(cmd.action)&&(cmd.amount??1)>1)return performBatch(s,cmd);const start=s.facts.length,now=s.now;const error=executeAction(s,cmd,options);if(!error&&(options.scheduled||s.now>now))potentialAfterAction(s,cmd,start);return error;}
function executeAction(s:State,cmd:Command,options:{scheduled?:boolean;prepaid?:number;preserveCheck?:boolean}={}):string{
  const actorId=cmd.actorId??s.playerCharacterId;
  const target=cmd.target??(cmd.action==='buy'?'han_seok':cmd.action==='spar'?'jin_mugyeol':undefined);
  const q=quote(s,actorId,cmd.action,target,cmd.amount,{completing:options.scheduled,prepaid:options.prepaid});
  if(q.reason)return q.reason;
  const p=personById(s,actorId)!,n=personById(s,target??'');
  const finish=(minutes:number)=>{if(!options.scheduled)advance(s,minutes,undefined,undefined,p)};
  const art=content.martial.find(m=>m.id===target)??(s.wuxue.creations.find(c=>c.id===target)&&{id:target!,name:s.wuxue.creations.find(c=>c.id===target)!.name,teacher:s.wuxue.creations.find(c=>c.id===target)!.creator});
  const other=n??(q.action==='learn'&&art?s.npcs[art.teacher]:undefined);
  if(other&&['talk','buy','learn'].includes(q.action)&&getTrust(s,other.id,p.id)<12){
    record(s,p,other,'refused',narrate('refused',{target:other.name}));
    if(options.prepaid)p.money+=options.prepaid;
    finish(Math.min(q.minutes,60));
    return '';
  }
  if(q.action==='g3')return performG3(s,cmd);
  if(q.action==='folio'){const error=performFolio(s,cmd);if(!error)finish(q.minutes);return error}
  if(q.action==='excursion'){const source=excursionClue(s,actorId,target!);if(!source)return '길의 단서를 확인해야 합니다.';p.money-=q.fee;advance(s,q.minutes,undefined,p.location,p);completeExcursion(s,cmd,source);return ''}
  if(q.action==='character'){const error=performPotential(s,actorId,target!,options.prepaid??0);if(!error)finish(q.minutes);return error}
  if(q.action==='wuxia'){if(cmd.target?.startsWith('create:')){p.money-=q.fee-(options.prepaid??0);finish(q.minutes);if(!p.alive){p.money+=q.fee;return ''}return performLifeMartial(s,cmd,q.fee)}const error=performLifeMartial(s,cmd,options.prepaid??0);if(!error)finish(q.minutes);return error}
  if(q.action==='encounter_bout')return openEncounterCombat(s,cmd);
  if(q.action==='bout')return beginCombat(s,cmd);
  if(q.action==='martial')return performMartial(s,cmd);
  if(q.action==='exchange'){const error=resolveExchange(s,cmd);if(!error)finish(1);return error}
  if(q.action==='social'){const error=performSocial(s,cmd,options.prepaid??0);if(!error)finish(q.minutes);return error}
  if(q.action==='scene')return performSceneControl(s,cmd);
  if(q.action==='encounter'||q.action==='goal'){
    const error=q.action==='encounter'?performEncounter(s,cmd):performGoal(s,cmd);if(error)return error;finish(q.minutes);return '';
  }
  if(q.action==='dialogue'){
    const error=performDialogue(s,cmd);if(error)return error;finish(q.minutes);return '';
  }
  if(q.action==='campaign'){
    const error=performCampaign(s,cmd);if(error)return error;finish(q.minutes);return '';
  }
  p.money-=q.fee-(options.prepaid??0);
  let text='';
  if(contest(q.action))resolveContest(s,p,n!,q.action,options.preserveCheck);
  else switch(q.action){
    case 'story':if(!beginStory(s,target!))return '사건 조건이 바뀌었습니다.';break;
    case 'trial':if(!triggerEvent(s,'trial','qing_mu'))return '시험 조건이 바뀌었습니다.';break;
    case 'care':directCare(s,()=>roll(s));break;
    case 'help':case 'decline':sendResponse(s,q.action==='help'?'item':'decline');break;
    case 'ask_help':askThirdParty(s);break;
    case 'talk':
      if(s.playerCharacterId==='player'&&p===controlled(s)&&n!.id!==s.playerCharacterId&&availableEvents(s,'talk',n!.id).some(t=>!t.id.startsWith('talk_'))&&triggerEvent(s,'talk',n!.id))break;
      openDialogue(s,p.id,n!.id);break;
    case 'decline_aid':text=p.name+' · '+n!.name+'\n지금은 약초를 건넬 수 없다고 전했다.';break;
    case 'gift':transferAsset(s,p.id,n!.id,'herbs',1);changeTrust(s,n!.id,4,p.id);text=narrate('gift',{actor:p.name,target:n!.name});break;
    case 'buy':n!.money+=q.fee;n!.herbs--;p.herbs++;text=narrate('buy',{target:n!.name});break;
    case 'work':{const wage=s.characterRules.difficulty==='easy'?120:s.characterRules.difficulty==='hard'?80:100;p.money+=wage;text=s.characterRules.contextual?'하루 동안 일하고 품삯 '+(wage/100)+'량을 받았다.'+(traitAmount(p,'work','money')?' 근면성실한 일손의 추가 품삯 '+traitAmount(p,'work','money')/100+'량을 더 받았다.':''):narrate('work');break;}break;
    case 'rest':healInjuries(s,p.id);if(p.profile)p.profile.fatigue=Math.max(0,p.profile.fatigue-30);p.hp=Math.min(100,p.hp+15);p.qi=p.maxQi;text=s.characterRules.contextual?'하루를 쉬며 몸과 기운을 추슬렀다. 숙박비 '+q.fee/100+'량을 냈다.':narrate('rest');break;
    case 'explore':p.herbs+=s.characterRules.contextual&&checkAttribute(s,p,'perception')>=8?2:1;text=s.characterRules.contextual&&checkAttribute(s,p,'perception')>=8?'작은 잎맥의 차이를 살펴 약초 두 묶음을 골랐다.':narrate('explore');break;
    case 'learn':p.martial[art!.id]=0;record(s,p,s.npcs[art!.teacher],'learn',narrate('learn',{target:s.npcs[art!.teacher].name,art:art!.name}));teaching(s,art!.teacher,p.id,art!.id,s.facts.at(-1)!.id);break;
    case 'train':
      record(s,p,undefined,'train',narrate('train',{art:art!.name}));
      if(options.scheduled){
        practice(s,p,art!.id,cmd.amount??1);
      }else advance(s,q.minutes,art!.id,undefined,p);
      if(p.alive&&!personal(s).activity&&p===controlled(s))personal(s).lastResult='수련을 마쳤다. 직접 익힌 무공의 숙련을 확인한다.';
      return '';
    case 'visit':{const location=personal(s).seen[target!]!.location!;advance(s,q.minutes,undefined,location,p);record(s,p,undefined,'visit',content.hubs.find(h=>h.id===location)!.name+'의 마지막으로 알려진 거처를 찾았다. 지금 만날 수 있는 인물을 살핀다.');return '';}
    case 'travel':{
      const children=s.family.links.filter(l=>l.kind==='guardian'&&l.from===p.id&&l.knownBy.includes(p.id)&&l.endedAt===undefined).map(l=>characterById(s,l.to)!).filter(c=>c.alive&&c.age<13&&c.location===p.location&&!travelling(s,c.id));
      if(options.scheduled)p.location=target as Hub;
      else advance(s,q.minutes,undefined,target as Hub,p);
      for(const child of children)if(p.alive)child.location=p.location;
      record(s,p,undefined,'travel',narrate('travel',{place:content.hubs.find(h=>h.id===target)!.name,fare:String(q.fee/100)})+(children.length?' 보호 중인 '+children.map(c=>c.name).join(', ')+'도 같은 여정을 마쳤다.':''));return '';}
    case 'breakthrough':{
      const outcome=p.realm===0?'success':classify(roll(s)+p.insight+Math.floor(p.martial.breathing/7)-15);
      if(outcome==='critical_success'||outcome==='success'){p.realm++;text=p.realm===1?'기운이 몸을 한 바퀴 돌아 삼류의 문턱을 넘었다.':'막혔던 기운이 트이며 이류에 들었다.'}
      else{if(outcome==='critical_failure')p.hp=Math.max(1,p.hp-15);text='돌파는 이루지 못했으나 몸의 한계를 알게 되었다.'}
      break;
    }
    case 'grow':text='성장의 시간이 흘렀다. 가족과 주변 인물도 자신의 삶을 이어갔다.';break;
    case 'wait':if(p===controlled(s))personal(s).lastResult=narrate('wait');break;
  }
  if(text)record(s,p,n,q.action,text);
  if(q.action==='talk'&&p===controlled(s))observeCampaignDialogue(s,n!.id);
  finish(q.minutes);
  return '';
}

function performBatch(s:State,cmd:Command){const actor=cmd.actorId??s.playerCharacterId,q=quote(s,actor,cmd.action,cmd.target,cmd.amount);if(q.reason)return q.reason;if(actor!==s.playerCharacterId)return '장기 생활 계획은 현재 조작 인물이 정합니다.';const days=cmd.amount!;
 for(let day=0;day<days;day++){const count=personal(s).claims.length,error=performAction(s,{...cmd,id:cmd.id+'-'+day,amount:undefined});if(error){if(!day)return error;personal(s).lastResult='활동 '+day+'일을 마친 뒤 남은 '+(days-day)+'일은 진행하지 못했다. '+error;return '';}
  processCampaign(s);processEncounters(s);observeEncounters(s,{...cmd,amount:undefined});processGoals(s);
  if(!controlled(s).alive)return '';
  const important=personal(s).claims.slice(count).some(c=>s.facts.some(f=>f.id===c.factId&&!['work','rest','train','birthday'].includes(f.kind)));
  if(s.stopOnNews&&important&&day+1<days){personal(s).activity={remaining:(days-day-1)*1440,martial:'',action:cmd.action as 'work'|'rest'};personal(s).lastResult='하루의 일을 마친 뒤 중요한 새 상황을 확인해 다음 날의 활동을 멈췄다.';return '';}
 }
 return '';
}
