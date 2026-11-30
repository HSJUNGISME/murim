import {describe,it,expect} from 'vitest';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,dispatch,StateSchema,migrateState,selectPlayerView,DAY,type State} from '../src/engine/game';
import {expansionEncounters,allEncounters,encounterTemplatesSchema} from '../src/engine/encounterContent';
import {encounterOffer,selectEncounterScene,encounterOpportunities,processEncounters} from '../src/engine/encounters';
import {expansionTopics,allDialogueTopics} from '../src/engine/dialogueContent';
import {content,martialCatalogue} from '../src/engine/content';
import {quote} from '../src/engine/actions';
import {advance} from '../src/engine/time';
import {learnFact,recordWorldFact} from '../src/engine/effects';
import {assetManifestSchema,sceneArtwork} from '../src/engine/assets';
import {nextRandomWord} from '../src/engine/random';
import {classify} from '../src/engine/checks';
const act=(s:State,action:string,target?:string,amount?:number)=>{const r=dispatch(s,{id:'exp-'+s.revision,expectedRevision:s.revision,action,target,amount});if(!r.ok)throw Error(r.error);return r.state};
const current=(s:State)=>s.eventSystem.encounters.episodes.at(-1)!;
const choose=(s:State,c:string)=>act(s,'encounter',current(s).id+':'+c);
const fresh=()=>createGame('확장검수','commoner','무명',18,5);
/** Explicit state fixtures isolate casting/effect boundaries. Browser tests use unmodified new starts. */
function ready(id:string):State{
 let s=fresh();for(const a of Object.values(s.autonomy!.schedules))a.next=100*DAY;s.player.herbs=2;
 for(const p of Object.values(s.npcs))p.money=1000;
 const root=recordWorldFact(s,{kind:'campaign_fractured',text:'검수용 기존 갈등 종료',actorIds:['han_seok','seo_yeon']});s.campaign!.phase='fractured';s.campaign!.resultFact=root.id;
 const t=expansionEncounters.find(t=>t.id===id)!;
 for(const c of t.conditions)if(c.op==='episode'){
  s=ready(c.id);s=choose(s,'intent_support');s=choose(s,'listen');s=choose(s,'commit');s=choose(s,'finish_scene');
 }
 s.player.location=t.location;
 if(t.followPrincipal&&t.roles[0].person)s.npcs[t.roles[0].person].location=t.location;
 if(id==='tang_after')s.decision=true;
 if(id==='wuxia_stone'){s.player.martial.steps=0;const f=recordWorldFact(s,{kind:'learn',text:'검수용 실제 습득',actorIds:['player','qing_mu']});s.claims.push({factId:f.id,text:f.text,at:s.now,source:'fixture'})}
 if(id==='wuxia_reunion'){
  const f=recordWorldFact(s,{kind:'gift',text:'검수용 당사자간 실제 전달',actorIds:['tang_soyeon','resident_01']});
  for(const id of f.actorIds!)learnFact(s,id,f.id,f.text);
 }
 return act(s,'encounter','discover:'+id);
}
describe('P1.4D content',()=>{
 it('C15-01 14독립 원고/4캠페인5인물5무협, 대화14/28/56·12무공 참조',()=>{
  expect(expansionEncounters).toHaveLength(14);for(const [c,n] of [['campaign',4],['character',5],['wuxia',5]]as const)expect(expansionEncounters.filter(t=>t.category===c)).toHaveLength(n);
  expect(new Set(allEncounters().filter(t=>t.id!=='folio_missing_caption').map(t=>t.id)).size).toBe(20);expect(expansionTopics).toHaveLength(14);expect(allDialogueTopics).toHaveLength(47);expect(expansionTopics.flatMap(t=>t.nodes)).toHaveLength(28);expect(expansionTopics.flatMap(t=>t.nodes.flatMap(n=>n.choices))).toHaveLength(56);
  expect(content.martial).toHaveLength(12);expect(martialCatalogue).toHaveLength(12);expect(content.martial.filter(m=>m.playable)).toHaveLength(6);
 });
 it.each(expansionEncounters.map(t=>t.id))('C15-02 %s 실제 준비/다른 목적/기여/자산/기억/미래',id=>{
  let s=ready(id);const before=structuredClone(s),i=current(s);expect(i.status).toBe('active');expect(StateSchema.safeParse(s).success).toBe(true);
  expect(encounterOffer(s,i.id+':commit').reason).toBeTruthy();s=choose(s,'intent_support');s=choose(s,'listen');s=choose(s,'commit');expect(current(s).status).toBe('resolved');
  const t=expansionEncounters.find(t=>t.id===id)!,p=s.npcs[i.bindings.principal];expect(p.goal).not.toBe(before.npcs[p.id].goal);expect(s.claims.some(c=>c.factId===current(s).result)).toBe(true);expect(s.eventSystem.knowledge.some(k=>k.owner===i.bindings.helper&&k.factId===current(s).result)).toBe(true);
  for(const e of t.steps.find(st=>st.id==='commit')!.result!.effects)if(e.op==='asset'&&e.from==='player')expect(s.player[e.resource]).toBe(before.player[e.resource]-e.amount);
  expect(quote(s,'player','encounter','discover:'+id).reason).toBeTruthy();expect(encounterOffer(s,i.id+':commit').reason).toBeTruthy();expect(StateSchema.safeParse(s).success).toBe(true);
 });
 it.each(['critical_success','success','partial','failure','critical_failure']as const)('C15-03 %s 실제 다섯 판정·재시도/결정론/다른 길',outcome=>{
  let s=ready('jin_reason');s=choose(s,'intent_understand');s=choose(s,'listen');for(let n=1;n<10000;n++)if(classify(1+nextRandomWord(n)%20+s.player.insight-16)===outcome){s.rng=n;break}
  const copy=migrateState(JSON.parse(JSON.stringify(s))),result=choose(s,'test');expect(result).toEqual(choose(copy,'test'));expect(current(result).outcome).toBe(outcome);expect(result.facts.some(f=>f.check&&f.outcome===outcome)).toBe(true);
  if(outcome==='failure'){expect(encounterOffer(result,current(result).id+':test').reason).toBeTruthy();expect(current(choose(choose(result,'intent_support'),'commit')).status).toBe('resolved')}
  if(outcome==='critical_failure')expect(current(result).status).toBe('failed');
 });
 it.each(['decline','defer','leave'])('C15-04 %s 이후 독립 실제 목표/자산/관계',c=>{
  let s=ready('seo_choice');const before=s.npcs.seo_yeon.money;s=choose(s,c);advance(s,current(s).deadline-s.now);expect(current(s).status).toBe('resolved');expect(s.npcs.seo_yeon.money).toBe(before-50);expect(s.npcs.seo_yeon.goal).toContain('돌아올 시간');
 });
 it('C15-05 자원 부족은 만료, 자발적 거절은 RNG/비용 없이 실제 기억',()=>{
  let s=ready('seo_choice');s.npcs.seo_yeon.money=0;advance(s,current(s).deadline-s.now);expect(current(s).status).toBe('expired');
  s=ready('jin_reason');s=choose(s,'intent_support');s=choose(s,'listen');s.relations.jin_mugyeol=20;const before=structuredClone(s);s=choose(s,'commit');expect(current(s).outcome).toBe('refused');expect(s.rng).toBe(before.rng);expect(s.player.money).toBe(before.player.money);
 });
 it.each(['death','move','travel'])('C15-06 %s 참여자 무효화와 사망자 재배정 방지',why=>{
  const s=ready('qing_legacy');const p=s.npcs.qing_mu;if(why==='death')p.alive=false;else if(why==='move')p.location='chengdu';else{const a=s.autonomy!.schedules[p.id];a.serial=a.cycles+1;a.next=s.now+2*DAY;a.task={action:'travel',target:'chengdu',origin:p.location,started:s.now,at:a.next,fee:100}}processEncounters(s);expect(current(s).status).toBe('cancelled');expect(encounterOffer(s,'discover:qing_legacy').reason).toBeTruthy();expect(selectEncounterScene(s)?.text??'').not.toContain('청무이 제자');
 });
 it('C15-07 미인지 결과/화제는 공개하지 않으며 실제 증언 뒤에만 후속',()=>{
  let s=ready('han_last');s=choose(s,'leave');s.player.location='tang';advance(s,current(s).deadline-s.now);const f=s.facts.find(f=>f.id===current(s).result)!;
  expect(s.claims.some(c=>c.factId===f.id)).toBe(false);expect(JSON.stringify(selectPlayerView(s))).not.toContain(f.text);
  s.player.location='chengdu';s=choose(s,'inquire');expect(s.claims.some(c=>c.factId===f.id)).toBe(true);
  s=act(s,'talk','han_seok');s=act(s,'dialogue','topic:story_han_last');expect(selectPlayerView(s).dialogue!.speech).toContain('등잔');
 });
 it('C15-08 과제·시계·중복 원장·v1/v2 저장 재현',()=>{
  let s=ready('qing_legacy');s=choose(s,'intent_support');s=choose(s,'listen');const restored=migrateState(JSON.parse(JSON.stringify(s)));expect(restored).toEqual(s);expect(choose(restored,'commit')).toEqual(choose(s,'commit'));
  const v2=fresh()as any;delete v2.eventSystem.encounters.episodes;delete v2.eventSystem.encounters.retired;expect(migrateState(v2).eventSystem.encounters.episodes).toEqual([]);
  const {eventSystem:_,...legacy}=fresh();expect(migrateState({...legacy,schemaVersion:1,contentVersion:'1'}).eventSystem.encounters.episodes).toEqual([]);
 });
 it('C15-09 2추가 전수는 실제 후속/하루/수련. 설정6종은 습득 조작해도 사용 불가',()=>{
  let s=ready('qing_legacy');expect(quote(s,'player','learn','qing_breath').reason).toBeTruthy();s=choose(s,'intent_support');s=choose(s,'listen');s=choose(s,'commit');const at=s.now;s=act(s,'learn','qing_breath');expect(s.now).toBe(at+DAY);expect(s.player.martial.qing_breath).toBe(0);s=act(s,'train','qing_breath',7);expect(s.player.martial.qing_breath).toBe(7);
  for(const m of content.martial.filter(m=>!m.playable)){expect(quote(s,'player','learn',m.id).reason).toContain('미개방');s.player.martial[m.id]=0;expect(quote(s,'player','train',m.id,1).reason).toContain('미개방')}
 });
 it('C15-10 기연과 논검의 준비 무공, 비무의 경지 gate와 비전투 역할',()=>{
  let s=ready('wuxia_stone');s=choose(s,'intent_understand');s=choose(s,'listen');delete s.player.martial.steps;expect(encounterOffer(s,current(s).id+':test').reason).toContain('배워야');
  s=ready('wuxia_ring');s=choose(s,'intent_understand');s=choose(s,'listen');s.player.martial.fist=0;s.npcs.jin_mugyeol.realm=3;expect(encounterOffer(s,current(s).id+':test').reason).toContain('경지');s=choose(s,'intent_support');expect(encounterOffer(s,current(s).id+':commit').reason).toBe('');
 });
 it('C15-11 현재 사실·배역·역할 순서·공유 전달 기억 필수, 임의 코드/불량 조건 거부',()=>{
  const s=fresh();s.player.location='tang';s.npcs.tang_soyeon.location='tang';expect(encounterOffer(s,'discover:wuxia_reunion').reason).toBeTruthy();
  const bad=structuredClone(expansionEncounters)as any;bad[0].conditions=[{op:'eval',code:'1'}];expect(encounterTemplatesSchema.safeParse(bad).success).toBe(false);
  const before=structuredClone(s);for(let n=0;n<5;n++){selectPlayerView(s);encounterOpportunities(s)}expect(s).toEqual(before);
 });
 it('C15-12 인물별 실제 과거 결과가 대화에 반영되고 재독 보상 없음',()=>{
  let s=ready('jin_reason');s=choose(s,'intent_support');s=choose(s,'listen');s=choose(s,'commit');s=act(s,'talk','jin_mugyeol');s=act(s,'dialogue','topic:story_jin_reason');expect(selectPlayerView(s).dialogue!.speech).toContain('검집');const trust=s.relations.jin_mugyeol;s=act(s,'dialogue','topics');s=act(s,'dialogue','topic:story_jin_reason');expect(s.relations.jin_mugyeol).toBe(trust);
 });
 it('C15-13 캠페인 4후속의 원인 사슬/비공개 단서와 결말',()=>{
  let s=ready('fracture_dawn');expect(s.eventSystem.encounters.episodes.filter(i=>i.status==='resolved')).toHaveLength(3);
  s=choose(s,'intent_support');s=choose(s,'listen');s=choose(s,'commit');expect(s.eventSystem.encounters.episodes).toHaveLength(4);for(const i of s.eventSystem.encounters.episodes){expect(i.source).toBeTruthy();expect(s.facts.find(f=>f.id===i.sign)!.causeIds).toContain(i.source)}
 });
 it('C15-14 에셋 미등록/비인지/부재/사망 fallback과 경로/권리 메타 검증',()=>{
  const s=ready('jin_reason'),i=current(s);expect(sceneArtwork(s,i.id)).toBeNull();const asset={id:'test',characterId:'jin_mugyeol',eventId:'jin_reason',type:'scene',path:'/art/test.webp',alt:'검수',version:'1',status:'CANON',source:'fixture',creator:'fixture',license:'fixture',rightsRecord:'fixture'};
  const manifest=assetManifestSchema.parse([asset]);expect(sceneArtwork(s,i.id,manifest)?.id).toBe('test');s.npcs.jin_mugyeol.alive=false;expect(sceneArtwork(s,i.id,manifest)).toBeNull();
  expect(assetManifestSchema.safeParse([{...asset,path:'https://untrusted/a.webp'}]).success).toBe(false);expect(assetManifestSchema.safeParse([{...asset,eventId:'none'}]).success).toBe(false);
 });
 it('C15-15 미개입 캠페인 front 포함 추가5seed ×30/360/1800일 단일 스케줄러 정합성',()=>{
  const rows=[];const start=performance.now();
  for(const seed of ['확장1','확장2','확장3','확장4','확장5']){
   const s=createGame(seed,'commoner','운',18,5);
   for(const days of [30,360,1800]){advance(s,days*DAY-s.now);expect(StateSchema.safeParse(s).success).toBe(true);expect(Object.values(s.npcs).every(p=>p.money>=0&&p.hp>=0)).toBe(true);expect(s.eventSystem.encounters.episodes.length+s.eventSystem.encounters.retired.length).toBe(days>=108?14:days>=40?4:2);rows.push({seed,days,facts:s.facts.length,decisions:s.autonomy!.decisions,fronts:s.eventSystem.encounters.episodes.map(i=>({template:i.template,status:i.status})),retired:s.eventSystem.encounters.retired})}
  }
  mkdirSync('docs/validation',{recursive:true});writeFileSync('docs/validation/p1.4d-simulation.json',JSON.stringify({milliseconds:Math.round(performance.now()-start),rows},null,2)+'\n');
 },60000);
});
it('C15-16 원격에서 시작한 front를 현장 증언으로 발견, 전달 전 NPC 지식 불변',()=>{
 let s=fresh();for(const a of Object.values(s.autonomy!.schedules))a.next=100*DAY;s.player.location='tang';advance(s,17*DAY);
 const i=s.eventSystem.encounters.episodes.find(i=>i.template==='fracture_echo');expect(i).toBeTruthy();expect(s.claims.some(c=>c.factId===i!.sign)).toBe(false);
 s.player.location='chengdu';const before=s.rng;s=act(s,'encounter','discover:fracture_echo');expect(s.rng).toBe(before);expect(s.claims.some(c=>c.factId===i!.sign)).toBe(true);
 // Scene conditions may refer to a previous result, but the current speaker learns it only through explicit testimony.
 s=ready('fracture_lesson');const source=current(s).source!,principal=current(s).bindings.principal;expect(s.eventSystem.knowledge.some(k=>k.owner===principal&&k.factId===source)).toBe(false);
 s=choose(s,'intent_understand');s=choose(s,'listen');expect(s.eventSystem.knowledge.some(k=>k.owner===principal&&k.factId===source)).toBe(true);
});
it('C15-17 원고 예약어·잘못된 배역·이관 종료원장 및 미개방 무공만 가진 비무 차단',async()=>{
 const {dialogueContentSchema}=await import('../src/engine/dialogueContent');const bad=structuredClone(expansionTopics);bad[0].nodes[0].choices[0].id='end';expect(dialogueContentSchema.safeParse(bad).success).toBe(false);
 const cast=structuredClone(expansionEncounters);cast[0].roles[0].sharedWith='helper';expect(encounterTemplatesSchema.safeParse(cast).success).toBe(false);
 const s=fresh();s.eventSystem.encounters.retired=['fake'];expect(StateSchema.safeParse(s).success).toBe(false);s.eventSystem.encounters.retired=[];s.player.martial={sleeve_art:0};expect(quote(s,'player','spar','jin_mugyeol').reason).toContain('배워야');
});
it('C15-18 은혜의 방향을 뒤집지 않으며 미등록 후속/목표 참조를 거부',()=>{
 const s=fresh();s.player.location='tang';s.npcs.tang_soyeon.location='tang';const gift=(a:string,b:string)=>{const f=recordWorldFact(s,{kind:'gift',text:'검수용 방향성 전달',actorIds:[a,b]});for(const id of [a,b])learnFact(s,id,f.id,f.text)};
 gift('resident_01','tang_soyeon');expect(encounterOffer(s,'discover:wuxia_reunion').reason).toBeTruthy();gift('tang_soyeon','resident_01');expect(encounterOffer(s,'discover:wuxia_reunion').reason).toBe('');
 const bad=structuredClone(expansionEncounters);bad[0].conditions.push({op:'episode',id:'missing',scope:'world',statuses:['resolved']});expect(encounterTemplatesSchema.safeParse(bad).success).toBe(false);
});
it('C15-19 배역의 받침에 맞는 실제 한국어 조사 렌더링',()=>{
 const s=ready('qing_legacy');expect(selectEncounterScene(s)?.text).toContain('청무가');expect(selectEncounterScene(s)?.text).not.toContain('청무이');
});
it('C15-20 이동 중 통과한 세계 개시는 현장 목격으로 처리하지 않는다',()=>{
 const s=fresh();for(const a of Object.values(s.autonomy!.schedules))a.next=100*DAY;advance(s,15*DAY+DAY/2);advance(s,DAY,undefined,'tang');
 const i=s.eventSystem.encounters.episodes.find(i=>i.template==='fracture_echo')!;expect(i).toBeTruthy();expect(s.player.location).toBe('tang');expect(s.claims.some(c=>c.factId===i.sign)).toBe(false);
});
it('C15-21 NPC 개인 후속도 미발견 상태에서 실제 기한/자원/가치로 독립 종료',()=>{
 const s=fresh();for(const a of Object.values(s.autonomy!.schedules))a.next=150*DAY;s.player.location='qingcheng';advance(s,85*DAY);
 for(const id of ['tang_after','qing_legacy','jin_reason','seo_choice','han_last'])expect(s.eventSystem.encounters.episodes.some(i=>i.template===id&&i.status!=='active')||s.eventSystem.encounters.retired.includes(id)).toBe(true);
 expect(s.npcs.seo_yeon.goal).toContain('돌아올 시간');expect(s.player.money).toBe(2000);
});
it('C15-22 플레이어만 아는 타인의 장면/결과로 NPC가 목격담을 말하지 않음',()=>{
 let s=ready('fracture_dawn');const principal=current(s).bindings.principal;s.npcs.han_seok.location=s.player.location;
 s=act(s,'talk','han_seok');expect(selectPlayerView(s).dialogue!.topics.some(t=>t.target==='topic:story_fracture_dawn')).toBe(false);
 s=act(s,'dialogue','end');s=act(s,'talk',principal);expect(selectPlayerView(s).dialogue!.topics.some(t=>t.target==='topic:story_fracture_dawn')).toBe(true);
});
