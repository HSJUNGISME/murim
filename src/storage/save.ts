import { StateSchema, migrateState, type State } from '../engine/game';
const DB='murim-save-v1';
type Envelope={schemaVersion:2;contentVersion:'2';slotId:string;worldId:string;savedAtISO:string;state:State};
function open():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>{for(const name of ['saves','backups'])req.result.createObjectStore(name)};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
export function validateEnvelope(value:unknown):Envelope{if(!value||typeof value!=='object')throw Error('저장 형식이 아닙니다.');const e=value as Record<string,unknown>;if(!((e.schemaVersion===1&&e.contentVersion==='1')||(e.schemaVersion===2&&e.contentVersion==='2'))||typeof e.slotId!=='string'||typeof e.savedAtISO!=='string')throw Error('지원하지 않는 저장 버전입니다.');const raw=e.state as {schemaVersion?:unknown;contentVersion?:unknown};if(raw?.schemaVersion!==e.schemaVersion||raw?.contentVersion!==e.contentVersion)throw Error('저장 버전이 일치하지 않습니다.');const state=migrateState(e.state);if(e.worldId!==state.worldId)throw Error('세계 ID가 일치하지 않습니다.');return{schemaVersion:2,contentVersion:'2',slotId:e.slotId,worldId:state.worldId,savedAtISO:e.savedAtISO,state}}
export async function load(slot='auto'):Promise<Envelope|null>{const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('saves','readonly');const req=tx.objectStore('saves').get(slot);req.onsuccess=()=>{try{resolve(req.result?validateEnvelope(req.result):null)}catch(e){reject(e)}};req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close()})}
export async function save(state:State,slot='auto',expectedRevision:number|null=null,replace=false,expectedWorldId=state.worldId):Promise<void>{const valid=StateSchema.parse(state);const db=await open();const envelope:Envelope={schemaVersion:2,contentVersion:'2',slotId:slot,worldId:valid.worldId,savedAtISO:new Date().toISOString(),state:valid};return new Promise((resolve,reject)=>{const tx=db.transaction(['saves','backups'],'readwrite');const store=tx.objectStore('saves');const req=store.get(slot);let conflict=false;req.onsuccess=()=>{const previous=req.result as Envelope|undefined;if(!replace&&previous&&(expectedRevision===null||previous.state.revision!==expectedRevision||previous.worldId!==expectedWorldId)){conflict=true;tx.abort();return}if(previous)tx.objectStore('backups').put(previous,slot);store.put(envelope,slot)};tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(Error(conflict?'다른 탭이나 저장 데이터와 충돌했습니다. 덮어쓰지 않았습니다.': '저장 트랜잭션이 취소되었습니다.'))};tx.onerror=()=>{}})}
export async function backup(slot='auto'):Promise<Envelope|null>{const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('backups','readonly');const req=tx.objectStore('backups').get(slot);req.onsuccess=()=>{try{resolve(req.result?validateEnvelope(req.result):null)}catch(e){reject(e)}};req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close()})}
/** Compact ordinary saves; gzip large lives without changing the versioned state contract. */
export async function exportFile(state:State){
 const data:Envelope={schemaVersion:2,contentVersion:'2',slotId:'export',worldId:state.worldId,savedAtISO:new Date().toISOString(),state:StateSchema.parse(state)};
 const raw=new Blob([JSON.stringify(data)],{type:'application/json'});
 const compressed=raw.size>1024*1024&&typeof CompressionStream!=='undefined';
 const blob=compressed?await new Response(raw.stream().pipeThrough(new CompressionStream('gzip'))).blob():raw;
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=compressed?'murim-save.json.gz':'murim-save.json';a.click();URL.revokeObjectURL(url);
}
export async function importFile(file:File):Promise<State>{
 if(file.size>10*1024*1024)throw Error('파일은 10MB 이하여야 합니다.');
 const magic=new Uint8Array(await file.slice(0,2).arrayBuffer());
 if(magic[0]!==31||magic[1]!==139)return validateEnvelope(JSON.parse(await file.text())).state;
 if(typeof DecompressionStream==='undefined')throw Error('이 브라우저는 압축 저장을 지원하지 않습니다.');
 const reader=file.stream().pipeThrough(new DecompressionStream('gzip')).getReader(),chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>64*1024*1024){await reader.cancel();throw Error('복원된 저장은 64MB 이하여야 합니다.')}chunks.push(value)}}finally{reader.releaseLock()}
 return validateEnvelope(JSON.parse(await new Blob(chunks as BlobPart[]).text())).state;
}
