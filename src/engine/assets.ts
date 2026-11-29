import {excursionDefinitions,excursionKind} from './excursions';
import {characterById} from './people';
import {controlled,personal} from './control';
import {z} from 'zod';
import raw from '../data/assets.json';
import eventData from '../data/events.json';
import correspondence from '../data/correspondence.json';
import {content,martialCatalogue} from './content';
import {campaignContent} from './campaignContent';
import {allEncounters} from './encounterContent';
import {personIds} from './characters';
import {travelling} from './people';
import type {State} from './game';
const key=z.string().min(1),path=z.string().regex(/^\/art\/[a-zA-Z0-9_/-]+\.(webp|avif|png|jpg)$/);
const eventIds=new Set([...excursionDefinitions.map(d=>excursionKind(d.id)),...eventData.map(t=>t.id),...correspondence.map(t=>t.id),...allEncounters().map(t=>t.id),campaignContent.id]);
export const assetManifestSchema=z.array(z.object({id:key,characterId:key.optional(),locationId:key.optional(),eventId:key.optional(),campaignId:key.optional(),campaignNode:key.optional(),sceneId:z.enum(['active','ended']).optional(),martialArtId:key.optional(),techniqueId:key.optional(),
 type:z.enum(['portrait','character','scene','key_visual','martial_card','location']),path,alt:key,version:key,status:z.enum(['DRAFT','REVIEW','CANON','DEPRECATED']),usage:z.enum(['enabled','candidate']).optional(),source:key,creator:key,license:key,rightsRecord:key,
 conditions:z.object({alive:z.boolean().default(true),present:z.boolean().default(true),affiliation:key.optional(),profession:key.optional(),hours:z.tuple([z.number().int().min(0).max(23),z.number().int().min(0).max(23)]).refine(([start,end])=>start!==end).optional()}).default({alive:true,present:true})
}).strict()).superRefine((all,ctx)=>{
 const fail=()=>ctx.addIssue({code:'custom',message:'에셋 유형/참조/고지 오류'});
 if(new Set(all.map(a=>a.id)).size!==all.length)fail();
 for(const a of all){
  if(a.characterId&&!personIds.has(a.characterId)||a.locationId&&!content.hubs.some(h=>h.id===a.locationId)||a.eventId&&!eventIds.has(a.eventId)||a.campaignId&&a.campaignId!==campaignContent.id||a.campaignNode&&(!campaignContent.nodes.some(n=>n.id===a.campaignNode)||a.eventId!==campaignContent.id)||a.martialArtId&&!content.martial.some(m=>m.id===a.martialArtId)||a.techniqueId&&!martialCatalogue.some(m=>m.id===a.martialArtId&&m.techniques.some(t=>t.id===a.techniqueId)))fail();
  if(['portrait','character'].includes(a.type)&&(!a.characterId||a.eventId||a.campaignId||a.campaignNode||a.sceneId||a.martialArtId||a.techniqueId))fail();
  if(a.type==='location'&&(!a.locationId||a.characterId||a.eventId||a.campaignId||a.campaignNode||a.sceneId||a.martialArtId||a.techniqueId))fail();
  if(a.type==='scene'&&(!a.eventId||a.campaignId||a.martialArtId||a.techniqueId))fail();
  if(a.type==='key_visual'&&(!a.campaignId||a.eventId||a.campaignNode||a.martialArtId||a.techniqueId))fail();
  if(a.type==='martial_card'&&(!a.martialArtId||a.eventId||a.campaignId||a.campaignNode||a.sceneId))fail();
 }
});
export const assets=assetManifestSchema.parse(raw);
type Asset=typeof assets[number];
const known=(s:State,id?:string)=>!!id&&personal(s).claims.some(c=>c.factId===id);
const person=(s:State,id:string)=>characterById(s,id)!;
function fits(s:State,a:Asset,id:string,requirePresent=false){
 const p=person(s,id);return !!p&&(!a.conditions.alive||p.alive&&p.hp>0)&&(!(requirePresent||a.conditions.present)||p.alive&&p.hp>0&&p.location===controlled(s).location&&!travelling(s,id))&&(!a.locationId||p.location===a.locationId)&&(!a.conditions.affiliation||p.affiliation===a.conditions.affiliation)&&(!a.conditions.profession||p.profession===a.conditions.profession);
}
function find(s:State,manifest:Asset[],type:Asset['type'],check:(a:Asset)=>boolean){
 const hour=Math.floor(s.now%1440/60);
 return manifest.find(a=>{
  const hours=a.conditions.hours;
  const inTime=!hours||(hours[0]<hours[1]?hour>=hours[0]&&hour<hours[1]:hour>=hours[0]||hour<hours[1]);
  // Review grade is preserved independently of the explicit, rights-backed runtime binding.
  return a.type===type&&a.status!=='DEPRECATED'&&(a.usage==='enabled'||a.usage===undefined&&a.status==='CANON')&&inTime&&check(a);
 })??null;
}
export function characterArtwork(s:State,id:string,type:'portrait'|'character',manifest=assets){
 const p=person(s,id);if(!p?.alive||p.hp<=0)return null;
 const familiar=id===s.playerCharacterId||p.location===controlled(s).location&&!travelling(s,id)||!!personal(s).seen[id]||s.facts.some(f=>f.actorIds?.includes(id)&&known(s,f.id));
 return familiar?find(s,manifest,type,a=>a.characterId===id&&fits(s,a,id)):null;
}
export function locationArtwork(s:State,location=controlled(s).location,manifest=assets){
 return controlled(s).alive&&controlled(s).location===location?find(s,manifest,'location',a=>a.locationId===location):null;
}
function campaignContext(s:State){
 const c=s.campaign;if(!c||!controlled(s).alive||controlled(s).hp<=0)return null;
 const ended=['settled','fractured','cancelled'].includes(c.phase);
 if(ended?!known(s,c.resultFact):!known(s,c.clues.origin))return null;
 const actors=s.facts.filter(f=>known(s,f.id)&&f.kind.startsWith('campaign_')).flatMap(f=>f.actorIds??[]);
 return {c,phase:ended?'ended' as const:'active' as const,actors};
}
export function campaignArtwork(s:State,manifest=assets){
 const ctx=campaignContext(s);if(!ctx)return null;
 return find(s,manifest,'key_visual',a=>a.campaignId===ctx.c.id&&(!a.locationId||a.locationId===controlled(s).location)&&(!a.sceneId||a.sceneId===ctx.phase)&&(!a.characterId||ctx.actors.includes(a.characterId)&&fits(s,a,a.characterId,true)));
}
/** Asset selection is a pure projection. No picture can grant knowledge or restart an event. */
export function sceneArtwork(s:State,sceneId:string,manifest=assets,nodeId?:string){
 if(sceneId==='campaign'){
  const ctx=campaignContext(s);if(!ctx)return null;
  return find(s,manifest,'scene',a=>a.eventId===ctx.c.id&&(!a.campaignNode||a.campaignNode===nodeId)&&(!a.locationId||a.locationId===controlled(s).location)&&(!a.sceneId||a.sceneId===ctx.phase)&&(!a.characterId||ctx.actors.includes(a.characterId)&&fits(s,a,a.characterId,true)));
 }
 const i=[...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes].find(i=>i.id===sceneId);
 if(i){
  if(controlled(s).location!==i.location||!known(s,i.status==='active'?i.sign:i.result))return null;
  if(i.status==='active'&&Object.values(i.bindings).some(id=>{const p=person(s,id);return !p?.alive||p.hp<=0||p.location!==i.location||travelling(s,id)||!!s.autonomy?.schedules[id]?.task}))return null;
  return find(s,manifest,'scene',a=>a.eventId===i.template&&(!a.locationId||a.locationId===i.location)&&(!a.sceneId||a.sceneId===(i.status==='active'?'active':'ended'))&&(!a.characterId||Object.values(i.bindings).includes(a.characterId)&&fits(s,a,a.characterId,true)));
 }
 const fact=s.facts.find(f=>f.id===sceneId&&known(s,f.id));
 if(!fact)return null;
 // Older remote messages have no location field: show them only with an explicit current-location constraint.
 return find(s,manifest,'scene',a=>a.eventId===fact.kind&&a.locationId===controlled(s).location&&!a.sceneId&&(!a.characterId||!!fact.actorIds?.includes(a.characterId)&&fits(s,a,a.characterId,true)));
}

export function martialArtwork(s:State,art:string,techniqueId:string,manifest=assets){if(controlled(s).martial[art]===undefined)return null;return find(s,manifest,'martial_card',a=>a.martialArtId===art&&(!a.techniqueId||a.techniqueId===techniqueId))}
