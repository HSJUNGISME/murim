import {z} from 'zod';
import raw from '../data/g3_characters.json';
import {g3Ids} from './g3Schema';
import type {State} from './game';
import {profileFor} from './characters';
import {initializeLifecycle,characterContent} from './lifecycle';
import {initializePotentials} from './characterPotential';
const hub=z.enum(['chengdu','tang','qingcheng']);
export const g3Characters=z.array(z.object({id:z.enum(g3Ids),name:z.string(),authoringId:z.string(),age:z.number().int().min(18),sex:z.enum(['male','female']),location:hub,affiliation:z.string(),profession:z.string(),goal:z.string(),values:z.array(z.enum(['무학','협의','은의','권력','재산','가족','애정','복수','신념','생존','명예','자유'])).min(2).max(3),motive:z.enum(['study','wealth','aid','social','travel','survival']),money:z.number().int().nonnegative(),herbs:z.number().int().nonnegative(),medicine:z.number().int().min(0).max(5),martial:z.record(z.string(),z.number().int().nonnegative()),earlyLife:z.string(),fear:z.string(),arc:z.string()}).strict()).length(6).parse(raw);
/** Explicit content expansion only. Never called by load, query or migration. */
export function addG3Characters(s:State){for(const d of g3Characters){
 if(s.npcs[d.id])continue;
 const profile=profileFor(s.seed,d.id,d.location,d.goal,d.age);profile.values=d.values;profile.shortGoal=d.motive;profile.biography=d.earlyLife;profile.longGoal=d.goal;profile.contact=d.id==='yun_sobaek'?'qing_mu':d.id==='tang_munhyeok'?'tang_soyeon':'han_seok';
 s.npcs[d.id]={id:d.id,name:d.name,age:d.age,sex:d.sex,location:d.location,alive:true,affiliation:d.affiliation,profession:d.profession,goal:d.goal,money:d.money,herbs:d.herbs,hp:100,insight:5,medicine:d.medicine,realm:d.id==='tang_munhyeok'?1:0,qi:5,maxQi:5,martial:structuredClone(d.martial),education:{reading:0,trade:0},profile};
 initializeLifecycle(s);restoreG3Definitions(s);
 if(s.autonomy)s.autonomy.schedules[d.id]={next:s.now+3*1440+g3Ids.indexOf(d.id)*23,task:null,serial:0,lastAction:'',goal:d.motive,cooldown:s.now,cycles:0};
 }initializePotentials(s,false);}
export const fixedCharacterIds=[...characterContent.map(c=>c.runtimeId),...g3Ids];

/** Backfills definition metadata only; never recreates an entity or its state. */
export function restoreG3Definitions(s:State){if(!s.g3&&!g3Ids.some(id=>s.npcs[id]))return;for(const d of g3Characters){const def=s.characterDefinitions[d.id];if(!def||!s.npcs[d.id])continue;def.kind='fixed';def.narrative??={runtimeId:d.id,authoringId:d.authoringId,source:'docs/g3/source/G3_CHARACTER_BIBLE.md',status:'DRAFT',revision:'g3-1',earlyLife:d.earlyLife,desires:[d.goal],fears:[d.fear],needs:['자신의 시간과 판단을 지킬 여지'],contradictions:['관계와 독립 사이의 판단'],aptitudeCandidates:[],traitCandidates:[],personalArcCandidates:[d.arc],appearanceRef:'docs/CHARACTER_DESIGN_BIBLE.md',moralOrientation:d.id==='jang_sebok'||d.id==='tang_munhyeok'?'악':'선'};}}
