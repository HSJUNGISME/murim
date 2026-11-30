import {verifyFolioAssets} from './folio-assets.mjs';
/** Byte-preserving artwork import. Registry metadata and runtime bindings have separate owners. */
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,copyFileSync,lstatSync,realpathSync} from 'node:fs';
import {resolve,relative,dirname,basename,extname} from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {fileURLToPath} from 'node:url';
export const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const save=(p,v)=>{mkdirSync(dirname(p),{recursive:true});writeFileSync(p,JSON.stringify(v,null,2)+'\n')};
export function localFile(root,path){
 if(typeof path!=='string'||!path||path.includes('\\')||path.startsWith('/')||path.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('Unsafe artwork path');
 const target=resolve(root,path);let part=root;for(const piece of path.split('/')){part=resolve(part,piece);if(existsSync(part)&&lstatSync(part).isSymbolicLink())throw Error('Artwork symlink forbidden')}
 if(existsSync(target)&&!realpathSync(target).startsWith(realpathSync(root)+'/'))throw Error('Artwork escaped root');return target;
}
export function dimensions(b){
 if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.readUInt32LE(4)+8!==b.length)throw Error('Invalid WebP container');
 for(let offset=12;offset+8<=b.length;){const type=b.toString('ascii',offset,offset+4),size=b.readUInt32LE(offset+4),p=offset+8;if(p+size>b.length)throw Error('Truncated WebP');
  if(type==='VP8X'&&size>=10)return {width:1+b.readUIntLE(p+4,3),height:1+b.readUIntLE(p+7,3)};
  if(type==='VP8 '&&size>=10&&b[p+3]===0x9d&&b[p+4]===1&&b[p+5]===0x2a)return {width:b.readUInt16LE(p+6)&0x3fff,height:b.readUInt16LE(p+8)&0x3fff};
  if(type==='VP8L'&&size>=5&&b[p]===0x2f){const v=b.readUInt32LE(p+1);return {width:(v&0x3fff)+1,height:((v>>>14)&0x3fff)+1}}offset=p+size+(size%2);
 }throw Error('Missing WebP dimensions');
}
export function inventory(root){const files=[];for(const entry of readdirSync(root,{withFileTypes:true})){const p=resolve(root,entry.name);if(entry.isSymbolicLink())throw Error('Artwork symlink forbidden');if(entry.isDirectory())files.push(...inventory(p));else if(extname(p).toLowerCase()==='.webp')files.push(p)}return files.sort()}
export function validateRegistry(registry,root){
 const ids=new Set(),paths=new Set(),hashes=new Map(),counts={},rows=[];
 for(const a of registry.assets){
  if(!/^[emp]\d{3,}$/.test(a.asset_id)||ids.has(a.asset_id)||paths.has(a.inbox_relative_path))throw Error('Duplicate/invalid artwork ID or path');ids.add(a.asset_id);paths.add(a.inbox_relative_path);
  if(!['EVENT','MAP','PORTRAIT'].includes(a.asset_type)||a.usage_status!=='CANDIDATE')throw Error('Invalid artwork candidate');
  const b=readFileSync(localFile(root,a.inbox_relative_path)),hash=sha256(b),d=dimensions(b);
  if(hash!==a.output_sha256||b.length!==a.optimized_size||d.width!==a.width||d.height!==a.height||basename(a.inbox_relative_path)!==a.new_filename)throw Error('Artwork bytes/size/dimensions/name mismatch: '+a.asset_id);
  counts[a.asset_type]=(counts[a.asset_type]??0)+1;if(!hashes.has(hash))hashes.set(hash,[]);hashes.get(hash).push(a.asset_id);rows.push({id:a.asset_id,sha256:hash,bytes:b.length,...d});
 }
 if(registry.counts&&Object.entries(registry.counts).some(([kind,count])=>counts[kind]!==count))throw Error('Registry declared count mismatch');
 const unregistered=inventory(root).map(p=>relative(root,p)).filter(p=>!paths.has(p));
 return {count:rows.length,counts,bytes:rows.reduce((n,r)=>n+r.bytes,0),exactDuplicateGroups:[...hashes.values()].filter(v=>v.length>1),unregistered,rows};
}
export function mergeRegistry(current,incoming){
 const out=structuredClone(current),byId=new Map(out.assets.map(a=>[a.asset_id,a]));
 for(const a of incoming.assets){const old=byId.get(a.asset_id);if(old&&!isDeepStrictEqual(old,a))throw Error('Existing asset ID metadata is immutable; add explicit version/history instead: '+a.asset_id);if(!old){out.assets.push(a);byId.set(a.asset_id,a)}}
 if(out.assets.length===current.assets.length)return out;
 out.counts={};for(const a of out.assets)out.counts[a.asset_type]=(out.counts[a.asset_type]??0)+1;
 for(const [field,key] of [['review_counts','review_status'],['usage_counts','usage_status']])if(field in out){out[field]={};for(const a of out.assets){const value=a[key]??'UNREVIEWED';out[field][value]=(out[field][value]??0)+1}}
 if(out.classification_counts){out.classification_counts={};for(const a of out.assets){const group=out.classification_counts[a.asset_type]??={};const category=a.category??'UNCLASSIFIED';group[category]=(group[category]??0)+1}}
 return out;
}
export function publicPath(a){const dir={EVENT:'scenes',MAP:'locations',PORTRAIT:'characters'}[a.asset_type];return `/art/${dir}/${a.asset_id}/${a.output_sha256}.webp`}
export function materialize(registry,root,publicRoot){
 // All files are validated and all collisions checked before copying anything.
 const audit=validateRegistry(registry,root);const copies=registry.assets.map(a=>({source:localFile(root,a.inbox_relative_path),dest:localFile(publicRoot,publicPath(a).slice(1)),hash:a.output_sha256}));
 for(const c of copies)if(existsSync(c.dest)&&sha256(readFileSync(c.dest))!==c.hash)throw Error('Refusing to overwrite artwork: '+c.dest);
 for(const c of copies)if(!existsSync(c.dest)){mkdirSync(dirname(c.dest),{recursive:true});copyFileSync(c.source,c.dest,1)}return audit;
}
function parseCsv(text){const rows=[];let row=[],cell='',quote=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++}else quote=!quote}else if(!quote&&(c===','||c==='\n')){row.push(cell.replace(/\r$/,''));cell='';if(c==='\n'){rows.push(row);row=[]}}else cell+=c}if(cell||row.length){row.push(cell);rows.push(row)}if(quote)throw Error('Invalid CSV quoting');const head=rows.shift();head[0]=head[0].replace(/^\uFEFF/,'');return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]??''])))}
export function verifyCsv(registry,text){const rows=parseCsv(text);if(rows.length!==registry.assets.length)throw Error('CSV count mismatch');for(const a of registry.assets){const row=rows.find(r=>r.asset_id===a.asset_id);if(!row)throw Error('CSV missing asset');for(const [k,v] of Object.entries(a)){const wanted=Array.isArray(v)?JSON.stringify(v):v===null?'':typeof v==='boolean'?v?'True':'False':String(v);if(Array.isArray(v)?JSON.stringify(JSON.parse(row[k]))!==JSON.stringify(v):row[k]!==wanted)throw Error('CSV mismatch: '+a.asset_id+' '+k)}}return rows.length}
export function assetRights(rights,id){
 const sources=[rights,...(rights.additionalSources??[])].filter(s=>s.assetIds?.includes(id));
 if(sources.length!==1)throw Error('Missing or ambiguous redistribution attestation: '+id);
 return sources[0];
}
export function manifest(registry,mappings,rights){
 const ids=new Set(registry.assets.map(a=>a.asset_id));if(mappings.assets.length!==ids.size||new Set(mappings.assets.map(a=>a.assetId)).size!==ids.size||mappings.assets.some(a=>!ids.has(a.assetId)))throw Error('Every asset needs exactly one mapping');
 const result=[];for(const m of mappings.assets){const a=registry.assets.find(a=>a.asset_id===m.assetId);for(const [i,b] of (m.bindings??[]).entries()){
  const permission=assetRights(rights,a.asset_id),legacy=permission===rights;
  result.push({id:a.asset_id+'_'+i,...b,path:publicPath(a),alt:a.description_ko,version:registry.schema_version,status:'REVIEW',usage:'enabled',source:legacy?'사용자 제공 Artwork Management v1.1':permission.source,creator:permission.creator,license:legacy?'사용자 확인: 웹게임 사용·Public GitHub 파일 재배포 허용':permission.license,rightsRecord:legacy?'ASSET_REGISTRY.md#artwork-v11':permission.rightsRecord});
 }}return result;
}
function main(){const mode=process.argv[2]??'verify',root=resolve('asset-inbox'),catalogPath='artwork/Asset_Registry.json',current=json(catalogPath),mappings=json('artwork/mappings.json'),rights=json('artwork/rights.json');
 if(mode==='import'){
  const input=process.argv[3]??'asset-inbox/Asset_Registry.json',incoming=json(input);validateRegistry(incoming,root);const merged=mergeRegistry(current,incoming);validateRegistry(merged,root);
  const hash=sha256(readFileSync(input)),snapshot=`artwork/imports/${hash}.json`;if(!existsSync(snapshot)){mkdirSync(dirname(snapshot),{recursive:true});copyFileSync(input,snapshot,1)};
  for(const a of merged.assets)if(!mappings.assets.some(m=>m.assetId===a.asset_id))mappings.assets.push({assetId:a.asset_id,usage:'CANDIDATE',anchor:null,plan:a.description_ko,requires:['실제 인물/장소/사건 바인딩 및 출처·권리 범위 기록'],bindings:[]});
  save(catalogPath,merged);save('artwork/mappings.json',mappings);console.log(JSON.stringify({imported:merged.assets.length-current.assets.length,total:merged.assets.length}));return;
 }
 if(mode==='discover'){
  const audit=validateRegistry(current,root),next={e:1,m:1,p:1};for(const a of current.assets)next[a.asset_id[0]]=Math.max(next[a.asset_id[0]],Number(a.asset_id.slice(1))+1);
  const proposals=audit.unregistered.map(path=>{const asset_type=path.startsWith('event/')?'EVENT':path.startsWith('map/')?'MAP':path.startsWith('portrait/')?'PORTRAIT':null;if(!asset_type)throw Error('Unknown artwork folder: '+path);const prefix={EVENT:'e',MAP:'m',PORTRAIT:'p'}[asset_type],b=readFileSync(localFile(root,path));return {asset_id:prefix+String(next[prefix]++).padStart(3,'0'),asset_type,inbox_relative_path:path,new_filename:basename(path),...dimensions(b),output_sha256:sha256(b),optimized_size:b.length,description_ko:basename(path,'.webp'),content_status:'REVIEW',usage_status:'CANDIDATE',metadata_status:'NEEDS_SOURCE_RIGHTS_AND_MAPPING'}});
  save('asset-inbox/Registration_Proposal.json',{assets:proposals});console.log(JSON.stringify({proposed:proposals.length,path:'asset-inbox/Registration_Proposal.json'}));return;
 }
 const hasInbox=existsSync(root)&&!process.argv.includes('--public'),audit=hasInbox?validateRegistry(current,root):validateRegistry({...current,assets:current.assets.map(a=>({...a,inbox_relative_path:publicPath(a).slice(1),new_filename:basename(publicPath(a))}))},resolve('public'));
 const source=json('artwork/Asset_Registry.json');const csvRows=verifyCsv({assets:source.assets.slice(0,173)},readFileSync('docs/artwork/source-v1.1/Asset_Registry.csv','utf8'));
 for(const a of current.assets)assetRights(rights,a.asset_id);
 const generated=manifest(current,mappings,rights);
 if(mode==='sync'){if(audit.unregistered.length)throw Error('Unregistered WebP files; run assets:discover');if(!hasInbox)throw Error('Sync requires inbox');materialize(current,root,resolve('public'));save('src/data/assets.json',generated)}
 else if(mode!=='verify')throw Error('Unknown asset command');
 for(const a of current.assets){const p=resolve('public',publicPath(a).slice(1));if(!existsSync(p)||sha256(readFileSync(p))!==a.output_sha256)throw Error('Public copy mismatch: '+a.asset_id)}
 if(JSON.stringify(json('src/data/assets.json'))!==JSON.stringify(generated))throw Error('Generated manifest is stale; run assets:sync');
 if(!hasInbox)audit.unregistered=[];
 const report={schemaVersion:1,verification:'PASS',...audit,csvRows,runtimeBindings:generated.length,runtimeImages:new Set(generated.map(a=>a.path)).size,plannedImages:current.assets.filter(a=>!generated.some(b=>b.id.startsWith(a.asset_id+'_'))).length,sourcePngReverification:'NOT RUN: original PNGs not provided',unregistered:audit.unregistered};
 if(audit.unregistered.length)throw Error('Unregistered WebP files; run assets:discover');save('docs/artwork/verification.json',report);
 const escape=s=>String(s??'').replaceAll('|','／').replaceAll('\n',' ');
 const lines=['# Artwork v1.1 개별 활용 매핑','', '자동 생성: artwork/Asset_Registry.json(원본 메타데이터) + artwork/mappings.json(연결/제안). 수정은 원천 파일에서 수행한다. 전체등록 이미지는 활용 후보이며 표시 바인딩과 세계 설정의 확정은 별개다. 원본 WebP는 변경하지 않았다.','', '| ID / 원본 분류 | 경로 / 설명 | 실제 연결 또는 후속 후보 | 필요한 조건 / 남은 작업 |','|---|---|---|---|'];
 for(const m of mappings.assets){const a=current.assets.find(a=>a.asset_id===m.assetId);lines.push(`| ${a.asset_id} / ${a.asset_type} | ${escape(a.inbox_relative_path)}<br>${escape(a.description_ko)} | ${m.bindings.length?'IMPLEMENTED · '+m.bindings.map(b=>escape([b.type,b.characterId,b.locationId,b.eventId,b.campaignNode].filter(Boolean).join(':'))).join('<br>'):'PLANNED'}<br>${escape(m.anchor)}<br>${escape(m.plan)} | ${m.requires.map(escape).join('<br>')||'현재 생존·인지·위치·사건 조건 재검사'} |`)}
 writeFileSync('docs/artwork/MAPPING_REPORT.md',lines.join('\n')+'\n');console.log(JSON.stringify({...report,rows:undefined,folio:verifyFolioAssets()}));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))try{main()}catch(e){console.error(e.message);process.exitCode=1}
