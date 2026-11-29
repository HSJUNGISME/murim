import {z} from 'zod';
import raw from '../data/dialogue.json';
import g1 from '../data/g1_dialogue.json';
import expanded from '../data/expansion_dialogue.json';
import {playableEpisodes as expansionEncounters} from './encounterContent';
import people from '../data/content.json';
import manuscripts from '../data/correspondence.json';
const key=z.string().regex(/^[a-z][a-z0-9_]*$/);
export const dialogueCondition=z.discriminatedUnion('op',[
 z.object({op:z.literal('cast_available'),id:key}),
 z.object({op:z.literal('episode'),id:key,statuses:z.array(z.string()).optional()}),z.object({op:z.literal('scene_known'),id:key,role:key.optional()}),
 z.object({op:z.literal('profession'),includes:z.string()}),z.object({op:z.literal('value'),value:z.string()}),
 z.object({op:z.literal('affiliation'),includes:z.string()}),
 z.object({op:z.literal('personality'),axis:z.enum(['patience','pride','sociability','altruism']),minimum:z.number()}),
 z.object({op:z.literal('goal'),value:z.enum(['wealth','study','aid','social','travel','survival'])}),
 z.object({op:z.literal('knows'),kind:key}),z.object({op:z.literal('shared'),kind:key}),
 z.object({op:z.literal('trust'),minimum:z.number()}),z.object({op:z.literal('hurt')}),
 z.object({op:z.literal('busy')}),z.object({op:z.literal('reunion')}),
 z.object({op:z.literal('campaign')}),z.object({op:z.literal('helped')}),z.object({op:z.literal('conflict')})
]);
const effect=z.discriminatedUnion('op',[
 z.object({op:z.literal('scene'),id:key}),
 z.object({op:z.literal('trust'),amount:z.number().int().min(-3).max(2)}),
 z.object({op:z.literal('share'),kind:key.optional()}),
 z.object({op:z.literal('story'),id:key}),z.object({op:z.literal('opportunity'),action:z.enum(['learn','spar','gift','buy','encounter','excursion']),target:z.string().optional()}),
 z.object({op:z.literal('campaign')})
]);
const choice=z.object({id:key,label:z.string().min(1),intent:z.string().min(1),approach:z.enum(['question','persuade','negotiate','deceive','threaten','rebut','decline','end']),reply:z.string().min(1),next:key.optional(),effects:z.array(effect).default([])}).strict();
const node=z.object({id:key,text:z.string().min(1),variants:z.array(z.object({when:z.array(dialogueCondition).min(1),text:z.string()})).default([]),choices:z.array(choice).min(1)}).strict();
const topic=z.object({id:key,speaker:key.optional(),label:z.string().min(1),onOpen:z.array(z.object({op:z.literal('scene'),id:key})).default([]),when:z.array(dialogueCondition).default([]),nodes:z.array(node).min(1)}).strict();
export const dialogueContentSchema=z.array(topic).superRefine((all,ctx)=>{
 const error=(message:string)=>ctx.addIssue({code:'custom',message});
 if(new Set(all.map(t=>t.id)).size!==all.length)error('중복 대화 화제');
 for(const t of all){
  if(t.speaker&&!people.npcs.some(n=>n.id===t.speaker))error('대화 인물 참조 오류');
  if(new Set(t.nodes.map(n=>n.id)).size!==t.nodes.length)error('중복 대화 노드');
  for(const n of t.nodes){
   for(const text of [n.text,...n.variants.map(v=>v.text),...n.choices.map(c=>c.reply)])for(const m of text.matchAll(/\{([^{}]+)\}/g))if(!['profession','value','affiliation'].includes(m[1]))error('대화 원고 변수 오류');
   for(const c of n.choices)for(const e of c.effects){
    if(e.op==='scene'&&!expansionEncounters.some(t=>t.id===e.id))error('대화 사건 참조 오류');
    if(e.op==='story'&&!manuscripts.some(t=>t.id===e.id))error('대화 후속 사건 참조 오류');
    if(e.op==='opportunity'&&e.action==='encounter'&&!expansionEncounters.some(t=>'discover:'+t.id===e.target))error('대화 조우 참조 오류');
    if(e.op==='opportunity'&&e.action==='learn'&&!people.martial.some(m=>m.id===e.target))error('대화 무공 참조 오류');
   }
   if(n.choices.some(c=>['end','topics'].includes(c.id)))error('대화 명령 예약어와 응답 ID 충돌');
   if(new Set(n.choices.map(c=>c.id)).size!==n.choices.length)error('중복 대화 선택');
   if(n.choices.some(c=>c.next&&!t.nodes.some(n=>n.id===c.next)))error('후속 화제 노드 참조 오류');
  }
 }
});
export const dialogueTopics=dialogueContentSchema.parse(raw);
export const expansionTopics=dialogueContentSchema.parse(expanded);
export const g1Topics=dialogueContentSchema.parse(g1);
export const allDialogueTopics=[...dialogueTopics,...expansionTopics,...g1Topics];
export type DialogueCondition=z.infer<typeof dialogueCondition>;
export type DialogueTopic=typeof dialogueTopics[number];
