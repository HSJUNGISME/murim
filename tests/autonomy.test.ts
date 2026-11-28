import {describe,it,expect} from 'vitest';
import {createGame,dispatch,StateSchema,migrateState,type State,selectPlayerView} from '../src/engine/game';
import {advance} from '../src/engine/time';
import {candidates,processAutonomy} from '../src/engine/autonomy';
import {traits} from '../src/engine/characters';
import {bindRoles,roleRule,beginStory} from '../src/engine/correspondence';
import {validateEnvelope} from '../src/storage/save';

const initial=(seed='스무 사람')=>createGame(seed,'commoner','윤',18,5);
const restore=(s:State)=>validateEnvelope(JSON.parse(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'2026-11-27',state:s}))).state;
function wait(s:State){
 const r=dispatch(s,{id:'wait-'+s.revision,expectedRevision:s.revision,action:'wait'});
 if(!r.ok)throw Error(r.error);return r.state;
}
describe('P1.3 자율 생애',()=>{
 it('고정 5명·가변 15명·특성 15종의 정체성과 초기 조건을 복원한다',()=>{
  const a=initial(),b=initial();
  expect(a).toEqual(b);expect(restore(a)).toEqual(a);
  expect(Object.keys(a.npcs)).toHaveLength(20);expect(traits).toHaveLength(15);
  expect(new Set(Object.values(a.npcs).map(n=>n.name)).size).toBe(20);
  expect(new Set(Object.values(a.npcs).flatMap(n=>n.profile!.traits)).size).toBe(15);
  expect(Object.values(a.npcs).every(n=>n.profile!.values.length>=2&&n.age>=18)).toBe(true);
 });
 it('같은 상태에서 성격·목표·가치가 다른 인물은 다른 행동을 고른다',()=>{
  const a=initial(),b=structuredClone(a),id='resident_12';
  const p=a.npcs[id],q=b.npcs[id];
  p.money=q.money=500;p.martial=q.martial={breathing:0};
  p.profile!.shortGoal='study';p.profile!.values=['무학','명예'];p.profile!.personality.patience=100;p.profile!.traits=['patient'];
  q.profile!.shortGoal='social';q.profile!.values=['애정','은의'];q.profile!.personality.sociability=100;q.profile!.traits=[];
  expect(candidates(a,id)[0].action).toBe('train');
  expect(candidates(b,id)[0].action).toBe('talk');
 });
 it('30일간 미개입해도 NPC 자산·무공·관계·일정이 실제로 바뀐다',()=>{
  const s=initial(),before=structuredClone(s);
  advance(s,30*1440);
  expect(s.autonomy!.decisions).toBeGreaterThan(60);
  expect(Object.values(s.npcs).some(p=>p.money!==before.npcs[p.id].money)).toBe(true);
  expect(Object.values(s.npcs).some(p=>Object.values(p.martial).some(n=>n>0))).toBe(true);
  expect(Object.keys(s.eventSystem.bonds).some(k=>!k.includes('player'))).toBe(true);
  expect(s.eventSystem.runs.some(r=>r.story==='unfinished_lesson'&&r.status==='resolved')).toBe(true);
  expect(StateSchema.safeParse(s).success).toBe(true);
 });
 it('현재 자원·체력·방향성 관계가 자율 선택과 실제 비용에 반영된다',()=>{
  const s=initial(),id='resident_12',p=s.npcs[id],a=s.autonomy!.schedules[id];
  p.money=0;p.profile!.shortGoal='wealth';a.next=s.now;
  expect(candidates(s,id)[0].action).toBe('work');
  processAutonomy(s);expect(a.task?.action).toBe('work');expect(p.money).toBe(0);
  advance(s,1440);expect(p.money).toBe(100);
  p.hp=30;p.money=500;p.profile!.fatigue=80;a.next=s.now;processAutonomy(s);
  expect(a.task?.action).toBe('rest');expect(p.money).toBe(400);
  advance(s,1440);expect(p.hp).toBe(45);
 });
 it('독립 여행의 출발·도착과 자산을 일정에 저장하며 이동 중에는 배역에서 빠진다',()=>{
  const s=initial(),id='resident_12',p=s.npcs[id],a=s.autonomy!.schedules[id];
  p.money=500;p.profile!.home='tang';p.profile!.shortGoal='travel';a.next=s.now;
  processAutonomy(s);
  expect(a.task?.action).toBe('travel');expect(p.location).toBe('chengdu');expect(p.money).toBe(450);
  expect(bindRoles(s,[roleRule.parse({name:'person',person:id})])).toBeNull();
  const resumed=restore(s);advance(s,1440);advance(resumed,1440);
  expect(s).toEqual(resumed);expect(p.location).toBe('tang');
 });
 it('사망자는 진행 중 일정과 배역을 잃고 생존자가 직접 안 죽음에서 다음 사건이 생긴다',()=>{
  const s=initial(),author=s.npcs.resident_12,dead=s.npcs.han_seok;
  author.profile!.contact=dead.id;author.profile!.hook='loss';
  const f={id:'fact-'+s.nextId++,at:0,kind:'hostile',text:'한석의 죽음을 직접 보았다.',actorIds:[dead.id,author.id],deaths:[dead.id]};
  s.facts.push(f);s.memories.push({owner:author.id,factId:f.id,at:0,text:f.text});
  s.eventSystem.knowledge.push({owner:author.id,factId:f.id,at:0,source:'experienced'});
  dead.alive=false;dead.hp=0;s.autonomy!.schedules[dead.id].next=0;
  s.autonomy!.schedules[author.id].next=0;processAutonomy(s);
  expect(s.autonomy!.schedules[dead.id].task).toBeNull();
  expect(s.autonomy!.schedules[dead.id].next).toBe(Number.MAX_SAFE_INTEGER);
  expect(s.eventSystem.runs.some(r=>r.story==='survivors_word'&&r.bindings.author===author.id)).toBe(true);
  expect(bindRoles(s,[roleRule.parse({name:'person',person:dead.id})])).toBeNull();
 });
 it('먼 곳의 사건은 플레이어와 무관한 NPC에게 즉시 전해지지 않는다',()=>{
  const s=initial();s.player.location='qingcheng';
  const id='resident_12',other='resident_13';s.npcs[id].profile!.hook='apprentice';
  const claims=structuredClone(s.claims);
  expect(beginStory(s,'unfinished_lesson',{initiator:id})).toBe(true);
  const r=s.eventSystem.runs[0],f=r.messages[0].factId;
  expect(s.claims).toEqual(claims);
  expect(s.eventSystem.knowledge.some(k=>k.factId===f&&k.owner===other)).toBe(false);
  advance(s,120);
  expect(s.eventSystem.knowledge.some(k=>k.factId===f&&k.owner===r.bindings.reader)).toBe(true);
  expect(s.claims).toEqual(claims);
 });
 it('동일 명령·일정은 재현되고 메뉴 조회는 세계를 움직이지 않는다',()=>{
  const play=()=>{let s=initial();for(let i=0;i<30;i++)s=wait(s);return s};
  const s=play();expect(s).toEqual(play());
  const before=structuredClone(s);selectPlayerView(s);candidates(s,'resident_12');expect(s).toEqual(before);
  processAutonomy(s);expect(s).toEqual(before);
 });
 it('진행 중 작업과 이전 v1·v2 저장을 이관해 다음 일정을 한 번 처리한다',()=>{
  const s=initial();advance(s,3*1440+5*23+10);
  const loaded=restore(s);advance(s,5*1440);advance(loaded,5*1440);expect(s).toEqual(loaded);
  const raw=JSON.parse(JSON.stringify(initial()));delete raw.autonomy;
  // Simulate the pre-lifecycle v2 format; these fields did not exist in that save.
  delete raw.characterDefinitions;delete raw.social;for(const person of [raw.player,...Object.values(raw.npcs)] as {life?:unknown}[])delete person.life;
  for(const id of Object.keys(raw.npcs))if(id.startsWith('resident_'))delete raw.npcs[id];
  raw.facts=raw.facts.filter((f:{kind:string})=>f.kind!=='acquaintance');
  raw.memories=[];raw.eventSystem.knowledge=[];raw.eventSystem.bonds={};
  const v2=migrateState(raw);expect(Object.keys(v2.npcs)).toHaveLength(20);expect(v2.rng).toBe(raw.rng);
  delete raw.eventSystem;raw.schemaVersion=1;raw.contentVersion='1';
  const v1=migrateState(raw);expect(v1.worldId).toBe(raw.worldId);expect(v1.now).toBe(raw.now);
  expect(StateSchema.safeParse(v1).success).toBe(true);
 });
});

it('NPC의 직접 부탁은 도착 뒤 표시되고, 플레이어가 수락하거나 거절하기 전에는 약초를 가져가지 않는다',()=>{
 const s=initial(),actor=s.npcs.resident_01;
 actor.location=s.player.location;s.player.herbs=1;
 const sent=dispatch(s,{id:'ask-player',actorId:actor.id,expectedRevision:s.revision,action:'aid',target:'player'});
 expect(sent.ok).toBe(true);if(!sent.ok)return;
 expect(selectPlayerView(sent.state).appeals).toHaveLength(0);expect(sent.state.player.herbs).toBe(1);
 advance(sent.state,120);
 expect(selectPlayerView(sent.state).appeals).toHaveLength(1);expect(sent.state.player.herbs).toBe(1);
 const accept=dispatch(sent.state,{id:'accept',expectedRevision:sent.state.revision,action:'gift',target:actor.id});
 const decline=dispatch(sent.state,{id:'decline',expectedRevision:sent.state.revision,action:'decline_aid',target:actor.id});
 expect(accept.ok).toBe(true);expect(decline.ok).toBe(true);
 if(accept.ok){expect(accept.state.player.herbs).toBe(0);expect(selectPlayerView(accept.state).appeals).toHaveLength(0)}
 if(decline.ok){expect(decline.state.player.herbs).toBe(1);expect(selectPlayerView(decline.state).appeals).toHaveLength(0)}
});
it('실행 도중 이동한 거래 대상의 일정을 취소하고 예약금을 한 번만 환불한다',()=>{
 const s=initial(),id='resident_12',a=s.autonomy!.schedules[id],p=s.npcs[id];
 a.task={action:'buy',target:'han_seok',started:0,at:30,origin:'chengdu',fee:50};a.next=30;a.serial=1;p.money=100;
 s.npcs.han_seok.location='tang';
 advance(s,30);expect(p.money).toBe(150);expect(p.herbs).toBe(0);
 const after=structuredClone(s);processAutonomy(s);expect(s).toEqual(after);
 expect(s.autonomy!.failures).toBe(1);
});
it('알려지지 않은 일정·인물·과거 완료시각을 넣은 가져오기는 거부한다',()=>{
 const s=initial();s.autonomy!.schedules.resident_12.task={action:'work',started:0,at:1,origin:'chengdu',fee:0};
 s.autonomy!.schedules.resident_12.next=1;s.now=10;
 expect(()=>restore(s)).toThrow();
 const bad=JSON.parse(JSON.stringify(initial()));bad.autonomy.schedules.resident_12.task={action:'eval',started:0,at:1,origin:'chengdu',fee:0};
 expect(()=>migrateState(bad)).toThrow();
});

it('이동 중인 플레이어는 옛 거점의 목격과 NPC의 교류 대상으로 쓰이지 않는다',()=>{
 const s=initial();
 const actor=s.npcs.resident_12;actor.profile!.hook='apprentice';
 const before=structuredClone(s.claims);
 expect(beginStory(s,'unfinished_lesson',{initiator:actor.id,observerAway:true})).toBe(true);
 expect(s.claims).toEqual(before);
 expect(candidates(s,actor.id,'player').some(c=>c.target==='player')).toBe(false);
});
it('장기 수련 도중 사망하면 중단 옵션과 무관하게 그 분에서 종료한다',()=>{
 const s=initial(),id='resident_12',attacker=s.npcs[id];
 s.stopOnNews=false;s.player.hp=1;s.player.martial.breathing=0;
 attacker.realm=3;attacker.insight=10;
 const a=s.autonomy!.schedules[id];
 a.next=60;a.serial=1;a.task={action:'hostile',target:'player',started:0,at:60,origin:'chengdu',fee:0};
 const result=dispatch(s,{id:'unsafe-training',expectedRevision:0,action:'train',target:'breathing',amount:30});
 expect(result.ok).toBe(true);
 if(result.ok){
  expect(result.state.now).toBe(60);
  expect(result.state.player.alive).toBe(false);
  expect(result.state.lastResult).toContain('생애가 여기서 끝났다');
  expect(result.state.activity).toBeNull();
 }
});

it('같은 서신의 발송을 목격한 뒤 수신을 보아도 일지에 중복 추가하지 않는다',()=>{
 const s=initial(),id='resident_12';s.npcs[id].profile!.hook='apprentice';
 expect(beginStory(s,'unfinished_lesson',{initiator:id})).toBe(true);
 const first=s.eventSystem.runs[0].messages[0];
 advance(s,120);
 expect(s.claims.filter(c=>c.factId===first.factId)).toHaveLength(1);
});

it('두 NPC가 같은 마지막 약초를 사려 하면 ID 순서로 한 명만 사고 다른 예약금은 돌아온다',()=>{
 const s=initial();s.npcs.han_seok.herbs=1;
 const ids=['resident_12','resident_13'];
 for(const id of ids){
  const p=s.npcs[id],a=s.autonomy!.schedules[id];
  p.money=450;p.herbs=0;
  a.serial=1;a.next=30;a.task={action:'buy',target:'han_seok',started:0,at:30,origin:'chengdu',fee:50};
 }
 advance(s,30);
 expect(s.npcs.han_seok.herbs).toBe(0);
 expect(s.npcs.resident_12.herbs+s.npcs.resident_13.herbs).toBe(1);
 expect(s.npcs.resident_12.money+s.npcs.resident_13.money).toBe(950);
 expect(s.autonomy!.failures).toBe(1);
 expect(StateSchema.safeParse(s).success).toBe(true);
});

it('목격한 부고를 보내도 수신자와 다른 인물의 지식은 실제 도착 전까지 바뀌지 않는다',()=>{
 const s=initial(),author=s.npcs.resident_12;
 const original={id:'fact-'+s.nextId++,at:0,kind:'hostile',text:'한석의 사망 소식을 알았다.',actorIds:['han_seok'],deaths:['han_seok']};
 s.facts.push(original);s.npcs.han_seok.alive=false;s.npcs.han_seok.hp=0;
 author.profile!.hook='loss';
 s.memories.push({owner:author.id,factId:original.id,at:0,text:original.text});
 s.eventSystem.knowledge.push({owner:author.id,factId:original.id,at:0,source:'witnessed'});
 expect(beginStory(s,'survivors_word',{initiator:author.id})).toBe(true);
 const run=s.eventSystem.runs[0],receiver=run.bindings.reader;
 expect(s.eventSystem.knowledge.some(k=>k.owner===receiver&&k.factId===original.id)).toBe(false);
 advance(s,119);expect(s.eventSystem.knowledge.some(k=>k.owner===receiver&&k.factId===original.id)).toBe(false);
 advance(s,1);
 expect(s.eventSystem.knowledge.some(k=>k.owner===receiver&&k.factId===original.id&&k.source==='received')).toBe(true);
 expect(s.eventSystem.knowledge.some(k=>k.owner==='qing_mu'&&k.factId===original.id)).toBe(false);
 expect(run.messages[0].factId).not.toBe(original.id);
 expect(s.facts.find(f=>f.id===run.messages[0].factId)!.causeIds).toContain(original.id);
});
