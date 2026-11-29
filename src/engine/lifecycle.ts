import {potentialSchema} from './characterPotentialSchema';
import {initializePotentials} from './characterPotential';
import {controlled,personal} from './control';
import {z} from 'zod';
import selected from '../data/character_definitions.json';
import {personality,values} from './characters';
import {content} from './content';
import {seedWord} from './creation';
import {allCharacters,characterById} from './people';
import {recordWorldFact,learnFact,informPlayer} from './effects';
import type {State} from './game';
export const YEAR=360*1440;
const integer=z.number().int().safe();
const narrativeSchema=z.object({runtimeId:z.string(),authoringId:z.string(),source:z.string(),status:z.literal('DRAFT'),revision:z.string(),earlyLife:z.string(),desires:z.array(z.string()),fears:z.array(z.string()),needs:z.array(z.string()),contradictions:z.array(z.string()),aptitudeCandidates:z.array(z.string()),traitCandidates:z.array(z.string()),personalArcCandidates:z.array(z.string()),appearanceRef:z.string(),moralOrientation:z.enum(['선','중도','악'])}).strict();
export const characterContent=z.array(narrativeSchema).parse(selected);
if(characterContent.length!==5||new Set(characterContent.map(c=>c.runtimeId)).size!==5||new Set(characterContent.map(c=>c.authoringId)).size!==5||characterContent.some(c=>!content.npcs.some(n=>n.id===c.runtimeId)))throw Error('고정 인물 저작 참조 오류');
export const definitionSchema=z.object({
 id:z.string(),name:z.string(),kind:z.enum(['player','fixed','generated']),
 birth:z.object({minute:integer,provenance:z.enum(['estimated_creation','estimated_migration','canon_confirmed','observed_birth'])}),
 initial:z.object({at:integer.nonnegative(),age:integer.nonnegative(),origin:z.string(),affiliation:z.string(),profession:z.string(),goal:z.string(),
  potential:potentialSchema.optional(),personality:personality.optional(),values:z.array(values),traits:z.array(z.string()),aptitudes:z.array(z.string())}),
 narrative:narrativeSchema.optional()
}).strict();
export const lifeSchema=z.object({death:z.object({at:integer.nonnegative(),provenance:z.enum(['observed','estimated_migration'])}).optional()}).strict();
export function calendar(minute:number){const day=Math.floor(minute/1440),year=Math.floor(day/360),within=((day%360)+360)%360;return {year:138+year,month:Math.floor(within/30)+1,day:within%30+1}}
export const stageForAge=(age:number)=>age<6?'영유아':age<13?'아동':age<20?'청소년':age<35?'청년':age<50?'중년':age<70?'장년':'노년';
const ageOn=(birth:number,at:number)=>Math.max(0,Math.floor((at-birth)/YEAR));
export function currentAge(s:State,id:string){const p=characterById(s,id),d=s.characterDefinitions[id];if(!p)return undefined;return d&&(p.alive||p.life?.death)?ageOn(d.birth.minute,p.life?.death?.at??s.now):p.age}
/** Definition snapshots are captured once per world, including generated identities. Loading never reapplies templates. */
export function initializeLifecycle(s:State,migrating=false){
 for(const p of allCharacters(s)){
  if(s.characterDefinitions[p.id])continue;
  const narrative=characterContent.find(c=>c.runtimeId===p.id);
  const daysSinceBirthday=seedWord(s.seed+'-birth-'+p.id)%360;
  s.characterDefinitions[p.id]={id:p.id,name:p.name,kind:p.id==='player'?'player':narrative?'fixed':'generated',
   birth:{minute:Math.floor(s.now/1440)*1440-p.age*YEAR-daysSinceBirthday*1440,provenance:migrating?'estimated_migration':'estimated_creation'},
   initial:{at:s.now,age:p.age,origin:p.profile?.origin??p.location,affiliation:p.affiliation,profession:p.profession,goal:p.goal,
    personality:p.profile?structuredClone(p.profile.personality):undefined,values:[...(p.profile?.values??[])],traits:[...(p.profile?.traits??[])],aptitudes:[]},
   narrative:narrative?structuredClone(narrative):undefined};
  p.life??={};
  if(!p.alive)p.life.death={at:s.now,provenance:'estimated_migration'};
 }
}
export function nextBirthday(s:State){
 let next=Infinity;
 for(const p of allCharacters(s))if(p.alive){const d=s.characterDefinitions[p.id];if(d)next=Math.min(next,d.birth.minute+(ageOn(d.birth.minute,s.now)+1)*YEAR)}
 return next;
}
/** Called by the existing world scheduler and after explicit commands. Does not advance time or draw RNG. */
export function processLifecycle(s:State){
 if(s.characterRules.contextual)initializePotentials(s,false);
 for(const p of allCharacters(s)){
  const d=s.characterDefinitions[p.id];if(!d)continue;
  p.life??={};
  if(!p.alive){
   if(!p.life.death){const f=s.facts.find(f=>f.deaths?.includes(p.id));p.life.death={at:f?.at??s.now,provenance:'observed'}}
   p.age=ageOn(d.birth.minute,p.life.death.at);continue;
  }
  const age=ageOn(d.birth.minute,s.now);
  // Scheduler visits each birthday exactly; no historical birthdays are invented on migration.
  if(age>p.age){
   const text=p.name+' · '+(['canon_confirmed','observed_birth'].includes(d.birth.provenance)?'생일':'기록상 생일')+'을 지나 '+age+'세가 되었다.';
   const f=recordWorldFact(s,{kind:'birthday',text,actorIds:[p.id]});learnFact(s,p.id,f.id,text);
   if(p.id===s.playerCharacterId){const previous=personal(s).lastResult;informPlayer(s,f.id,text);personal(s).lastResult=previous}
  }
  p.age=age;
  if(p.profession==='어린아이'&&age>=6)p.profession='배우는 아이';if(p.profession==='배우는 아이'&&age>=18)p.profession='직업 미정';
 }
}
export function lifecycleError(s:State){
 const defs=s.characterDefinitions;if(!Object.keys(defs).length)return ''; // Older v2: normalized on load.
 const people=allCharacters(s);if(Object.keys(defs).length!==people.length)return '인물 정의 목록 오류';
 for(const p of people){const d=defs[p.id];if(!d||d.id!==p.id||d.narrative&&d.narrative.runtimeId!==p.id||d.initial.at>s.now||d.birth.minute>d.initial.at||ageOn(d.birth.minute,d.initial.at)!==d.initial.age||
  p.life?.death&&(p.alive||p.life.death.at>s.now||p.life.death.at<d.initial.at)||currentAge(s,p.id)!==p.age)return '인물 생애 참조 또는 나이 오류'}
 return '';
}
export function selectLifecycle(s:State,id=s.playerCharacterId){
 const p=characterById(s,id),d=s.characterDefinitions[id];if(!p)return null;
 const age=currentAge(s,id)!;return {age,stage:stageForAge(age),adult:age>=18,
  birth:d?calendar(d.birth.minute):null,estimated:!d||!['canon_confirmed','observed_birth'].includes(d.birth.provenance),
  provenance:d?.birth.provenance??'estimated_migration',death:p.life?.death?calendar(p.life.death.at):null};
}
/** Age gates limit capability only; they never pick a profession, goal or moral outcome. */
export function ageRestriction(s:State,id:string,action:string){
 const age=currentAge(s,id);if(age===undefined)return '인물을 확인할 수 없습니다.';
 if(age<6&&action!=='wait'&&action!=='rest'&&action!=='grow')return '현재 생애 단계에서는 이 행동을 독립적으로 수행할 수 없습니다.';
 if(age<13&&['hostile','threaten','spar','work','travel','visit'].includes(action))return '독립적인 생업·여행·무력 행동은 13세부터 가능합니다.';
 return '';
}
