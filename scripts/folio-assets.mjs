import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
export function verifyFolioAssets(){
 const file='artwork/packs/risu/registry.json';if(!existsSync(file))return null;
 const data=JSON.parse(readFileSync(file,'utf8')),rights=JSON.parse(readFileSync('artwork/rights.json','utf8'));
 const permission=rights.additionalSources?.find(s=>s.id==='risu-folio-20261130');if(!permission||Object.values(data.sources).some(h=>!permission.packageDigests?.includes(h)))throw Error('Missing folio package rights');
 const reviews=JSON.parse(readFileSync('artwork/packs/risu/review-overrides.json','utf8')).decisions;
 for(const [id,review] of Object.entries(reviews)){const row=data.rows.find(r=>r.id===id);if(!row||Boolean(row.reason)===review.allow||(!review.allow&&row.reason!==review.reason)||row.reviewBasis!==review.basis)throw Error('Stale folio review: '+id);}
 const retired=JSON.parse(readFileSync('src/data/folio_retired.json','utf8'));if(JSON.stringify(retired)!==JSON.stringify(data.retiredEntries))throw Error('Stale retired folio history');
 const index=JSON.parse(readFileSync('src/data/folio_pages.json','utf8')),byId=new Map(index.map(p=>[p.id,p])),ids=new Set(),paths=new Set();let eligible=0,bytes=0;
 for(const row of data.rows){
  if(ids.has(row.id)||!/^(dlc|card)_\d{5}$/.test(row.id))throw Error('Duplicate folio ID');ids.add(row.id);
  if(row.reason){if(byId.has(row.id)||row.path)throw Error('Excluded variant leaked into game index');continue;}
  eligible++;if(row.status!=='IMPLEMENTED_FOLIO'||!/^\/art\/folio\/[0-9a-f]{64}\.(webp|png|avif)$/.test(row.path)||!byId.has(row.id))throw Error('Invalid folio binding');
  const p=resolve('public'+row.path),b=readFileSync(p);if(b.length!==row.bytes||hash(b)!==row.sha256)throw Error('Folio bytes changed: '+row.id);
  const publicRow=byId.get(row.id);for(const k of ['path','category','variant','sourceKey'])if(publicRow[k]!==row[k])throw Error('Stale folio index');
  if(publicRow.subject!==row.source+':'+row.subject)throw Error('Folio subject mismatch');paths.add(row.path.split('/').at(-1));bytes+=b.length;
 }
 if(index.length!==eligible||data.count!==ids.size||data.eligible!==eligible||data.bytes!==bytes||readdirSync('public/art/folio').some(p=>!paths.has(p)))throw Error('Folio coverage mismatch');
 return {references:ids.size,connected:eligible,retiredHistory:retired.length,uniqueFiles:paths.size,bytes,notImported:data.notImported,categories:data.categories};
}
