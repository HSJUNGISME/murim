import {mkdirSync,writeFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
import {createGame,dispatch,selectPlayerView,StateSchema,migrateState,DAY,type State} from '../src/engine/game';
import {encounters,encounterTemplatesSchema} from '../src/engine/encounterContent';
import {encounterOffer,selectEncounterScene,observeEncounters} from '../src/engine/encounters';
import {selectSceneCandidates,selectGameMaster} from '../src/engine/gameMaster';
import {goalOffer,selectGoals} from '../src/engine/goals';
import {advance} from '../src/engine/time';
import {nextRandomWord} from '../src/engine/random';
import {classify} from '../src/engine/checks';
import {validateEnvelope} from '../src/storage/save';
function act(s:State,action:string,target?:string,amount?:number){const r=dispatch(s,{id:'experience-'+s.revision,expectedRevision:s.revision,action,target,amount});if(!r.ok)throw Error(r.error);return r.state}
const fresh=(seed='생활0',scenario:'commoner'|'aspirant'='commoner')=>createGame(seed,scenario,'유진',18,5);
function discover(kind='shop_shutter'){
 for(let n=0;n<100;n++){
  let s=fresh('길'+n,kind==='unsteady_step'?'aspirant':'commoner');s=kind==='shop_shutter'?act(s,'work'):kind==='road_promise'?act(s,'explore'):act(s,'learn','steps');
  if(s.eventSystem.encounters.instances.some(i=>i.template===kind))return s;
 }
 throw Error('정상 경로에서 조우를 찾지 못했습니다.');
}
const current=(s:State)=>s.eventSystem.encounters.instances.at(-1)!;
const choose=(s:State,id:string)=>act(s,'encounter',current(s).id+':'+id);
function prepared(kind='shop_shutter',intent='help'){let s=discover(kind);s=choose(s,'intent_'+intent);return choose(s,'survey')}
const restore=(s:State)=>validateEnvelope(JSON.parse(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'2026-11-27',state:s}))).state;
describe('P1.4C experiences',()=>{
 it('X14-01 범용 원고3개와 참조/효과 schema. 조건 부재는 사건을 만들지 않는다',()=>{
  expect(encounters).toHaveLength(3);const bad=structuredClone(encounters);bad[0].steps[0].requires=['unknown'];expect(encounterTemplatesSchema.safeParse(bad).success).toBe(false);
  const s=fresh();s.now=DAY;s.npcs.han_seok.alive=false;observeEncounters(s,{id:'probe',expectedRevision:0,action:'work'});expect(s.eventSystem.encounters.instances).toHaveLength(0);
 });
 it.each(['shop_shutter','unsteady_step','road_promise'])('X14-02 %s 정상 행동에서 발생하고 관찰/준비/복수 접근을 제공한다',kind=>{
  const s=discover(kind);expect(current(s).template).toBe(kind);expect(s.claims.some(c=>c.factId===current(s).sign)).toBe(true);
  const before=structuredClone(s);for(let n=0;n<5;n++){selectPlayerView(s);selectSceneCandidates(s);selectEncounterScene(s)}expect(s).toEqual(before);
  console.log('normal-route',kind,s.seed,s.now);
 });
 it('X14-03 GM이 캠페인/대화/조우/실제 요청을 제공자로 통합하고 조회는 무효과',()=>{
  let s=discover();const sources=selectSceneCandidates(s).map(c=>c.scene.source);expect(sources).toContain('encounter');expect(sources).toContain('campaign');
  s=act(s,'talk','han_seok');expect(selectSceneCandidates(s)[0].scene.source).toBe('dialogue');
  const before=structuredClone(s);selectGameMaster(s);selectPlayerView(s);expect(s).toEqual(before);
 });
 it('X14-04 같은 수선 목적을 자원 분담/제3자/손품으로 실제 해결',()=>{
  const base=prepared(),fund=choose(base,'fund'),third=choose(base,'delegate');
  expect(current(fund).status).toBe('resolved');expect(fund.player.money).toBe(base.player.money-100);expect(fund.npcs.han_seok.money).toBe(base.npcs.han_seok.money);
  expect(current(third).status).toBe('resolved');expect(third.npcs.seo_yeon.money).toBe(base.npcs.seo_yeon.money-50);
  const one=choose(base,'finish');expect(current(one).progress).toBe(1);expect(encounterOffer(one,current(one).id+':finish').reason).toBeTruthy();
  expect(selectEncounterScene(fund)?.options.some(o=>o.action==='work')).toBe(true);
 });
 it('X14-05 대화에서 실제 얻은 문답을 수선 과제의 준비/원인으로 활용',()=>{
  let s=prepared();expect(encounterOffer(s,current(s).id+':evidence').reason).toBeTruthy();
  s=act(s,'talk','han_seok');s=act(s,'dialogue','topic:han_shop');s=act(s,'dialogue','ask');s=act(s,'dialogue','end');
  const clue=s.dialogue.receipts.find(r=>r.topic==='han_shop'&&r.choice==='opening_ask')!.factId;
  s=choose(s,'resume');s=choose(s,'evidence');expect(current(s).progress).toBe(1);expect(s.facts.at(-1)?.causeIds).toContain(clue);
  s=choose(s,'finish');expect(current(s).status).toBe('resolved');
 });
 it.each(['critical_success','success','partial','failure','critical_failure'] as const)('X14-06 실제 D20 %s. 재추첨을 막고 결과를 세계에 기록',outcome=>{
  let s=prepared();for(let w=1;w<10000;w++)if(classify(1+nextRandomWord(w)%20+s.player.insight-15)===outcome){s.rng=w;break}
  const original=structuredClone(s);s=choose(s,'repair');expect(s).toEqual(choose(restore(original),'repair'));expect(current(s).outcome).toBe(outcome);
  expect(s.lastResult).toContain('D20');const step=s.facts.find(f=>f.kind==='encounter_step'&&f.outcome===outcome)!;expect(step.check?.dc).toBe(15);
  if(outcome==='failure'||outcome==='critical_failure')expect(encounterOffer(s,current(s).id+':repair').reason).toContain('같은 준비');
  expect(s.rng).not.toBe(original.rng);
 });
 it('X14-07 실패 뒤 실제 새 준비/다른 접근, NPC 자발적 거절은 판정 실패와 구분',()=>{
  let s=prepared();s.relations.seo_yeon=5;const rng=s.rng;s=choose(s,'delegate');expect(current(s).outcome).toBe('refused');expect(s.rng).toBe(rng);
  s=choose(s,'fund');expect(current(s).status).toBe('resolved');
 });
 it.each(['decline','leave','defer'])('X14-08 %s 뒤 독립 시계와 실제 비용으로 결말',way=>{
  let s=prepared();const at=s.now,money=s.npcs.han_seok.money;s=choose(s,way);
  expect(s.now).toBe(at+(way==='decline'?15:0));expect(s.eventSystem.encounters.focus).toBeNull();
  expect(selectEncounterScene(s)).toBeNull();advance(s,current(s).deadline-s.now);
  expect(current(s).status).toBe('resolved');expect(s.npcs.han_seok.money).toBe(money-100);
 });
 it('X14-09 원격 독립 결과는 실제 지식 전달 전에 UI에 나타나지 않는다',()=>{
  let s=prepared();const i=current(s);s.player.location='tang';advance(s,i.deadline-s.now);
  const result=s.facts.find(f=>f.id===i.result)!;expect(s.claims.some(c=>c.factId===result.id)).toBe(false);expect(JSON.stringify(selectPlayerView(s))).not.toContain(result.text);
  s.player.location='chengdu';s=choose(s,'inquire');expect(s.claims.some(c=>c.factId===result.id)).toBe(true);
 });
 it.each(['death','move','schedule'])('X14-10 %s 이후 무효 장면/효과 차단·저장 왕복',reason=>{
  const s=prepared(),p=s.npcs.han_seok;
  if(reason==='death')p.alive=false;if(reason==='move')p.location='tang';
  if(reason==='schedule'){const a=s.autonomy!.schedules.han_seok;a.serial=a.cycles+1;a.next=s.now+DAY;a.task={action:'work',origin:p.location,started:s.now,at:a.next,fee:0}}
  const before=structuredClone(s);expect(encounterOffer(s,current(s).id+':fund').reason).toBeTruthy();expect(dispatch(s,{id:'invalid',expectedRevision:s.revision,action:'encounter',target:current(s).id+':fund'}).ok).toBe(false);expect(s).toEqual(before);expect(restore(s)).toEqual(s);
  advance(s,1);expect(current(s).status).toBe('cancelled');
 });
 it('X14-11 강한 상대의 공격 gate를 보존하고 협상·보호·이탈은 남는다',()=>{
  let s=prepared('road_promise');s.npcs.jin_mugyeol.realm=3;
  expect(encounterOffer(s,current(s).id+':attack').reason).toContain('경지');expect(encounterOffer(s,current(s).id+':negotiate').reason).toBe('');
  s=choose(s,'intent_protect');expect(encounterOffer(s,current(s).id+':protect').reason).toBe('');s=choose(s,'leave');expect(s.player.alive).toBe(true);
 });
 it('X14-12 치료 과제가 실제 건강과 목표 진척을 바꾼다',()=>{
  let s=prepared('unsteady_step','protect');s=act(s,'goal','medicine');const npc=current(s).bindings.helper,hp=s.npcs[npc].hp;
  for(let w=1;w<10000;w++)if(classify(1+nextRandomWord(w)%20+s.player.insight+s.player.medicine-15)==='success'){s.rng=w;break}
  s=choose(s,'care');expect(s.npcs[npc].hp).toBeGreaterThan(hp);expect(s.goals.active).toBeNull();expect(s.goals.records.at(-1)?.status).toBe('completed');
 });
 it('X14-13 같은 command/성공 접근/한정 조우 반복으로 보상을 복제하지 않는다',()=>{
  let s=prepared();s=choose(s,'fund');const original=structuredClone(s);
  expect(dispatch(s,{id:s.processed.at(-1)!,expectedRevision:s.revision,action:'encounter',target:current(s).id+':fund'}).ok).toBe(false);expect(s).toEqual(original);
  for(let n=0;n<4;n++)s=act(s,'work');expect(s.eventSystem.encounters.instances.filter(i=>i.template==='shop_shutter')).toHaveLength(1);
 });
 it('X14-14 장면/다중 과제/기한/목표/영수증을 저장하고 같은 명령을 재현',()=>{
  let s=prepared();s=act(s,'goal','work');s=choose(s,'finish');expect(restore(s)).toEqual(s);expect(choose(restore(s),'fund')).toEqual(choose(s,'fund'));const done=choose(s,'fund');const explicit=dispatch(done,{id:'experience-'+done.revision,expectedRevision:done.revision,action:'work',actorId:'player'});expect(explicit.ok).toBe(true);if(explicit.ok)expect(explicit.state).toEqual(act(done,'work'));
 });
 it('X14-15 v1/기존v2는 빈 목표/조우로 이관하며 진행 예약은 보존',()=>{
  const s=fresh();const {goals:_,...old}=s;delete (old.eventSystem as Partial<typeof old.eventSystem>).encounters;
  const loaded=migrateState(old);expect(loaded.goals.active).toBeNull();expect(loaded.eventSystem.encounters.instances).toHaveLength(0);expect(loaded.eventSystem.jobs).toEqual(s.eventSystem.jobs);
  const {eventSystem:__,...legacy}=old;expect(migrateState({...legacy,schemaVersion:1,contentVersion:'1'}).goals.records).toEqual([]);
 });
 it('X14-16 개인 목표8개만 표시. 설정·변경·포기는 무시간/무RNG, 완료1회/보상 없음',()=>{
  let s=fresh();expect(selectGoals(s).choices).toHaveLength(8);expect(goalOffer(s,'marriage').reason).toBeTruthy();const before=structuredClone(s);
  s=act(s,'goal','work');expect(s.now).toBe(before.now);expect(s.rng).toBe(before.rng);expect(s.player).toEqual(before.player);
  s=act(s,'goal','wealth');expect(s.goals.records[0].status).toBe('abandoned');s=act(s,'goal','abandon');expect(s.goals.active).toBeNull();
  s=act(s,'goal','work');for(let n=0;n<3;n++)s=act(s,'work');expect(s.goals.active).toBeNull();expect(s.goals.records.at(-1)?.status).toBe('completed');expect(goalOffer(s,'work').reason).toContain('이미');
 });
 it('X14-17 이전 저장의 상대 수치가 들어 있는 원고도 projection에서 숨긴다',()=>{
  let s=act(fresh(),'talk','han_seok');s.dialogue.session!.result='D20 12 + 보정 7 / 난도 16 · 성공';s.lastResult=s.dialogue.session!.result;
  const view=selectPlayerView(s);expect(view.lastResult).not.toContain('난도 16');expect(view.dialogue!.result).not.toContain('보정 7');
 });
});

it('X14-18 새 준비가 생기면 실패 접근을 다시 평가하고 조건 없는 재추첨은 막는다',()=>{
 let s=prepared('road_promise');for(let w=1;w<10000;w++)if(classify(1+nextRandomWord(w)%20+5-16)==='failure'){s.rng=w;break}s=choose(s,'negotiate');
 expect(current(s).status).toBe('active');expect(current(s).outcome).toBe('failure');{
  expect(encounterOffer(s,current(s).id+':negotiate').reason).toBeTruthy();
  s.player.herbs=1;s=act(s,'gift','jin_mugyeol');s=choose(s,'resume');expect(encounterOffer(s,current(s).id+':negotiate').reason).toBe('');
 }
});
it('X14-19 신규 조우가 있는 5개 시드의 30일·1년·5년 독립 진행도 정합성을 유지',()=>{
 const runs=[];const started=performance.now();
 for(const seed of ['길4','길7','길10','길18','길19']){
  const s=act(fresh(seed),'work');expect(current(s).template).toBe('shop_shutter');
  for(const days of [30,360,1800]){advance(s,days*DAY-s.now);expect(StateSchema.safeParse(s).success).toBe(true);expect(current(s).status).not.toBe('active');expect(Object.values(s.npcs).every(p=>p.money>=0&&p.herbs>=0&&p.hp>=0)).toBe(true);runs.push({seed,days,decisions:s.autonomy!.decisions,facts:s.facts.length,sceneStatus:current(s).status,people:Object.keys(s.npcs).length,living:Object.values(s.npcs).filter(p=>p.alive).length})}
 }
 mkdirSync('docs/validation',{recursive:true});writeFileSync('docs/validation/p1.4c-encounter-simulation.json',JSON.stringify({milliseconds:Math.round(performance.now()-started),runs},null,2)+'\n');
},60000);
it('X14-20 사망/부재한 인물의 현재 발언 재생 차단과 불량 저장 참조 거부',()=>{
 const s=prepared();s.npcs.han_seok.alive=false;expect(selectEncounterScene(s)!.text).toContain('일정이 달라졌다');expect(selectEncounterScene(s)!.text).not.toContain('한석은 약방');
 const bad=structuredClone(s);current(bad).bindings.principal='jin_mugyeol';expect(StateSchema.safeParse(bad).success).toBe(false);
 const meta=fresh();meta.eventSystem.encounters.dismissed=['missing'];expect(StateSchema.safeParse(meta).success).toBe(false);
});
it('X14-21 실제 자원 부족은 독립 수선을 성공으로 꾸미지 않는다',()=>{
 const s=prepared();s.npcs.han_seok.money=99;advance(s,current(s).deadline-s.now);expect(current(s).status).toBe('expired');expect(s.npcs.han_seok.money).toBe(99);
});
it.each(['realm','learning','practice','wealth'] as const)('X14-22 %s 목표의 실제 상태 경계와 완료 중복 방지 (상태 fixture)',id=>{
 let s=fresh();if(id==='realm')s.player.realm=1;if(id==='learning')s.player.martial.breathing=0;if(id==='practice')s.player.martial.breathing=7;if(id==='wealth')s.player.money=3000;
 const p=structuredClone(s.player),at=s.now,rng=s.rng;s=act(s,'goal',id);expect(s.goals.active).toBeNull();expect(s.goals.records.at(-1)?.status).toBe('completed');expect(s.player).toEqual(p);expect(s.now).toBe(at);expect(s.rng).toBe(rng);expect(goalOffer(s,id).reason).toContain('이미');
});
it('X14-22 캠페인 참여 목표는 실제 접근을 실행한 뒤에만 달성',()=>{
 let s=act(fresh(),'goal','campaign');
 for(const id of ['discover','ask_han','han_detail','ask_seo','seo_detail','plan'])s=act(s,'campaign',id);
 expect(s.goals.active?.id).toBe('campaign');s=act(s,'campaign','pledge');expect(s.goals.records.at(-1)?.id).toBe('campaign');expect(s.player.money).toBe(1900);
});
it('X14-23 새 템플릿 ID도 기존 조건/배역/효과 조합만으로 실행된다',()=>{
 const old=encounters[0];try{
  encounters[0]={...structuredClone(old),id:'another_shutter',title:'다른 이름의 수선'};
  let s=act(fresh('길4'),'work');expect(current(s).template).toBe('another_shutter');s=choose(s,'intent_help');s=choose(s,'survey');s=choose(s,'fund');expect(current(s).status).toBe('resolved');expect(s.player.money).toBe(2000);
 }finally{encounters[0]=old}
});
it('X14-24 실제 사망은 결말을 취소하며 살아 있는 두 사람의 합의로 꾸미지 않는다 (상태 fixture)',()=>{
 let s=prepared('road_promise');s.player.realm=3;s.npcs.jin_mugyeol.hp=1;s=choose(s,'attack');
 expect(s.npcs.jin_mugyeol.alive).toBe(false);expect(current(s).status).toBe('cancelled');expect(s.lastResult).not.toContain('각자 다음 일을 바라보았다');advance(s,5*DAY);expect(s.npcs.jin_mugyeol.alive).toBe(false);
});
it('X14-25 말로 전한 거절은 실제 기억으로 남으며 같은 거절 보상을 만들지 않는다',()=>{
 let s=prepared();const at=s.now;s=choose(s,'decline');expect(s.now-at).toBe(15);const f=s.facts.find(f=>f.kind==='encounter_declined')!;
 expect(s.eventSystem.knowledge.some(k=>k.owner==='han_seok'&&k.factId===f.id)).toBe(true);expect(encounterOffer(s,current(s).id+':decline').reason).toBeTruthy();
});
it('X14-07 강한 적의 자발적 협상 거절도 주사위 실패로 기록하지 않는다',()=>{
 let s=prepared('road_promise');s.relations.jin_mugyeol=5;const rng=s.rng;s=choose(s,'negotiate');expect(current(s).outcome).toBe('refused');expect(s.rng).toBe(rng);s=choose(s,'leave');expect(s.player.alive).toBe(true);
});
it('X14-26 인연 목표는 플레이어 서신의 원격 수신 기억으로 도착을 누설하지 않는다',()=>{
 let s=fresh();for(const id of ['discover','ask_han','han_detail','ask_seo','seo_detail','plan','pledge','wait_reply'])s=act(s,'campaign',id);
 s=act(s,'goal','bonds');s=act(s,'campaign','report');const run=s.eventSystem.runs.find(r=>r.story==='road_report')!,first=run.messages[0];
 const before=selectGoals(s).active!.progress;expect(before).toBe(2);expect(first.from).toBe('player');
 advance(s,first.at-s.now);expect(s.eventSystem.knowledge.some(k=>k.owner===first.to&&k.factId===first.factId)).toBe(true);
 expect(selectGoals(s).active!.progress).toBe(before);expect(selectPlayerView(s).relationships.some(r=>r.id===first.to)).toBe(false);
 const reply=run.messages[1];advance(s,reply.at-s.now);expect(selectGoals(s).active!.progress).toBe(3);expect(selectPlayerView(s).relationships.some(r=>r.id===first.to)).toBe(true);
});
it('X14-27 모든 목적에서 준비 뒤 실제 가능한 접근이 남고 보호의 부분 진척도 마무리할 수 있다',()=>{
 for(const kind of ['shop_shutter','unsteady_step','road_promise'])for(const intent of ['help','protect']){
  const s=prepared(kind,intent),template=encounters.find(t=>t.id===kind)!,scene=selectEncounterScene(s)!;
  expect(scene.options.some(q=>!q.reason&&template.steps.some(st=>q.target?.endsWith(':'+st.id)))).toBe(true);
 }
 let s=prepared('road_promise','protect');const agility=s.player.profile!.attributes.agility;for(let w=1;w<10000;w++)if(classify(1+nextRandomWord(w)%20+agility-15)==='partial'){s.rng=w;break}s=choose(s,'protect');expect(current(s).progress).toBe(1);s=choose(s,'finish');expect(current(s).status).toBe('resolved');
});
