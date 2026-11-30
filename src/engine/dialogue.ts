import {allCharacterVoices as characterVoices,type GreetingSituation} from './characterVoices';
import {allEncounters} from './encounterContent';
import {encounterOffer,performEncounter} from './encounters';
import {knows} from './bonds';
import {characterById} from './people';
import {controlled,personal} from './control';
import {publicText} from './publicText';
import type {State,Command} from './game';
import {allDialogueTopics as dialogueTopics,type DialogueCondition,type DialogueTopic} from './dialogueContent';
import {quote,performAction,type Offer} from './actions';
import {travelling} from './people';
import {getTrust,changeTrust,learnFact,recordWorldFact,informPlayer} from './effects';
import {beginStory,stories,bindRoles} from './correspondence';
import {campaignOffer} from './campaign';
const person=(s:State,id:string)=>characterById(s,id)!;
const known=knows;
function shared(s:State,id:string,kind?:string){return s.facts.filter(f=>(!kind||f.kind===kind)&&f.actorIds?.includes(id)&&f.actorIds.includes(s.playerCharacterId)&&known(s,id,f.id)&&known(s,s.playerCharacterId,f.id))}
export function dialogueMatches(s:State,id:string,c:DialogueCondition):boolean{
 const p=s.npcs[id];if(!p)return false;
 switch(c.op){case 'cast_available':{const t=allEncounters().find(t=>t.id===c.id);return !!t&&!!bindRoles(s,t.roles,0);}
  case 'scene_known':return s.eventSystem.encounters.episodes.some(i=>i.template===c.id&&(!c.role||i.bindings[c.role]===id)&&personal(s).claims.some(f=>f.factId===i.sign)&&s.eventSystem.knowledge.some(k=>k.owner===id&&k.factId===i.sign));
  case 'episode':return [...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes].some(i=>i.template===c.id&&(!c.statuses||c.statuses.includes(i.status))&&!!i.result&&personal(s).claims.some(f=>f.factId===i.result)&&s.eventSystem.knowledge.some(k=>k.owner===id&&k.factId===i.result));
  case 'affiliation':return p.affiliation.includes(c.includes);
  case 'profession':return p.profession.includes(c.includes);
  case 'value':return !!p.profile?.values.some(v=>v===c.value);
  case 'personality':return (p.profile?.personality[c.axis]??0)>=c.minimum;
  case 'goal':return p.profile?.shortGoal===c.value;
  case 'knows':return s.facts.some(f=>f.kind===c.kind&&known(s,id,f.id));
  case 'shared':return shared(s,id,c.kind).length>0;
  case 'trust':return getTrust(s,id,s.playerCharacterId)>=c.minimum;
  case 'hurt':return p.hp<70;
  case 'busy':return !!s.autonomy?.schedules[id]?.task;
  case 'reunion':return s.dialogue.encounters['player>'+id]!==undefined&&s.now-s.dialogue.encounters['player>'+id]>=1440;
  case 'campaign':return !!s.campaign&&personal(s).claims.some(c=>c.factId===s.campaign?.clues.origin);
  case 'helped':return shared(s,id).some(f=>['gift','help','care','aid'].includes(f.kind));
  case 'conflict':return getTrust(s,id,s.playerCharacterId)<25||shared(s,id).some(f=>['hostile','threaten','deceive'].includes(f.kind));
 }
}
function allowed(s:State,id:string,t:DialogueTopic){return (!t.speaker||t.speaker===id)&&t.when.every(c=>dialogueMatches(s,id,c))}
export function dialogueUnavailable(s:State){
 const d=s.dialogue.session;if(!d)return '대화 중이 아닙니다.';
 const p=s.npcs[d.speaker];
 if(!controlled(s).alive||controlled(s).hp<=0||!p?.alive||p.hp<=0)return '상대와 더는 대화할 수 없습니다.';
 if(p.location!==d.location||controlled(s).location!==d.location||travelling(s,p.id))return '상대가 자리를 떠나 대화를 마쳤습니다.';
 if(s.now-d.openedAt>=1440||personal(s).activity)return '시간이 흘러 대화를 마쳤습니다.';
 const task=s.autonomy?.schedules[p.id]?.task;
 if(task&&task.started>=d.openedAt)return '상대가 다른 일정을 시작해 대화를 마쳤습니다.';
 if(getTrust(s,p.id,s.playerCharacterId)<12)return '상대가 지금은 대화를 원하지 않습니다.';
 return d.closed??'';
}
export function reconcileDialogue(s:State){if(s.dialogue.session&&!s.dialogue.session.closed){const reason=dialogueUnavailable(s);if(reason)s.dialogue.session.closed=reason}}
function render(s:State,id:string,text:string){const p=s.npcs[id];return text.replace(/\{(profession|value|affiliation)\}/g,(_,k)=>k==='profession'?p.profession:k==='affiliation'?p.affiliation:p.profile?.values[0]??'생존')}
function speech(s:State,id:string,t:DialogueTopic,node:string){
 const n=t.nodes.find(n=>n.id===node)!,line=render(s,id,n.variants.find(v=>v.when.every(c=>dialogueMatches(s,id,c)))?.text??n.text);
 const memory=shared(s,id).filter(f=>['gift','aid','hostile','threaten','deceive','learn','spar'].includes(f.kind)).at(-1);
 const hint=memory?({learn:'함께 나눈 배움',spar:'지난 겨룸',gift:'직접 건넨 약초',aid:'주고받은 도움',hostile:'지난 무력 충돌',threaten:'남아 있는 위협',deceive:'드러난 기만'} as Record<string,string>)[memory.kind]:null;return line+(memory?'\n둘이 기억하는 일 · '+hint:'');
}
function receipt(s:State,id:string,topic:string,choice:string,actor=s.playerCharacterId){return s.dialogue.receipts.find(r=>r.actor===actor&&r.speaker===id&&r.topic===topic&&r.choice===choice)}
function remember(s:State,speaker:string,topic:string,choice:string,text:string,outcome?:State['facts'][number]['outcome']){
 const f=recordWorldFact(s,{kind:'dialogue',text,actorIds:[s.playerCharacterId,speaker],...(outcome?{outcome}:{})});
 learnFact(s,speaker,f.id,text);learnFact(s,s.playerCharacterId,f.id,text);informPlayer(s,f.id,text);
 s.dialogue.receipts.push({actor:s.playerCharacterId,speaker,topic,choice,at:s.now,factId:f.id});return f;
}
/** Read-only voice selection: shared help is usable only after both people actually know it. */
export function greetingLine(s:State,actorId:string,speaker:string,last=s.dialogue.encounters[actorId+'>'+speaker]){
 const p=person(s,speaker),helped=s.facts.some(f=>['gift','help','care','aid'].includes(f.kind)&&f.actorIds?.includes(actorId)&&f.actorIds.includes(speaker)&&known(s,actorId,f.id)&&known(s,speaker,f.id));
 const situation:GreetingSituation=getTrust(s,speaker,actorId)<25?'conflict':p.hp<70?'hurt':s.autonomy?.schedules[speaker]?.task?'busy':helped?'helped':last===undefined?'first':s.now-last>=1440?'reunion':'return';
 const fallback:Record<GreetingSituation,string>={conflict:'“지난 말을 없던 일로 하지는 맙시다. 짧게라면 듣겠어요.”',hurt:'“몸이 따라 주질 않네요. 오늘은 긴 이야기는 어렵겠어요.”',busy:'“하던 일이 있어요. 잠깐이면 괜찮습니다.”',helped:'“그때 도운 일은 기억하고 있어요. 오늘은 무슨 이야기인가요?”',first:'“어떤 일로 말을 거셨나요?”',reunion:'“다시 만났군요. 그동안 어떻게 지냈나요?”',return:'“조금 전 이야기 말고, 더 묻고 싶은 게 있나요?”'};
 return characterVoices[speaker]?.[situation]??fallback[situation];
}
// Both player and autonomous talk use contextual greetings. Only the player owns a UI session.
export function openDialogue(s:State,actorId:string,speaker:string){
 const p=person(s,speaker),a=person(s,actorId),key=actorId+'>'+speaker;
 const last=s.dialogue.encounters[key],fresh=last===undefined||s.now-last>=1440;
 const text=greetingLine(s,actorId,speaker,last);
 // First contact grants a single point; repeat greetings never farm trust, even after waiting.
 if(last===undefined)changeTrust(s,speaker,1,actorId);
 s.dialogue.encounters[key]=s.now;
 if(actorId===s.playerCharacterId){
  s.dialogue.session={id:'conversation-'+s.nextId++,speaker,location:p.location,openedAt:s.now,topic:null,node:null,speech:text,result:'',closed:null};
  if(fresh)remember(s,speaker,'greeting','visit_'+s.now,p.name+'\n'+text);
  else personal(s).lastResult=p.name+'\n'+text;
 }else{
  const f=recordWorldFact(s,{kind:'talk',text:a.name+' · '+p.name+'\n'+text,actorIds:[actorId,speaker]});
  learnFact(s,actorId,f.id,f.text);learnFact(s,speaker,f.id,f.text);if(speaker===s.playerCharacterId)informPlayer(s,f.id,f.text,'직접 경험');
 }
}
function contextChoice(s:State,t:DialogueTopic,node:string,id:string){return t.nodes.find(n=>n.id===node)?.choices.find(c=>c.id===id)}
function shareCandidate(s:State,id:string,kind?:string){return s.facts.find(f=>(!kind||kind===f.kind)&&known(s,id,f.id)&&!known(s,s.playerCharacterId,f.id)&&!['dialogue','campaign_cause'].includes(f.kind))}
function choiceReason(s:State,id:string,t:DialogueTopic,node:string,cid:string){
 const c=contextChoice(s,t,node,cid);if(!c)return '선택할 수 없는 응답입니다.';
 if(receipt(s,id,t.id,node+'_'+cid)&&!c.effects.some(e=>e.op==='share'&&shareCandidate(s,id,e.kind)))return '이미 나눈 응답입니다.';
 for(const e of c.effects){
  if(e.op==='scene'){const q=encounterOffer(s,'discover:'+e.id);if(q.reason)return q.reason;}
  if(e.op==='story'){
   const st=stories.find(t=>t.id===e.id);if(!st)return '지금은 이어갈 사연이 없습니다.';
   if(s.eventSystem.runs.some(r=>r.story===st.id&&(!st.autonomous||r.bindings.author===id)))return '이미 시작한 사연입니다.';
   if(!bindRoles(s,st.roles,0,st.autonomous?id:undefined))return '전달할 상대나 물품을 지금 확보할 수 없습니다.';
   if(getTrust(s,id,s.playerCharacterId)<25)return '상대가 지금 그 부탁에 동의하지 않습니다.';
  }
 }
 return '';
}
export function dialogueOffer(s:State,target?:string):Offer{
 const q:Offer={action:'dialogue',target,label:'대화',minutes:15,fee:0,reason:dialogueUnavailable(s),detail:''};
 if(target==='end'){q.label='대화 종료';q.minutes=0;q.reason=s.dialogue.session?'':'대화 중이 아닙니다.';return q}
 if(q.reason)return q;
 const d=s.dialogue.session!;
 if(target==='topics'){q.label='다른 화제';q.minutes=0;return q}
 if(target?.startsWith('topic:')){
  const t=dialogueTopics.find(t=>t.id===target.slice(6)&&allowed(s,d.speaker,t));
  if(!t)q.reason='지금 나눌 수 없는 화제입니다.';else{q.label=t.label;q.minutes=receipt(s,d.speaker,t.id,'read')?0:15}
  return q;
 }
 const t=dialogueTopics.find(t=>t.id===d.topic&&allowed(s,d.speaker,t));
 const c=t&&contextChoice(s,t,d.node??'',target??'');
 if(!t||!c)q.reason='현재 화제의 응답을 선택하세요.';
 else{q.label=c.label;q.reason=choiceReason(s,d.speaker,t,d.node!,c.id);q.detail=c.intent+' · '+approachNames[c.approach];if(!['question','decline','end'].includes(c.approach))q.minutes=60}
 return q;
}
const approachNames={question:'질문',persuade:'설득',negotiate:'협상',deceive:'기만',threaten:'위협',rebut:'반론',decline:'거절',end:'종료'};
export function performDialogue(s:State,cmd:Command):string{
 const q=dialogueOffer(s,cmd.target);if(q.reason)return q.reason;
 const d=s.dialogue.session!,id=d.speaker;
 if(cmd.target==='end'){d.closed='대화를 마쳤습니다.';personal(s).lastResult=s.npcs[id].name+'에게 인사를 건네고 대화를 마쳤다.';return ''}
 if(cmd.target==='topics'){d.topic=null;d.node=null;d.speech='“다음에는 어떤 이야기를 나눌까요?”';d.result='';return ''}
 if(cmd.target!.startsWith('topic:')){
  const t=dialogueTopics.find(t=>t.id===cmd.target!.slice(6))!;
  d.topic=t.id;d.node=t.nodes[0].choices.find(c=>c.next&&receipt(s,id,t.id,t.nodes[0].id+'_'+c.id))?.next??t.nodes[0].id;d.speech=speech(s,id,t,d.node);d.result='';
  const f=receipt(s,id,t.id,'read');
  if(!f){const read=remember(s,id,t.id,'read',s.npcs[id].name+' · '+t.label+'\n'+d.speech);for(const effect of t.onOpen){const target='discover:'+effect.id;if(!encounterOffer(s,target).reason){performEncounter(s,{...cmd,action:'encounter',target});const i=s.eventSystem.encounters.episodes.find(i=>i.template===effect.id)!;i.source=read.id;const sign=s.facts.find(f=>f.id===i.sign)!;sign.causeIds=[...new Set([...(sign.causeIds??[]),read.id])];}}}else personal(s).lastResult=s.npcs[id].name+'\n'+d.speech;
  return '';
 }
 const t=dialogueTopics.find(t=>t.id===d.topic)!,node=d.node!,c=contextChoice(s,t,node,cmd.target!)!;
 let outcome:State['facts'][number]['outcome'],result=c.reply;
 const action=({persuade:'persuade',negotiate:'persuade',deceive:'deceive',threaten:'threaten',rebut:'persuade'} as Partial<Record<typeof c.approach,string>>)[c.approach];
 if(action){
  const error=performAction(s,{...cmd,action,target:id},{scheduled:true});if(error)return error;
  const f=s.facts.at(-1)!;outcome=f.outcome;
  const label=outcome?({critical_success:'대성공',success:'성공',partial:'부분 성공',failure:'실패',critical_failure:'대실패'}[outcome]):'거절';
  const check=f.check?`D20 ${f.check.die} + 내 공개 보정 ${f.check.modifier} · ${label} · 상대 판단은 비공개\n`:label+'\n';
  result=check+f.text+'\n'+(outcome==='partial'?'말의 일부만 받아들였다. 당장 부탁에 동의한 것은 아니다.':outcome==='success'||outcome==='critical_success'?'관점은 전해졌다. 상대의 선택은 여전히 상대의 몫이다.':'말은 받아들여지지 않았다. 다른 화제로 돌아가거나 대화를 마칠 수 있다.');
 }
 const newsEffect=c.effects.find(e=>e.op==='share');
 const news=newsEffect?.op==='share'?shareCandidate(s,id,newsEffect.kind):undefined;
 const f=remember(s,id,t.id,node+'_'+c.id+(news?'_'+news.id:''),s.npcs[id].name+'\n'+result,outcome);
 const consent=!action||outcome==='success'||outcome==='critical_success';
 if(consent)for(const e of c.effects){
  if(e.op==='trust')changeTrust(s,id,e.amount,s.playerCharacterId);
  if(e.op==='share'){
   const news=shareCandidate(s,id,e.kind);
   if(news){informPlayer(s,news.id,news.text,s.npcs[id].name+'의 증언');learnFact(s,s.playerCharacterId,news.id,news.text,'received');result+='\n새로 들은 소식 · '+news.text}
   else result+='\n지금 새로 전할 수 있는 소식은 없었다.';
  }
  if(e.op==='story'){
   const st=stories.find(t=>t.id===e.id)!;
   if(beginStory(s,e.id,{...(st.autonomous?{initiator:id,context:'dialogue' as const}:{}),causes:[f.id]}))result+='\n'+personal(s).lastResult;
   else result+='\n사정이 달라져 전달을 시작하지 못했다.';
  }
  if(e.op==='scene'){const error=performEncounter(s,{...cmd,action:'encounter',target:'discover:'+e.id});if(error)return error;result+='\n현재의 사정과 남은 기한을 확인했다. 맡지 않거나 다른 일을 먼저 해도 된다.';}
  if(e.op==='opportunity'){
   const offer=quote(s,s.playerCharacterId,e.action,e.target??id);result+='\n'+(offer.reason||offer.label+' · 조건을 확인했다. 실제 실행에는 별도의 시간과 비용이 든다.');
  }
  if(e.op==='campaign')result+='\n'+(s.request==='open'&&personal(s).claims.some(c=>s.facts.some(f=>f.id===c.factId&&f.kind==='request'))?'이미 전해 받은 당소연의 부탁에 응답할 수 있다.':'지금 전해 받은 부탁은 없다. 이야기를 더 나누거나 자유 행동으로 돌아갈 수 있다.');
 }
 d.result=result;
 if(c.next){d.node=c.next;d.speech=speech(s,id,t,c.next)}
 else if(c.approach==='end'||c.approach==='decline'){d.topic=null;d.node=null;d.speech='“다른 이야기가 있으면 듣지요.”'}
 personal(s).lastResult=s.npcs[id].name+'\n'+result;
 return '';
}
export function selectDialogue(s:State){
 const d=s.dialogue.session;if(!d||d.closed)return null;
 const invalid=dialogueUnavailable(s);
 if(invalid)return {speaker:s.npcs[d.speaker]?.name??'대화 상대',speech:invalid,result:'',topics:[],options:[dialogueOffer(s,'end')],opportunities:[],closed:true,history:[]};
 const t=dialogueTopics.find(t=>t.id===d.topic&&allowed(s,d.speaker,t));
 const choices=t?.nodes.find(n=>n.id===d.node)?.choices??[];
 const opportunities=choices.filter(c=>receipt(s,d.speaker,t!.id,d.node+'_'+c.id)).flatMap(c=>c.effects.flatMap(e=>e.op==='opportunity'?[quote(s,s.playerCharacterId,e.action,e.target??d.speaker)]:[]));
 // Campaign access is the original fact-gated graph, never a second copy of campaign truth.
 if(dialogueMatches(s,d.speaker,{op:'campaign'})){const q=campaignOffer(s,'inquire');if(!q.reason)opportunities.push(q)}
 return {speaker:s.npcs[d.speaker].name,speech:publicText(d.speech),result:publicText(d.result),closed:false,
  topics:t?[]:dialogueTopics.filter(t=>allowed(s,d.speaker,t)).map(t=>({...dialogueOffer(s,'topic:'+t.id),read:!!receipt(s,d.speaker,t.id,'read')})),
  options:[...choices.map(c=>dialogueOffer(s,c.id)),...(t?[dialogueOffer(s,'topics')]:[]),dialogueOffer(s,'end')],opportunities,
  history:s.dialogue.receipts.filter(r=>r.speaker===d.speaker&&r.actor===s.playerCharacterId&&r.at<d.openedAt).slice(-4).map(r=>personal(s).claims.find(c=>c.factId===r.factId)?.text).filter((t):t is string=>!!t).map(publicText)};
}
