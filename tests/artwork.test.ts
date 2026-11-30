import {it,expect} from 'vitest';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,cpSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
// Operational Node tooling deliberately stays outside the browser engine.
// @ts-expect-error Standalone ESM CLI has no browser declarations.
import {validateRegistry,mergeRegistry,dimensions,materialize,localFile,verifyCsv} from '../scripts/artwork.mjs';
import catalog from '../artwork/Asset_Registry.json';
import {createGame,dispatch} from '../src/engine/game';
import {assets,characterArtwork,locationArtwork,sceneArtwork,assetManifestSchema} from '../src/engine/assets';
it('ART11-01 전체173개 배포 바이트/크기/해상도와 CSV/ID/해시 중복 대조',()=>{
 const original={...catalog,counts:{EVENT:124,MAP:14,PORTRAIT:35},assets:catalog.assets.slice(0,173)};
 const data={...original,assets:original.assets.map(a=>({...a,inbox_relative_path:`art/${a.asset_type==='EVENT'?'scenes':a.asset_type==='MAP'?'locations':'characters'}/${a.asset_id}/${a.output_sha256}.webp`,new_filename:a.output_sha256+'.webp'}))};
 const result=validateRegistry(data,'public');expect(()=>validateRegistry({...data,counts:{EVENT:1}},'public')).toThrow(/count/);expect(result.count).toBe(173);expect(result.bytes).toBe(90193768);expect(result.exactDuplicateGroups).toEqual([]);expect(verifyCsv(original,readFileSync('docs/artwork/source-v1.1/Asset_Registry.csv','utf8'))).toBe(173);
});
it('ART11-02 증분 합병은 기존 ID/검수 이력 보존·동일 재등록0·변조/경로 탈출 거절',()=>{
 const original={assets:[catalog.assets[0]]},added={assets:[catalog.assets[1]]};const merged=mergeRegistry(original,added);expect(merged.assets).toEqual(catalog.assets.slice(0,2));expect(mergeRegistry(merged,added)).toEqual(merged);expect(original.assets).toHaveLength(1);
 expect(()=>mergeRegistry(original,{assets:[{...catalog.assets[0],review_status:'CHANGED'}]})).toThrow(/immutable/);expect(()=>localFile('public','../private.webp')).toThrow();expect(()=>dimensions(Buffer.from('not webp'))).toThrow();
 const dir=mkdtempSync(join(tmpdir(),'murim-assets-'));try{symlinkSync('/private/tmp',join(dir,'escape'));expect(()=>localFile(dir,'escape/a.webp')).toThrow(/symlink/)}finally{rmSync(dir,{recursive:true,force:true})}
});
it('ART11-03 바이트 복사 멱등·손상/기존 파일 덮어쓰기 방지',()=>{
 const dir=mkdtempSync(join(tmpdir(),'murim-assets-'));try{
  const a=catalog.assets[0],root=join(dir,'inbox'),out=join(dir,'public');mkdirSync(root);mkdirSync(out);cpSync(`public/art/scenes/${a.asset_id}/${a.output_sha256}.webp`,join(root,'sample.webp'));
  const registry={assets:[{...a,inbox_relative_path:'sample.webp',new_filename:'sample.webp'}]};expect(materialize(registry,root,out).count).toBe(1);expect(materialize(registry,root,out).count).toBe(1);
  const b=catalog.assets[1];cpSync(`public/art/scenes/${b.asset_id}/${b.output_sha256}.webp`,join(root,'new.webp'));
  const merged=mergeRegistry(registry,{assets:[{...b,inbox_relative_path:'new.webp',new_filename:'new.webp'}]});expect(materialize(merged,root,out).count).toBe(2);
  expect(readFileSync(join(out,`art/scenes/${a.asset_id}/${a.output_sha256}.webp`))).toEqual(readFileSync(join(root,'sample.webp')));
  const dest=join(out,`art/scenes/${a.asset_id}/${a.output_sha256}.webp`);writeFileSync(dest,'preserve me');expect(()=>materialize(registry,root,out)).toThrow(/overwrite/);expect(readFileSync(dest,'utf8')).toBe('preserve me');writeFileSync(join(root,'sample.webp'),'corrupt');expect(()=>validateRegistry(registry,root)).toThrow();
 }finally{rmSync(dir,{recursive:true,force:true})}
});
it('ART11-04 REVIEW와 사용 조건 분리·시간별 원래 초상·사망/이동·조회 순수',()=>{
 const s=createGame('회담0','commoner','검수인',18,5);s.now=8*60;const before=structuredClone(s);expect(characterArtwork(s,'seo_yeon','portrait')?.id).toBe('p017_0');expect(locationArtwork(s)?.id).toBe('m008_0');expect(s).toEqual(before);
 s.now=20*60;expect(characterArtwork(s,'seo_yeon','portrait')?.id).toBe('p001_0');s.npcs.seo_yeon.location='tang';expect(characterArtwork(s,'seo_yeon','portrait')).toBeNull();s.npcs.han_seok.alive=false;expect(characterArtwork(s,'han_seok','portrait')).toBeNull();
 const candidate=assetManifestSchema.parse([{...assets[0],usage:'candidate'}]);expect(locationArtwork(s,'tang',candidate)).toBeNull();expect(assets.every(a=>a.status==='REVIEW')).toBe(true);
});
it('ART11-05 약방 배경은 실제 인지한 캠페인 화제에만·종료 장면 재사용0',()=>{
 let s=createGame('회담0','commoner','검수인',18,5);expect(sceneArtwork(s,'campaign',undefined,'han')).toBeNull();const result=dispatch(s,{id:'art-discover',expectedRevision:s.revision,action:'campaign',target:'discover'});expect(result.ok).toBe(true);if(!result.ok)return;s=result.state;
 expect(sceneArtwork(s,'campaign',undefined,'han')?.id).toBe('m010_0');expect(sceneArtwork(s,'campaign',undefined,'seo')).toBeNull();s.campaign!.phase='cancelled';expect(sceneArtwork(s,'campaign',undefined,'han')).toBeNull();
});
