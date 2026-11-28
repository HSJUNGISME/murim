import {it,expect} from 'vitest';
import {createGame,dispatch,migrateState,StateSchema,selectPlayerView,DAY,type State} from '../src/engine/game';
import {advance} from '../src/engine/time';
import {YEAR,calendar,currentAge,stageForAge,selectLifecycle,characterContent,processLifecycle} from '../src/engine/lifecycle';
import {allCharacters,characterById} from '../src/engine/people';
import {quote} from '../src/engine/actions';
import {validateEnvelope,importFile} from '../src/storage/save';
const fresh=()=>createGame('lifecycle-21','commoner','소운',18,5);
const restore=(s:unknown,version=2)=>validateEnvelope({schemaVersion:version,contentVersion:String(version),worldId:(s as State).worldId,slotId:'auto',savedAtISO:'2026-11-28T00:00:00Z',state:s}).state;
const round=(s:State)=>restore(JSON.parse(JSON.stringify(s)));
it('L21-01 인물 정의21개·기존ID/초기 나이·5인 DRAFT·공통 접근·시드 재현',()=>{
 const s=fresh();expect(s).toEqual(fresh());expect(Object.keys(s.npcs)).toHaveLength(20);expect(Object.keys(s.characterDefinitions)).toHaveLength(21);expect(characterById(s,'han_seok')).toBe(s.npcs.han_seok);expect(allCharacters(s)).toHaveLength(21);
 for(const p of allCharacters(s)){expect(currentAge(s,p.id)).toBe(p.age);expect(s.characterDefinitions[p.id].birth.provenance).toBe('estimated_creation')}
 expect(s.characterDefinitions.tang_soyeon.narrative?.authoringId).toBe('NPC-001');expect(s.characterDefinitions.qing_mu.narrative?.status).toBe('DRAFT');expect(characterContent).toHaveLength(5);expect(s.npcs.tang_soyeon.martial).toEqual({});expect(s.npcs.tang_soyeon.profile!.traits).toEqual([]);
});
it('L21-02 생일 직전/정각과360일 역법·중복 처리·NPC 비공개·죽은 인물 동결',()=>{
 const s=fresh(),birth=s.characterDefinitions.player.birth.minute,next=birth+19*YEAR;
 advance(s,next-1);expect(s.player.age).toBe(18);advance(s,1);expect(s.player.age).toBe(19);expect(s.facts.filter(f=>f.kind==='birthday'&&f.actorIds?.includes('player'))).toHaveLength(1);
 const before=structuredClone(s);processLifecycle(s);selectLifecycle(s);expect(s).toEqual(before);
 const hidden=s.facts.find(f=>f.kind==='birthday'&&f.actorIds?.includes('han_seok'));if(hidden)expect(s.claims.some(c=>c.factId===hidden.id)).toBe(false);
 s.npcs.han_seok.alive=false;processLifecycle(s);const age=s.npcs.han_seok.age,death=s.npcs.han_seok.life!.death;
 advance(s,YEAR);expect(s.npcs.han_seok.age).toBe(age);expect(s.npcs.han_seok.life!.death).toEqual(death);expect(s.player.age).toBe(20);const privateBirthday=s.facts.find(f=>f.kind==='birthday'&&f.actorIds?.[0]!=='player');expect(privateBirthday).toBeDefined();expect(s.claims.some(c=>c.factId===privateBirthday!.id)).toBe(false);expect(s.eventSystem.knowledge.some(k=>k.factId===privateBirthday!.id&&k.owner===privateBirthday!.actorIds![0])).toBe(true);expect(selectLifecycle(s)!.stage).toBe('청년');expect(StateSchema.safeParse(s).success).toBe(true);
 expect(calendar(-1)).toEqual({year:137,month:12,day:30});expect(calendar(YEAR)).toEqual({year:139,month:1,day:1});
});
it('L21-03 기존 v2의 나이/세계/자산/기억/관계/일정/RNG를 이관 시 보존·과거 생일 추가0',()=>{
 const s=fresh();advance(s,370*DAY+37);s.npcs.tang_soyeon.goal='이미 바뀐 삶';s.npcs.tang_soyeon.affiliation='독립';s.player.martial.breathing=9;
 const raw=JSON.parse(JSON.stringify(s));delete raw.characterDefinitions;for(const p of [raw.player,...Object.values(raw.npcs)] as {life?:unknown}[])delete p.life;
 const before=structuredClone(raw),loaded=restore(raw);
 expect(loaded.rng).toBe(before.rng);expect(loaded.worldId).toBe(before.worldId);expect(loaded.now).toBe(before.now);expect(loaded.facts).toEqual(before.facts);expect(loaded.memories).toEqual(before.memories);expect(loaded.relations).toEqual(before.relations);expect(loaded.eventSystem).toEqual(before.eventSystem);expect(loaded.autonomy).toEqual(before.autonomy);
 for(const p of allCharacters(loaded)){const old=characterById(before,p.id)!;expect({...p,life:undefined}).toEqual({...old,life:undefined});expect(loaded.characterDefinitions[p.id].birth.provenance).toBe('estimated_migration')}
 expect(round(loaded)).toEqual(loaded);const definitions=structuredClone(loaded.characterDefinitions);loaded.npcs.tang_soyeon.goal='다시 선택한 삶';expect(round(loaded).characterDefinitions).toEqual(definitions);expect(round(loaded).npcs.tang_soyeon.goal).toBe('다시 선택한 삶');
});
it('L21-04 v1 인물/무공/생존·시간/RNG 유지와 추정 출생 이관',()=>{
 const s=fresh();s.npcs.jin_mugyeol.alive=false;s.player.martial.breathing=3;const raw=JSON.parse(JSON.stringify(s));delete raw.eventSystem;delete raw.characterDefinitions;for(const p of [raw.player,...Object.values(raw.npcs)] as {life?:unknown}[])delete p.life;raw.schemaVersion=1;raw.contentVersion='1';
 const loaded=restore(raw,1);expect(loaded.schemaVersion).toBe(2);expect(loaded.worldId).toBe(s.worldId);expect(loaded.now).toBe(s.now);expect(loaded.rng).toBe(s.rng);expect(loaded.npcs.jin_mugyeol.alive).toBe(false);expect(loaded.npcs.jin_mugyeol.age).toBe(23);expect(loaded.player.martial).toEqual(s.player.martial);expect(loaded.npcs.jin_mugyeol.life!.death!.provenance).toBe('estimated_migration');
});
it('L21-05 생일 전 저장·예약중 작업/서신 round trip과 시간 분할 재현',()=>{
 const s=fresh(),until=s.characterDefinitions.player.birth.minute+19*YEAR;advance(s,until-120);
 const restored=round(s);expect(restored).toEqual(s);advance(s,120);advance(restored,60);advance(restored,60);expect(restored).toEqual(s);expect(round(s)).toEqual(s);
});
it('L21-06 정의 템플릿 갱신으로 기존 세계의 정의·현재 상태·지식이 초기화되지 않음',()=>{
 const s=fresh(),before=structuredClone(s),template=characterContent[0],old=template.desires[0];
 try{template.desires[0]='이후 편집된 초안';expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(before)}finally{template.desires[0]=old}
 const view=JSON.stringify(selectPlayerView(s));expect(view).not.toContain('moralOrientation');expect(view).not.toContain('aptitudeCandidates');expect(view).not.toContain(s.characterDefinitions.tang_soyeon.narrative!.fears[0]);expect(s).toEqual(before);
});
it('L21-07 생애 단계가 목표/직업을 강제하지 않고 공통 행동의 연령 조건만 검사',()=>{
 const s=fresh();s.player.age=12;s.characterDefinitions.player.birth.minute=-12*YEAR;s.characterDefinitions.player.initial.age=12;expect(StateSchema.safeParse(s).success).toBe(true);
 const before=structuredClone(s);expect(quote(s,'player','work').reason).toContain('13세');expect(quote(s,'player','talk','han_seok').reason).toBe('');const r=dispatch(s,{id:'minor',expectedRevision:0,action:'work'});expect(r.ok).toBe(false);expect(s).toEqual(before);
 expect([5,6,12,13,19,20,34,35,49,50,69,70].map(stageForAge)).toEqual(['영유아','아동','아동','청소년','청소년','청년','청년','중년','중년','장년','장년','노년']);
});
it('L21-08 미래 출생/나이 불일치/정의 ID 누락·사망자 부활 표기 import 거절',async()=>{
 const s=fresh();for(const bad of [(()=>{const x=structuredClone(s);x.characterDefinitions.player.birth.minute=YEAR;return x})(),(()=>{const x=structuredClone(s);x.player.age=99;return x})(),(()=>{const x=structuredClone(s);delete x.characterDefinitions.han_seok;return x})(),(()=>{const x=structuredClone(s);x.player.life={death:{at:0,provenance:'observed'}};return x})()]){
  expect(()=>round(bad)).toThrow();await expect(importFile(new File([JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'x',state:bad})],'bad.json'))).rejects.toThrow();
 }expect(s).toEqual(fresh());
});
it('L21-09 생일과 같은 분의 기존 만료/독립 결정을 먼저 처리하고 예약 상태를 복원한다',()=>{
 const s=fresh();s.characterDefinitions.player.birth.minute=9*DAY-19*YEAR;
 advance(s,9*DAY-1);expect(s.eventSystem.jobs.some(j=>j.kind==='deadline')).toBe(true);const loaded=round(s);
 advance(s,1);advance(loaded,1);expect(loaded).toEqual(s);expect(s.decision).toBe(true);
 const birthday=s.facts.findIndex(f=>f.kind==='birthday'&&f.actorIds?.includes('player'));
 const decision=s.facts.findIndex(f=>f.kind==='decision');expect(decision).toBeGreaterThanOrEqual(0);expect(birthday).toBeGreaterThan(decision);expect(s.facts[birthday].at).toBe(9*DAY);
});
