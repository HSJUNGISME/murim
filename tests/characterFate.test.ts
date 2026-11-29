import {it,expect} from 'vitest';
import {createGame,createConfiguredGame,migrateState,StateSchema,dispatch,selectPlayerView,type State} from '../src/engine/game';
import {attributeIds,practice,practiceRate,potentialOffer,potentialUtility,experiencePotential,type CreationOptions} from '../src/engine/characterPotential';
import {addPerson} from '../src/engine/population';
const make=(options:CreationOptions={},seed='character23')=>createConfiguredGame(seed,'commoner','새인물',18,5,'female',options);
function command(s:State,action:string,target?:string,amount?:number){const r=dispatch(s,{id:'c23-'+s.revision,expectedRevision:s.revision,action,target,amount});expect(r.ok,r.ok?'':r.error).toBe(true);if(!r.ok)throw Error(r.error);return r.state}
it('CF23-A01 같은 설정/seed의 생성 결정론·커스텀 능력 우선·다른 설정 축 독립',()=>{
 const options:CreationOptions={origin:'medicine',upbringing:'reading',fate:'blessed',attributes:{strength:2,speech:9,insight:4}};
 const s=make(options);expect(make(options)).toEqual(s);expect(s.player.insight).toBe(4);expect(s.player.profile!.attributes.strength).toBe(2);expect(s.player.profile!.attributes.speech).toBe(9);expect(s.player.education!.reading).toBe(5);
 const hard=make({...options,difficulty:'hard',saveMode:'iron'});expect(hard.player).toEqual(s.player);expect(hard.rng).toBe(s.rng);expect(hard.characterRules).toMatchObject({difficulty:'hard',saveMode:'iron'});
 const old=createGame('character23','commoner','새인물',18,5,'female');for(const id of Object.keys(old.npcs)){expect(s.npcs[id].profile!.traits).toEqual(old.npcs[id].profile!.traits);expect(s.npcs[id].profile!.attributes).toEqual(old.npcs[id].profile!.attributes)}
});
it('CF23-A02 출생에는 아직 없는 성장 이력0·실제 보호자 유지·새 자녀의 독립적인 자질',()=>{
 const s=createConfiguredGame('birth23','birth','아이',0,2,'female',{upbringing:'reading',special:'none'});expect(s.player.potential!.experiences).toEqual([]);expect(s.player.education).toEqual({reading:0,trade:0});expect(s.player.martial).toEqual({});expect(s.family.links.length).toBeGreaterThan(0);
 const p=addPerson(s,'child_900','후대',0,'chengdu','male','player',0);experiencePotential(s,p,'grow');expect(p.potential!.provenance).toBe('generated');expect(p.potential).not.toBe(s.player.potential);expect(p.potential!.experiences).toEqual([]);
});
it('CF23-A03 구형 v2 이관은 중립·재추첨/재지급0·중복 이관 불변',()=>{
 const s=createGame('old23','commoner','구인물',18,5);s.player.money=999;s.player.martial.fist=35;const before=structuredClone(s),m=migrateState(s);expect(m.player.money).toBe(999);expect(m.player.martial).toEqual(before.player.martial);expect(m.rng).toBe(before.rng);expect(m.eventSystem).toEqual(before.eventSystem);expect(m.player.potential!.provenance).toBe('legacy_neutral');expect(migrateState(m)).toEqual(m);expect(StateSchema.safeParse(m).success).toBe(true);
});
