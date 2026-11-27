import {describe,it,expect} from 'vitest';
import {createGame,dispatch,selectPlayerView,migrateState,StateSchema,DAY,type State} from '../src/engine/game';
import {dialogueOffer,selectDialogue,dialogueMatches} from '../src/engine/dialogue';
import {dialogueTopics,dialogueContentSchema} from '../src/engine/dialogueContent';
import {templates,triggerEvent} from '../src/engine/events';
import {advance} from '../src/engine/time';
import {recordWorldFact,learnFact} from '../src/engine/effects';
import {validateEnvelope} from '../src/storage/save';
import {classify} from '../src/engine/checks';
import {nextRandomWord} from '../src/engine/random';
const fresh=()=>createGame('문답의 자리','commoner','유진',18,5);
function act(s:State,action:string,target?:string,actorId?:string){const r=dispatch(s,{id:'dialogue-'+s.revision,expectedRevision:s.revision,action,target,actorId});if(!r.ok)throw Error(r.error);return r.state}
const say=(s:State,target:string)=>act(s,'dialogue',target);
function topic(id:string,npc='han_seok',s=fresh()){s=act(s,'talk',npc);s=say(s,'topic:'+id);return say(s,'ask')}
const restore=(s:State)=>validateEnvelope(JSON.parse(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'2026-11-27',state:s}))).state;
describe('P1.4B dynamic dialogue',()=>{
 it('D14-01 고정5명 각4화제/8노드 이상, 범용8화제, 유효한 graph',()=>{
  expect(dialogueTopics).toHaveLength(28);
  for(const npc of ['tang_soyeon','jin_mugyeol','qing_mu','seo_yeon','han_seok'])expect(dialogueTopics.filter(t=>t.speaker===npc)).toHaveLength(4);
  const broken=structuredClone(dialogueTopics);broken[0].nodes[0].choices[0].next='missing';
  expect(dialogueContentSchema.safeParse(broken).success).toBe(false);
 });
 it('D14-02 조회·화제목록·반복렌더는 시간/RNG/관계/상태를 바꾸지 않는다',()=>{
  const s=act(fresh(),'talk','han_seok'),before=structuredClone(s);
  for(let n=0;n<8;n++){selectDialogue(s);selectPlayerView(s);dialogueOffer(s,'topic:han_shop')}
  expect(s).toEqual(before);expect(JSON.stringify(selectDialogue(s))).not.toMatch(/longGoal|shortGoal|rng|receipts|personality/);
 });
 it('D14-03 실제 건강·일정·공유 기억·재회에 따라 다른 대사',()=>{
  const s=fresh(),healthy=act(s,'talk','han_seok');s.npcs.han_seok.hp=50;
  expect(selectDialogue(act(s,'talk','han_seok'))!.speech).not.toBe(selectDialogue(healthy)!.speech);
  let helped=fresh();helped.player.herbs=1;helped=act(helped,'gift','han_seok');helped=topic('han_life','han_seok',helped);
  expect(selectDialogue(helped)!.speech).toContain('둘이 기억하는 일');
  const reunion=structuredClone(healthy);advance(reunion,DAY);expect(dialogueMatches(reunion,'han_seok',{op:'reunion'})).toBe(true);
  expect(selectDialogue(act(reunion,'talk','han_seok'))!.speech).toContain('다시 만났');
 });
 it('D14-04 반복 인사·응답·판정·재독으로 신뢰와 효과가 누적되지 않는다',()=>{
  let s=act(fresh(),'talk','han_seok');const trust=s.relations.han_seok;
  for(let n=0;n<3;n++)s=act(s,'talk','han_seok');expect(s.relations.han_seok).toBe(trust);
  s=say(s,'topic:han_life');s=say(s,'ask');s=say(s,'listen');
  const before=structuredClone(s);expect(dialogueOffer(s,'listen').reason).toBeTruthy();
  expect(dispatch(s,{id:'again',expectedRevision:s.revision,action:'dialogue',target:'listen'}).ok).toBe(false);expect(s).toEqual(before);
  s=say(s,'topics');s=say(s,'topic:han_life');const at=s.now;s=say(s,'topics');s=say(s,'topic:han_life');expect(s.now).toBe(at);
 });
 it('D14-05 한석→서연 실제 물품·clock·답신. 수신 전 관계/지식 유지',()=>{
  let s=topic('han_patients'),herbs=s.npcs.han_seok.herbs;
  s=say(s,'parcel');const run=s.eventSystem.runs.find(r=>r.story==='dialogue_clinic')!;
  expect(run.causes).toHaveLength(1);expect(s.npcs.han_seok.herbs).toBe(herbs-1);expect(s.npcs.seo_yeon.herbs).toBe(0);
  expect(s.eventSystem.knowledge.some(k=>k.owner==='seo_yeon'&&k.factId===run.messages[0].factId)).toBe(false);
  const before=s.eventSystem.bonds['seo_yeon>han_seok'];advance(s,360-(s.now-run.started));
  expect(s.npcs.seo_yeon.herbs).toBe(1);expect(s.eventSystem.bonds['seo_yeon>han_seok']).toBe((before??30)+2);
  expect(run.clock).toBe(1);advance(s,360);expect(run.status).toBe('resolved');expect(run.clock).toBe(2);
  expect(s.claims.some(c=>c.factId===run.messages[1].factId)).toBe(true);expect(StateSchema.safeParse(s).success).toBe(true);
 });
 it('D14-06 서연의 장부 화제로 기존 사건과 다른 인물의 기억에 연결',()=>{
  let s=topic('seo_escort','seo_yeon');s=say(s,'waybill');expect(s.eventSystem.runs.some(r=>r.story==='waybill')).toBe(true);
  const run=s.eventSystem.runs.at(-1)!;expect(run.bindings.reader).toBe('han_seok');advance(s,720);expect(run.clock).toBe(1);
 });
 it('D14-07 진무결→청무 서신은 이동 시간을 쓰며 배움은 별도 실제 행동',()=>{
  let s=topic('jin_school','jin_mugyeol');s=say(s,'letter');const run=s.eventSystem.runs.find(r=>r.story==='dialogue_lesson')!;
  expect(run.messages[0].at-run.started).toBe(1800);expect(s.eventSystem.knowledge.some(k=>k.owner==='qing_mu'&&k.factId===run.messages[0].factId)).toBe(false);
  advance(s,3600-(s.now-run.started));expect(run.status).toBe('resolved');expect(s.claims.some(c=>c.factId===run.messages[1].factId)).toBe(true);
  s=act(s,'travel','qingcheng');s=topic('qing_teacher','qing_mu',s);s=say(s,'steps');
  expect(selectDialogue(s)!.opportunities.some(q=>q.target==='steps'&&!q.reason)).toBe(true);
  expect(s.player.martial.steps).toBeUndefined();s=act(s,'learn','steps');expect(s.player.martial.steps).toBe(0);
 });
 it('D14-08 지식은 실제 전달된 뒤에만 증언된다. 새 정보 추가도 반복 보상은 없다',()=>{
  let s=fresh();const f=recordWorldFact(s,{kind:'test_news',text:'봉투를 받은 사람이 확인한 물품 목록',actorIds:['seo_yeon']});learnFact(s,'seo_yeon',f.id,f.text);
  s=topic('daily_news','han_seok',s);s=say(s,'share');expect(s.claims.some(c=>c.factId===f.id)).toBe(false);
  learnFact(s,'han_seok',f.id,f.text,'received');s=say(s,'share');expect(s.claims.some(c=>c.factId===f.id)).toBe(true);
  expect(s.claims.filter(c=>c.factId===f.id)).toHaveLength(1);const trust=s.relations.han_seok;
  expect(dialogueOffer(s,'share').reason).toBeTruthy();expect(s.relations.han_seok).toBe(trust);
 });
 it.each(['dead','moved','incapacitated','travel','schedule'] as const)('D14-09 %s 상대의 장면을 재검사하며 저장 복원해도 재등장하지 않는다',kind=>{
  const s=topic('han_shop');const p=s.npcs.han_seok;
  if(kind==='dead')p.alive=false;if(kind==='moved')p.location='tang';if(kind==='incapacitated')p.hp=0;
  if(kind==='travel'||kind==='schedule')s.autonomy!.schedules.han_seok.task={action:kind==='travel'?'travel':'work',...(kind==='travel'?{target:'tang'}:{}),origin:'chengdu',started:s.now,at:s.now+DAY,fee:kind==='travel'?50:0};
  if(kind==='travel'||kind==='schedule'){const a=s.autonomy!.schedules.han_seok;a.serial=a.cycles+1;a.next=a.task!.at;p.money-=a.task!.fee}
  expect(dialogueOffer(s,'buy').reason).toBeTruthy();expect(selectDialogue(s)!.closed).toBe(true);
  expect(selectDialogue(restore(s))).toEqual(selectDialogue(s));
  const out=dispatch(s,{id:'invalid',expectedRevision:s.revision,action:'dialogue',target:'buy'});expect(out.ok).toBe(false);
 });
 it.each(['rebut','deceive'] as const)('D14-10 %s 실제 D20과 비용/실패·부분성공 분기, 다른 화제로 복귀',response=>{
  let s=topic('han_life');const before=structuredClone(s);s=say(s,response);
  expect(s).toEqual(say(restore(before),response));expect(s.now-before.now).toBe(60);
  expect(s.facts.at(-1)!.outcome).toBeTruthy();expect(dialogueOffer(s,response).reason).toBeTruthy();
  s=say(s,'topics');expect(selectDialogue(s)!.topics.length).toBeGreaterThan(0);s=say(s,'end');expect(selectDialogue(s)).toBeNull();
 });
 it.each(['critical_success','success','partial','failure','critical_failure'] as const)('D14-10 다섯 실제 결과 %s의 표시·계산·저장',outcome=>{
  let s=topic('han_life');
  for(let word=1;word<10000;word++)if(classify(1+nextRandomWord(word)%20+s.player.insight-16)===outcome){s.rng=word;break}
  s=say(s,'rebut');const f=[...s.facts].reverse().find(f=>f.check)!;
  expect(f.outcome).toBe(outcome);expect(classify(f.check!.die+f.check!.modifier-f.check!.dc)).toBe(outcome);
  expect(selectDialogue(s)!.result).toContain('D20 '+f.check!.die);expect(restore(s)).toEqual(s);
 });
 it('D14-04 재독 뒤에도 이미 진입한 심화 화제의 다른 선택을 이어갈 수 있다',()=>{
  let s=topic('han_shop');s=say(s,'listen');s=say(s,'topics');s=say(s,'topic:han_shop');
  expect(s.dialogue.session!.node).toBe('detail');expect(dialogueOffer(s,'buy').reason).toBe('');
 });
 it.each(['moved','dead','expired'] as const)('D14-05 대화 배송 %s 이후 실제 실패·반환·효과 중복 방지',kind=>{
  let s=say(topic('han_patients'),'parcel');const r=s.eventSystem.runs.at(-1)!,stock=s.npcs.han_seok.herbs;
  if(kind==='moved')s.npcs.seo_yeon.location='tang';if(kind==='dead')s.npcs.seo_yeon.alive=false;
  if(kind==='expired'){r.deadline=r.messages[0].at;r.expiresBy=r.deadline}
  advance(s,r.messages[0].at-s.now);expect(r.status).toBe(kind==='expired'?'expired':'cancelled');
  expect(s.npcs.han_seok.herbs).toBe(stock+1);expect(s.npcs.seo_yeon.herbs).toBe(0);
  const returned=s.npcs.han_seok.herbs;advance(s,60);expect(s.npcs.han_seok.herbs).toBe(returned);
 });
 it('D14-11 낮은 신뢰의 거절은 정보를 공개하지 않고 다른 행동이 남는다',()=>{
  const s=fresh();s.relations.han_seok=5;const r=act(s,'talk','han_seok');expect(r.dialogue.session).toBeNull();expect(r.lastResult).toContain('받아들이지');
  expect(r.campaign!.heard).not.toContain('han');expect(act(r,'work').player.money).toBe(s.player.money+100);
 });
 it('D14-12 가변15명 모두 실제 직업/가치/상태 화제를 사용하며 비공개 목표는 출력하지 않는다',()=>{
  for(let n=1;n<=15;n++){
   const s=fresh(),id='resident_'+String(n).padStart(2,'0');s.player.location=s.npcs[id].location;
   const a=topic('daily_work',id,s);expect(selectDialogue(a)!.speech).toContain('오늘 쓸 힘');
   const b=say(say(a,'topics'),'topic:daily_values');expect(selectDialogue(b)!.speech).toContain(s.npcs[id].profile!.values[0]);
   expect(JSON.stringify(selectDialogue(b))).not.toContain(s.npcs[id].profile!.longGoal);
  }
 });
 it('D14-13 대화·예약·처리 영수증 저장 및 중복 명령 거부',()=>{
  let s=topic('han_patients');s=say(s,'parcel');expect(restore(s)).toEqual(s);
  const loaded=restore(s);expect(say(loaded,'end')).toEqual(say(s,'end'));
  expect(dispatch(s,{id:s.processed.at(-1)!,expectedRevision:s.revision,action:'dialogue',target:'parcel'}).ok).toBe(false);
 });
 it('D14-14 기존 v1/v2 필드 누락 저장은 빈 대화로 마이그레이션',()=>{
  const s=fresh();const {dialogue:_,...v2}=s;expect(migrateState(v2).dialogue).toEqual({version:1,session:null,receipts:[],encounters:{}});
  const {eventSystem:__,autonomy:___,campaign:____,...legacy}=v2;
  const old=migrateState({...legacy,schemaVersion:1,contentVersion:'1'});expect(old.dialogue.session).toBeNull();expect(StateSchema.safeParse(old).success).toBe(true);
 });
 it('D14-15 NPC간 talk는 세션을 만들거나 플레이어의 지식을 갱신하지 않는다',()=>{
  const s=fresh(),r=act(s,'talk','seo_yeon','han_seok');expect(r.dialogue.session).toBeNull();expect(r.claims).toEqual(s.claims);
  expect(r.eventSystem.bonds['seo_yeon>han_seok']).toBe(31);const next=act(r,'talk','seo_yeon','han_seok');expect(next.eventSystem.bonds['seo_yeon>han_seok']).toBe(31);
 });
 it('D14-16 once_pair가 개시자와 대상 쌍을 구분하며 구버전 누락 개시자는 player로 해석',()=>{
  const template=templates.find(t=>t.id==='talk_han_seok')!,old=structuredClone(template);
  try{
   template.repeat='once_pair';template.conditions=[{op:'alive',who:'role'},{op:'same_location',who:'role'}];template.effects=[];
   const s=fresh();expect(triggerEvent(s,'talk','han_seok')).toBe(true);expect(triggerEvent(s,'talk','han_seok')).toBe(false);
   const resident=s.npcs.resident_09;resident.location='chengdu';
   expect(triggerEvent(s,'talk','han_seok',{actorId:resident.id})).toBe(true);expect(triggerEvent(s,'talk','han_seok',{actorId:resident.id})).toBe(false);
   delete s.eventSystem.instances[0].actorId;expect(triggerEvent(s,'talk','han_seok')).toBe(false);
   expect(s.eventSystem.instances[1].actorId).toBe(resident.id);
  }finally{Object.assign(template,old)}
 });
});
