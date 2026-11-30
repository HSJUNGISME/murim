import {z} from 'zod';
import {Condition} from './eventConditions';
import {roleRule} from './castingSchema';
import raw from '../data/encounters.json';
import g1 from '../data/g1_encounters.json';
import folio from '../data/folio_encounters.json';
import expansion from '../data/expansion.json';
const key=z.string().regex(/^[a-z][a-z0-9_]*$/),minute=z.number().int().nonnegative();
export const sceneEffect=z.discriminatedUnion('op',[
 z.object({op:z.literal('practice'),who:key,art:key,days:minute.min(1).max(3)}),
 z.object({op:z.literal('asset'),from:key,to:key,resource:z.enum(['money','herbs']),amount:minute}),
 z.object({op:z.literal('health'),who:key,amount:z.number().int()}),
 z.object({op:z.literal('fatigue'),who:key,amount:z.number().int()}),
 z.object({op:z.literal('relation'),who:key,toward:key,amount:z.number().int()}),
 z.object({op:z.literal('purpose'),who:key,goal:z.string().min(1),motive:z.enum(['wealth','study','aid','social','travel','survival']),profession:z.string().optional()})
]);
const resolution=z.object({text:z.string(),progress:minute,effects:z.array(sceneEffect),terminal:z.boolean().default(false)}).strict();
const outcome=z.enum(['critical_success','success','partial','failure','critical_failure']);
const step=z.object({id:key,label:z.string(),intent:key,approach:z.string(),kind:z.enum(['inspect','support','check','social','attack','spar','protect','delegate','evidence']),
 minutes:minute.positive(),paymentRole:key.default('sink'),fee:minute.default(0),herbs:minute.default(0),role:key.default('principal'),requires:z.array(key).default([]),clue:key.optional(),
 evidence:z.union([z.object({topic:key,choice:key}),z.object({factKind:key})]).optional(),art:key.optional(),shareSource:z.boolean().default(false),
 check:z.object({attribute:z.enum(['insight','agility']),skill:z.enum(['medicine','none']),dc:z.number().int().min(10).max(30)}).optional(),
 risk:z.string(),effect:z.string(),result:resolution.optional(),outcomes:z.record(outcome,resolution).optional()
}).strict();
export const encounterTemplatesSchema=z.array(z.object({id:key,title:z.string(),type:z.enum(['challenge','conflict']),location:z.enum(['chengdu','qingcheng','tang']),
 autoContinue:z.boolean().default(false),followPrincipal:z.boolean().default(false),discovery:z.string().optional(),worldAt:minute.positive().optional(),category:z.enum(['campaign','character','wuxia']).optional(),
 triggers:z.array(z.object({action:key,topic:key.optional(),target:z.string().optional()})),roles:z.array(roleRule).min(2),conditions:z.array(Condition),
 weight:z.number().positive(),priority:minute,duration:minute.positive(),repeat:z.enum(['once_world','once_pair']),goal:minute.positive(),
 onStart:z.array(sceneEffect).default([]),sign:z.string(),brief:z.string(),conclusion:z.string(),failure:z.string(),cancelled:z.string(),
 intents:z.array(z.object({id:key,label:z.string()})).min(1),steps:z.array(step).min(2),
 independent:z.object({role:key,conditions:z.array(Condition),effects:z.array(sceneEffect),text:z.string(),otherwise:z.string()}),
 next:z.object({action:z.enum(['talk','learn','work','travel']),role:key.optional(),target:key.optional(),label:z.string()})
}).strict()).superRefine((all,ctx)=>{
 const fail=(message:string)=>ctx.addIssue({code:'custom',message});
 if(new Set(all.map(t=>t.id)).size!==all.length)fail('중복 조우');
 for(const t of all){
  if(t.conditions.some(c=>c.op==='episode'&&!all.some(other=>other.id===c.id)))fail('후속 조우 참조 오류');
  const roles=new Set(['player','sink',...t.roles.map(r=>r.name)]),clues=new Set(t.steps.flatMap(s=>s.clue?[s.clue]:[]));
  const previous=new Set<string>();
  for(const r of t.roles){if(r.receivedFrom&&!r.sharedWith||previous.has(r.name)||[r.atRole,r.trustToward,r.sharedWith,r.receivedFrom].some(ref=>ref&&!previous.has(ref)))fail('조우 배역 순서/중복 오류');previous.add(r.name)}
  if(new Set(t.steps.map(s=>s.id)).size!==t.steps.length||new Set(t.intents.map(i=>i.id)).size!==t.intents.length)fail('중복 조우 선택');
  for(const s of t.steps){
   if(!roles.has(s.paymentRole)||!roles.has(s.role)||(s.intent!=='any'&&!t.intents.some(i=>i.id===s.intent))||s.requires.some(c=>!clues.has(c))||(['check','protect'].includes(s.kind)&&!s.check)||(!s.result&&!s.outcomes)||s.kind==='evidence'&&!s.evidence)fail('조우 선택 참조 오류');
  }
  const effects=[...t.onStart,...t.independent.effects,...t.steps.flatMap(s=>[...(s.result?.effects??[]),...Object.values(s.outcomes??{}).flatMap(o=>o.effects)])];
  for(const e of effects)if((e.op==='asset'?[e.from,e.to]:e.op==='relation'?[e.who,e.toward]:[e.who]).some(r=>!roles.has(r)))fail('조우 효과 배역 오류');
  for(const text of [t.sign,t.brief,t.conclusion,t.failure,t.cancelled,t.independent.text,t.independent.otherwise,...t.steps.flatMap(s=>[s.result?.text??'',...Object.values(s.outcomes??{}).map(o=>o.text)])])
   for(const m of text.matchAll(/\{([^{}]+)\}/g))if(!roles.has(m[1]))fail('조우 원고 배역 오류');
 }
});
export const encounters=encounterTemplatesSchema.parse(raw);
// Preserve the original content pack as a catalogue; both packs use the same executor.
export const expansionEncounters=encounterTemplatesSchema.parse(expansion);
export const g1Encounters=encounterTemplatesSchema.parse(g1);
export const folioEncounters=encounterTemplatesSchema.parse(folio);
export const playableEpisodes=[...expansionEncounters,...g1Encounters,...folioEncounters];
encounterTemplatesSchema.parse([...encounters,...playableEpisodes]);
export function allEncounters(){return [...encounters,...playableEpisodes]}
export type EncounterTemplate=typeof encounters[number];
export type SceneEffect=z.infer<typeof sceneEffect>;
