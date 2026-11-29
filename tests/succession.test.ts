import {it,expect} from 'vitest';
import {createGame,dispatch,StateSchema,migrateState,selectPlayerView,DAY,type State} from '../src/engine/game';
import {controlled,personal} from '../src/engine/control';
import {recordWorldFact,learnFact,informPlayer} from '../src/engine/effects';
import {addPerson} from '../src/engine/population';
import {registerMarriage} from '../src/engine/family';
import {feeling} from '../src/engine/social';
import {processMortality,successors} from '../src/engine/mortality';
import {YEAR,processLifecycle} from '../src/engine/lifecycle';
import {advance} from '../src/engine/time';
import {roll} from '../src/engine/checks';
import {beginStory} from '../src/engine/correspondence';
import historical from './fixtures/g1-historical-world.json';
const legacy=()=>migrateState(structuredClone(historical));
function die(s:State){s.player.hp=1;s.player.insight=1;const n=Object.values(s.npcs).find(n=>n.alive&&n.id.startsWith('resident_'))!;n.location=s.player.location;n.realm=2;n.insight=10;const r=dispatch(s,{id:'real-conflict-death',expectedRevision:s.revision,action:'hostile',target:n.id});if(!r.ok)throw Error(r.error);expect(r.state.player.alive).toBe(false);return r.state}
function act(s:State,action:string,target?:string){const r=dispatch(s,{id:'life-'+s.revision,expectedRevision:s.revision,action,target});if(!r.ok)throw Error(r.error);return r.state}
// G1 replaces product succession with preservation of a real pre-G1 succession fixture.
it('E21-01 G1 기존 계승 저장의 현재 ID·자산/무공/기억/관계·세계/RNG/원본 보존',()=>{
 const before=structuredClone(historical),s=legacy(),own=before.npcs.child_g1_fixture;expect(s.playerCharacterId).toBe('child_g1_fixture');expect(s.player.alive).toBe(false);expect(controlled(s).id).toBe(own.id);expect(s.now).toBe(before.now);expect(s.rng).toBe(before.rng);expect(s.worldId).toBe(before.worldId);expect(s.claims).toEqual(before.claims);expect(controlled(s).money).toBe(own.money);expect(controlled(s).martial).toEqual(own.martial);expect(controlled(s).maxQi).toBe(own.maxQi);expect(s.relations).toEqual(before.relations);expect(s.eventSystem.bonds).toEqual(before.eventSystem.bonds);expect(personal(s).claims).not.toEqual(s.claims);expect(selectPlayerView(s).player.name).toBe(own.name);expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s);expect(StateSchema.safeParse(s).success).toBe(true);
 const next=act(s,'wait');expect(next.now).toBe(s.now+DAY);expect(next.playerCharacterId).toBe(own.id);expect(next.mortality.successions).toEqual(s.mortality.successions);expect(dispatch(next,{id:'twice',expectedRevision:next.revision,action:'succeed',target:'han_seok'}).ok).toBe(false);
});
it('E21-02 기존 계승 저장에서도 최소 상속은 보존·실제 자원 보존/자기 몫·중복0',()=>{
 let s=legacy();s.player.money=1234;s.player.herbs=9;const old=controlled(s),money=old.money,herbs=old.herbs,total=s.player.money+money;s=act(s,'social','inherit:estate_player');expect(controlled(s).money).toBeGreaterThan(money);expect(controlled(s).herbs).toBeGreaterThan(herbs);expect(s.player.money+controlled(s).money).toBe(total);expect(controlled(s).martial).toEqual(old.martial);const before=structuredClone(s);expect(dispatch(s,{id:'duplicate',expectedRevision:s.revision,action:'social',target:'inherit:estate_player'}).ok).toBe(false);expect(s).toEqual(before);expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
it('E21-03 생전 발송 예약 fixture는 과거 수신자 ID를 유지·현재 인물에게 재지정0',()=>{
 const s=legacy(); // Fixture: reconstruct a letter sent immediately before the historical death.
 s.player.alive=true;s.player.hp=100;expect(beginStory(s,'social_letter',{initiator:'han_seok',context:'social',bindings:{author:'han_seok',reader:'player'}})).toBe(true);s.player.alive=false;s.player.hp=0;const factId=s.eventSystem.runs.at(-1)!.messages[0].factId;advance(s,DAY);const m=s.eventSystem.runs.flatMap(r=>r.messages).find(m=>m.factId===factId)!;expect(m.to).toBe('player');expect(m.status).not.toBe('delivered');expect(s.eventSystem.knowledge.some(k=>k.owner===s.playerCharacterId&&k.factId===factId&&k.source==='received')).toBe(false);
});
it('E21-04 후계자 없는 종료·사망한 인물/알 수 없는 조작 참조 거절',()=>{
 const s=createGame('empty','commoner','운',18,5);s.player.alive=false;s.player.hp=0;processLifecycle(s);processMortality(s);expect(successors(s)).toHaveLength(0);expect(s.mortality.ended).toBe(true);expect(dispatch(s,{id:'fake',expectedRevision:0,action:'succeed',target:'han_seok'}).ok).toBe(false);const invalid=structuredClone(s);invalid.playerCharacterId='missing';expect(StateSchema.safeParse(invalid).success).toBe(false);const ended=act(s,'life_end');expect(ended.mortality.ended).toBe(true);expect(ended.npcs.han_seok.id).toBe('han_seok');
});
it('E21-05 원격 사망 인지 전 배우자의 기억/목표·지식 불변',()=>{
 const s=createGame('remote-death','commoner','운',18,5);const f=recordWorldFact(s,{kind:'marriage',text:'검수: 성인 혼인',actorIds:['player','tang_soyeon']});registerMarriage(s,'player','tang_soyeon',f.id);s.npcs.tang_soyeon.location='tang';const before=s.npcs.tang_soyeon.goal;s.player.alive=false;s.player.hp=0;processLifecycle(s);processMortality(s);expect(s.npcs.tang_soyeon.goal).toBe(before);const record=s.mortality.records.find(r=>r.person==='player')!;expect(s.eventSystem.knowledge.some(k=>k.owner==='tang_soyeon'&&k.factId===record.source)).toBe(false);expect(s.autonomy!.schedules.tang_soyeon.next).toBeGreaterThanOrEqual(s.now);
});

it('E21-06 노화 자연사 seeded 공통 규칙·고정 사망 나이 없음·로드 소급 사망 없음',()=>{
 let fatal=1,survives=1;for(let rng=1;rng<100;rng++){const a=createGame('age','commoner','운',18,5);a.rng=rng;if(roll(a)===1)fatal=rng;else survives=rng}
 for(const id of ['player','han_seok']){
  const s=createGame('age','commoner','운',18,5),p=id==='player'?s.player:s.npcs[id],d=s.characterDefinitions[id];p.age=69;d.birth.minute=1-70*YEAR;d.initial.age=69;s.mortality.checked[id]=69;s.rng=fatal;const b=structuredClone(s);advance(s,1);advance(b,1);expect(s).toEqual(b);expect(p.alive).toBe(false);expect(p.age).toBe(70);expect(s.mortality.records.find(r=>r.person===id)?.cause).toBe('aging');expect(StateSchema.safeParse(s).success).toBe(true);
 }
 const s=createGame('age','commoner','운',18,5);s.player.age=69;s.characterDefinitions.player.birth.minute=1-70*YEAR;s.characterDefinitions.player.initial.age=69;s.mortality.checked.player=69;s.rng=survives;advance(s,1);expect(s.player.alive).toBe(true);expect(s.player.hp).toBe(98);const before=structuredClone(s);expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(before);
});

it('E21-07 실제 가르침·상호 사사는 보존하지만 제자로의 플레이어 전환은 폐기',()=>{
 let s=createGame('disciple-heir','commoner','스승',18,5);s.player.medicine=2;const student=s.npcs.resident_02;student.location='chengdu';student.medicine=0;
 s=act(s,'social','lesson:'+student.id);const request=dispatch(s,{id:'ask-mentor',expectedRevision:s.revision,actorId:student.id,action:'social',target:'mentor:player'});if(!request.ok)throw Error(request.error);s=request.state;const proposal=s.social.proposals.at(-1)!;expect(proposal.status).toBe('pending');s=act(s,'social','accept:'+proposal.id);expect(s.social.edges[student.id+'>player'].types).toContain('disciple');s=die(s);expect(successors(s)).toEqual([]);const before=structuredClone(s);expect(dispatch(s,{id:'no-disciple-switch',expectedRevision:s.revision,action:'succeed',target:student.id}).ok).toBe(false);expect(s).toEqual(before);expect(s.playerCharacterId).toBe('player');expect(s.family.links).toHaveLength(0);expect(StateSchema.safeParse(s).success).toBe(true);
});
