import {describe,it,expect} from 'vitest';
import {createGame,dispatch,selectPlayerView,migrateState,type State} from '../src/engine/game';
import {quote} from '../src/engine/actions';

const initial=()=>createGame('인연','commoner','운',18,5);
function act(s:State,action:string,target?:string,actorId?:string,amount?:number){
 const result=dispatch(s,{id:'test-'+s.revision,expectedRevision:s.revision,action,target,actorId,amount});
 if(!result.ok)throw Error(result.error);
 return result.state;
}
describe('범용 행동',()=>{
 it('E01·E04 조회는 무효과이고, 다른 장소·사망·자산 부족·자기 자신은 판정 전에 거부한다',()=>{
  const s=initial(),before=structuredClone(s);
  for(const [id,t] of [['talk','qing_mu'],['hostile','player'],['gift','seo_yeon'],['travel','chengdu']]){
   expect(quote(s,'player',id,t).reason).toBeTruthy();
   expect(dispatch(s,{id:'x',expectedRevision:0,action:id,target:t}).ok).toBe(false);
  }
  selectPlayerView(s);expect(s).toEqual(before);
  s.npcs.han_seok.alive=false;
  expect(dispatch(s,{id:'x',expectedRevision:0,action:'buy'}).ok).toBe(false);
 });
 it.each(['aid','persuade','deceive','threaten','hostile'])('%s 실제 대상·비용·판정·기억을 결정적으로 기록한다',action=>{
  const s=initial(),a=act(s,action,'han_seok');
  expect(a).toEqual(act(initial(),action,'han_seok'));
  expect(a.facts.at(-1)?.outcome).toBeTruthy();expect(a.now).toBe(60);
  expect(a.eventSystem.knowledge.at(-1)?.owner).toBe('han_seok');
  expect(a.npcs.han_seok.money+a.player.money).toBe(2500);
  expect(a.npcs.han_seok.herbs+a.player.herbs).toBe(20);
 });
 it('W06 NPC 사이의 부탁과 직접 전달은 플레이어에게 알려지지 않는다',()=>{
  const s=initial();
  const after=act(s,'gift','seo_yeon','han_seok');
  expect(after.npcs.han_seok.herbs).toBe(19);expect(after.npcs.seo_yeon.herbs).toBe(1);
  expect(after.claims).toEqual(s.claims);expect(after.lastResult).toBe(s.lastResult);
  expect(after.eventSystem.bonds['seo_yeon>han_seok']).toBe(34);
 });
 it('NPC도 같은 거래·전수·수련·이동 비용을 부담한다',()=>{
  let s=act(initial(),'buy','han_seok','seo_yeon');
  expect(s.npcs.seo_yeon.money).toBe(450);
  s=act(s,'learn','breathing','seo_yeon');s=act(s,'train','breathing','seo_yeon',7);
  expect(s.npcs.seo_yeon.martial.breathing).toBe(7);expect(s.player.martial).toEqual({});
  s=act(s,'travel','tang','seo_yeon');expect(s.npcs.seo_yeon.location).toBe('tang');expect(s.player.location).toBe('chengdu');
  expect(migrateState(s)).toEqual(s);
 });
 it('W05 적대 행동으로 핵심 인물이 사망하면 후속 장면이 닫힌다',()=>{
  const s=initial();s.player.realm=3;s.npcs.tang_soyeon.hp=1;
  const out=act(s,'hostile','tang_soyeon');
  expect(out.npcs.tang_soyeon.alive).toBe(false);
  expect(selectPlayerView(out).people.some(p=>p.id==='tang_soyeon')).toBe(false);
  expect(quote(out,'player','talk','tang_soyeon').reason).toBeTruthy();
 });
});

it('입문·비무·첫 만남·압력·방치 결정과 재회를 공통 명령으로 실행한다',()=>{
 const aspirant=createGame('산문','aspirant','윤',18,6);
 expect(act(aspirant,'trial').eventSystem.instances.some(i=>i.templateId==='trial')).toBe(true);
 let s=act(initial(),'learn','fist');
 s=act(s,'spar','jin_mugyeol');
 s=act(s,'talk','tang_soyeon');s=act(s,'talk','tang_soyeon');
 for(let n=0;n<11;n++)s=act(s,'wait');
 s=act(s,'travel','tang');s=act(s,'talk','tang_soyeon');
 expect(s.eventSystem.instances.map(i=>i.templateId)).toEqual(expect.arrayContaining(['spar','meeting','pressure','request','decision','reunion_other']));
});
it('동일한 행동을 거부한 인물에게서 은량이나 물품을 차감하지 않는다',()=>{
 const s=initial();s.relations.han_seok=5;
 const after=act(s,'buy','han_seok');
 expect(after.player.money).toBe(s.player.money);expect(after.npcs.han_seok.herbs).toBe(20);
 expect(after.now).toBe(30);expect(after.rng).toBe(s.rng);
 expect(after.facts.at(-1)?.kind).toBe('refused');
});
it('기존 v2 진행 중인 예약과 RNG는 목격 정보가 없어도 유지한다',()=>{
 let s=act(initial(),'talk','tang_soyeon');s=act(s,'buy');
 for(let i=0;i<3;i++)s=act(s,'wait');
 s=act(s,'help');const {seen:_,...old}=s;
 const loaded=migrateState(old);expect(loaded.eventSystem.jobs).toEqual(s.eventSystem.jobs);expect(loaded.rng).toBe(s.rng);
 expect(act(loaded,'wait').request).toBe('helped');
});
it('W07 발송과 수신 사이의 숨은 처리 상태가 요청 패널에 노출되지 않는다',()=>{
 let s=act(initial(),'talk','tang_soyeon');s=act(s,'buy');
 for(let i=0;i<3;i++)s=act(s,'wait');
 s=act(s,'help');
 const sent=selectPlayerView(s),received=selectPlayerView(act(s,'wait'));
 expect(received.replyInChronicle).toBe(true);expect(received.requestKnown).toBe(sent.requestKnown);
 expect(received.storylets).toEqual(sent.storylets);
 expect(received.letters.filter(c=>c.kind==='request')).toEqual(sent.letters.filter(c=>c.kind==='request'));
 expect(received.letters.some(c=>c.kind==='help')).toBe(false);
});

it('플레이어와 NPC 모두 진무결 비무의 경지·판정·비용 규칙을 따른다',()=>{
 const a=initial(),b=initial();a.player.martial.fist=0;b.npcs.seo_yeon.martial.fist=0;
 b.npcs.seo_yeon.location=b.npcs.jin_mugyeol.location='tang';
 const player=act(a,'spar','jin_mugyeol'),npc=act(b,'spar','jin_mugyeol','seo_yeon');
 expect(player.rng).toBe(npc.rng);expect(player.now).toBe(npc.now);
 expect(player.eventSystem.instances[0].outcome).toBe(npc.eventSystem.instances[0].outcome);
 expect(player.player.hp).toBe(npc.npcs.seo_yeon.hp);
 expect(npc.claims).toEqual(b.claims);
});
