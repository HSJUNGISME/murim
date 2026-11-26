import {describe,it,expect} from 'vitest';
import {createGame,dispatch,selectPlayerView,migrateState,type State} from '../src/engine/game';
import {bindRoles,roleRule,stories,beginStory,deliverCorrespondence,expireCorrespondence} from '../src/engine/correspondence';
import {validateEnvelope} from '../src/storage/save';

const initial=()=>createGame('three-lives','commoner','여행자',18,5);
function command(s:State,action:string,target?:string){
  const result=dispatch(s,{action,target,id:'c'+s.revision,expectedRevision:s.revision});
  if(!result.ok)throw Error(result.error);
  return result.state;
}
const restore=(s:State)=>validateEnvelope(JSON.parse(JSON.stringify({
  schemaVersion:2,contentVersion:'2',savedAtISO:'2026-11-26',worldId:s.worldId,slotId:'auto',state:s
}))).state;

describe('P1.1 FINAL',()=>{
  for(const t of stories.filter(t=>!t.autonomous))it('저장 재개 · 원인 · 수신 · 중복 방지 '+t.title,()=>{
    const a=initial();
    const sent=command(a,'story',t.id);
    expect(sent).toEqual(command(initial(),'story',t.id));
    const run=sent.eventSystem.runs[0], msg=run.messages[0];
    expect(new Set(Object.values(run.bindings)).size).toBe(3);
    expect(msg.status).toBe('pending');
    expect(sent.eventSystem.knowledge.some(k=>k.owner===msg.to&&k.factId===msg.factId)).toBe(false);
    expect(sent.eventSystem.bonds).toEqual(a.eventSystem.bonds);
    const reply=t.steps[1].text.replace('{reader}',sent.npcs[run.bindings.reader].name);
    expect(selectPlayerView(sent).chronicle.some(c=>c.text===reply)).toBe(false);
    const after=command(restore(sent),'wait');
    expect(after).toEqual(command(sent,'wait'));
    expect(after.eventSystem.runs[0].clock).toBe(1);
    expect(after.eventSystem.bonds[msg.to+'>'+msg.from]).toBe(32);
    expect(after.eventSystem.knowledge.some(k=>k.owner===msg.to&&k.factId===msg.factId)).toBe(true);
    const done=command(restore(after),'wait');
    expect(done.eventSystem.runs[0].status).toBe('resolved');
    expect(done.eventSystem.runs[0].clock).toBe(2);
    expect(selectPlayerView(done).chronicle.some(c=>c.text===reply)).toBe(true);
    const copy=structuredClone(done);
    deliverCorrespondence(done);
    expect(done).toEqual(copy);
    expect(beginStory(done,t.id)).toBe(false);
  });
  it('배역 후보의 위치·소속·지식·체력·방향성 관계와 필수 역할 부재',()=>{
    const s=initial();
    const rules=[roleRule.parse({name:'a',person:'seo_yeon'}),roleRule.parse({name:'b',nearby:true,affiliation:'성도 약방',minHP:60,knows:'start',trustToward:'a',minTrust:40})];
    expect(bindRoles(s,rules)).toBeNull();
    s.eventSystem.bonds['han_seok>seo_yeon']=45;
    s.eventSystem.knowledge.push({owner:'han_seok',factId:s.facts[0].id,at:0,source:'experienced'});
    expect(bindRoles(s,rules)).toEqual({a:'seo_yeon',b:'han_seok'});
    s.npcs.han_seok.hp=50;
    expect(bindRoles(s,rules)).toBeNull();
    s.npcs.han_seok.alive=false;
    const before=structuredClone(s);
    expect(beginStory(s,'waybill')).toBe(false);
    expect(s).toEqual(before);
  });
  for(const reason of ['death','move','deadline'])it('배송 취소 및 재고 보존 '+reason,()=>{
    const s=command(initial(),'story','medicine_pouch');
    const r=s.eventSystem.runs[0],m=r.messages[0];
    expect(s.npcs.han_seok.herbs).toBe(19);
    if(reason==='death')s.npcs[m.to].alive=false;
    if(reason==='move')s.npcs[m.to].location='tang';
    if(reason==='deadline')r.deadline=m.at;
    s.now=m.at;expireCorrespondence(s);deliverCorrespondence(s);
    expect(r.status).toBe(reason==='deadline'?'expired':'cancelled');
    expect(s.npcs.han_seok.herbs).toBe(20);
    expect(r.clock).toBe(0);
    expect(s.eventSystem.knowledge.some(k=>k.owner===m.to&&k.factId===m.factId)).toBe(false);
    deliverCorrespondence(s);
    expect(s.npcs.han_seok.herbs).toBe(20);
  });
  it('기존 v2 저장의 진행 중인 당소연 배송을 그대로 재개',()=>{
    let s=command(initial(),'talk','tang_soyeon');
    s=command(s,'buy');
    for(let i=0;i<3;i++)s=command(s,'wait');
    s=command(s,'help');
    const raw=JSON.parse(JSON.stringify(s));
    delete raw.eventSystem.runs;delete raw.eventSystem.bonds;
    for(const job of raw.eventSystem.jobs){delete job.origin;delete job.sentAt}
    const resumed=command(migrateState(raw),'wait');
    expect(resumed.request).toBe('helped');
    expect(resumed.memories.filter(m=>m.text==='약초를 받았다.')).toHaveLength(1);
  });
});

it('W11 배역은 후보 입력 순서에 독립적이고 재배정한 실제 수신자가 회신한다',()=>{
  const start=initial();
  start.npcs.han_seok.affiliation='떠돌이 의원';
  start.npcs.jin_mugyeol.affiliation='성도 약방';
  const reversed=structuredClone(start);
  reversed.npcs=Object.fromEntries(Object.entries(reversed.npcs).reverse());
  const a=command(start,'story','waybill'),b=command(reversed,'story','waybill');
  expect(a.eventSystem.runs).toEqual(b.eventSystem.runs);
  expect(a.eventSystem.runs[0].bindings.reader).toBe('jin_mugyeol');
  const received=command(command(a,'wait'),'wait');
  expect(selectPlayerView(received).chronicle.some(x=>x.text.startsWith('진무결의 답장'))).toBe(true);
});

it('W11 먼저 고른 후보가 필수 후속 배역과 겹치면 다른 배정을 찾는다',()=>{
  const s=initial();
  const rules=[roleRule.parse({name:'flexible',nearby:true}),roleRule.parse({name:'fixed',person:'han_seok'})];
  const bound=bindRoles(s,rules);
  expect(bound?.fixed).toBe('han_seok');
  expect(bound?.flexible).not.toBe('han_seok');
  expect(bound?.flexible).toBeTruthy();
});

it('W05 플레이어가 답신 도착 전에 출발하면 여행 중 옛 거점에서 수신하지 않는다',()=>{
  const pending=command(command(initial(),'story','waybill'),'wait');
  const sent=pending.eventSystem.runs[0].messages[1];
  const arrived=command(pending,'travel','qingcheng');
  expect(arrived.player.location).toBe('qingcheng');
  expect(arrived.eventSystem.runs[0].status).toBe('cancelled');
  expect(arrived.claims.some(c=>c.factId===sent.factId)).toBe(false);
});

it('W06·W08 플레이어가 발송을 보아도 원격 수신자의 기억은 비공개이고 신뢰는 단방향이다',()=>{
  const received=command(command(initial(),'story','waybill'),'wait');
  expect(received.eventSystem.bonds['han_seok>seo_yeon']).toBe(32);
  expect(received.eventSystem.bonds['seo_yeon>han_seok']).toBeUndefined();
  expect(selectPlayerView(received).relationships.map(r=>r.name)).not.toContain('한석');
});

it('E01 같은 시각에 도착한 두 사건은 저장 전후 생성 순서로 한 번씩 처리된다',()=>{
  const world=initial();
  beginStory(world,'waybill');
  beginStory(world,'medicine_pouch');
  const copy=restore(world);
  for(const s of [world,copy]){
    s.now=720;
    deliverCorrespondence(s);
    deliverCorrespondence(s);
    expect(s.eventSystem.runs.map(r=>r.clock)).toEqual([1,1]);
    expect(s.facts.filter(f=>f.at===720).map(f=>f.kind)).toEqual(['waybill','medicine_pouch']);
  }
  expect(copy).toEqual(world);
});

it('S01 v1에서 이미 읽은 요청 서신을 이관하면 실제 지원을 계속할 수 있다',()=>{
  let s=command(initial(),'talk','tang_soyeon');
  for(let i=0;i<3;i++)s=command(s,'wait');
  const request=s.facts.find(f=>f.kind==='request')!;
  const claim=s.claims.find(c=>c.factId===request.id)!;
  const letterId='fact-'+s.nextId++;
  s.facts.push({id:letterId,kind:'request_letter',text:claim.text,at:claim.at});
  claim.factId=letterId;
  const {eventSystem:_,...old}=s;
  const restored=migrateState({...old,schemaVersion:1,contentVersion:'1'});
  expect(selectPlayerView(restored).requestKnown).toBe(true);
  expect(command(restored,'decline').eventSystem.jobs.some(j=>j.kind==='decline')).toBe(true);
});

it('W11 동일 시드는 같은 후보를 뽑고 다른 시드는 다른 적격 인물을 뽑을 수 있다',()=>{
  const cast=(seed:string)=>{
    const s=createGame(seed,'commoner','여행자',18,5);
    s.npcs.jin_mugyeol.affiliation='성도 약방';
    return command(s,'story','waybill').eventSystem.runs[0].bindings.reader;
  };
  const seeds=['첫눈','춘분','벼루','단오','대설','추분'];
  expect(seeds.map(cast)).toEqual(seeds.map(cast));
  expect(new Set(seeds.map(cast))).toEqual(new Set(['han_seok','jin_mugyeol']));
});

it('S02 처리된 메시지를 대기 상태로 되돌리거나 같은 원인을 이중 등록한 파일은 거부한다',()=>{
  const world=command(command(initial(),'story','waybill'),'wait');
  const reset=structuredClone(world);
  reset.eventSystem.runs[0].messages[0].status='pending';
  expect(()=>restore(reset)).toThrow();
  const duplicate=structuredClone(world);
  const run=duplicate.eventSystem.runs[0];
  duplicate.eventSystem.runs.push({...run,id:'other-id'});
  expect(()=>restore(duplicate)).toThrow();
});

it('W05·S01 실제 원격 경로의 회신이 사건 기한과 겹치면 저장 재개 후 만료가 우선한다',()=>{
  const initialWorld=initial();
  initialWorld.npcs.seo_yeon.location='tang';
  const sent=command(initialWorld,'story','medicine_pouch');
  const half=command(sent,'wait');
  const run=half.eventSystem.runs[0];
  expect(run.messages[0].status).toBe('delivered');
  expect(run.messages[1].at).toBe(run.deadline);
  const resumed=command(restore(half),'wait');
  expect(resumed.eventSystem.runs[0].status).toBe('expired');
  expect(resumed.eventSystem.runs[0].clock).toBe(1);
  expect(resumed.npcs.seo_yeon.herbs).toBe(1);
  expect(resumed.claims.some(c=>c.factId===run.messages[1].factId)).toBe(false);
  expect(restore(resumed)).toEqual(resumed);
});
