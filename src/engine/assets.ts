import {z} from 'zod';
import raw from '../data/assets.json';
import {content,martialCatalogue} from './content';
import {allEncounters} from './encounterContent';
import {personIds} from './characters';
import {travelling} from './autonomy';
import type {State} from './game';
const key=z.string().min(1),path=z.string().regex(/^\/art\/[a-zA-Z0-9_/-]+\.(webp|avif|png|jpg)$/);
export const assetManifestSchema=z.array(z.object({id:key,characterId:key.optional(),locationId:key.optional(),eventId:key.optional(),sceneId:z.enum(['active','ended']).optional(),martialArtId:key.optional(),techniqueId:key.optional(),
 type:z.enum(['portrait','character','scene','key_visual','martial_card','location']),path,alt:key,version:key,status:z.enum(['DRAFT','REVIEW','CANON','DEPRECATED']),source:key,creator:key,license:key,rightsRecord:key,
 conditions:z.object({alive:z.boolean().default(true),present:z.boolean().default(true)}).default({alive:true,present:true})
}).strict()).superRefine((all,ctx)=>{
 const fail=()=>ctx.addIssue({code:'custom',message:'에셋 참조/고지 오류'});
 if(new Set(all.map(a=>a.id)).size!==all.length)fail();
 for(const a of all)if(!a.locationId&&!a.characterId&&!a.eventId&&!a.martialArtId||a.characterId&&!personIds.has(a.characterId)||a.locationId&&!content.hubs.some(h=>h.id===a.locationId)||a.eventId&&!allEncounters().some(t=>t.id===a.eventId)||a.martialArtId&&!content.martial.some(m=>m.id===a.martialArtId)||a.techniqueId&&!martialCatalogue.some(m=>m.id===a.martialArtId&&m.techniques.some(t=>t.id===a.techniqueId)))fail();
});
export const assets=assetManifestSchema.parse(raw);
/** Presentation only: artwork cannot grant knowledge or create a past event. */
export function sceneArtwork(s:State,sceneId:string,manifest=assets){
 const i=[...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes].find(i=>i.id===sceneId);
 if(!i||s.player.location!==i.location||!s.claims.some(c=>c.factId===(i.status==='active'?i.sign:i.result)))return null;
 return manifest.find(a=>a.status==='CANON'&&!a.martialArtId&&!a.techniqueId&&(!a.eventId||a.eventId===i.template)&&(!a.locationId||a.locationId===i.location)&&(!a.sceneId||a.sceneId===(i.status==='active'?'active':'ended'))&&(!a.characterId||Object.values(i.bindings).includes(a.characterId)&&(!a.conditions.alive||s.npcs[a.characterId]?.alive)&&(!a.conditions.present||s.npcs[a.characterId]?.location===s.player.location&&!travelling(s,a.characterId))))??null;
}
