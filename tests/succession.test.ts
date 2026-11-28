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
function prepared(){const s=createGame('succession','commoner','선대',18,5,'male');
 // Fixture: confirm a child born to adults six years earlier, then resume normal time/commands.
 advance(s,6*YEAR);const child=addPerson(s,'child_fixture','후대',6,'chengdu','female','tang_soyeon',0);
 const f=recordWorldFact(s,{kind:'birth',text:'검수: 실제 성인 부모와 출생을 확인한 기록',actorIds:['player','tang_soyeon',child.id]});
 for(const who of ['player','tang_soyeon',child.id])learnFact(s,who,f.id,f.text);informPlayer(s,f.id,f.text);
 for(const parent of ['player','tang_soyeon'])for(const kind of ['parent','guardian'] as const)s.family.links.push({id:'fixture-'+parent+kind,from:parent,to:child.id,kind,at:0,factId:f.id,knownBy:['player','tang_soyeon',child.id]});
 registerMarriage(s,'player','tang_soyeon',f.id);s.family.households.push({id:'fixture-home',a:'player',b:'tang_soyeon',home:'chengdu',factId:f.id,at:s.now});
 const secret=recordWorldFact(s,{kind:'private_record',text:'선대만 알고 있던 사적인 약속',actorIds:['player']});informPlayer(s,secret.id,secret.text);
 s.player.location='chengdu';s.player.money=1234;s.player.herbs=9;s.player.martial.breathing=21;s.player.maxQi=9;s.player.qi=9;child.money=17;child.herbs=1;
 s.relations.han_seok=80;s.eventSystem.bonds['han_seok>'+child.id]=13;return {s,child,secret};
}
function die(s:State){s.player.hp=1;s.player.insight=1;const n=Object.values(s.npcs).find(n=>n.alive&&n.id.startsWith('resident_'))!;n.location=s.player.location;n.realm=2;n.insight=10;const r=dispatch(s,{id:'real-conflict-death',expectedRevision:s.revision,action:'hostile',target:n.id});if(!r.ok)throw Error(r.error);expect(r.state.player.alive).toBe(false);return r.state}
function act(s:State,action:string,target?:string){const r=dispatch(s,{id:'life-'+s.revision,expectedRevision:s.revision,action,target});if(!r.ok)throw Error(r.error);return r.state}
it('E21-01 같은세계 고유ID 계승·자산/무공/기억/관계 비복사·원본 인물 보존·저장',()=>{
 const {s:s0,child,secret}=prepared();let s=die(s0);expect(successors(s).map(n=>n.id)).toContain(child.id);const rng=s.rng,now=s.now,world=s.worldId,oldClaims=structuredClone(s.claims),own=structuredClone(s.npcs[child.id]);s=act(s,'succeed',child.id);
 expect(s.playerCharacterId).toBe(child.id);expect(s.player.id).toBe('player');expect(s.player.alive).toBe(false);expect(controlled(s).id).toBe(child.id);expect(s.now).toBe(now);expect(s.rng).toBe(rng);expect(s.worldId).toBe(world);expect(s.claims).toEqual(oldClaims);expect(controlled(s).money).toBe(own.money);expect(controlled(s).martial).toEqual(own.martial);expect(controlled(s).maxQi).toBe(own.maxQi);expect(personal(s).claims.some(c=>c.factId===secret.id)).toBe(false);expect(selectPlayerView(s).player.name).toBe(child.name);expect(s.eventSystem.bonds['han_seok>'+child.id]).toBe(13);expect(s.relations.han_seok).toBe(80);expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s);expect(StateSchema.safeParse(s).success).toBe(true);
 const timeBefore=s.now;s=act(s,'wait');expect(s.now).toBe(timeBefore+DAY);expect(s.player.alive).toBe(false);expect(s.mortality.successions).toHaveLength(1);expect(dispatch(s,{id:'twice',expectedRevision:s.revision,action:'succeed',target:child.id}).ok).toBe(false);
},60000);
it('E21-02 상속은 별도 절차·은량/약초 자기 몫만 실제 이전·중복0',()=>{
 let s=die(prepared().s);s=act(s,'succeed','child_fixture');const beforeMoney=controlled(s).money,beforeHerbs=controlled(s).herbs,total=s.player.money+controlled(s).money;
 s=act(s,'social','inherit:estate_player');expect(controlled(s).money).toBeGreaterThan(beforeMoney);expect(controlled(s).herbs).toBeGreaterThan(beforeHerbs);expect(s.player.money+controlled(s).money).toBe(total);expect(controlled(s).martial).toEqual({});const before=structuredClone(s);expect(dispatch(s,{id:'double-inherit',expectedRevision:s.revision,action:'social',target:'inherit:estate_player'}).ok).toBe(false);expect(s).toEqual(before);expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s);
},60000);
it('E21-03 선대에게 보낸 예약 서신이 후계자에게 재지정되지 않는다',()=>{
 let {s}=prepared();expect(beginStory(s,'social_letter',{initiator:'han_seok',context:'social',bindings:{author:'han_seok',reader:'player'}})).toBe(true);const message=s.eventSystem.runs.at(-1)!.messages[0];s=die(s);s=act(s,'succeed','child_fixture');advance(s,DAY);const m=s.eventSystem.runs.flatMap(r=>r.messages).find(m=>m.factId===message.factId)!;expect(m.to).toBe('player');expect(m.status).not.toBe('delivered');expect(personal(s).claims.some(c=>c.factId===message.factId)).toBe(false);
},60000);
it('E21-04 후계자 없는 종료·사망한 인물/알 수 없는 조작 참조 거절',()=>{
 const s=createGame('empty','commoner','운',18,5);s.player.alive=false;s.player.hp=0;processLifecycle(s);processMortality(s);expect(successors(s)).toHaveLength(0);expect(dispatch(s,{id:'fake',expectedRevision:0,action:'succeed',target:'han_seok'}).ok).toBe(false);const invalid=structuredClone(s);invalid.playerCharacterId='missing';expect(StateSchema.safeParse(invalid).success).toBe(false);const ended=act(s,'life_end');expect(ended.mortality.ended).toBe(true);expect(ended.npcs.han_seok.id).toBe('han_seok');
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

it('E21-07 혈연 없이 실제 가르침·상호 사사로 성립한 제자도 적격 계승',()=>{
 let s=createGame('disciple-heir','commoner','스승',18,5);s.player.medicine=2;const student=s.npcs.resident_02;student.location='chengdu';student.medicine=0;
 s=act(s,'social','lesson:'+student.id);const request=dispatch(s,{id:'ask-mentor',expectedRevision:s.revision,actorId:student.id,action:'social',target:'mentor:player'});if(!request.ok)throw Error(request.error);s=request.state;const proposal=s.social.proposals.at(-1)!;expect(proposal.status).toBe('pending');s=act(s,'social','accept:'+proposal.id);expect(s.social.edges[student.id+'>player'].types).toContain('disciple');s=die(s);expect(successors(s).map(p=>p.id)).toContain(student.id);s=act(s,'succeed',student.id);expect(s.playerCharacterId).toBe(student.id);expect(s.family.links).toHaveLength(0);expect(StateSchema.safeParse(s).success).toBe(true);
});
