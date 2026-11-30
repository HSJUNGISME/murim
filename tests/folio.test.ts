import {it,expect} from 'vitest';
import {createGame,dispatch,migrateState,StateSchema,selectPlayerView,type State,DAY} from '../src/engine/game';
import {folioPages,selectFolio,folioOffer} from '../src/engine/folio';
import {initializeDirector} from '../src/engine/storyDirector';
import {validateEnvelope} from '../src/storage/save';
import {activeCombat} from '../src/engine/martial';
const fresh=()=>createGame('견문첩의 시간','commoner','기록하는 이',18,5);
function act(s:State,target:string){const r=dispatch(s,{id:'folio-'+s.revision,expectedRevision:s.revision,action:'folio',target});expect(r.ok,r.ok?'':r.error).toBe(true);if(!r.ok)throw Error(r.error);return r.state}
const restore=(s:State)=>validateEnvelope(JSON.parse(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'2026-11-30',state:s}))).state;
it('FOLIO-01 전체 연결 도판 고유 ID/형식·자극적 변형은 공개 index에 없음',()=>{
 expect(folioPages).toHaveLength(7373);expect(new Set(folioPages.map(p=>p.id)).size).toBe(7373);expect(new Set(folioPages.map(p=>p.path)).size).toBe(7373);
 expect(new Set(folioPages.map(p=>p.category))).toEqual(new Set(['person','place','item','technique']));expect(folioPages.some(p=>p.path.endsWith('.avif'))).toBe(true);expect(folioPages.some(p=>p.path.endsWith('.png'))).toBe(true);
 expect(folioPages.some(p=>/\.after sex|penetration|ejaculation|_nude/.test(p.sourceKey))).toBe(false);
});
it('FOLIO-02 실제 비용/시간·조회 무효과·도판 열람이 인물/방문/무학을 생성하지 않음',()=>{
 let s=fresh();const before=structuredClone(s);for(let i=0;i<5;i++){selectFolio(s,folioPages[i].id);selectPlayerView(s)}expect(s).toEqual(before);
 s=act(s,'acquire');expect(s.now).toBe(60);expect(s.player.money).toBe(before.player.money-100);const owned=structuredClone(s);const page=folioPages.find(p=>p.category==='person')!;s=act(s,'observe:'+page.id);
 expect(s.now-owned.now).toBe(15);expect(s.player.martial).toEqual(owned.player.martial);expect(Object.keys(s.npcs)).toEqual(Object.keys(before.npcs));expect(s.player.location).toBe(before.player.location);expect(s.facts.at(-1)!.kind).toBe('folio_study');expect(s.player.education!.reading).toBe((owned.player.education?.reading??0)+1);expect(s.facts.some(f=>f.kind.startsWith('visit_'))).toBe(false);
 const after=structuredClone(s);expect(dispatch(s,{id:'repeat',expectedRevision:s.revision,action:'folio',target:'observe:'+page.id}).ok).toBe(false);expect(s).toEqual(after);expect(restore(s)).toEqual(s);
});
it('FOLIO-03 같은 대상의 변형으로 성장/과제를 부풀리지 않음·4과제/보고1회',()=>{
 let s=act(fresh(),'acquire');for(const category of ['place','person','item','technique']){
  const selected=[...new Map(folioPages.filter(p=>p.category===category).map(p=>[p.subject,p])).values()].slice(0,3);
  for(const p of selected)s=act(s,'observe:'+p.id);expect(selectFolio(s).missions.find(t=>t.id===category)!.progress).toBe(3);
  s=act(s,'report:'+category);expect(folioOffer(s,'report:'+category).reason).toBeTruthy();
 }
 expect(s.folios.player.reports).toHaveLength(4);expect(restore(s)).toEqual(s);
 const first=s.folios.player.notes.find(n=>folioPages.some(p=>p.id===n.page&&p.category==='person'))!,variant=folioPages.find(p=>p.subject===first.subject&&p.id!==first.page);
 if(variant){const reading=s.player.education!.reading;s=act(s,'observe:'+variant.id);expect(s.player.education!.reading).toBe(reading);expect(selectFolio(s).missions.find(t=>t.id==='person')!.progress).toBe(3)}
});
it('FOLIO-04 D20 재현·실패도 유효·재판정0·실제 문답은 양쪽에 도착',()=>{
 const page=folioPages.find(p=>p.category==='item')!;const base=act(fresh(),'acquire'),a=act(base,'compare:'+page.id),b=act(restore(base),'compare:'+page.id);expect(a).toEqual(b);expect(a.facts.at(-1)!.check?.die).toBeGreaterThanOrEqual(1);expect(folioOffer(a,'compare:'+page.id).reason).toBeTruthy();
 let s=act(a,'discuss:'+page.id+':han_seok');const f=s.facts.at(-1)!;expect(f.kind).toBe('folio_discuss');expect(s.claims.some(c=>c.factId===f.id)).toBe(true);expect(s.eventSystem.knowledge.some(k=>k.owner==='han_seok'&&k.factId===f.id)).toBe(true);expect(folioOffer(s,'discuss:'+page.id+':han_seok').reason).toBeTruthy();s.npcs.seo_yeon.location='tang';expect(folioOffer(s,'discuss:'+page.id+':seo_yeon').reason).toBeTruthy();
});
it('FOLIO-05 기존 저장/인물ID·공방 보존·미성년/기한 초과 거절',()=>{
 const legacy=fresh() as any;delete legacy.folios;const s=migrateState(legacy);expect(s.folios).toEqual({});expect(s.now).toBe(legacy.now);expect(s.rng).toBe(legacy.rng);
 const child=createGame('child','birth','아이',0,5);expect(folioOffer(child,'acquire').reason).toBeTruthy();let period=act(fresh(),'acquire');initializeDirector(period);
 for(const target of ['choose:martial','develop']){const r=dispatch(period,{id:'d-'+period.revision,expectedRevision:period.revision,action:'director',target});if(!r.ok)throw Error(r.error);period=r.state}
 period.now=3*DAY-10;const quote=selectFolio(period,folioPages[0].id);expect(quote.observe.reason).toContain('육성 기간');const before=structuredClone(period);expect(dispatch(period,{id:'cross',expectedRevision:period.revision,action:'folio',target:'observe:'+folioPages[0].id}).ok).toBe(false);expect(period).toEqual(before);
 let combat=act(fresh(),'acquire');const r=dispatch(combat,{id:'bout',expectedRevision:combat.revision,action:'bout',target:'spar:han_seok'});if(!r.ok)throw Error(r.error);combat=r.state;expect(selectFolio(combat,folioPages[0].id).observe.reason).toContain('공방');expect(activeCombat(restore(combat),'player')?.id).toBe(activeCombat(combat,'player')?.id);
});
it('FOLIO-06 잘못된/중복 도판 Fact 참조 import 거부·죽은 인물과 문답0',()=>{
 let s=act(fresh(),'acquire');s=act(s,'observe:'+folioPages[0].id);const broken=structuredClone(s);broken.folios.player.notes[0].page='missing';expect(StateSchema.safeParse(broken).success).toBe(false);const repeated=structuredClone(s);repeated.folios.player.notes.push(repeated.folios.player.notes[0]);expect(StateSchema.safeParse(repeated).success).toBe(false);s.npcs.han_seok.alive=false;expect(folioOffer(s,'discuss:'+folioPages[0].id+':han_seok').reason).toBeTruthy();
});
function command(s:State,action:string,target:string){const r=dispatch(s,{id:'folio-scene-'+s.revision,expectedRevision:s.revision,action,target});if(!r.ok)throw Error(r.error);return r.state}
it('FOLIO-07 새 배역 사건은 실제 구매/독해 Fact에서 연결·증거 제시 전 NPC 지식0',()=>{
 let s=act(fresh(),'acquire');const sample=[...new Map(folioPages.filter(p=>p.category==='place').map(p=>[p.subject,p])).values()].slice(0,3);for(const p of sample)s=act(s,'observe:'+p.id);s=act(s,'report:place');const source=s.folios.player.purchase,report=s.folios.player.reports[0].fact;
 expect(s.eventSystem.knowledge.some(k=>k.owner==='seo_yeon'&&k.factId===report)).toBe(false);s=command(s,'encounter','discover:folio_missing_caption');const i=s.eventSystem.encounters.episodes.find(i=>i.template==='folio_missing_caption')!;expect(i.source).toBe(source);expect(s.facts.find(f=>f.id===i.sign)!.causeIds).toContain(source);
 s=command(s,'encounter',i.id+':intent_understand');s=command(s,'encounter',i.id+':inspect');expect(s.eventSystem.knowledge.some(k=>k.owner==='seo_yeon'&&k.factId===report)).toBe(false);s=command(s,'encounter',i.id+':evidence');expect(s.eventSystem.encounters.episodes.find(e=>e.id===i.id)!.status).toBe('resolved');expect(s.eventSystem.knowledge.some(k=>k.owner==='seo_yeon'&&k.factId===report)).toBe(true);expect(restore(s)).toEqual(s);expect(StateSchema.safeParse(s).success).toBe(true);
});
it('FOLIO-08 실제 지원/미개입·기한/현재 배역 변화·중복 사건0',async()=>{
 const {advance}=await import('../src/engine/time');let base=act(fresh(),'acquire');base=command(base,'encounter','discover:folio_missing_caption');const i=base.eventSystem.encounters.episodes.find(i=>i.template==='folio_missing_caption')!;
 let helped=command(base,'encounter',i.id+':intent_support');helped=command(helped,'encounter',i.id+':inspect');const money=helped.player.money;helped=command(helped,'encounter',i.id+':support');expect(helped.player.money).toBe(money-50);expect(helped.eventSystem.encounters.episodes.find(e=>e.id===i.id)!.status).toBe('resolved');
 const ignored=structuredClone(base);advance(ignored,i.deadline-ignored.now);expect(ignored.eventSystem.encounters.episodes.find(e=>e.id===i.id)!.status).toBe('resolved');expect(ignored.player.money).toBe(base.player.money);expect(ignored.facts.find(f=>f.id===ignored.eventSystem.encounters.episodes.find(e=>e.id===i.id)!.result)!.actorIds).not.toContain('player');
 const moved=structuredClone(base);moved.npcs.han_seok.location='tang';advance(moved,1);expect(moved.eventSystem.encounters.episodes.find(e=>e.id===i.id)!.status).toBe('cancelled');expect(dispatch(helped,{id:'same-event',expectedRevision:helped.revision,action:'encounter',target:'discover:folio_missing_caption'}).ok).toBe(false);
});
it('FOLIO-09 배포 해제된 도판의 과거 독해 기록은 보존하고 현재 이미지로 다시 노출하지 않음',async()=>{
 const retired=(await import('../src/data/folio_retired.json')).default[0];let s=act(fresh(),'acquire');s=act(s,'observe:'+folioPages[0].id);s.folios.player.notes[0].page=retired.id;s.folios.player.notes[0].subject=retired.subject;
 const before=structuredClone(s),loaded=restore(s);expect(loaded).toEqual(before);expect(selectFolio(loaded,retired.id).page).toBeNull();expect(selectFolio(loaded).noted).toBe(1);expect(loaded.claims).toEqual(s.claims);
});
