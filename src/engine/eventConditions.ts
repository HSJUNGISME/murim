import {availableHerbs} from './effects';
import {z} from 'zod';
import type {State} from './game';
const int=z.number().int();
const requestPhase=z.enum(['scheduled','open','helped','declined','expired']);
const actor=(s:State,id:string)=>id==='player'?s.player:s.npcs[id];
export const Condition=z.discriminatedUnion('op',[
 z.object({op:z.literal('dialogue_topic'),id:z.string()}),
 z.object({op:z.literal('alive'),who:z.literal('role')}),z.object({op:z.literal('same_location'),who:z.literal('role')}),
 z.object({op:z.literal('flag'),name:z.enum(['met','pressure','decision','trial']),value:z.boolean()}),
 z.object({op:z.enum(['memory','no_memory']),who:z.literal('role'),text:z.string()}),
 z.object({op:z.literal('request'),value:z.enum(['scheduled','open','helped','declined','expired'])}),
 z.object({op:z.literal('request_in'),values:z.array(requestPhase).min(1)}),
 z.object({op:z.literal('scenario'),value:z.enum(['commoner','aspirant'])}),
 z.object({op:z.literal('clock_at_least'),clock:z.enum(['trust','pressure','support']),value:int}),
 z.object({op:z.literal('relation_at_least'),value:int}),
 z.object({op:z.literal('knows_fact'),who:z.enum(['player','role']),kind:z.string().min(1)}),
 z.object({op:z.literal('has_herbs'),who:z.enum(['player','role']),minimum:int.nonnegative()}),
 z.object({op:z.literal('episode'),id:z.string(),scope:z.enum(['known','world']),statuses:z.array(z.enum(['resolved','failed','cancelled','expired']))}),
 z.object({op:z.literal('campaign_closed')}),
 z.object({op:z.literal('value'),value:z.string()}),
 z.object({op:z.literal('resource_at_least'),resource:z.enum(['money','herbs','hp']),minimum:int.nonnegative()}),
]);
type C=z.infer<typeof Condition>;
export function matches(s:State,role:string,c:C,actorId='player'){
 const target=actor(s,role),known=(id:string)=>actorId==='player'?s.claims.some(k=>k.factId===id):s.eventSystem.knowledge.some(k=>k.owner===actorId&&k.factId===id);
 switch(c.op){case 'dialogue_topic':return s.dialogue.receipts.some(r=>r.actor===actorId&&r.topic===c.id);case 'episode':return [...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes].some(i=>i.template===c.id&&c.statuses.includes(i.status as 'resolved')&&(c.scope==='world'||!!i.result&&known(i.result)));case 'campaign_closed':return !!s.campaign&&['settled','fractured','cancelled'].includes(s.campaign.phase);case 'value':return !!target?.profile?.values.some(v=>v===c.value);case 'resource_at_least':return !!target&&(c.resource==='herbs'?availableHerbs(s,target.id):target[c.resource])>=c.minimum;case 'alive':return target.alive&&target.hp>0;case 'same_location':return target.location===actor(s,actorId)?.location;case 'flag':return s[c.name]===c.value;case 'memory':return s.memories.some(m=>m.owner===role&&m.text===c.text);case 'no_memory':return !s.memories.some(m=>m.owner===role&&m.text===c.text);case 'request_in':return c.values.includes(s.request);case 'request':return s.request===c.value;case 'scenario':return s.scenario===c.value;case 'clock_at_least':return s.eventSystem.clocks[c.clock]>=c.value;case 'relation_at_least':return (actorId==='player'?(s.relations[role]??30):(s.eventSystem.bonds[role+'>'+actorId]??30))>=c.value;case 'has_herbs':return availableHerbs(s,(c.who==='player'?actor(s,actorId):target).id)>=c.minimum;case 'knows_fact':return c.who==='player'?s.facts.some(f=>f.kind===c.kind&&known(f.id)):s.eventSystem.knowledge.some(k=>k.owner===role&&s.facts.some(f=>f.id===k.factId&&f.kind===c.kind))}
}
