import {describe,it,expect} from 'vitest';
import {createGame,dispatch,selectPlayerView,StateSchema,type State,DAY} from '../src/engine/game';
import {advance} from '../src/engine/time';
import {campaignContent,validateCampaignContent} from '../src/engine/campaignContent';
import {campaignOffer,processCampaign,expireCampaign} from '../src/engine/campaign';
import {selectGameMaster} from '../src/engine/gameMaster';
import {classify} from '../src/engine/checks';
import {nextRandomWord} from '../src/engine/random';
import {validateEnvelope} from '../src/storage/save';
import {candidates} from '../src/engine/autonomy';

function act(s:State,action:string,target?:string,amount?:number){
 const r=dispatch(s,{id:'campaign-test-'+s.revision,expectedRevision:s.revision,action,target,amount});
 if(!r.ok)throw Error(r.error);return r.state;
}
const choice=(s:State,id:string)=>act(s,'campaign',id);
const fresh=(seed='수레의 빈칸')=>createGame(seed,'commoner','유진',18,5);
function prepared(){
 let s=fresh();
 for(const id of ['discover','ask_han','han_detail','ask_seo','seo_detail','plan'])s=choice(s,id);
 return s;
}
const restore=(s:State)=>validateEnvelope(JSON.parse(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'2026-11-27',state:s}))).state;
function rollFor(s:State,outcome:ReturnType<typeof classify>){
 // Choose a reproducible RNG state, without changing the D20 formula or mocking effects.
 for(let word=1;word<10000;word++){
  const die=1+nextRandomWord(word)%20;
  if(classify(die+s.player.insight-(11+s.npcs.seo_yeon.insight))===outcome){s.rng=word;return}
 }
 throw Error('결과에 맞는 RNG 상태가 없습니다.');
}
describe('P1.4A campaign and GM',()=>{
 it('C14-01 최초 갈등 기회와 순수 GM 조회; NPC의 비공개 목표·시계는 공개하지 않는다',()=>{
  const s=fresh(),before=structuredClone(s),gm=selectGameMaster(s)!;
  expect(gm.title).toBe('멈춰 선 수레');expect(gm.options.map(o=>o.target)).toEqual(['discover']);
  for(let i=0;i<5;i++){selectGameMaster(s);selectPlayerView(s);campaignOffer(s,'discover')}
  expect(s).toEqual(before);
  const view=selectPlayerView(s),json=JSON.stringify({gm:view.gm,people:view.people,relationships:view.relationships,chronicle:view.chronicle});
  for(const hidden of ['pressure','receipts','longGoal','campaign_cause','수레축의 손상으로'])expect(json).not.toContain(hidden);
 });
 it('C14-02 다단계 대화가 새로운 사실·단서와 접근을 실제로 연다',()=>{
  let s=fresh();expect(campaignOffer(s,'mediate').reason).toBeTruthy();
  s=choice(s,'discover');s=choice(s,'ask_han');
  expect(s.campaign!.heard).toContain('han');expect(campaignOffer(s,'han_detail').reason).toBe('');
  s=choice(s,'han_detail');expect(s.claims.some(c=>c.factId===s.campaign!.clues.invoice)).toBe(true);
  expect(s.eventSystem.knowledge.some(k=>k.owner==='qing_mu'&&k.factId===s.campaign!.clues.invoice)).toBe(false);
  s=choice(s,'ask_seo');s=choice(s,'seo_detail');s=choice(s,'plan');
  expect(selectGameMaster(s)!.options.filter(q=>['mediate','supply','pledge'].includes(q.target!))).toHaveLength(3);
  expect(s.facts.find(f=>f.id===s.campaign!.clues.wages)!.causeIds).toContain(s.campaign!.clues.invoice);
 });
 it('C14-02 기존 공통 대화도 새로운 증언으로 이어지고 같은 화제를 무한 재추첨하지 않는다',()=>{
  let s=act(fresh(),'talk','han_seok');
  expect(s.campaign!.heard).toContain('han');s=act(s,'talk','han_seok');
  expect(s.campaign!.heard).toContain('han_detail');
  const before=structuredClone(s);const r=dispatch(s,{id:'repeated',expectedRevision:s.revision,action:'campaign',target:'han_detail'});
  expect(r.ok).toBe(false);expect(s).toEqual(before);
 });
 it.each(['critical_success','success','partial','failure','critical_failure'] as const)('C14-03 D20 %s에 따른 실제 인수·후속 장면',outcome=>{
  const base=prepared();rollFor(base,outcome);
  const s=choice(base,'mediate');expect(s.campaign!.outcome).toBe(outcome);
  expect(s.lastResult).toContain(campaignContent.outcomes[outcome]);
  expect(s).toEqual(choice(restore(base),'mediate'));
  if(outcome==='failure'||outcome==='critical_failure'){
   expect(s.campaign!.runId).toBeUndefined();expect(s.campaign!.focus).toBe('setback');
   expect(campaignOffer(s,'pledge').reason).toBe('');expect(campaignOffer(s,'mediate').reason).toBeTruthy();
   expect(s.npcs.han_seok.herbs).toBe(base.npcs.han_seok.herbs);
  }else{
   expect(s.campaign!.phase).toBe('shipping');
   const origin=s.facts.find(f=>f.id===s.eventSystem.runs.find(r=>r.id===s.campaign!.runId)!.messages[0].factId)!;
   expect(origin.causeIds?.some(id=>s.facts.find(f=>f.id===id)?.kind==='campaign_approach_mediate')).toBe(true);
   expect(s.npcs.han_seok.herbs).toBe(base.npcs.han_seok.herbs-1);
   const receiving=s.npcs.seo_yeon.herbs;advance(s,360);
   expect(s.npcs.seo_yeon.herbs).toBe(receiving+1);
   expect(s.campaign!.progress).toBe(outcome==='partial'?2:3);
   expect(s.campaign!.balanceDue).toBe(outcome==='partial'?50:0);
   expect(s.npcs.han_seok.money).toBe(base.npcs.han_seok.money-(outcome==='partial'?0:50));
   expect(s.npcs.seo_yeon.money).toBe(base.npcs.seo_yeon.money+(outcome==='partial'?0:50));
   expect(selectGameMaster(s)!.title).toBe('수결 뒤의 일');
  }
 });
 it('C14-04 약초 지원과 품삯 담보는 서로 다른 실제 비용을 지불한다',()=>{
  const base=prepared();base.player.herbs=1;
  const gift=choice(base,'supply'),pledge=choice(base,'pledge');
  expect(gift.player.herbs).toBe(0);expect(gift.player.money).toBe(base.player.money);
  expect(pledge.player.herbs).toBe(1);expect(pledge.player.money).toBe(base.player.money-100);
  expect(pledge.npcs.seo_yeon.money).toBe(base.npcs.seo_yeon.money+100);
  for(const s of [gift,pledge]){advance(s,720);expect(s.campaign!.phase).toBe('settled');expect(s.eventSystem.runs.find(r=>r.id===s.campaign!.runId)!.status).toBe('resolved')}
 });
 it('C14-04 자원·증언 부재와 거래 거절은 RNG·자원 유효성을 지킨다',()=>{
  const empty=prepared(),before=structuredClone(empty);
  expect(dispatch(empty,{id:'no-herb',expectedRevision:empty.revision,action:'campaign',target:'supply'}).ok).toBe(false);expect(empty).toEqual(before);
  empty.relations.han_seok=1;
  const denied=choice(empty,'pledge');expect(denied.campaign!.outcome).toBe('refused');
  expect(denied.rng).toBe(empty.rng);expect(denied.player.money).toBe(empty.player.money);
  expect(act(denied,'work').player.money).toBe(empty.player.money+100);
 });
 it('C14-05 방관·거절에도 기한이 흐르고 NPC 자원에 따라 독립 정산한다',()=>{
  const s=fresh();s.autonomy=null;const before=structuredClone(s.npcs);
  advance(s,14*DAY);
  expect(s.campaign!.phase).toBe('settled');expect(s.campaign!.method).toBe('independent');
  // Tang Soyeon's own purchase precedes this separate campaign transaction.
  expect(s.npcs.seo_yeon.herbs).toBe(1);expect(s.npcs.seo_yeon.money).toBe(before.seo_yeon.money-50);
  expect(s.npcs.han_seok.herbs).toBe(before.han_seok.herbs-2);
  const snapshot=structuredClone(s);expireCampaign(s);processCampaign(s);expect(s).toEqual(snapshot);
  const poor=fresh();poor.autonomy=null;poor.npcs.seo_yeon.money=0;advance(poor,14*DAY);
  expect(poor.campaign!.phase).toBe('fractured');expect(act(poor,'work').player.alive).toBe(true);
  let refused=choice(fresh(),'discover');refused=choice(refused,'decline');
  expect(selectGameMaster(refused)).toBeNull();refused=act(refused,'work');expect(refused.now).toBeGreaterThan(DAY);
 });
 it('C14-06 사망·이동으로 장면과 배역이 무효화되며 사망자를 되살리지 않는다',()=>{
  const s=prepared();s.campaign!.focus='han_detail';s.npcs.han_seok.alive=false;s.npcs.han_seok.hp=0;
  expect(selectGameMaster(s)?.participant).not.toBe('한석');expect(campaignOffer(s,'supply').reason).toBeTruthy();
  processCampaign(s);expect(s.campaign!.phase).toBe('cancelled');expect(s.npcs.han_seok.alive).toBe(false);
  expect(candidates(s,'han_seok')).toEqual([]);
  const moving=prepared();moving.npcs.seo_yeon.location='tang';
  expect(campaignOffer(moving,'mediate').reason).toBeTruthy();expect(StateSchema.safeParse(moving).success).toBe(true);
 });
 it('C14-07 수신 전 NPC 지식·관계 및 플레이어 원격 결과를 공개하지 않는다',()=>{
  let s=prepared();s=choice(s,'pledge');
  const run=s.eventSystem.runs.find(r=>r.id===s.campaign!.runId)!;
  const knowledge=structuredClone(s.eventSystem.knowledge.filter(k=>k.owner==='seo_yeon'));
  const trust=s.eventSystem.bonds['seo_yeon>han_seok'];
  s.player.location='tang';advance(s,run.messages[0].at-s.now-1);
  expect(s.eventSystem.knowledge.filter(k=>k.owner==='seo_yeon')).toEqual(knowledge);
  expect(s.eventSystem.bonds['seo_yeon>han_seok']).toBe(trust);
  advance(s,1);expect(run.messages[0].status).toBe('delivered');
  expect(s.campaign!.phase).toBe('settled');expect(selectGameMaster(s)!.title).toBe('떠난 꾸러미');
  expect(JSON.stringify(selectPlayerView(s))).not.toContain('두 사람이 인수의 첫 약속을 이행했다.');
  advance(s,360+DAY);expect(selectGameMaster(s)!.title).toBe('수결 뒤의 일');
 });
 it('C14-08 발송·장면 도중 저장 복원과 구형 v1/v2, 불량 참조 검증',()=>{
  let s=prepared();expect(restore(s)).toEqual(s);
  s=choice(s,'pledge');const loaded=restore(s);advance(s,DAY);advance(loaded,DAY);expect(loaded).toEqual(s);
  const old=JSON.parse(JSON.stringify(fresh()));delete old.campaign;
  expect(restore(old).campaign).toBeNull();
  const v1={...old,schemaVersion:1,contentVersion:'1'};delete v1.eventSystem;
  expect(validateEnvelope({schemaVersion:1,contentVersion:'1',worldId:v1.worldId,slotId:'auto',savedAtISO:'2026-11-27',state:v1}).state.campaign).toBeNull();
  const bad=prepared();bad.campaign!.focus='invented';expect(StateSchema.safeParse(bad).success).toBe(false);
  const unknown=structuredClone(campaignContent);unknown.choices[0].next='missing';expect(()=>validateCampaignContent(unknown)).toThrow();
 });
 it('C14-09 기한과 같은 분의 배송은 만료 우선, 환원은 한 번만 한다',()=>{
  let s=prepared();s.autonomy=null;
  advance(s,s.campaign!.deadline-s.now-360);const stock=s.npcs.han_seok.herbs;
  s=choice(s,'pledge');const run=s.eventSystem.runs.find(r=>r.id===s.campaign!.runId)!;
  advance(s,s.campaign!.deadline-s.now);
  expect(run.status).toBe('expired');expect(s.campaign!.phase).toBe('fractured');
  expect(s.npcs.han_seok.herbs).toBe(stock);expect(s.npcs.seo_yeon.herbs).toBe(0);
  const before=structuredClone(s);processCampaign(s);expireCampaign(s);expect(s).toEqual(before);
 });
 it('C14-10 실제 인수 뒤 청무에게 지연 전달하여 다른 인물의 후속 답신을 연다',()=>{
  let s=choice(prepared(),'pledge');advance(s,720);
  s=choice(s,'report');const report=s.eventSystem.runs.find(r=>r.id===s.campaign!.reportId)!;
  expect(s.eventSystem.knowledge.some(k=>k.owner==='qing_mu'&&k.factId===report.messages[0].factId)).toBe(false);
  advance(s,1800);expect(s.eventSystem.knowledge.some(k=>k.owner==='qing_mu'&&k.factId===report.messages[0].factId)).toBe(true);
  advance(s,1800);expect(report.status).toBe('resolved');
  expect(selectPlayerView(s).letters.some(c=>c.text.includes('빈칸은 거짓 수결로'))).toBe(true);
 });
 it('C14-11 움직인 수신자 배송 실패·반송 이후 실제 당사자에게 결과를 확인한다',()=>{
  let s=choice(prepared(),'pledge');s.npcs.seo_yeon.location='tang';s.player.location='qingcheng';
  advance(s,360);expect(s.campaign!.phase).toBe('fractured');
  expect(selectGameMaster(s)!.title).toBe('떠난 꾸러미');
  s.player.location='chengdu';expect(campaignOffer(s,'inquire').reason).toBe('');
  s=choice(s,'inquire');expect(selectGameMaster(s)!.title).toBe('이어지지 못한 약속');
 });
 it('C14-12 중복 명령·장면 조회·남은 선택의 조건 재검사',()=>{
  const s=prepared(),command={id:'one-pledge',expectedRevision:s.revision,action:'campaign',target:'pledge'};
  const r=dispatch(s,command);expect(r.ok).toBe(true);if(!r.ok)return;
  expect(dispatch(r.state,{...command,expectedRevision:r.state.revision}).ok).toBe(false);
  const before=structuredClone(r.state);selectGameMaster(r.state);selectPlayerView(r.state);expect(r.state).toEqual(before);
 });
});

it('C14-13 미지원 원장·들어 보지 않은 노드·잘못된 기한을 저장에서 거절한다',()=>{
 const a=prepared();a.campaign!.receipts.push('execute_code');expect(StateSchema.safeParse(a).success).toBe(false);
 const b=fresh();b.campaign!.heard.push('han_detail');expect(StateSchema.safeParse(b).success).toBe(false);
 const c=choice(prepared(),'pledge');c.eventSystem.runs.find(r=>r.id===c.campaign!.runId)!.expiresBy!--;expect(StateSchema.safeParse(c).success).toBe(false);
});
it('C14-14 당소연 대화는 알고 있는 진행 중 요청만 연결하고 기존 지원 자산·플래그를 덮어쓰지 않는다',()=>{
 let s=prepared();expect(campaignOffer(s,'ask_tang').reason).toBeTruthy();
 s=act(s,'talk','tang_soyeon');advance(s,2*DAY+120-s.now);
 const before={request:s.request,herbs:s.npcs.tang_soyeon.herbs,profession:s.npcs.tang_soyeon.profession,decision:s.decision};
 expect(campaignOffer(s,'ask_tang').reason).toBe('');s=choice(s,'ask_tang');
 expect({request:s.request,herbs:s.npcs.tang_soyeon.herbs,profession:s.npcs.tang_soyeon.profession,decision:s.decision}).toEqual(before);
 expect(s.eventSystem.knowledge.some(k=>k.owner==='tang_soyeon'&&s.facts.some(f=>f.id===k.factId&&f.kind==='campaign_dialogue_tang'))).toBe(true);
});
it('C14-15 결과 장면은 이탈 후 반복 강제하지 않고, 거절한 일은 직접 대화로 다시 접근할 수 있다',()=>{
 let s=choice(prepared(),'pledge');advance(s,720);s=choice(s,'leave');expect(selectGameMaster(s)).toBeNull();
 let declined=choice(prepared(),'decline');expect(selectGameMaster(declined)).toBeNull();
 declined=act(declined,'talk','han_seok');expect(selectGameMaster(declined)).not.toBeNull();
});
