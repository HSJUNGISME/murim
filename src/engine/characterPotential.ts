export * from './characterPotentialSchema';
import {creationOptionsSchema,origins,upbringings,aptitudeIds,aptitudeNames,attributeIds,extraTraits,extraIds,specialNames,backgroundNames,backgroundTraits,type Potential,type CreationOptions,type Attribute,type Aptitude} from './characterPotentialSchema';
import {traits} from './characters';
import {seedWord,type Start} from './creation';
import {nextRandomWord} from './random';
import {allCharacters,characterById} from './people';
import {controlled,personal} from './control';
import {recordWorldFact,learnFact,informPlayer} from './effects';
import type {State,Command} from './game';
import type {Offer} from './actions';

const clamp=(n:number,a=1,b=10)=>Math.max(a,Math.min(b,n));
export const attributeValue=(p:State['player'],a:Attribute)=>a==='insight'?p.insight:p.profile?.attributes[a]??p.insight;
/** Legacy worlds retain their existing check contract. Newly configured worlds use one relevant attribute. */
export const checkAttribute=(s:State,p:State['player'],a:Attribute)=>attributeValue(p,s.characterRules.contextual?a:'insight');
export function artAptitude(art:string):Aptitude{return art.includes('sword')?'sword':art.includes('blade')?'blade':art==='steps'||art==='mountain_steps'?'movement':art.includes('breath')?'internal':'fist'}
function empty(p:State['player'],legacy:boolean):Potential{return {version:1,background:'ordinary',backgroundApplied:legacy,provenance:legacy?'legacy_neutral':'generated',origin:p.profile?.origin??p.location,upbringing:'기존 생애 보존',experiences:[],preferences:[],aptitudes:Object.fromEntries(aptitudeIds.map(id=>[id,3])) as Potential['aptitudes'],traits:[],discoveries:[],evidence:{},progress:{},changes:[],fate:'ordinary',special:'none',specialKnown:false,resolved:[]}}
export function generatePotential(seed:string,p:State['player'],scenario:Start,options:CreationOptions={},now=0):Potential{
 const o=creationOptionsSchema.parse(options),v=empty(p,false);let word=seedWord(seed+'-potential-'+p.id);const draw=(n:number)=>{word=nextRandomWord(word);return word%n};
 v.identity={desire:p.profile?.shortGoal??'survival',fear:p.profession.includes('약')?'harm':p.location==='qingcheng'?'dishonor':'poverty',need:p.age<18?'security':'learning',contradiction:p.location==='qingcheng'?'pride_learning':'care_livelihood'};
 const identities:Record<string,NonNullable<Potential['identity']>>={tang_soyeon:{desire:'aid',fear:'autonomy',need:'agency',contradiction:'duty_freedom'},qing_mu:{desire:'study',fear:'teaching',need:'learning',contradiction:'safety_curiosity'},jin_mugyeol:{desire:'study',fear:'dishonor',need:'learning',contradiction:'pride_learning'},seo_yeon:{desire:'wealth',fear:'poverty',need:'security',contradiction:'care_livelihood'},han_seok:{desire:'aid',fear:'harm',need:'rest',contradiction:'care_livelihood'}};v.identity=identities[p.id]??v.identity;
 v.fate=o.fate;v.origin=origins[o.origin??(p.location==='qingcheng'?'mountain':'alley')];
 v.upbringing=p.age===0?'아직 성장 경험 없음':upbringings[o.upbringing??(scenario==='aspirant'?'outdoors':'livelihood')];
 for(const a of aptitudeIds){const n=draw(100);v.aptitudes[a]=o.generation==='custom'&&o.fate==='ordinary'?3:o.fate==='blessed'?(n<25?5:n<60?4:3):o.fate==='chaos'?(n<30?1:n<60?5:3):2+draw(3)}
 if(p.age>0){const field=o.upbringing==='reading'?'literature':o.upbringing==='outdoors'?'perception':'trade';v.preferences=[field==='literature'?'reading':field==='perception'?'practice':'livelihood'];v.experiences.push({text:v.upbringing+'의 기초를 익혔다. 특정 스승이나 혈연을 뜻하지 않는다.',at:Math.max(now-p.age*360*1440,now-1440),source:'authored_background'})}
 const pool=extraTraits.filter(t=>p.age>0||t.innate);
 const weighted=pool.filter(t=>p.profession.includes('약')?t.type!=='martial':p.location==='qingcheng'?t.action!=='work':true);
 const t=weighted[draw(weighted.length)];if(t)v.traits.push({id:t.id,active:true,acquiredAt:0});
 // Optional controls are an advanced custom starting condition, never future knowledge.
 const rare=draw(1000),chance=o.fate==='blessed'?35:o.fate==='chaos'?60:10;
 const legacyBackground={fat_regression:'regressor',fat_possession:'possessed',fat_reincarnation:'reincarnated'} as const;
 v.background=o.background??legacyBackground[o.special as keyof typeof legacyBackground]??'ordinary';v.backgroundApplied=v.background==='ordinary';
 v.special=o.special&&['none','fat_blocked','fat_heaven_body'].includes(o.special)?o.special:rare<chance?(['fat_blocked','fat_heaven_body'] as const)[draw(2)]:'none';

 return v;
}
export function initializePotentials(s:State,legacy=true){for(const p of allCharacters(s))if(!p.potential){p.potential=legacy?empty(p,true):generatePotential(s.seed,p,s.scenario,{},s.now);for(const t of p.potential.traits)t.acquiredAt=s.now;const d=s.characterDefinitions[p.id];if(d&&!legacy)d.initial.potential=structuredClone(p.potential);}}
export function configureCharacters(s:State,options:CreationOptions){if(s.now!==0||s.revision!==0||s.characterRules.contextual)throw Error('인물 생성은 새 세계의 시작에서만 실행합니다.');const o=creationOptionsSchema.parse(options);s.characterRules={generation:o.generation,fate:o.fate,difficulty:o.difficulty,saveMode:o.saveMode,contextual:true};
 for(const p of allCharacters(s)){
  p.potential=generatePotential(s.seed,p,s.scenario,p.id==='player'?o:{generation:'random',...(s.characterDefinitions[p.id]?.kind==='fixed'?{special:'none' as const}:{})});
  if(p.id!=='player'){const fixed=s.characterDefinitions[p.id]?.narrative;const selected=fixed?.traitCandidates.find(id=>extraIds.has(id));if(selected)p.potential.traits=[{id:selected,active:true,acquiredAt:0}];if(p.profession.includes('약')||p.profession.includes('의원'))p.potential.aptitudes.medicine=4;} 
  if(p.id==='player'){
   const attrs=o.attributes??{};
   for(const a of attributeIds){if(a==='insight')continue;const explicit=attrs[a];p.profile!.attributes[a]=explicit??(p.age===0?2:clamp((o.generation==='custom'?p.profile!.attributes[a]:3+seedWord(s.seed+'-attribute-'+a)%5)+(o.fate==='blessed'?1:o.fate==='chaos'?(seedWord(s.seed+a)%2?2:-2):0)))}
   if(attrs.insight!==undefined)p.insight=attrs.insight;
   if(p.age===0){p.insight=attrs.insight??2;p.potential.experiences=[];p.potential.preferences=[];}
   p.profile!.origin=p.potential.origin;p.profile!.biography=p.age===0?'아직 성장 이력이 없다.':p.potential.experiences.map(e=>e.text).join(' ');
   if(p.age>0&&o.upbringing==='reading')p.education!.reading=5;
   if(p.age>0&&o.upbringing==='livelihood')p.education!.trade=5;
  }
  // Definition snapshots capture the new beginning once, never on load.
  const d=s.characterDefinitions[p.id];if(d){d.initial.origin=p.potential.origin;d.initial.potential=structuredClone(p.potential);}
 }
 const p=s.player,v=p.potential!;
 applyBackground(s,p);s.characterDefinitions[p.id].initial.potential=structuredClone(v);
}
function emit(s:State,p:State['player'],kind:string,text:string){const f=recordWorldFact(s,{kind,text:p.name+' · '+text,actorIds:[p.id]});learnFact(s,p.id,f.id,f.text);if(p.id===s.playerCharacterId)informPlayer(s,f.id,f.text);return f;}
function discover(s:State,p:State['player'],id:string,text:string){const v=p.potential!;if(v.discoveries.some(d=>d.id===id))return;const f=emit(s,p,'character_discovery',text);v.discoveries.push({id,factId:f.id,at:s.now})}
export function hasTrait(p:State['player'],id:string){return !!p.profile?.traits.includes(id)||!!p.potential?.traits.some(t=>t.id===id&&t.active)}
export function traitAmount(p:State['player'],action:string,effect:string){return extraTraits.filter(t=>t.action===action&&t.effect===effect&&hasTrait(p,t.id)).reduce((n,t)=>n+t.amount,0)}
export function practiceRate(p:State['player'],art:string){const v=p.potential;return !v||v.provenance==='legacy_neutral'?100:clamp(100+(v.aptitudes[artAptitude(art)]-3)*10+traitAmount(p,'train','practice')+(v.special==='fat_heaven_body'?10:0)-(v.special==='fat_blocked'&&artAptitude(art)==='internal'?40:0),30,150)}
export function practice(s:State,p:State['player'],art:string,days=1){if(p.martial[art]===undefined||!p.alive||p.hp<=0||!Number.isInteger(days)||days<1)throw Error('실제로 배운 무학을 살아 있는 인물이 수련해야 합니다.');const before=p.martial[art]??0,v=p.potential,units=days*practiceRate(p,art)+(v?.progress[art]??0),earned=Math.floor(units/100);p.martial[art]=before+earned;if(v)v.progress[art]=units%100;
 if(art==='breathing'){const gain=Math.floor(p.martial[art]/7)-Math.floor(before/7);p.maxQi+=gain;if(gain)p.qi=p.maxQi}
 if(v?.provenance==='generated'){experiencePotential(s,p,'train',days,art);}
}
export function experiencePotential(s:State,p:State['player'],action:string,count=1,target?:string){const v=p.potential;if(!v||v.provenance==='legacy_neutral'||!p.alive)return;
 const field:Aptitude|undefined=action==='train'||action==='learn'?artAptitude(target??''):['talk','persuade','social','dialogue'].includes(action)?'social':action==='work'?'trade':action==='explore'?'perception':action==='care'||action==='wuxia'&&target?.startsWith('treat:')?'medicine':action==='grow'?'literature':action==='exchange'?'fist':undefined;
 v.evidence[action]=(v.evidence[action]??0)+count;
 if(field&&['trade','literature','medicine'].includes(field)){const key='learning:'+field;v.progress[key]=(v.progress[key]??0)+count*(100+(v.aptitudes[field]-3)*10);const gained=Math.floor(v.progress[key]/700);v.progress[key]%=700;if(gained){p.education??={reading:0,trade:0};if(field==='medicine')p.medicine=Math.min(5,p.medicine+gained);else{const skill=field==='trade'?'trade':'reading';p.education[skill]=Math.min(100,p.education[skill]+gained)}}}
 if(field){v.evidence['apt:'+field]=(v.evidence['apt:'+field]??0)+count;if(v.evidence['apt:'+field]>=3)discover(s,p,'apt:'+field,aptitudeNames[field]+' 분야를 직접 익히며 학습 성향을 확인했다. '+['','더딘 편','차근차근 익히는 편','고른 편','빠르게 익히는 편','특히 빠르게 익히는 편'][v.aptitudes[field]])}
 for(const t of extraTraits)if(hasTrait(p,t.id)&&t.action===action&&v.evidence[action]>=t.revealAfter)discover(s,p,t.id,t.name+'의 경향을 여러 경험에서 확인했다. '+t.description);
 for(const id of p.profile?.traits??[])if(legacyTraitObserved(id,action,target)&&v.evidence[action]>=3)discover(s,p,id,(traits.find(t=>t.id===id)?.name??id)+'을 실제 활동에서 확인했다.');
 if(['fat_blocked','fat_heaven_body'].includes(v.special)&&v.evidence.train>=3&&!v.specialKnown){v.specialKnown=true;emit(s,p,'character_discovery',specialNames[v.special]+'의 몸에서 나타나는 수련 반응을 기록했다. 체질만으로 경지나 전수 조건은 바뀌지 않는다.');}
 // Sustained, grounded evolution: at most once per experience group, small changes, never forced morality.
 if(action==='work'&&v.evidence.work===7&&!hasTrait(p,'tem_diligent')){const f=emit(s,p,'character_evolution','일곱 차례 생업을 끝까지 이어가며 근면성실의 습관이 자리 잡았다.');v.traits.push({id:'tem_diligent',active:true,acquiredAt:s.now,source:f.id});v.changes.push({factId:f.id,at:s.now,text:'생업의 반복으로 근면성실 발현'});discover(s,p,'tem_diligent','반복해서 맡은 일을 마치는 자신의 습관을 알게 되었다.')}
 if(p.profile&&field&&(v.evidence['apt:'+field]??0)===7){const axis=field==='social'?'sociability':field==='trade'?'patience':'patience';p.profile.personality[axis]=clamp(p.profile.personality[axis]+2,0,100);const f=emit(s,p,'character_evolution','쌓인 '+aptitudeNames[field]+' 경험이 일상을 대하는 태도를 조금 바꾸었다.');v.changes.push({factId:f.id,at:s.now,text:'반복 경험으로 '+axis+' +2'});}
}
function legacyTraitObserved(id:string,action:string,target?:string){if(['sturdy','frail','poor'].includes(id))return action==='work';if(['bright','slow','patient'].includes(id))return action==='train';if(id==='agile')return action==='train'&&artAptitude(target??'')==='movement';if(id==='sword_gift')return action==='train'&&artAptitude(target??'')==='sword';if(id==='medicine_gift')return action==='care';if(id==='merchant_gift')return action==='work';if(id==='sensitive')return action==='explore';return false;}
export function potentialAfterAction(s:State,cmd:Command,start:number){const p=characterById(s,cmd.actorId??s.playerCharacterId);if(!p?.potential||p.potential.provenance==='legacy_neutral')return;const facts=s.facts.slice(start).filter(f=>f.actorIds?.includes(p.id));if(facts.some(f=>f.kind==='refused')||['settings','martial','scene','goal','character'].includes(cmd.action))return;
 for(const f of facts)reactToExperience(s,p.id,f.id);
 if(cmd.action!=='train')experiencePotential(s,p,cmd.action,1,cmd.target);
 if(cmd.action==='work'){p.money+=traitAmount(p,'work','money');if(p.profile)p.profile.fatigue=clamp(p.profile.fatigue+traitAmount(p,'work','fatigue'),0,100)}
 if(cmd.action==='rest')p.hp=clamp(p.hp+traitAmount(p,'rest','health'),0,100);
}
export function potentialUtility(p:State['player'],action:string,target?:string){const v=p.potential;if(!v||v.provenance==='legacy_neutral')return 0;const field=action==='work'?'trade':action==='explore'?'perception':['talk','persuade'].includes(action)?'social':action==='deceive'?'strategy':action==='aid'?'medicine':undefined;const identity=v.identity;const motive=action==='work'?'wealth':['train','learn','spar'].includes(action)?'study':['talk','persuade'].includes(action)?'social':action==='travel'?'travel':['rest','wait'].includes(action)?'survival':'aid';const personal=(identity?.desire===motive?5:0)+(identity?.fear==='poverty'&&p.money<300&&action==='work'?8:0)+(identity?.need==='rest'&&p.hp<70&&action==='rest'?10:0)+(identity?.contradiction==='pride_learning'&&p.hp>70&&action==='spar'?4:0)+(identity?.contradiction==='duty_freedom'&&(p.profile?.fatigue??0)>60&&action==='travel'?6:0);return personal+(field?(v.aptitudes[field as Aptitude]-3)*3:0)+traitAmount(p,action,'utility')+(action==='talk'?extraTraits.filter(t=>hasTrait(p,t.id)).reduce((n,t)=>n+(t.socialPenalty??0),0):0)+(['train','learn'].includes(action)?(v.aptitudes[artAptitude(target??'')]-3)*4:0)}
export function potentialError(s:State){const facts=new Map(s.facts.map(f=>[f.id,f]));for(const p of allCharacters(s)){const v=p.potential;if(!v)continue;if(Object.entries(v.progress).some(([key,n])=>key.startsWith('learning:')?!['trade','medicine','literature'].includes(key.slice(9))||n>=700:!Object.hasOwn(p.martial,key)||n>=100))return '성장 진척 범위 오류';if(new Set(v.traits.map(t=>t.id)).size!==v.traits.length||new Set(v.discoveries.map(d=>d.id)).size!==v.discoveries.length||new Set(v.resolved).size!==v.resolved.length)return '특성 중복 오류';if(v.discoveries.some(d=>d.at>s.now||facts.get(d.factId)?.at!==d.at||facts.get(d.factId)?.kind!=='character_discovery'||!facts.get(d.factId)?.actorIds?.includes(p.id)||(d.id.startsWith('apt:')?!aptitudeIds.includes(d.id.slice(4) as Aptitude):!p.profile?.traits.includes(d.id)&&!v.traits.some(t=>t.id===d.id)))||v.changes.some(c=>c.at>s.now||facts.get(c.factId)?.at!==c.at||facts.get(c.factId)?.kind!=='character_evolution'||!facts.get(c.factId)?.actorIds?.includes(p.id))||v.traits.some(t=>t.acquiredAt>s.now||t.source&&!facts.has(t.source)))return '특성 경험 참조 오류';}return ''}
export function potentialOffer(s:State,actor:string,target?:string,prepaid=0):Offer{const p=characterById(s,actor),v=p?.potential;const q:Offer={action:'character',target,label:'자신의 경험을 살핀다',minutes:60,fee:0,reason:'',detail:'스스로 경험한 범위에서 자질과 기억을 확인한다.'};if(!p?.alive||!v||v.provenance!=='generated'||p.hp<=0)q.reason='자신의 경험을 살필 수 없습니다.';
 else if(target==='body'){q.label='호흡과 몸의 반응을 관찰한다';q.detail='1시간 · 심법 수련3일 이상 · 몸의 실제 반응을 확인';if((v.evidence.train??0)<3||v.resolved.includes('body'))q.reason='아직 살펴볼 만큼 수련하지 않았거나 이미 확인했습니다.';}
 else if(target==='compare'){q.label='서로 익힌 무학의 보폭을 비교한다';q.minutes=1440;q.fee=100;q.detail='1일 · 연구비1량 · 확인한 상성 분석 특성과 실제 두 무공의 수련3일 이상 필요';const pair=Object.keys(p.martial).filter(id=>p.martial[id]>=3).sort().slice(0,2).join('|');if(!v.discoveries.some(d=>d.id==='mar_matchup')||!hasTrait(p,'mar_matchup')||pair.split('|').length<2||v.resolved.includes('compare:'+pair))q.reason='확인한 특성과 비교할 실제 무학 경험이 필요합니다.';}
 else if(target==='opportunity'){q.label='수련에서 우연히 맞은 호흡을 되짚는다';q.minutes=1440;q.detail='1일 · 직접 배운 무학의 실제 수련을 하루 잇는다. 새 무공이나 돌파를 보장하지 않는다.';if(!fateOpportunity(s,p))q.reason='지금 되짚을 만한 수련 경험이 없습니다.';}
 else q.reason='지원하지 않는 경험입니다.';if(p&&p.money+prepaid<q.fee)q.reason='연구비가 부족합니다.';return q;}
function fateOpportunity(s:State,p:State['player']){const v=p.potential;if(!v||v.provenance!=='generated'||!Object.keys(p.martial).length||(v.evidence.train??0)<3)return false;const era=Math.floor(s.now/(30*1440));return !v.resolved.includes('chance:'+era)&&seedWord(s.seed+'-chance-'+p.id+'-'+era)%100<(v.fate==='blessed'?45:v.fate==='chaos'?30:15)}
export function performPotential(s:State,actor:string,target:string,prepaid=0){const q=potentialOffer(s,actor,target,prepaid);if(q.reason)return q.reason;const p=characterById(s,actor)!,v=p.potential!;
 if(target==='compare'){const pair=Object.keys(p.martial).filter(id=>p.martial[id]>=3).sort().slice(0,2);v.resolved.push('compare:'+pair.join('|'));p.money-=q.fee-prepaid;for(const art of pair)practice(s,p,art);emit(s,p,'character_growth','두 가지 무학에서 달라지는 보폭을 실제로 비교했다. 연구비1량을 쓰고 각 무학의 수련을 이었다.');return ''}
 if(target==='opportunity'){v.resolved.push('chance:'+Math.floor(s.now/(30*1440)));const art=Object.keys(p.martial).sort()[0];practice(s,p,art);emit(s,p,'character_growth','낯익은 동작 사이의 어긋난 호흡을 직접 맞추었다. 배운 무학의 수련이 쌓였다.');return ''}
 v.resolved.push(target);
 {if(v.special!=='none')v.specialKnown=true;emit(s,p,'character_discovery',v.special==='fat_blocked'?'기초 내공을 잇는 속도가 느리다. 절맥의 제한을 기록하고 다른 무학과 진료의 길도 살핀다.':v.special==='fat_heaven_body'?'천무지체의 적응 반응을 확인했다. 몸의 잠재력과 실제 배운 무학은 서로 다르다.':'몸과 호흡을 살폈다. 특별한 체질이라고 단정할 근거는 없었다.');}return '';
}
export function selectPotential(s:State){const p=controlled(s),v=p.potential;if(!v)return null;const known=new Set(v.discoveries.map(d=>d.id));return {background:backgroundNames[v.background],origin:v.origin,upbringing:v.upbringing,experiences:v.experiences,preferences:v.preferences,personality:p.profile?Object.entries(p.profile.personality).map(([id,n])=>({id,tendency:n>=65?'높은 편':n<=35?'낮은 편':'고른 편'})):[],values:p.profile?.values??[],fate:v.fate,special:v.specialKnown?specialNames[v.special]:null,previous:v.previous?.text,aptitudes:aptitudeIds.filter(a=>known.has('apt:'+a)).map(id=>({id,name:aptitudeNames[id],level:v.aptitudes[id]})),traits:[...(p.profile?.traits??[]),...v.traits.filter(t=>t.active).map(t=>t.id)].filter(id=>known.has(id)).map(id=>({id,name:extraTraits.find(t=>t.id===id)?.name??traits.find(t=>t.id===id)!.name,description:extraTraits.find(t=>t.id===id)?.description??'기존 생애에서 확인한 특성'})),opportunities:['body','compare','opportunity'].map(t=>potentialOffer(s,p.id,t)).filter(q=>!q.reason),changes:v.changes,training:Object.keys(p.martial).map(id=>({id,known:known.has('apt:'+artAptitude(id)),rate:known.has('apt:'+artAptitude(id))?practiceRate(p,id):undefined})),mode:s.characterRules.saveMode,difficulty:s.characterRules.difficulty};}

/** Only called when this person actually receives/experiences a fact, never from a world-state query. */
export function reactToExperience(s:State,owner:string,factId:string){
 const p=characterById(s,owner),v=p?.potential;
 if(!p?.alive||!p.profile||!v||v.provenance!=='generated')return;
 const f=s.facts.find(f=>f.id===factId);
 if(!f||f.kind.startsWith('character_')||v.resolved.includes('reaction:'+factId))return;
 const defeat=f.actorIds?.[0]===owner&&['failure','critical_failure'].includes(f.outcome??'');
 const family=f.kind==='birth'&&f.actorIds?.includes(owner)||['social_spouse','marriage','mentor'].includes(f.kind)&&f.actorIds?.includes(owner);
 const loss=!!f.deaths?.some(id=>id!==owner); // Caller already established real knowledge of the death.
 const strain=p.hp<40||p.money<100;
 if(!defeat&&!family&&!loss&&!(strain&&['work','rest','injury','hostile','spar','combat_end'].includes(f.kind)))return;
 v.resolved.push('reaction:'+factId);v.evidence.significant=(v.evidence.significant??0)+1;
 if(v.evidence.significant%3!==0||s.now-(v.evidence.lastEvolution??-100000)<7*1440)return;
 v.evidence.lastEvolution=s.now;
 const profile=p.profile,personality=profile.personality;
 const motive=loss?'social':strain&&(personality.courage<65||profile.values.includes('생존'))?'survival':defeat&&profile.values.includes('무학')&&(personality.ambition+personality.patience>=100)?'study':family?'aid':profile.values.includes('명예')?'social':'survival';
 profile.shortGoal=motive;
 if(family&&!profile.values.includes('가족'))profile.values=[profile.values[0],'가족' as const,...profile.values.slice(1).filter(a=>a!=='가족')].slice(0,3);
 if(loss&&v.identity)v.identity.need='company';if(strain&&v.identity)v.identity.need='security';
 if(motive==='survival'&&defeat&&hasTrait(p,'tem_competitive')){const t=v.traits.find(t=>t.id==='tem_competitive'&&t.active);if(t){t.active=false;if(!hasTrait(p,'tem_cautious'))v.traits.push({id:'tem_cautious',active:true,acquiredAt:s.now,source:f.id});}}
 const axis=motive==='study'?'patience':motive==='social'?'loyalty':motive==='aid'?'altruism':'courage';
 personality[axis]=clamp(personality[axis]+(motive==='survival'?-2:2),0,100);
 const text=loss?'전해 들은 상실과 자신의 기억을 되짚으며 남은 인연을 돌보기로 했다.':motive==='study'?'여러 번의 뜻밖의 결과를 배움의 문제로 받아들였다.':motive==='survival'?'거듭된 부담 끝에 당장의 회복과 생계를 먼저 살피기로 했다.':'여러 경험 끝에 지금 지킬 사람과 약속을 다시 생각했다.';
 const change=recordWorldFact(s,{kind:'character_evolution',text:p.name+' · '+text,actorIds:[owner],causeIds:[f.id]});
 // Avoid notification recursion while retaining the same knowledge/claim contract.
 learnFact(s,owner,change.id,change.text);if(owner===s.playerCharacterId)informPlayer(s,change.id,change.text);
 v.changes.push({factId:change.id,at:s.now,text});
}

/** Starting backgrounds use existing traits; archived previous-life records are never executed. */
function applyBackground(s:State,p:State['player']){const v=p.potential!;if(v.backgroundApplied)return;v.backgroundApplied=true;const id=backgroundTraits[v.background];if(!id)return;
 const f=emit(s,p,'character_background',backgroundNames[v.background]+'의 배경으로 시작한다. 이는 선택한 인물 설정이며 다른 세계의 인물·사건·미래 지식을 뜻하지 않는다.');
 if(!hasTrait(p,id))v.traits.push({id,active:true,acquiredAt:s.now,source:f.id});
 discover(s,p,id,(extraTraits.find(t=>t.id===id)!.name)+'의 스타팅 특성을 지녔다. '+extraTraits.find(t=>t.id===id)!.description);
}
export function migrateBackgrounds(s:State){
 const mapping={fat_regression:'regressor',fat_possession:'possessed',fat_reincarnation:'reincarnated'} as const;
 for(const p of allCharacters(s)){const v=p.potential;if(!v||v.backgroundApplied)continue;v.background=mapping[v.previous?.kind??v.special as keyof typeof mapping]??v.background;v.backgroundApplied=true;}
 for(const a of Object.values(s.autonomy?.schedules??{}))if(a.task?.action==='character'&&a.task.target==='memory'){const p=allCharacters(s).find(p=>s.autonomy!.schedules[p.id]===a)!;p.money+=a.task.fee;a.task=null;a.next=Math.max(a.next,s.now);}
}
export function traitCheckBonus(p:State['player'],action:string){return extraTraits.filter(t=>t.action===action&&hasTrait(p,t.id)).reduce((sum,t)=>sum+(t.checkBonus??0),0)}
