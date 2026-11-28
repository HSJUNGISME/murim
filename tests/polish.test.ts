import {it,expect} from 'vitest';
import {createGame,dispatch,selectPlayerView,DAY,type State} from '../src/engine/game';
import {assetManifestSchema,characterArtwork,locationArtwork,campaignArtwork,sceneArtwork} from '../src/engine/assets';
import {selectGameMaster,selectSceneCandidates} from '../src/engine/gameMaster';
import {campaignOffer} from '../src/engine/campaign';
import {advance} from '../src/engine/time';
const fresh=()=>createGame('회담0','commoner','검수인',18,5);
const act=(s:State,action:string,target?:string)=>{const r=dispatch(s,{id:'polish-'+s.revision,expectedRevision:s.revision,action,target});if(!r.ok)throw Error(r.error);return r.state};
const base={version:'test',status:'CANON',source:'test fixture',creator:'test fixture',license:'test fixture',rightsRecord:'test fixture',alt:'검수 이미지'};
const manifest=()=>assetManifestSchema.parse([
 {...base,id:'portrait',type:'portrait',characterId:'han_seok',path:'/art/characters/portrait.png'},
 {...base,id:'character',type:'character',characterId:'han_seok',path:'/art/characters/character.png'},
 {...base,id:'location',type:'location',locationId:'chengdu',path:'/art/locations/location.png'},
 {...base,id:'scene',type:'scene',eventId:'sichuan_fracture',path:'/art/scenes/scene.png',campaignNode:'han'},
 {...base,id:'key',type:'key_visual',campaignId:'sichuan_fracture',path:'/art/key-visuals/key.png'}
]);
it('P15-01 유형별 타깃과 상태/권리/경로 schema, 잘못된 화면 연결 거부',()=>{
 const assets=manifest();expect(assets).toHaveLength(5);
 for(const bad of [{...assets[0],type:'location'},{...assets[2],type:'portrait'},{...assets[0],eventId:'jin_reason'},{...assets[4],campaignId:'unknown'},{...assets[3],campaignNode:'missing'},{...assets[0],path:'/art/../secret.png'}])expect(assetManifestSchema.safeParse([bad]).success).toBe(false);
});
it('P15-02 인물/장소/장면/캠페인 selector 분리와 순수 조회',()=>{
 let s=fresh();const assets=manifest(),before=structuredClone(s);
 expect(characterArtwork(s,'han_seok','portrait',assets)?.id).toBe('portrait');expect(characterArtwork(s,'han_seok','character',assets)?.id).toBe('character');expect(locationArtwork(s,'chengdu',assets)?.id).toBe('location');expect(campaignArtwork(s,assets)).toBeNull();expect(sceneArtwork(s,'campaign',assets,'han')).toBeNull();expect(s).toEqual(before);
 s=act(s,'campaign','discover');expect(campaignArtwork(s,assets)?.id).toBe('key');expect(sceneArtwork(s,'campaign',assets,'sign')).toBeNull();expect(sceneArtwork(s,'campaign',assets,'han')?.id).toBe('scene');
 s.player.location='qingcheng';expect(characterArtwork(s,'han_seok','portrait',assets)).toBeNull();expect(locationArtwork(s,'qingcheng',assets)).toBeNull();
});
it('P15-03 미등록/사망/이동/소속 변경은 현재 인물 이미지를 만들지 않음',()=>{
 const s=fresh(),assets=manifest();expect(characterArtwork(s,'han_seok','portrait',[])).toBeNull();s.npcs.han_seok.alive=false;expect(characterArtwork(s,'han_seok','portrait',assets)).toBeNull();s.npcs.han_seok.alive=true;s.npcs.han_seok.location='tang';expect(characterArtwork(s,'han_seok','portrait',assets)).toBeNull();s.npcs.han_seok.location='chengdu';assets[0].conditions.affiliation='다른 소속';expect(characterArtwork(s,'han_seok','portrait',assets)).toBeNull();
});
it('P15-04 실제 조우의 일반 이미지도 참여자 사망/이동 시 현재 장면에 표시하지 않음',()=>{
 let s=fresh();s=act(s,'encounter','discover:jin_reason');const i=s.eventSystem.encounters.episodes[0];const assets=assetManifestSchema.parse([{...base,id:'scene',type:'scene',eventId:'jin_reason',path:'/art/scenes/test.png'}]);expect(sceneArtwork(s,i.id,assets)?.id).toBe('scene');s.npcs.jin_mugyeol.alive=false;expect(sceneArtwork(s,i.id,assets)).toBeNull();
});
it('P15-05 방관 뒤 알려진 결말에는 최초 조회/해결을 재안내하지 않고 나가기 가능',()=>{
 let s=fresh();advance(s,15*DAY);expect(s.campaign!.clues.origin).toBeUndefined();expect(s.claims.some(c=>c.factId===s.campaign!.resultFact)).toBe(true);
 s.campaign!.focus='sign';const gm=selectGameMaster(s)!;expect(gm.nodeId).toBe('aftermath');expect(gm.options.some(q=>q.target==='discover'||['mediate','supply','pledge'].includes(q.target??''))).toBe(false);expect(campaignOffer(s,'leave').reason).toBe('');s=act(s,'campaign','leave');expect(selectSceneCandidates(s).some(c=>c.scene.source==='campaign')).toBe(false);
});
it('P15-06 현재 장면 재진입 중복을 없애고 메뉴 조회는 시간/RNG 불변',()=>{
 const s=act(fresh(),'encounter','discover:jin_reason'),before=structuredClone(s),view=selectPlayerView(s);expect(view.opportunities.some(q=>q.target===s.eventSystem.encounters.episodes[0].id+':resume')).toBe(false);expect(new Set(view.opportunities.map(q=>q.action+'>'+q.target)).size).toBe(view.opportunities.length);expect(s).toEqual(before);
});
