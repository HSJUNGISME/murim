import {z} from 'zod';
import raw from '../data/chapter_01.json';
import chapterTwo from '../data/chapter_02.json';
import {g3CanStartRain,startRain} from './g3';
import type {Command,State} from './game';
import {controlled,personal} from './control';
import {recordWorldFact,learnFact,informPlayer} from './effects';
import {quote,type Offer} from './actions';
import {advance} from './time';
import {activeCombat} from './martial';
import {travelling} from './people';
import {selectExcursions} from './excursions';
import {encounterOpportunities} from './encounters';
import {storyRoutes,type StoryState} from './storySchema';
const DAY=1440;
const paragraph=z.object({title:z.string(),text:z.string()}).strict();
const chapterSchema=z.object({id:z.enum(['sichuan_01','sichuan_02']),title:z.string(),status:z.literal('DRAFT'),boundaries:z.array(z.number().int().positive()).length(7),prologues:z.object({commoner:paragraph,aspirant:paragraph,birth:paragraph,legacy:paragraph}),routes:z.array(z.object({id:z.enum(storyRoutes),label:z.string(),text:z.string()})),turns:z.array(paragraph).length(7)}).strict().superRefine((d,ctx)=>{if(d.boundaries.some((n,i)=>i>0&&n<=d.boundaries[i-1])||d.routes.length!==4||new Set(d.routes.map(r=>r.id)).size!==4)ctx.addIssue({code:'custom',message:'장 편성 참조 오류'})});
export const chapterContent=chapterSchema.parse(raw);
export const chapters={sichuan_01:chapterContent,sichuan_02:chapterSchema.parse(chapterTwo)};
const chapterFor=(s:State)=>chapters[s.story?.chapter??'sichuan_01'];
export function storyUntil(s:State){const d=s.story;return d?.phase==='development'?d.anchor+chapterFor(s).boundaries[d.window]*DAY:null}
export function nextStoryBoundary(s:State){if(!controlled(s)?.alive)return Infinity;const until=storyUntil(s);return until!==null&&until>s.now?until:Infinity}
export function storyResumeReason(s:State){return s.story&&s.story.phase!=='prologue'&&!['development','aftermath'].includes(s.story.phase)?'먼저 현재 이야기의 판단을 마쳐야 활동을 이어갈 수 있습니다.':''}
/** Quote-only boundary: no clock, randomness, world facts or hidden information are changed. */
export function storyActionReason(s:State,actor:string,action:string,minutes:number){
 const d=s.story;if(!d||actor!==s.playerCharacterId||d.phase==='prologue'||d.phase==='aftermath'||!minutes||action==='exchange')return '';
 const until=storyUntil(s);
 if(until!==null){if(action==='train')return '';return s.now+minutes>until?'남은 육성 기간을 넘는 활동입니다. 더 짧은 활동을 고르거나 이야기의 다음 시각을 맞이하세요.':''}
 return ['folio','train','work','rest','grow','travel','visit','explore','wait','learn','breakthrough','character','wuxia','trial'].includes(action)?'현재 이야기의 판단을 마친 뒤 육성 기간에서 진행할 수 있습니다.':'';
}
function emit(s:State,kind:string,text:string,causes:string[]=[]){const f=recordWorldFact(s,{kind,text,actorIds:[s.playerCharacterId],causeIds:[...new Set(causes)]});learnFact(s,s.playerCharacterId,f.id,text);informPlayer(s,f.id,text);return f.id}
export function initializeDirector(s:State){
 if(s.story||!controlled(s).alive)return;
 const source=personal(s).claims.find(c=>s.facts.some(f=>f.id===c.factId&&f.kind==='start'));
 const entry=emit(s,'story_entry','사천에서 살아갈 한 사람의 이야기를 지금의 삶에서 시작한다. 지난 기록과 타인의 선택은 그대로 남는다.',source?[source.factId]:[]);
 s.story={version:1,chapter:'sichuan_01',owner:s.playerCharacterId,enteredAt:s.now,anchor:s.now,phase:'prologue',window:0,entry,choices:[]};
}
export function reconcileStory(s:State){const d=s.story,until=storyUntil(s);if(!d||!controlled(s).alive||until===null||s.now<until)return;
 d.phase='story';emit(s,'story_boundary',chapterFor(s).turns[d.window].title+' · 육성 기간의 경계에 도착했다. 지나간 시간과 실제로 알게 된 일에서 다음 판단을 시작한다.',[d.entry,...d.choices.slice(-1).map(c=>c.factId)]);
}
export function storyError(s:State){const d=s.story;if(!d)return '';if(d.owner!==s.playerCharacterId||!controlled(s)||s.playerCharacterId!=='player'&&!s.lives[s.playerCharacterId])return '이야기 인물 참조 오류';const fs=new Map(s.facts.map(f=>[f.id,f])),known=new Set(personal(s).claims.map(c=>c.factId));
 if(d.owner!==s.playerCharacterId||d.enteredAt>s.now||d.anchor>s.now||fs.get(d.entry)?.kind!=='story_entry'||!known.has(d.entry)||fs.get(d.entry)?.at!==d.enteredAt)return '이야기 진입 참조 오류';
 if(new Set(d.choices.map(c=>c.beat)).size!==d.choices.length||d.choices.some(c=>!known.has(c.factId)||fs.get(c.factId)?.kind!=='story_choice'||!fs.get(c.factId)?.actorIds?.includes(d.owner)))return '이야기 선택 참조 오류';
 if(d.phase==='prologue'&&d.choices.length||d.phase!=='prologue'&&!d.choices.some(c=>c.beat==='prologue')||d.choices.some(c=>c.beat==='prologue'?!storyRoutes.includes(c.choice as typeof storyRoutes[number]):c.choice!=='development'))return '이야기 진행 순서 오류';
 if(d.phase==='development'&&(controlled(s).alive&&storyUntil(s)!<s.now||!d.choices.some(c=>c.beat==='prologue')))return '육성 기간 참조 오류';
 if(d.conclusion&&(!known.has(d.conclusion)||fs.get(d.conclusion)?.kind!=='story_conclusion'||!fs.get(d.conclusion)?.actorIds?.includes(d.owner))||['conclusion','aftermath'].includes(d.phase)&&!d.conclusion)return '장의 결과 참조 오류';
 if(d.chapter==='sichuan_02'&&(!s.g3?.rain||!d.history?.some(h=>h.chapter==='sichuan_01'))||new Set(d.history?.map(h=>h.chapter)).size!==(d.history?.length??0)||d.history?.some(h=>fs.get(h.entry)?.kind!=='story_entry'||!known.has(h.entry)||!known.has(h.conclusion)||fs.get(h.conclusion)?.kind!=='story_conclusion'||h.at>s.now))return '이전 장 참조 오류';
 return '';
}
function route(s:State){return chapterContent.routes.find(r=>r.id===s.story?.choices.find(c=>c.beat==='prologue')?.choice)}
function knownFacts(s:State,from:number){const known=new Map(personal(s).claims.map(c=>[c.factId,c]));return s.facts.filter(f=>f.at>=from&&known.has(f.id)).map(f=>({...f,text:known.get(f.id)!.text}))}
/** Physical texture comes from the controlled person's public condition, never from invented wounds. */
export function storyBody(s:State){const p=controlled(s);if(!p.alive||p.hp<=0)return '';
 const lines:string[]=[];
 if(p.hp<30)lines.push('몸을 가누는 데도 힘이 든다. 다음 일을 고르기 전에 지금의 몸 상태를 살필 필요가 있다.');
 else if(p.hp<70)lines.push('몸이 평소처럼 따라주지 않는다. 마음먹은 일과 지금 감당할 수 있는 품을 견주어 본다.');
 if((p.profile?.fatigue??0)>=60)lines.push('피로가 쌓여 숨을 고르게 하는 데 시간이 든다.');
 if(Object.keys(p.martial).length&&p.maxQi>0&&p.qi===0)lines.push('운기에 보탤 내공이 남지 않았다. 익힌 동작의 이름만으로 그 빈자리를 채울 수는 없다.');
 return lines.join(' ');
}
export function storySummary(s:State,from=s.story?.enteredAt??s.now){
 const fs=knownFacts(s,from),p=controlled(s),own=fs.filter(f=>f.actorIds?.includes(p.id)),selected=own.filter(f=>!f.kind.startsWith('story_')&&!['work','rest','wait','train','dialogue','character_background','character_discovery'].includes(f.kind));
 const growth=Object.keys(p.martial).length?'지금 실제로 익힌 무학 '+Object.keys(p.martial).length+'종. 남의 재능이나 앞날을 물려받은 것은 아니다.':'아직 익힌 무학은 없다. 생업과 인연도 이번 삶의 경험이다.';
 const relationships=own.filter(f=>['gift','help','care','aid','spar','lesson','learn'].includes(f.kind)||f.kind.startsWith('social_'));
 return {growth,choices:selected.slice(-4).map(f=>({id:f.id,text:f.text,at:f.at})),relationships:relationships.slice(-3).map(f=>({id:f.id,text:f.text})),news:fs.filter(f=>!f.actorIds?.includes(p.id)&&!f.kind.startsWith('story_')).slice(-3).map(f=>({id:f.id,text:f.text})),days:Math.floor((s.now-from)/DAY)};
}
function consequence(s:State){
 if(s.story?.chapter==='sichuan_02'){const rain=s.g3?.rain,known=rain?.result?personal(s).claims.find(c=>c.factId===rain.result):undefined;return known?.text??'공급의 집계는 당사자의 기록에 남아 있다. 직접 확인하지 않은 결말은 빈칸으로 두고, 지금의 삶을 계속할 수 있다.'}
 const fs=knownFacts(s,s.story!.enteredAt),p=controlled(s),r=route(s),helped=fs.some(f=>f.actorIds?.includes(p.id)&&['care','help','gift'].includes(f.kind)&&(!f.outcome||['success','critical_success','partial'].includes(f.outcome)))||s.eventSystem.encounters.episodes.some(i=>i.owner===p.id&&i.result&&fs.some(f=>f.id===i.result)&&i.done.includes('support')),journey=fs.some(f=>f.actorIds?.includes(p.id)&&f.kind.startsWith('visit_'));
 const mentor=s.social.proposals.some(p=>p.kind==='mentor'&&p.status==='accepted'&&p.from===s.playerCharacterId);
 const medicine=r?.id==='medicine'?(helped?'처방이나 짐의 일부를 실제로 맡은 경험이 남았다. 누군가의 진로를 산 것은 아니다.':'도울 뜻과 실제로 보탠 몫은 같지 않았다. 약속을 더하지 않은 선택도 이번 장에 남는다.'):
 r?.id==='martial'?(Object.keys(p.martial).length?'배운 동작을 몸에 남겼다. '+(mentor?'실제 동의로 맺은 사사의 약속도 이어진다.':'배움을 받았다고 정식 사제 관계까지 저절로 성립하지는 않는다.'):'무학을 향했던 뜻은 아직 몸에 익힌 기술이 되지 않았다. 다른 사람에게 답을 맡기지 않고 다음 배움을 고를 수 있다.'):
 r?.id==='wander'?(journey?'직접 걸은 길이 들었던 말과 구분되어 남았다. 비급이나 기연이 약속되어 있던 길은 아니었다.':'들은 이야기는 아직 직접 본 풍경이 아니다. 남겨 둔 호기심도 내 삶의 다음 가능성이다.'):'이번 장부를 맡지 않은 동안에도 내 생계와 타인의 기한은 흘렀다. 참여하지 않은 일의 공을 내 기록에 보태지는 않는다.';
 const c=s.campaign,publicResult=c?.resultFact&&personal(s).claims.find(f=>f.factId===c.resultFact);
 return medicine+(publicResult?'\n직접 확인한 운송 기록 · '+publicResult.text:'\n운송의 결말을 직접 알지 못한다면 빈칸으로 남겨 둔다.');
}
export function directorOffer(s:State,target:string):Offer{const d=s.story,p=controlled(s),q:Offer={action:'director',target,label:'이야기를 잇는다',minutes:0,fee:0,reason:'',detail:'현재 삶과 실제 기록에서 다음 판단으로 이어진다.'};
 if(!p.alive){q.reason='이 생애는 끝났습니다. 기록을 읽거나 새로운 생애를 시작할 수 있습니다.';return q}
 if(target==='enter'){q.label='지금의 삶에서 제1장을 시작한다';if(d)q.reason='이미 이 삶의 장에 들어왔습니다.';else if(personal(s).activity)q.reason='진행하던 활동을 먼저 재개하거나 마쳐 주세요.';return q}
 if(!d){q.reason='먼저 이야기의 진입을 선택해 주세요.';return q}
 if(target==='nextchapter'){q.label='제2장 · 비가 그친 뒤로 이어간다';if(!s.g3||d.chapter!=='sichuan_01'||!['conclusion','aftermath'].includes(d.phase))q.reason='제1장의 실제 기록이 필요합니다.';else if(activeCombat(s,p.id)||s.dialogue.session&&!s.dialogue.session.closed||s.g3.scene)q.reason='현재 대화나 공방을 마친 뒤 다음 장으로 이어갈 수 있습니다.';else q.reason=g3CanStartRain(s);return q}
 const r=chapterContent.routes.find(r=>target==='choose:'+r.id);
 if(r){q.label=r.label;if(d.phase!=='prologue'||p.age<13)q.reason='지금은 이 판단을 고를 때가 아닙니다.';return q}
 if(target==='develop'){q.label=d.choices.some(c=>c.beat==='window:'+d.window)?'다음 육성 기간을 연다':'뜻을 정하고 육성 기간을 연다';if(d.phase!=='story')q.reason='현재 이야기의 판단에서 선택할 수 있습니다.';if(d.window===6&&s.now>=d.anchor+chapterFor(s).boundaries[6]*DAY)q.reason='이 장의 마지막 결과를 기록할 때입니다.';if(s.dialogue.session&&!s.dialogue.session.closed||activeCombat(s,p.id))q.reason='현재 대화나 공방을 먼저 마쳐 주세요.';return q}
 if(target==='wait'){q.label='남은 시간을 정리하고 다음 이야기를 맞는다';q.minutes=Math.max(0,(storyUntil(s)??s.now)-s.now);q.detail='기존 세계의 시간이 흐릅니다. 대기로 품삯이나 수련 보상을 받지는 않습니다.';if(d.phase!=='development'||personal(s).activity)q.reason='멈춘 활동을 마무리하거나 현재 이야기로 돌아가 주세요.';return q}
 if(target==='conclude'){q.label='이번 장의 선택과 결과를 기록한다';if(d.phase!=='story'||d.window!==6)q.reason='장의 마지막 판단에서 기록할 수 있습니다.';if(activeCombat(s,p.id)||s.dialogue.session&&!s.dialogue.session.closed)q.reason='현재 공방이나 대화를 마친 뒤 기록할 수 있습니다.';return q}
 if(target==='continue'){q.label='이 장의 남은 사연과 활동을 이어간다';if(d.phase!=='conclusion')q.reason='이미 장을 정리했거나 아직 결과를 남기지 않았습니다.';q.detail=s.g3?'현재 장의 기록을 남기고 자유 활동을 이어갑니다. 다음 장은 별도로 선택할 수 있습니다.':'제2장은 아직 이 저장에서 활성화되지 않았습니다. 현재 사연과 기존 활동을 계속할 수 있습니다.';return q}
 q.reason='지원하지 않는 이야기 선택입니다.';return q;
}
export function performDirector(s:State,cmd:Command){const target=cmd.target??'',q=directorOffer(s,target);if(q.reason)return q.reason;
 if(target==='enter'){initializeDirector(s);return ''}
 const d=s.story!;
 if(target.startsWith('choose:')){const r=chapterContent.routes.find(r=>'choose:'+r.id===target)!;const id=emit(s,'story_choice',r.label+'\n'+r.text,[d.entry]);d.choices.push({beat:'prologue',choice:r.id,factId:id});d.anchor=s.campaign&&s.playerCharacterId==='player'&&s.campaign.deadline>s.now?s.campaign.started:s.now;d.phase='story';return ''}
 if(target==='wait'){advance(s,q.minutes);return ''}
 if(target==='develop'){
  const entered=d.choices.some(c=>c.beat==='window:'+d.window);
  if(entered)d.window=Math.min(6,d.window+1);
  while(d.window<6&&d.anchor+chapterFor(s).boundaries[d.window]*DAY<=s.now)d.window++;
  if(d.anchor+chapterFor(s).boundaries[d.window]*DAY<=s.now){personal(s).lastResult='현재 시각에서는 이 장의 마지막 판단을 정리할 수 있다.';return ''}
  const beat=('window:'+d.window) as StoryState['choices'][number]['beat'];if(!d.choices.some(c=>c.beat===beat)){const id=emit(s,'story_choice','다음 판단까지의 시간을 열었다. 수련과 인연, 생계와 다른 길을 실제 조건 안에서 선택할 수 있다.',[d.entry,...d.choices.slice(-1).map(c=>c.factId)]);d.choices.push({beat,choice:'development',factId:id})}d.phase='development';return '';
 }
 if(target==='conclude'){d.conclusion=emit(s,'story_conclusion',(d.chapter==='sichuan_01'?'제1장 · ':'제2장 · ')+chapterFor(s).title+'\n'+consequence(s),[d.entry,...d.choices.map(c=>c.factId),...storySummary(s).choices.map(f=>f.id)]);d.phase='conclusion';return ''}
 if(target==='nextchapter'){const entry=emit(s,'story_entry','제2장 · 비가 그친 뒤. 이전 장의 실제 기록을 지닌 채 새로운 열흘의 판단으로 들어간다.',[d.conclusion!]);const history=[...(d.history??[]),{chapter:d.chapter,entry:d.entry,conclusion:d.conclusion!,at:s.now}];s.story={version:1,chapter:'sichuan_02',owner:d.owner,enteredAt:s.now,anchor:s.now,phase:'story',window:0,entry,choices:[{beat:'prologue',choice:d.choices.find(c=>c.beat==='prologue')!.choice,factId:emit(s,'story_choice','이전 삶에서 고른 관심을 지닌 채 지금 가능한 일을 고른다.',[entry])}],history};startRain(s);return ''}
 if(target==='continue'){d.phase='aftermath';personal(s).lastResult='이 장의 기록은 남았다. 현재의 사연과 사람들 곁에서 삶을 이어간다.';return ''}
 return '지원하지 않는 이야기 선택입니다.';
}
export function selectStoryDirector(s:State){const d=s.story,p=controlled(s);if(!d)return {mode:'entry' as const,offer:directorOffer(s,'enter')};
 const place=p.location,chapter=chapterFor(s),opening=chapter.prologues[d.enteredAt>0||s.playerCharacterId!=='player'||place!==(s.scenario==='aspirant'?'qingcheng':'chengdu')||s.scenario==='birth'&&p.age>=13||s.scenario==='commoner'&&!s.campaign?'legacy':s.scenario];
 const inCombat=!!activeCombat(s,p.id),mode:StoryState['phase']|'ended'|'combat'=!p.alive?'ended':inCombat?'combat':d.phase;
 const r=route(s),until=storyUntil(s),remaining=until===null?null:Math.max(0,until-s.now),turn=chapter.turns[d.window];
 const participants=Object.values(s.npcs).filter(n=>n.alive&&n.hp>0&&n.location===place&&!travelling(s,n.id)&&['han_seok','tang_soyeon','qing_mu','jin_mugyeol','seo_yeon','yu_jin','baek_seol','hong_mae','tang_munhyeok','yun_sobaek','jang_sebok'].includes(n.id)).map(n=>({id:n.id,name:n.name}));
 const first=d.chapter==='sichuan_01'&&!d.choices.some(c=>c.beat.startsWith('window:'));
 const summary=storySummary(s,d.phase==='development'&&d.window?d.anchor+chapter.boundaries[d.window-1]*DAY:d.enteredAt);
 const options=d.phase==='prologue'&&p.age>=13?chapter.routes.map(r=>directorOffer(s,'choose:'+r.id)):d.phase==='story'?[directorOffer(s,d.window===6&&s.now>=d.anchor+chapter.boundaries[6]*DAY?'conclude':'develop')]:d.phase==='development'?[directorOffer(s,'wait')]:d.phase==='conclusion'?[directorOffer(s,'continue')]:[];
 if(s.g3&&d.chapter==='sichuan_01'&&['conclusion','aftermath'].includes(d.phase))options.push(directorOffer(s,'nextchapter'));
 const preferred=r?.id==='martial'?'qing_mu':r?.id==='wander'?'seo_yeon':'han_seok',near=participants.find(n=>n.id===preferred)??participants[0];
 const common:(Offer&{amount?:number})[]=d.phase==='prologue'||d.phase==='conclusion'||d.phase==='aftermath'?[]:near?[quote(s,p.id,'talk',near.id)]:[];
 if(s.campaign?.declined&&['story','development'].includes(d.phase)){const reconsider=quote(s,p.id,'campaign','ask_han');if(!reconsider.reason)common.push({...reconsider,label:'거절했던 장부를 지금의 조건에서 다시 묻는다'});}
 if(d.phase==='development'){const art=Object.keys(p.martial).sort()[0];if(art)common.push({...quote(s,p.id,'train',art,1),amount:1});common.push(quote(s,p.id,'work'),quote(s,p.id,'rest'),quote(s,p.id,'explore'));}
 const opportunities=[...selectExcursions(s),...encounterOpportunities(s)].map(q=>({...q,reason:q.reason||storyActionReason(s,p.id,q.action,q.minutes)})).filter(q=>!q.reason).slice(0,3);
 const result=d.conclusion&&personal(s).claims.find(c=>c.factId===d.conclusion)?.text;
 return {mode,phase:d.phase,chapter:chapter.title,title:d.phase==='prologue'?opening.title:d.phase==='conclusion'||d.phase==='aftermath'?'이번 장에 남은 것':first?'내가 맡을 몫':turn.title,
  text:!p.alive?'이번 생애의 기록은 강호열전에 남는다.':result|| (d.phase==='prologue'?opening.text:first?r?.text??opening.text:turn.text+storyContext(s)),
  participants,options,common:common.filter(q=>!q.reason),opportunities,remaining,until,window:d.window+1,summary,body:storyBody(s),
  childhood:d.phase==='prologue'&&p.age<13,closed:d.phase==='aftermath',nextChapter:!!s.g3&&d.chapter==='sichuan_01',chapterId:d.chapter,number:d.chapter==='sichuan_01'?1:2};
}

function storyContext(s:State){const p=controlled(s),r=route(s),facts=knownFacts(s,s.story!.enteredAt),shared=facts.filter(f=>f.actorIds?.includes(p.id)&&f.actorIds.some(id=>id!==p.id));
 if(r?.id==='martial'){const days=Object.values(p.martial).reduce((n,d)=>n+d,0);return days?'\n그동안 몸에 쌓인 수련은 '+days+'일이다. 배움을 전수받은 일과 실제 사사의 약속은 따로 확인할 수 있다.':'\n아직 몸에 익힌 무학은 없다. 가르침을 구하거나, 지금 있는 자리에서 생활을 정비할 길이 남아 있다.'}
 if(r?.id==='medicine'){const memory=shared.filter(f=>['gift','care','help','aid','encounter_end'].includes(f.kind)).at(-1);return memory?'\n이번 기간에 함께 겪은 일 · '+memory.text:'\n도울 뜻을 정한 뒤에도 실제 시간과 약초는 따로 마련해야 했다. 약속하지 못한 몫을 이미 보탰다고 적지는 않는다.'}
 if(r?.id==='wander'){const visited=facts.filter(f=>f.actorIds?.includes(p.id)&&f.kind.startsWith('visit_'));return visited.length?'\n직접 확인한 길 '+visited.length+'곳이 기억에 남았다. 그 길에서 얻은 배움과 아직 듣기만 한 소문을 구분한다.':'\n들은 길은 아직 발밑의 경험이 아니다. 실제로 들은 단서가 있다면 현장에서 확인할 수 있다.'}
 return '\n이번 일에 나서지 않은 선택 뒤에도 내 생계와 다른 사람의 기한은 같은 시간 속에서 흘렀다.';
}
