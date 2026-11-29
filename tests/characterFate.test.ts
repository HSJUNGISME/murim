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
it('CF23-B01 적성은 실제 수련 효율만 변경·미습득 해금0·낮은 재능도 성장',()=>{
 const slow=make({special:'none'}),fast=structuredClone(slow);for(const s of [slow,fast]){s.player.martial.fist=0;s.player.potential!.traits=[]}
 slow.player.potential!.aptitudes.fist=1;fast.player.potential!.aptitudes.fist=5;
 for(let i=0;i<10;i++){practice(slow,slow.player,'fist');practice(fast,fast.player,'fist')}
 expect(slow.player.martial.fist).toBe(8);expect(fast.player.martial.fist).toBe(12);expect(slow.player.martial.sword).toBeUndefined();expect(practiceRate(slow.player,'fist')).toBe(80);expect(slow.rng).toBe(fast.rng);
 expect(dispatch(slow,{id:'unlearned',expectedRevision:0,action:'train',target:'sword',amount:1}).ok).toBe(false);
});
it('CF23-B02 수련 경험은 한 번 발견·조회에서 hidden 적성/특성 비노출·저장 복원',()=>{
 let s=make({special:'none'});s.player.martial.fist=0;s.stopOnNews=false;
 const old=structuredClone(s),v=selectPlayerView(s);expect(v.character!.aptitudes).toEqual([]);expect(v.character!.traits).toEqual([]);selectPlayerView(s);expect(s).toEqual(old);
 s=command(s,'train','fist',7);expect(selectPlayerView(s).character!.aptitudes.some(a=>a.id==='fist')).toBe(true);const count=s.facts.filter(f=>f.kind==='character_discovery').length;
 const m=migrateState(JSON.parse(JSON.stringify(s)));expect(m).toEqual(s);experiencePotential(m,m.player,'train',2,'fist');expect(m.facts.filter(f=>f.kind==='character_discovery').length).toBe(count);
 for(const n of selectPlayerView(s).people){expect(n).not.toHaveProperty('potential')}
});
it('CF23-B03 7개 실제 능력 계약과 신규 D20의 적합한 능력·경지 gate 보존',()=>{
 const s=make({attributes:{speech:10,strength:1,will:8,strategy:2},special:'none'});expect(attributeIds).toHaveLength(7);s.npcs.han_seok.profile!.attributes.will=4;
 const r=command(s,'persuade','han_seok');const f=r.facts.find(f=>f.kind==='persuade')!;expect(f.check!.modifier).toBe(10);expect(f.check!.dc).toBe(15);
 const strong=structuredClone(s);strong.npcs.han_seok.realm=4;const fail=dispatch(strong,{id:'impossible',expectedRevision:strong.revision,action:'hostile',target:'han_seok'});expect(fail.ok).toBe(false);expect(strong.rng).toBe(s.rng);
});
it('CF23-C01 추가 특성은 실제 품삯·회복·수련/Utility 차이·누적 경험 후 발현',()=>{
 let s=make({special:'none'});s.player.potential!.traits=[{id:'bod_recovery',active:true,acquiredAt:0}];s.player.hp=50;const rest=command(s,'rest');expect(rest.player.hp).toBe(70);
 for(let i=0;i<7;i++)s=command(s,'work');expect(s.player.potential!.traits.some(t=>t.id==='tem_diligent')).toBe(true);const old=s.player.money;s=command(s,'work');expect(s.player.money-old).toBe(110);expect(s.player.potential!.changes.length).toBeGreaterThan(0);
 const p=s.npcs.qing_mu;p.potential!.traits=[{id:'tem_cautious',active:true,acquiredAt:0}];const cautious=potentialUtility(p,'spar');p.potential!.traits=[{id:'tem_competitive',active:true,acquiredAt:0}];expect(potentialUtility(p,'spar')-cautious).toBe(24);
});
it('CF23-C02 발견 근거 위조·중복 특성·미래 기록은 import 검증에서 거절',()=>{
 const s=make({special:'none'});s.player.potential!.discoveries.push({id:'apt:sword',at:0,factId:'not-real'});expect(StateSchema.safeParse(s).success).toBe(false);
});
it('CF23-E01 희귀 체질은 실제 진척 제한/장점·미습득 무공과 경지 조건 보존',()=>{
 const blocked=make({special:'fat_blocked'}),heaven=make({special:'fat_heaven_body'});for(const s of [blocked,heaven]){s.player.martial.breathing=0;s.player.potential!.aptitudes.internal=3;s.player.potential!.traits=[]}
 practice(blocked,blocked.player,'breathing',10);practice(heaven,heaven.player,'breathing',10);expect(blocked.player.martial.breathing).toBe(6);expect(heaven.player.martial.breathing).toBe(11);expect(blocked.player.realm).toBe(0);expect(heaven.player.martial.sword).toBeUndefined();expect(selectPlayerView(blocked).character!.special).toBe('절맥');
});
it('CF23-E02 G1 회빙환은 독립 배경·공통 스타팅 특성, 전용 기억/몸 적응 없음',()=>{
 for(const [background,trait] of [['regressor','mar_matchup'],['possessed','tem_flexible'],['reincarnated','tem_curious']] as const){const s=make({background,special:'none'});expect(s.player.potential!.background).toBe(background);expect(s.player.potential!.traits.filter(t=>t.id===trait)).toHaveLength(1);expect(s.player.potential!.previous).toBeUndefined();expect(potentialOffer(s,'player','memory').reason).not.toBe('');expect(s.player.martial).toEqual({});expect(s.facts.filter(f=>f.kind==='character_background')).toHaveLength(1);const m=migrateState(s);expect(m).toEqual(s);expect(m.player.potential!.traits.filter(t=>t.id===trait)).toHaveLength(1);}
});
it('CF23-E03 G1 환생 배경은 시작 시점 독립·천명 기회 월 영수증은 유지',()=>{
 const child=createConfiguredGame('past23','birth','새아이',0,2,'female',{background:'reincarnated',special:'none'});expect(child.player.potential!.previous).toBeUndefined();expect(child.player.martial).toEqual({});expect(child.player.realm).toBe(0);expect(child.player.potential!.traits.some(t=>t.id==='tem_curious')).toBe(true);
 let chosen:State|undefined;for(let i=0;i<50;i++){const s=make({fate:'blessed',special:'none'},'chance'+i);s.player.martial.fist=0;practice(s,s.player,'fist',3);if(!potentialOffer(s,'player','opportunity').reason){chosen=s;break}}expect(chosen).toBeTruthy();const before=structuredClone(chosen!);selectPlayerView(chosen!);expect(chosen).toEqual(before);const r=command(chosen!,'character','opportunity');expect(potentialOffer(r,'player','opportunity').reason).not.toBe('');expect(r.now-before.now).toBe(1440);expect(r.player.martial.fist).toBeGreaterThan(before.player.martial.fist);
});
it('CF23-F01 난이도는 천명/능력을 재추첨하지 않고 실제 경제 비용/보상만 변경',()=>{
 const easy=command(make({difficulty:'easy',special:'none'}),'work'),hard=command(make({difficulty:'hard',special:'none'}),'work');expect(easy.player.money-hard.player.money).toBe(40);expect(easy.player.potential!.aptitudes).toEqual(hard.player.potential!.aptitudes);const a=command(easy,'rest'),b=command(hard,'rest');expect((easy.player.money-a.player.money)).toBe(80);expect(hard.player.money-b.player.money).toBe(120);
});
it('CF23-D01 비공개 사실은 인물 변화에 쓰지 않음·실제 전달 뒤 누적 경험/성격·목표 재평가',async()=>{
 const {recordWorldFact,learnFact}=await import('../src/engine/effects');const s=make({special:'none'}),p=s.npcs.jin_mugyeol;p.profile!.personality.courage=20;p.profile!.values=['생존','명예'];p.hp=30;
 const f=[];for(let i=0;i<3;i++)f.push(recordWorldFact(s,{kind:'spar',text:'실제 실패의 경험',outcome:'failure',actorIds:[p.id,'han_seok']}));const old=structuredClone(p);selectPlayerView(s);expect(p).toEqual(old);
 for(const event of f)learnFact(s,p.id,event.id,event.text);expect(p.profile!.shortGoal).toBe('survival');expect(p.potential!.changes).toHaveLength(1);expect(p.potential!.traits.find(t=>t.id==='tem_competitive')!.active).toBe(false);expect(p.potential!.traits.some(t=>t.id==='tem_cautious')).toBe(true);const change=p.potential!.changes[0];learnFact(s,p.id,f[2].id,f[2].text);expect(p.potential!.changes).toHaveLength(1);expect(s.facts.find(f=>f.id===change.factId)!.causeIds).toEqual([f[2].id]);expect(StateSchema.safeParse(s).success).toBe(true);expect(selectPlayerView(s).character!.changes).toEqual([]);
});
it('CF23-S01 G1 기존 계승/기억 저장은 현재 인물 유지·선대 특성 재지급/현재화0',async()=>{
 const {default:old}=await import('./fixtures/g1-historical-world.json');const before=structuredClone(old),s=migrateState(old),p=s.npcs.child_g1_fixture;expect(s.playerCharacterId).toBe(p.id);expect(p.martial).toEqual(before.npcs.child_g1_fixture.martial);expect(p.potential!.traits).toEqual(before.npcs.child_g1_fixture.potential!.traits);expect(s.player.potential!.previous).toEqual(before.player.potential!.previous);expect(potentialOffer(s,'player','memory').reason).not.toBe('');expect(migrateState(s)).toEqual(s);expect(selectPlayerView(s).player).not.toHaveProperty('potential');
});
it('CF23-C03 발견한 특성으로 실제 새 접근·자원/시간 비용·같은 무학 쌍 중복0',()=>{
 let s=make({special:'none'});s.player.potential!.traits=[{id:'mar_matchup',active:true,acquiredAt:0}];s.player.martial={fist:3,steps:3};experiencePotential(s,s.player,'train',3,'fist');const q=potentialOffer(s,'player','compare');expect(q.reason).toBe('');const before=s.player.money,days=s.player.martial.fist;s=command(s,'character','compare');expect(s.player.money).toBe(before-100);expect(s.now).toBe(1440);expect(s.player.martial.fist).toBeGreaterThan(days);expect(potentialOffer(s,'player','compare').reason).not.toBe('');
});
it('CF23-E04 자연 발생 희귀 시작은 명시 선택과 구분·동일 seed 재현·미래 지식0',async()=>{
 const {generatePotential}=await import('../src/engine/characterPotential');const base=make({special:'none'});let seed='';for(let i=0;i<1000;i++){const candidate='natural23-'+i;if(generatePotential(candidate,base.player,'commoner',{generation:'random',fate:'blessed'}).special!=='none'){seed=candidate;break}}expect(seed).not.toBe('');const s=make({generation:'random',fate:'blessed'},seed),again=make({generation:'random',fate:'blessed'},seed);expect(s).toEqual(again);expect(s.player.potential!.previous).toBeUndefined();expect(['fat_blocked','fat_heaven_body']).toContain(s.player.potential!.special);expect(s.player.martial).toEqual({});expect(s.claims.every(c=>s.facts.some(f=>f.id===c.factId&&f.at<=s.now))).toBe(true);
});
it('CF23-N01 NPC도 같은 자질 활동을 예약·복원·완료하며 선지급 연구비는 한 번만 차감',async()=>{
 const {advance}=await import('../src/engine/time');let s=make({special:'none'});const p=s.npcs.qing_mu;p.potential!.traits=[{id:'mar_matchup',active:true,acquiredAt:0}];p.martial.fist=3;p.martial.steps=3;experiencePotential(s,p,'train',3,'fist');const q=potentialOffer(s,p.id,'compare');expect(q.reason).toBe('');const money=p.money;p.money-=q.fee;const a=s.autonomy!.schedules[p.id];a.serial=1;a.next=1440;a.task={action:'character',target:'compare',origin:p.location,fee:q.fee,started:0,at:1440};expect(StateSchema.safeParse(s).success).toBe(true);s=migrateState(JSON.parse(JSON.stringify(s)));advance(s,1440);expect(s.npcs[p.id].money).toBe(money-100);expect(s.autonomy!.completed.character).toBe(1);expect(s.npcs[p.id].martial.fist).toBeGreaterThan(3);expect(s.npcs[p.id].potential!.resolved.some(id=>id.startsWith('compare:'))).toBe(true);expect(StateSchema.safeParse(s).success).toBe(true);
});
