// @ts-expect-error Operational ESM tooling is outside the browser declarations.
import {assetRights,validateRegistry} from '../scripts/artwork.mjs';
import catalog from '../artwork/Asset_Registry.json';
import rights from '../artwork/rights.json';
import {assets,sceneArtwork} from '../src/engine/assets';
import {it,expect} from 'vitest';
import {createGame,dispatch,migrateState,selectPlayerView,type State} from '../src/engine/game';
import {greetingLine,selectDialogue,dialogueOffer} from '../src/engine/dialogue';
import {characterVoices} from '../src/engine/characterVoices';
import {initializeDirector,storyBody} from '../src/engine/storyDirector';
import {recordWorldFact,learnFact,informPlayer} from '../src/engine/effects';
import {allDialogueTopics} from '../src/engine/dialogueContent';
const fresh=()=>createGame('참고자료 적용','commoner','도윤',18,5);
function act(s:State,action:string,target?:string){const r=dispatch(s,{id:'ref-'+s.revision,expectedRevision:s.revision,action,target});if(!r.ok)throw Error(r.error);return r.state}
it('REF-01 고정5인의 실제 상황별 목소리·읽기 무효과·가변 인물 기존 fallback',()=>{
 const s=fresh(),before=structuredClone(s);const lines=new Set<string>();
 for(const id of Object.keys(characterVoices)){lines.add(greetingLine(s,'player',id));expect(greetingLine(s,'player',id)).toBe(characterVoices[id]!.first)}
 expect(lines.size).toBe(5);expect(s).toEqual(before);
 const id=Object.keys(s.npcs).find(id=>!characterVoices[id])!;expect(greetingLine(s,'player',id)).toContain('어떤 일로');
 expect(allDialogueTopics).toHaveLength(47);expect(allDialogueTopics.flatMap(t=>t.nodes)).toHaveLength(94);expect(allDialogueTopics.flatMap(t=>t.nodes.flatMap(n=>n.choices))).toHaveLength(209);
});
it('REF-02 도움의 기억이 현재 갈등·몸 상태·일정을 덮어쓰지 않는다',()=>{
 for(const id of Object.keys(characterVoices)){
  const s=fresh(),f=recordWorldFact(s,{kind:'gift',text:'실제로 받은 약초',actorIds:['player',id]});learnFact(s,'player',f.id,f.text);informPlayer(s,f.id,f.text);learnFact(s,id,f.id,f.text);
  expect(greetingLine(s,'player',id)).toBe(characterVoices[id]!.helped);
  s.npcs[id].hp=50;expect(greetingLine(s,'player',id)).toBe(characterVoices[id]!.hurt);
  s.relations[id]=20;expect(greetingLine(s,'player',id)).toBe(characterVoices[id]!.conflict);
 }
 const s=fresh();s.autonomy!.schedules.han_seok.task={action:'work',origin:'chengdu',started:0,at:1440,fee:0};expect(greetingLine(s,'player','han_seok')).toBe(characterVoices.han_seok!.busy);
});
it('REF-03 도움의 증언은 두 당사자의 실제 지식이 필요하며 NPC 간에도 같은 규칙',()=>{
 const s=fresh(),f=recordWorldFact(s,{kind:'aid',text:'두 사람 사이의 실제 도움',actorIds:['seo_yeon','han_seok']});
 expect(greetingLine(s,'seo_yeon','han_seok')).toBe(characterVoices.han_seok!.first);
 learnFact(s,'seo_yeon',f.id,f.text);expect(greetingLine(s,'seo_yeon','han_seok')).toBe(characterVoices.han_seok!.first);
 learnFact(s,'han_seok',f.id,f.text);expect(greetingLine(s,'seo_yeon','han_seok')).toBe(characterVoices.han_seok!.helped);
 expect(greetingLine(s,'player','han_seok')).toBe(characterVoices.han_seok!.first);
});
it('REF-04 기존 고유 화제의 실제 기회·중복 효과/저장/같은 명령 재현 보존',()=>{
 let s=act(fresh(),'talk','han_seok');s=act(s,'dialogue','topic:g1_han_blank');s=act(s,'dialogue','ask');const before=structuredClone(s);s=act(s,'dialogue','follow');
 expect(s).toEqual(act(migrateState(before),'dialogue','follow'));expect(selectDialogue(s)!.opportunities.some(q=>q.action==='buy'&&q.target==='han_seok')).toBe(true);
 expect(s.player.herbs).toBe(before.player.herbs);expect(s.relations.han_seok).toBe(before.relations.han_seok);expect(dialogueOffer(s,'follow').reason).toBeTruthy();expect(migrateState(s)).toEqual(s);
 const seen=structuredClone(s);selectPlayerView(s);selectDialogue(s);expect(s).toEqual(seen);
});
it('REF-05 현재 몸의 실제 공개 상태만 서술·회복/사망 반영·새 부상이나 NPC 비밀 생성0',()=>{
 const s=fresh();initializeDirector(s);expect(storyBody(s)).toBe('');s.player.hp=25;s.player.profile!.fatigue=70;s.player.martial.fist=0;s.player.qi=0;const before=structuredClone(s);
 const v=selectPlayerView(s);expect(v.story.mode!=='entry'&&v.story.body).toContain('몸을 가누는');expect(storyBody(s)).toContain('피로');expect(storyBody(s)).toContain('내공');expect(s).toEqual(before);
 s.player.hp=100;s.player.qi=s.player.maxQi;s.player.profile!.fatigue=0;expect(storyBody(s)).toBe('');s.player.alive=false;expect(storyBody(s)).toBe('');
});

it('REF-06 증분 배경의 독립 권리·원본 보존/해시·낮의 실제 현장 조건·가짜 방문0',()=>{
 const rows=catalog.assets.map(a=>({...a,inbox_relative_path:`art/${a.asset_type==='EVENT'?'scenes':a.asset_type==='MAP'?'locations':'characters'}/${a.asset_id}/${a.output_sha256}.webp`,new_filename:a.output_sha256+'.webp'}));
 const audit=validateRegistry({...catalog,assets:rows},'public');expect(audit.count).toBe(174);expect(audit.bytes).toBe(90419952);expect(audit.exactDuplicateGroups).toEqual([]);
 expect(assetRights(rights,'m015').id).toBe('risu-wuxia-20261130');expect(()=>assetRights(rights,'m016')).toThrow();expect(()=>assetRights({...rights,assetIds:[...rights.assetIds,'m015']},'m015')).toThrow(/ambiguous/);
 const original=assets.filter(a=>!['yu_jin','baek_seol','tang_munhyeok'].includes(a.characterId??''));expect(original).toHaveLength(26);expect(new Set(original.map(a=>a.path)).size).toBe(19);
 let s=fresh();s.now=8*60;expect(sceneArtwork(s,'g1_blank_prescription')).toBeNull();s=act(s,'talk','han_seok');s=act(s,'dialogue','topic:g1_han_blank');const i=s.eventSystem.encounters.episodes.at(-1)!;
 expect(sceneArtwork(s,i.id)?.id).toBe('m015_0');const before=structuredClone(s);sceneArtwork(s,i.id);expect(s).toEqual(before);
 s.now=20*60;expect(sceneArtwork(s,i.id)).toBeNull();s.now=9*60;s.npcs.tang_soyeon.location='tang';expect(sceneArtwork(s,i.id)).toBeNull();
});
