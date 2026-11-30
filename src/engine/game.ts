import {restoreG3Definitions} from './g3Characters';
import {g3Error,selectG3,processG3} from './g3';
import {g3Schema,g3Ids} from './g3Schema';
import {foliosSchema} from './folioSchema';
import {folioError,selectFolio,folioActivityArtwork} from './folio';
import {storyStateSchema} from './storySchema';
import {performDirector,reconcileStory,selectStoryDirector,storyError,storyResumeReason,storyActionReason} from './storyDirector';
import {selectExcursions} from './excursions';
import {potentialSchema,settingsSchema,initializePotentials,migrateBackgrounds,configureCharacters,potentialError,selectPotential,type CreationOptions} from './characterPotential';
import {creationChoices} from './martialCreation';
import {allTechniques,artName} from './martialContent';
import {lifeMartialOffer,martialActivityMinutes,martialActivityFee} from './martialLife';
import {initialMartial,martialStateSchema} from './martialSchema';
import {initializeMartial,martialError,selectMartial,teaching,mastery,unlocked} from './martial';
import {selectCombat,reconcileCombats} from './combat';
import {initializeMortality,processMortality,mortalityError,selectDeath,inheritanceOffer} from './mortality';
import {allCharacters} from './people';
import {controlled,personal} from './control';
import {activitySchema,personalSchema,mortalitySchema,initialMortality} from './controlSchema';
import {familyVerbs} from './family';
import {familySchema,initialFamily} from './familySchema';
import {initializeFamily,birthStart,familyError,selectFamily} from './family';
import {isDynamicId} from './identity';
import {bondVerbs} from './bonds';
import {characterById} from './people';
import {socialSchema,initialSocial,socialFee} from './socialSchema';
import {knownRelationLabels,socialError,initializeSocial,observeRelationship,observedAttitude,socialOffer} from './social';
import {definitionSchema,lifeSchema,initializeLifecycle,processLifecycle,lifecycleError,selectLifecycle} from './lifecycle';
import {martialArtwork,sceneArtwork,characterArtwork,locationArtwork,campaignArtwork} from './assets';
import {visibleMemories} from './knowledge';
import {publicText} from './publicText';
import {goalsSchema,initialGoals,processGoals,selectGoals} from './goals';
import {observeEncounters,processEncounters,encounterOpportunities,settleEncounterCombats} from './encounters';
import {allEncounters} from './encounterContent';
import {dialogueSchema,initialDialogue} from './dialogueSchema';
import {allDialogueTopics as dialogueTopics} from './dialogueContent';
import {selectDialogue,reconcileDialogue} from './dialogue';
import {campaignSchema} from './campaignSchema';
import {campaignContent} from './campaignContent';
import {initializeCampaign,observeCampaignAction,processCampaign} from './campaign';
import {selectGameMaster,selectSceneCandidates,selectStoryThread} from './gameMaster';
import {initializeAutonomy,travelling} from './autonomy';
import {profileSchema,populate,npcIds} from './characters';
import {autonomySchema} from './autonomySchema';
import {seedWord,starts} from './creation';
import {definitions,performAction,quote,breakthroughCondition,periods,routes,type Offer} from './actions';
export {classify,attackOutcome,type Outcome} from './checks';
import {invitations,stories} from './correspondence';
import { z } from 'zod';
import {content,martialCatalogue} from './content';
export {content,validateContent} from './content';
import {EventStateSchema, initialEvents, availableStorylets} from './events';

import {advance,DAY} from './time';
export {DAY} from './time';
const hubIds = ['chengdu','tang','qingcheng'] as const;
const Hub = z.enum(hubIds);
const Character = z.object({potential:potentialSchema.optional(),sex:z.enum(['male','female','unknown']).optional(),education:z.object({reading:z.number().int().min(0).max(100),trade:z.number().int().min(0).max(100)}).optional(),life:lifeSchema.optional(),profile:profileSchema.optional(),id:z.string(),name:z.string(),age:z.number().int().min(0),location:Hub,alive:z.boolean(),affiliation:z.string(),profession:z.string(),goal:z.string(),money:z.number().int().nonnegative(),herbs:z.number().int().nonnegative(),hp:z.number().int().min(0).max(100),insight:z.number().int().min(1).max(10),medicine:z.number().int().min(0).max(5).default(0),realm:z.number().int().min(0).max(8),qi:z.number().int().nonnegative(),maxQi:z.number().int().min(0),martial:z.record(z.string(),z.number().int().nonnegative())});
const Fact = z.object({deathCause:z.enum(['aging','neglect','conflict','unknown']).optional(),check:z.object({die:z.number().int().min(1).max(20),modifier:z.number().int(),dc:z.number().int()}).optional(),deaths:z.array(z.string()).optional(),outcome:z.enum(['critical_success','success','partial','failure','critical_failure']).optional(),id:z.string(),at:z.number().int().nonnegative(),kind:z.string(),text:z.string(),actorIds:z.array(z.string()).optional(),causeIds:z.array(z.string()).optional()});
const Claim = z.object({factId:z.string(),at:z.number().int().nonnegative(),text:z.string(),source:z.string()});
const Memory = z.object({owner:z.string(),factId:z.string(),at:z.number().int().nonnegative(),text:z.string()});
export const LegacyStateSchema = z.object({schemaVersion:z.number().int(),contentVersion:z.string(),worldId:z.string(),revision:z.number().int().nonnegative(),seed:z.string(),rng:z.number().int().nonnegative(),nextId:z.number().int().positive(),now:z.number().int().nonnegative(),player:Character,npcs:z.record(z.string(),Character),relations:z.record(z.string(),z.number().int().min(0).max(100)),facts:z.array(Fact),claims:z.array(Claim),memories:z.array(Memory),processed:z.array(z.string()),scenario:z.enum(['commoner','aspirant','birth']),met:z.boolean(),pressure:z.boolean(),request:z.enum(['scheduled','open','helped','declined','expired']),decision:z.boolean(),decisionDelivered:z.boolean(),trial:z.boolean(),activity:activitySchema.nullable(),stopOnNews:z.boolean(),lastResult:z.string() }).superRefine((s,ctx)=>{
 const error=(message:string)=>ctx.addIssue({code:'custom',message});
 if([s.player,...Object.values(s.npcs)].some(p=>p.qi>p.maxQi))error('내공 범위 오류');
 const facts=new Map(s.facts.map(f=>[f.id,f]));
 if(facts.size!==s.facts.length||s.claims.some(c=>!facts.has(c.factId)||c.at<facts.get(c.factId)!.at)
   ||s.memories.some(m=>!facts.has(m.factId)))error('기록 참조 오류');
 if(new Set(s.processed).size!==s.processed.length)error('중복 명령');
 const allowed=new Set<string>([...npcIds,...g3Ids]);
 const artIds=new Set(content.martial.map(m=>m.id));
 if(s.player.id!=='player'||content.npcs.some(n=>!Object.hasOwn(s.npcs,n.id))||
   Object.entries(s.npcs).some(([id,n])=>(!allowed.has(id)&&!isDynamicId(id))||id!==n.id)||Object.keys(s.relations).some(id=>!Object.hasOwn(s.npcs,id))||
   s.memories.some(m=>m.owner!=='player'&&!Object.hasOwn(s.npcs,m.owner))||
   [s.player,...Object.values(s.npcs)].some(p=>Object.keys(p.martial).some(id=>!artIds.has(id)&&!/^created_[0-9]+$/.test(id)))||
   s.facts.some(f=>f.at>s.now)||s.claims.some(c=>c.at>s.now)||s.memories.some(m=>m.at>s.now))error('상태 참조 또는 시간 오류');
});
export const StateSchema = LegacyStateSchema.safeExtend({schemaVersion:z.literal(2),contentVersion:z.literal('2'),g3:g3Schema.nullable().default(null),story:storyStateSchema.nullable().default(null),folios:foliosSchema.default({}),characterRules:settingsSchema.default(()=>settingsSchema.parse({})),playerCharacterId:z.string().default('player'),wuxue:martialStateSchema.default(initialMartial),lives:z.record(z.string(),personalSchema).default({}),mortality:mortalitySchema.default(initialMortality),family:familySchema.default(initialFamily),social:socialSchema.default(initialSocial),characterDefinitions:z.record(z.string(),definitionSchema).default({}),goals:goalsSchema.default(initialGoals),dialogue:dialogueSchema.default(initialDialogue),campaign:campaignSchema.nullable().default(null),newsSummary:z.array(z.string()).default([]),autonomy:autonomySchema.nullable().default(null),seen:z.record(z.string(),z.object({affiliation:z.string(),location:z.enum(['chengdu','tang','qingcheng']).optional(),at:z.number().int().nonnegative()})).default({}),eventSystem:EventStateSchema }).superRefine((s,ctx)=>{
 const g3Issue=g3Error(s);if(g3Issue){ctx.addIssue({code:'custom',message:g3Issue});return;}
 const folioIssue=folioError(s);if(folioIssue){ctx.addIssue({code:'custom',message:folioIssue});return;}
 const storyIssue=storyError(s);if(storyIssue){ctx.addIssue({code:'custom',message:storyIssue});return;}
 const characterError=potentialError(s);if(characterError){ctx.addIssue({code:'custom',message:characterError});return;}
 if([s,...Object.values(s.lives)].some(l=>l.activity?.action&&(l.activity.martial!==''||l.activity.remaining%1440!==0)))ctx.addIssue({code:'custom',message:'장기 생활 활동 상태 오류'});
 const artsError=martialError(s);if(artsError){ctx.addIssue({code:'custom',message:artsError});return;}
 const controlError=mortalityError(s);if(controlError){ctx.addIssue({code:'custom',message:controlError});return;}
 const kinError=familyError(s);if(kinError)ctx.addIssue({code:'custom',message:kinError});
 const bondError=socialError(s);if(bondError)ctx.addIssue({code:'custom',message:bondError});
 const lifeError=lifecycleError(s);if(lifeError)ctx.addIssue({code:'custom',message:lifeError});
 const people=new Set(['player',...Object.keys(s.npcs)]),facts=new Map(s.facts.map(f=>[f.id,f]));
 const error=()=>ctx.addIssue({code:'custom',message:'사건 일정 또는 참조 오류'});
 if(s.facts.some(f=>f.deaths?.some(id=>!people.has(id)||!f.actorIds?.includes(id))))error();
 if(Object.entries(s.seen).some(([id,entry])=>!Object.hasOwn(s.npcs,id)||entry.at>s.now))error();
 if(Object.keys(s.eventSystem.bonds).some(k=>{const pair=k.split('>');return pair.length!==2||pair[0]===pair[1]||pair[1]==='player'||pair.some(id=>!people.has(id))}))error();
 if(s.eventSystem.runs.some(r=>r.controllerId!==undefined&&!people.has(r.controllerId)||r.causes?.some(id=>!facts.has(id)||!facts.get(r.messages[0].factId)?.causeIds?.includes(id))||Object.values(r.bindings).some(id=>!people.has(id))||r.started>s.now||r.messages.some(m=>{
  const f=facts.get(m.factId);return m.sentAt>s.now||(m.settledAt!==undefined&&m.settledAt>s.now)||!f||f.at!==m.sentAt||f.kind!==r.story;
 })||(r.status==='active'&&Math.min(r.deadline,r.messages[r.messages.length-1].at)<s.now))||
 s.eventSystem.jobs.some(j=>j.at<s.now||!!j.from&&!people.has(j.from)||!!j.to&&!people.has(j.to)||!!j.factId&&!facts.has(j.factId))||
 s.eventSystem.instances.some(i=>i.at>s.now||!people.has(i.role)||i.actorId!==undefined&&!people.has(i.actorId))||s.eventSystem.records.some(r=>r.at>s.now)||
 s.eventSystem.knowledge.some(k=>!people.has(k.owner)||k.owner==='player'||k.at>s.now||!facts.has(k.factId)||facts.get(k.factId)!.at>k.at)||
 s.facts.some(f=>f.actorIds?.some(id=>!people.has(id))||f.causeIds?.some(id=>!facts.has(id)||facts.get(id)!.at>f.at)))error();
 const es=s.eventSystem.encounters;
 const sceneInstances=[...es.instances,...es.episodes];
 if(s.wuxue.combats.some(c=>c.scene&&!sceneInstances.some(i=>i.id===c.scene!.instance&&allEncounters().some(t=>t.id===i.template&&t.steps.some(st=>st.id===c.scene!.step&&['spar','attack'].includes(st.kind))))))error();
 if(new Set(es.retired).size!==es.retired.length||es.retired.some(id=>!allEncounters().some(t=>t.id===id&&t.worldAt)||sceneInstances.some(i=>i.template===id)))error();
 if(new Set(es.dismissed).size!==es.dismissed.length||[...es.dismissed,...Object.keys(es.deferred)].some(id=>![s,...Object.values(s.lives)].some(l=>l.claims.some(c=>c.factId===id)))||new Set(sceneInstances.map(i=>i.id)).size!==sceneInstances.length||es.focus&&!sceneInstances.some(i=>i.id===es.focus)||sceneInstances.some(i=>{
  const t=allEncounters().find(t=>t.id===i.template);return !!i.owner&&!people.has(i.owner)||!t||!t.followPrincipal&&i.location!==t.location||i.started>s.now||i.deadline!==i.started+t.duration||facts.get(i.sign)?.kind!=='encounter_sign'||facts.get(i.sign)?.at!==i.started||i.source&&!facts.has(i.source)||i.result&&facts.get(i.result)?.kind!=='encounter_end'||
  i.progress>t.goal||Object.keys(i.bindings).length!==t.roles.length||t.roles.some(r=>!people.has(i.bindings[r.name])||r.person&&i.bindings[r.name]!==r.person)||new Set(Object.values(i.bindings)).size!==t.roles.length||
  new Set(i.done).size!==i.done.length||new Set(i.attempts).size!==i.attempts.length||i.done.some(id=>!t.steps.some(st=>st.id===id))||
  Object.entries(i.clues).some(([key,id])=>!t.steps.some(st=>st.clue===key)||!facts.get(id)?.causeIds?.includes(i.sign))||i.intent&&!t.intents.some(j=>j.id===i.intent)||i.status==='active'&&i.deadline<s.now;
 }))error();
 if(new Set(s.goals.records.map(r=>r.factId)).size!==s.goals.records.length||new Set(s.goals.records.filter(r=>r.status==='completed').map(r=>r.id)).size!==s.goals.records.filter(r=>r.status==='completed').length||s.goals.active&&s.goals.active.started>s.now||s.goals.records.some(r=>r.ended>s.now||r.started>r.ended||facts.get(r.factId)?.kind!=='personal_goal'))error();
 const d=s.dialogue;
 if(Object.entries(d.encounters).some(([key,at])=>at>s.now||key.split('>').length!==2||key.split('>').some(id=>!people.has(id)))||
  new Set(d.receipts.map(r=>r.actor+'>'+r.speaker+'>'+r.topic+'>'+r.choice)).size!==d.receipts.length||
  d.receipts.some(r=>!people.has(r.actor)||!Object.hasOwn(s.npcs,r.speaker)||r.at>s.now||!facts.has(r.factId)||!(r.actor==='player'?s.claims:s.lives[r.actor]?.claims??[]).some(c=>c.factId===r.factId)||(!dialogueTopics.some(t=>t.id===r.topic)&&r.topic!=='greeting'))||
  d.session&&(!Object.hasOwn(s.npcs,d.session.speaker)||d.session.openedAt>s.now||d.session.topic&&!dialogueTopics.some(t=>t.id===d.session!.topic&&t.nodes.some(n=>n.id===d.session!.node))))error();
 if(s.campaign){
  const c=s.campaign,ns=new Set(campaignContent.nodes.map(n=>n.id));
  const receipts=new Set(['settle_cost','discovery','declined','independent_assets','independent','fractured','expired','cancelled','received','delivery_failed',
   ...campaignContent.nodes.map(n=>'dialogue_'+n.id),...campaignContent.warnings.map((_,i)=>'warning_'+i),
   ...['mediate','supply','pledge'].flatMap(m=>['approach_'+m,'refused_'+m])]);
  const parcel=s.eventSystem.runs.find(r=>r.id===c.runId);
  if(c.balanceDue>campaignContent.settlementCost||c.receipts.some(r=>!receipts.has(r))||c.heard.some(n=>!c.receipts.includes(n==='sign'?'discovery':'dialogue_'+n))||
   c.attempts.some(m=>!c.receipts.includes('approach_'+m)&&!c.receipts.includes('refused_'+m))||
   c.runId&&parcel?.expiresBy!==c.deadline||c.resultFact&&!facts.get(c.resultFact)?.kind.startsWith('campaign_'))error();
  if(c.started>s.now||c.deadline!==c.started+campaignContent.duration||c.focus&&!ns.has(c.focus)||c.heard.some(n=>!ns.has(n))||
   Object.entries(c.clues).some(([key,id])=>!['origin','invoice','wages'].includes(key)||!facts.has(id)||!s.claims.some(f=>f.factId===id))||
   c.resultFact&&!facts.has(c.resultFact)||c.runId&&!s.eventSystem.runs.some(r=>r.id===c.runId&&r.story==='road_parcel')||
   c.reportId&&!s.eventSystem.runs.some(r=>r.id===c.reportId&&r.story==='road_report')||
   c.phase==='shipping'&&!c.runId||['settled','fractured','cancelled'].includes(c.phase)&&!c.resultFact)error();
 }
 if(s.autonomy){
  for(const schedule of Object.values(s.autonomy.schedules)){
   const task=schedule.task;if(!task)continue;
   const edge=routes.find(r=>r.ends.includes(task.origin)&&r.ends.some(h=>h===task.target)&&task.origin!==task.target);
   const minutes=task.action==='character'?(['compare','opportunity'].includes(task.target??'')?1440:60):task.action==='wuxia'?martialActivityMinutes(task.target):task.action==='bout'?15:task.action==='travel'?(edge?.days??0)*DAY:task.action==='train'?DAY:definitions[task.action]?.minutes;
   const fee=task.action==='character'?(task.target==='compare'?100:0):task.action==='wuxia'?martialActivityFee(task.target):task.action==='social'?socialFee(task.target):task.action==='travel'?edge?.fare:task.action==='buy'?50:task.action==='rest'?(s.characterRules.difficulty==='easy'?80:s.characterRules.difficulty==='hard'?120:100):definitions[task.action]?.fee??0;
   if(task.at!==task.started+minutes||task.fee!==fee||schedule.serial===0||schedule.cycles>=schedule.serial)error();
  }
  if(Object.keys(s.npcs).some(id=>!s.autonomy!.schedules[id])||Object.values(s.npcs).some(p=>!p.profile||!people.has(p.profile.contact))||Object.values(s.autonomy.schedules).some(a=>a.next<s.now||
    a.task&&(a.task.started>s.now||
    a.task.action==='travel'&&!routes.some(r=>r.ends.includes(a.task!.origin)&&r.ends.some(h=>h===a.task!.target))||
    ['train','learn'].includes(a.task.action)&&!content.martial.some(m=>m.id===a.task!.target)&&!s.wuxue.creations.some(c=>c.id===a.task!.target)||a.task.target!==undefined&&['talk','gift','buy','aid','spar'].includes(a.task.action)&&!people.has(a.task.target))))error();
 }
});
export type State = z.infer<typeof StateSchema>;
export function migrateState(value:unknown):State {const candidate=value as {schemaVersion?:unknown;contentVersion?:unknown};if(candidate?.schemaVersion===2&&candidate.contentVersion==='2'){const s=StateSchema.parse(value);for(const i of [...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes])if(i.participation==='involved')i.owner??='player';populate(s);initializeLifecycle(s,true);restoreG3Definitions(s);initializeSocial(s);initializeFamily(s);initializeAutonomy(s);initializeMortality(s);initializePotentials(s);migrateBackgrounds(s);if(!controlled(s).alive)s.mortality.ended=true;return StateSchema.parse(s)}if(candidate?.schemaVersion!==1||candidate.contentVersion!=='1')throw Error('지원하지 않는 저장 버전입니다.');const old=LegacyStateSchema.parse(value);const request=old.facts.find(f=>f.kind==='request');
 const letter=old.facts.find(f=>f.kind==='request_letter');
 if(request&&letter&&!old.claims.some(c=>c.factId===request.id)){
  for(const claim of old.claims)if(claim.factId===letter.id&&claim.at>=request.at)claim.factId=request.id;
 }
 const events=initialEvents(old.now);events.knowledge=old.memories.filter(m=>m.owner!=='player').map(m=>({owner:m.owner,factId:m.factId,at:m.at,source:'migrated' as const})).filter((k,i,all)=>all.findIndex(x=>x.owner===k.owner&&x.factId===k.factId)===i);if(old.now>=2*DAY&&old.request!=='scheduled')events.instances.push({id:'event-migrated-request',templateId:'request',at:2*DAY,deadline:9*DAY,role:'tang_soyeon',status:old.request==='open'?'active':old.request==='expired'?'expired':'resolved'});events.clocks.trust=(old.met?1:0)+(old.pressure?1:0);events.clocks.pressure=old.now>=2*DAY?1:0;events.clocks.support=old.request==='helped'?2:0;if(!old.decision&&old.now>=2*DAY)events.jobs.push({id:'job-migrated-deadline',at:Math.max(old.now,9*DAY),kind:'deadline'});if(old.decision&&!old.decisionDelivered&&old.met&&old.now<11*DAY){const f=old.facts.find(x=>x.kind==='decision');if(f)events.jobs.push({id:'job-migrated-decision-letter',at:11*DAY,kind:'decision_letter',from:'tang_soyeon',to:'player',factId:f.id})}const migrated=StateSchema.parse({...old,schemaVersion:2,contentVersion:'2',eventSystem:events});populate(migrated);initializeLifecycle(migrated,true);restoreG3Definitions(migrated);initializeSocial(migrated);initializeFamily(migrated);initializeAutonomy(migrated);initializeMortality(migrated);initializePotentials(migrated);migrateBackgrounds(migrated);if(!controlled(migrated).alive)migrated.mortality.ended=true;return StateSchema.parse(migrated);}

export type Command = {actorId?:string;id:string; expectedRevision:number; action:string; target?:string; amount?:number};
const id=(s:State,prefix:string)=>`${prefix}-${s.nextId++}`;
function fact(s:State,kind:string,text:string,known=true){const f={id:id(s,'fact'),at:s.now,kind,text};s.facts.push(f);if(known)s.claims.push({factId:f.id,at:s.now,text,source:'직접 경험'});return f.id}
function character(id:string,name:string,age:number,location:State['player']['location'],affiliation:string,profession:string,goal:string,money:number,insight=5):State['player']{return{id,name,age,location,alive:true,affiliation,profession,goal,money,herbs:0,hp:100,insight,medicine:0,realm:0,qi:3,maxQi:3,martial:{}}}
export function createGame(seed:string,scenario:'commoner'|'aspirant'|'birth',name:string,age:number,insight:number,sex:'male'|'female'|'unknown'='unknown'):State{
 const npcs:State['npcs']={}; for(const n of content.npcs)npcs[n.id]=character(n.id,n.name,n.age,n.location as State['player']['location'],n.affiliation,n.profession,n.goal,500,5);
 npcs.han_seok.herbs=20;
 const player=character('player',name.trim()||'무명',Math.max(starts[scenario].ages[0],Math.min(starts[scenario].ages.at(-1)!,Math.trunc(age))),scenario==='commoner'?'chengdu':'qingcheng',scenario==='commoner'?'성도':'입문 지망',scenario==='commoner'?'약방 보조':'입문 후보','자신의 길을 찾는다',scenario==='commoner'?2000:1500,Math.max(1,Math.min(10,insight)));
 player.medicine=scenario==='commoner'?1:0;player.sex=sex;
 const s:State={g3:null,folios:{},story:null,characterRules:settingsSchema.parse({}),wuxue:initialMartial(),playerCharacterId:'player',lives:{},mortality:initialMortality(),family:initialFamily(),social:initialSocial(),characterDefinitions:{},goals:initialGoals(),dialogue:initialDialogue(),campaign:null,newsSummary:[],autonomy:null,seen:{},schemaVersion:2,contentVersion:'2',eventSystem:initialEvents(),worldId:`world-${seedWord(seed)}`,revision:0,seed,rng:seedWord(seed),nextId:1,now:0,player,npcs,relations:{},facts:[],claims:[],memories:[],processed:[],scenario,met:false,pressure:false,request:'scheduled',decision:false,decisionDelivered:false,trial:false,activity:null,stopOnNews:true,lastResult:content.events[scenario].text};fact(s,'start',s.lastResult);populate(s);initializeLifecycle(s);initializeSocial(s);initializeFamily(s,true);if(scenario==='birth')birthStart(s);initializeAutonomy(s);if(scenario==='commoner')initializeCampaign(s);initializeMortality(s);initializeMartial(s,true);initializePotentials(s);return s;
}
export function createConfiguredGame(seed:string,scenario:'commoner'|'aspirant'|'birth',name:string,age:number,insight:number,sex:'male'|'female'|'unknown'='unknown',options:CreationOptions={}):State{const s=createGame(seed,scenario,name,age,insight,sex);configureCharacters(s,options);return StateSchema.parse(s)}
export function dispatch(original:State,cmd:Command):{ok:true;state:State}|{ok:false;error:string}{
 if(cmd.expectedRevision!==original.revision)return{ok:false,error:'오래된 화면입니다. 현재 상태를 다시 확인하세요.'};if(original.processed.includes(cmd.id))return{ok:false,error:'이미 처리한 명령입니다.'};
 const s=structuredClone(original),p=controlled(s);reconcileCombats(s);
 if(cmd.action!=='settings')personal(s).newsSummary=[];const fail=(error:string)=>({ok:false as const,error});
 if(cmd.action==='succeed')return fail('단일 생애에서는 사망 뒤 다른 인물로 전환할 수 없습니다.');
 if(cmd.action==='life_end'){if(p.alive)return fail('생애가 끝난 뒤에 선택할 수 있습니다.');processMortality(s);s.mortality.ended=true;s.revision++;s.processed.push(cmd.id);const checked=StateSchema.safeParse(s);return checked.success?{ok:true,state:checked.data}:fail('계승 상태 검증에 실패했습니다.');}
 if((!cmd.actorId||cmd.actorId===s.playerCharacterId)&&(!p.alive||p.hp<=0))return fail('행동할 수 없는 상태입니다.');
 if((!cmd.actorId||cmd.actorId===s.playerCharacterId)&&personal(s).activity&&cmd.action!=='resume'&&cmd.action!=='cancel'&&cmd.action!=='director')return fail('중단된 활동을 재개하거나 종료하세요.');
 if(Object.hasOwn(definitions,cmd.action)){
  try{const error=performAction(s,cmd);if(error)return fail(error)}
  catch(error){return fail(error instanceof Error?error.message:'행동을 처리할 수 없습니다.')}
 }else if(cmd.actorId&&cmd.actorId!==s.playerCharacterId)return fail('플레이어의 사건 선택입니다.');
 else switch(cmd.action){
 case 'director':{const error=performDirector(s,cmd);if(error)return fail(error);break}
 case 'set_sex':{if(p.sex&&p.sex!=='unknown'||!['male','female','unknown'].includes(cmd.target??''))return fail('미확정인 자신의 정보만 확인할 수 있습니다.');p.sex=cmd.target as 'male'|'female'|'unknown';personal(s).lastResult='자신의 생애 정보를 확인했다.';break}
 case 'resume':{const storyReason=storyResumeReason(s);if(storyReason)return fail(storyReason);if(!personal(s).activity)return fail('재개할 활동이 없습니다.');const a=personal(s).activity!;personal(s).activity=null;personal(s).lastResult='중단한 수련을 이어간다.';if(a.action){const error=performAction(s,{...cmd,action:a.action,amount:a.remaining/DAY});if(error)return fail(error);if(a.remaining===DAY)observeEncounters(s,{...cmd,action:a.action})}else advance(s,a.remaining,a.martial);if(p.alive&&!personal(s).activity&&!a.action)personal(s).lastResult='남은 수련을 마쳤다.';break}
 case 'cancel':if(!personal(s).activity)return fail('중단할 활동이 없습니다.');personal(s).activity=null;personal(s).lastResult='남은 활동을 그만두었다.';break;
 case 'settings':s.stopOnNews=!s.stopOnNews;personal(s).lastResult=`중요한 연락에서 수련 중단: ${s.stopOnNews?'켜짐':'꺼짐'}`;break;
 default:return fail('알 수 없는 행동입니다.');
 }
 if(s.dialogue.session&&!s.dialogue.session.closed&&!['talk','dialogue','settings','goal','director'].includes(cmd.action))s.dialogue.session.closed='다른 행동으로 대화를 마쳤습니다.';
 settleEncounterCombats(s);
 reconcileDialogue(s);
 if((!cmd.actorId||cmd.actorId===s.playerCharacterId)&&!['encounter','goal','settings','scene'].includes(cmd.action)){const previous=selectGameMaster(original);if(previous?.source==='encounter'){const i=[...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes].find(i=>i.id===previous.id);if(i&&i.status!=='active')i.hidden=true}}
 if(cmd.action!=='goal')observeCampaignAction(s,cmd);
 if(cmd.action!=='encounter'&&cmd.action!=='goal'&&cmd.action!=='settings')s.eventSystem.encounters.focus=null;
 processCampaign(s);
 processEncounters(s);
 if(!(['work','rest'].includes(cmd.action)&&(cmd.amount??1)>1))observeEncounters(s,cmd);
 processGoals(s);
 processG3(s);reconcileStory(s);
 if(['train','resume','grow','travel','excursion','wuxia'].includes(cmd.action)||['work','rest'].includes(cmd.action)&&(cmd.amount??1)>1){
  const visible=personal(s).claims.slice(personal(original).claims.length).filter(c=>s.facts.some(f=>f.id===c.factId&&!['train','work','rest'].includes(f.kind)));
  personal(s).newsSummary=visible.slice(-3).map(c=>c.text);const elapsed=s.now-original.now,old=controlled(original);const growth=Object.entries(p.martial).flatMap(([id,days])=>days>(old.martial[id]??0)?[(content.martial.find(m=>m.id===id)?.name??'배운 무학')+' 숙련 +'+(days-(old.martial[id]??0))]:[]);personal(s).newsSummary.unshift(Math.floor(elapsed/DAY)+'일 '+Math.floor(elapsed%DAY/60)+'시간 경과 · 은량 '+((p.money-old.money)/100)+'량 · '+(growth.join(' / ')||'자신과 주변의 실제 기록을 확인한다.'));
 }
 for(const npc of Object.values(s.npcs)){
  if(npc.location===controlled(s).location&&npc.alive)personal(s).seen[npc.id]={affiliation:npc.affiliation,location:npc.location,at:s.now};
 }
 for(const claim of personal(s).claims.slice(personal(original).claims.length))observeRelationship(s,s.playerCharacterId,claim.factId);
 processLifecycle(s);processMortality(s);reconcileCombats(s);
 s.revision++;s.processed.push(cmd.id);const checked=StateSchema.safeParse(s);if(!checked.success)return fail('상태 검증에 실패했습니다.');return{ok:true,state:checked.data};
}
export function selectPlayerView(s:State){const visible=s.npcs;
 const bound=<T extends Offer>(q:T):T=>({...q,reason:q.reason||storyActionReason(s,s.playerCharacterId,q.action,q.minutes)});
 const {potential:_hidden,...publicCharacter}=controlled(s);if(publicCharacter.profile)publicCharacter.profile={...publicCharacter.profile,traits:selectPotential(s)?.traits.map(t=>t.id).filter(id=>publicCharacter.profile!.traits.includes(id))??[]};
 const known=new Set(personal(s).claims.map(c=>c.factId));
 const sharedMemories=visibleMemories(s);
 const people=allCharacters(s).filter(n=>n.id!==s.playerCharacterId&&n.alive&&n.hp>0&&n.location===controlled(s).location&&!travelling(s,n.id)).map(n=>({
  id:n.id,name:n.name,attitude:observedAttitude(s,n.id,s.playerCharacterId),portrait:characterArtwork(s,n.id,'portrait'),artwork:characterArtwork(s,n.id,'character'),affiliation:n.affiliation,profession:n.profession,
  activity:(()=>{const task=s.autonomy?.schedules[n.id]?.task;return task?(task.action==='wait'?'쉬며 기다리는 중':task.action==='work'?'생업 중':task.action==='rest'?'휴식 중':definitions[task.action]?.label+' 중'):'머무는 중'})(),
  actions:[...['debate','spar','lethal'].map(mode=>quote(s,s.playerCharacterId,'bout',mode+':'+n.id)),...[...Object.keys(familyVerbs),...Object.keys(bondVerbs).filter(v=>!['accept','decline'].includes(v)),'promise','reconcile','return_favor'].map(verb=>socialOffer(s,s.playerCharacterId,verb+':'+n.id)),...['talk','persuade','aid','gift','deceive','threaten','hostile','spar',...(n.profession==='의원'?['buy']:[])].map(id=>quote(s,s.playerCharacterId,id,n.id))].map(bound)
 }));
 const facts=new Map(s.facts.map(f=>[f.id,f]));
 const family=selectFamily(s);
 const knownPeople=new Set([s.playerCharacterId,...people.map(p=>p.id),...sharedMemories.map(m=>m.owner),...family.map(p=>p.personId),...Object.keys(personal(s).seen)]);
 const chronicle=personal(s).claims.map(c=>{
  const f=facts.get(c.factId)!;
  const category=f.deaths?.length?'주요 사건':/서신|전언/.test(c.source)?'강호 소식':
   ['work','rest','buy','travel','explore'].includes(f.kind)?'일상':
   ['learn','train','breakthrough','spar'].includes(f.kind)?'무학':
   ['talk','dialogue','gift','persuade','aid','threaten','deceive','hostile','meeting','reunion'].includes(f.kind)?'인연':'주요 사건';
  return {id:f.id,at:c.at,kind:f.kind,text:publicText(c.text),source:c.source,category,deaths:(f.deaths??[]).filter(id=>knownPeople.has(id)),actors:(f.actorIds??[]).filter(id=>knownPeople.has(id)).flatMap(id=>{const p=characterById(s,id);return p?[{id,name:p.name}]:[]})};
 }).reverse();
 const relationships=allCharacters(s).filter(n=>n.id!==s.playerCharacterId).flatMap(n=>{
  const memories=sharedMemories.filter(m=>m.owner===n.id);
  if(!memories.length)return [];
  const nearby=people.find(p=>p.id===n.id);
  const news=chronicle.find(c=>memories.some(m=>m.factId===c.id)||facts.get(c.id)?.actorIds?.includes(n.id));
  return [{id:n.id,name:n.name,attitude:nearby?.attitude??'현재 태도 미확인',status:chronicle.some(c=>facts.get(c.id)?.deaths?.includes(n.id))?'사망 소식 확인':nearby?'이곳에 있음':'현재 행방 미확인',portrait:characterArtwork(s,n.id,'portrait'),artwork:characterArtwork(s,n.id,'character'),affiliation:nearby?.affiliation??personal(s).seen[n.id]?.affiliation??'소속 미확인',
    relation:knownRelationLabels(s,s.playerCharacterId,n.id).join(' · ')|| (memories.some(m=>facts.get(m.factId)?.kind==='learn')?'무공을 전수한 인물':
      memories.some(m=>facts.get(m.factId)?.kind==='hostile')?'무력 충돌이 있었던 인물':
      memories.some(m=>facts.get(m.factId)?.kind==='buy')?'약초를 거래한 인물':'교류한 인물'),memories:memories.map(m=>publicText(m.text)),news:news?.text,at:news?.at??memories.at(-1)!.at,visit:quote(s,s.playerCharacterId,'visit',n.id)}];
 });
 const latest=personal(s).claims.at(-1);
 const witness=[...sharedMemories].reverse().find(m=>m.factId===latest?.factId&&m.owner!==s.playerCharacterId)?.owner;
 const companion=people.find(p=>p.id===witness)??people.find(p=>p.id===(controlled(s).location==='chengdu'?'han_seok':'qing_mu'))??people[0];
 const suggestions=[];
 if(companion)suggestions.push({...quote(s,s.playerCharacterId,'talk',companion.id),label:companion.name+' · 이야기 나누기'});
 if(controlled(s).location==='chengdu')suggestions.push(quote(s,s.playerCharacterId,'work',controlled(s).location));
 else if(controlled(s).location==='qingcheng'&&!quote(s,s.playerCharacterId,'trial').reason)suggestions.push(quote(s,s.playerCharacterId,'trial'));
 else suggestions.push(quote(s,s.playerCharacterId,'rest',controlled(s).location));
 const request=s.facts.find(f=>f.kind==='request');
 const requestDeadline=request&&known.has(request.id)?request.at+7*DAY:null;
 const reply=chronicle.find(c=>['response_sent','ask_help','delivery_returned'].includes(c.kind));
 const sentReply=!!reply&&reply.kind!=='delivery_returned';
 const knownDeath=s.facts.some(f=>known.has(f.id)&&f.deaths?.includes('tang_soyeon'));
 const publicRequest=!knownDeath&&requestDeadline!==null&&s.now<requestDeadline&&!sentReply&&s.request==='open';
 const rawGM=selectGameMaster(s),rawDialogue=selectDialogue(s);const gm=rawGM?{...rawGM,options:rawGM.options.map(bound)}:null,dialogue=rawDialogue?{...rawDialogue,topics:rawDialogue.topics.map(bound),options:rawDialogue.options.map(bound),opportunities:rawDialogue.opportunities.map(bound)}:null;
 const options=[...encounterOpportunities(s),...selectSceneCandidates(s).slice(1).filter(c=>c.scene.source!=='dialogue').flatMap(c=>{const q=c.scene.options.find(q=>!q.reason);return q?[{...q,label:c.scene.title}]:[]})];
 const opportunities=options.map(bound).filter(q=>!q.reason&&!(gm?.source==='encounter'&&q.target?.startsWith(gm.id+':'))).filter((q,i,all)=>all.findIndex(other=>other.action===q.action&&other.target===q.target)===i);
 return {g3:selectG3(s),folio:selectFolio(s),resumeReason:storyResumeReason(s),story:selectStoryDirector(s),thread:selectStoryThread(s,gm?.id),batches:['work','rest'].flatMap(action=>[1,3,7,30].map(days=>({...quote(s,s.playerCharacterId,action,undefined,days),days}))),excursions:selectExcursions(s).map(bound),character:(()=>{const p=selectPotential(s);return p?{...p,opportunities:p.opportunities.map(bound)}:null})(),selfId:s.playerCharacterId,dialoguePersonId:dialogue?s.dialogue.session?.speaker:undefined,martial:{...selectMartial(s),research:creationChoices(s,s.playerCharacterId).map(bound),created:s.wuxue.creations.filter(c=>controlled(s).martial[c.id]!==undefined).map(c=>({...c,creatorName:characterById(s,c.creator)!.name,baseNames:c.bases.map(id=>artName(s,id)),days:controlled(s).martial[c.id],training:periods.map(days=>quote(s,s.playerCharacterId,'train',c.id,days))})),activities:[lifeMartialOffer(s,s.playerCharacterId,'observe:fist'),...Object.keys(controlled(s).martial).map(id=>lifeMartialOffer(s,s.playerCharacterId,'reflect:'+id)),...people.flatMap(n=>['sword','blade'].map(k=>lifeMartialOffer(s,s.playerCharacterId,'tool:'+k+':'+n.id))),lifeMartialOffer(s,s.playerCharacterId,'treat:'+s.playerCharacterId),...people.map(n=>lifeMartialOffer(s,s.playerCharacterId,'treat:'+n.id)),...people.flatMap(n=>Object.keys(controlled(s).martial).map(id=>lifeMartialOffer(s,s.playerCharacterId,'teach:'+id+':'+n.id))),...people.flatMap(n=>Object.keys(controlled(s).martial).map(id=>lifeMartialOffer(s,s.playerCharacterId,'permission:'+id+':'+n.id))),...people.flatMap(n=>s.wuxue.creations.map(c=>lifeMartialOffer(s,s.playerCharacterId,'learn:'+c.id+':'+n.id)))].map(bound).filter(q=>!q.reason),auto:quote(s,s.playerCharacterId,'martial','auto'),cards:selectMartial(s).cards.map(t=>({...t,artwork:martialArtwork(s,t.art,t.id)}))},combat:selectCombat(s),death:selectDeath(s),inheritances:s.mortality.estates.map(e=>inheritanceOffer(s,s.playerCharacterId,'inherit:'+e.id)).filter(q=>!q.reason),originLabel:s.playerCharacterId!=='player'?'세계에서 살아온 인물':s.scenario==='birth'?'성도의 출생 가정':s.scenario==='commoner'?'성도 평민':'청성 입문 후보',growth:quote(s,s.playerCharacterId,'grow'),growthStage:quote(s,s.playerCharacterId,'grow','stage'),family,proposals:s.social.proposals.filter(p=>p.to===s.playerCharacterId&&p.status==='pending').map(p=>({id:p.id,from:characterById(s,p.from)?.name,kind:p.kind,reason:p.reason,actions:['accept','decline'].map(verb=>socialOffer(s,s.playerCharacterId,verb+':'+p.id))})),obligations:s.social.obligations.filter(o=>o.knownBy.includes(s.playerCharacterId)).map(o=>({...o,fromName:characterById(s,o.from)?.name,toName:characterById(s,o.to)?.name,actions:['repay','forgive','dispute'].map(verb=>socialOffer(s,s.playerCharacterId,verb+':'+o.id))})),lifecycle:selectLifecycle(s),artwork:sceneArtwork(s,gm?.source==='activity'?gm.id:gm?.id??'',undefined,gm?.nodeId)??folioActivityArtwork(s,gm?.source==='activity'||gm?.source==='encounter'?gm.id:undefined),images:{location:locationArtwork(s),campaign:gm?.source==='campaign'?campaignArtwork(s):null,speaker:dialogue&&!dialogue.closed&&s.dialogue.session?characterArtwork(s,s.dialogue.session.speaker,'portrait'):null,player:characterArtwork(s,s.playerCharacterId,'character')},goals:selectGoals(s),opportunities,dialogue,gm,revision:s.revision,now:s.now,player:publicCharacter,scenario:s.scenario,lastResult:publicText(personal(s).lastResult),activity:personal(s).activity,
  stopOnNews:s.stopOnNews,invitations:invitations(s),storylets:publicRequest?availableStorylets(s):[],requestDeadline,
  requestKnown:publicRequest,replyInChronicle:sentReply&&requestDeadline!==null&&s.now<requestDeadline,trial:!quote(s,s.playerCharacterId,'trial').reason,
  people,relationships,chronicle,suggestions,newsSummary:personal(s).newsSummary,
  appeals:s.eventSystem.runs.flatMap(r=>{
   const template=stories.find(t=>t.id===r.story),m=r.messages.at(-1)!;
   if(!template?.intent||m.to!==s.playerCharacterId||!known.has(m.factId)||s.now>=r.deadline)return [];
   if(s.facts.some(f=>f.at>=m.at&&['gift','decline_aid'].includes(f.kind)&&f.actorIds?.includes(s.playerCharacterId)&&f.actorIds.includes(r.bindings.author)))return [];
   const actor=s.npcs[r.bindings.author];
   return [{id:r.id,name:actor.name,deadline:r.deadline,give:quote(s,s.playerCharacterId,'gift',actor.id),decline:quote(s,s.playerCharacterId,'decline_aid',actor.id)}];
  }),
  localActions:['work','rest','wait',...(controlled(s).location==='chengdu'?['explore','buy']:[])].map(id=>quote(s,s.playerCharacterId,id,id==='buy'?'han_seok':controlled(s).location)),
  journeys:routes.filter(r=>r.ends.includes(controlled(s).location)).map(r=>quote(s,s.playerCharacterId,'travel',r.ends.find(h=>h!==controlled(s).location))),
  arts:content.martial.map(m=>({...m,catalogue:martialCatalogue.find(c=>c.id===m.id)!,teacherName:content.npcs.find(n=>n.id===m.teacher)!.name,
   days:controlled(s).martial[m.id],mastery:mastery(s,s.playerCharacterId,m.id),techniques:allTechniques(s).filter(t=>t.art===m.id).map(t=>({...t,unlocked:unlocked(s,s.playerCharacterId).some(c=>c.id===t.id)})),lesson:quote(s,s.playerCharacterId,'learn',m.id),
   training:periods.map(days=>quote(s,s.playerCharacterId,'train',m.id,days))})),
  breakthrough:(()=>{const b=breakthroughCondition(controlled(s)),reason=storyActionReason(s,s.playerCharacterId,'breakthrough',DAY);return {...b,ready:b.ready&&!reason,detail:reason||b.detail}})(),
  letters:chronicle.filter(c=>c.category==='강호 소식'),
  threads:s.eventSystem.runs.flatMap(r=>{
    const first=r.messages[0],last=r.messages.at(-1)!;
    if(!known.has(first.factId))return [];
    return [{id:r.id,title:stories.find(t=>t.id===r.story)!.title,news:known.has(last.factId)&&last.to===s.playerCharacterId?'답신 수신':'발송 목격'}];
  })
 };
}
export function dateText(minutes:number){const days=Math.floor(minutes/DAY);return `강호력 ${138+Math.floor(days/360)}년 ${1+Math.floor(days%360/30)}월 ${1+days%30}일`}
