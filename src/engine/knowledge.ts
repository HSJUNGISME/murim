import {controlled,personal} from './control';
import type {State} from './game';
/** Shared/public memories exclude a recipient's private receipt of an outgoing message. */
export function visibleMemories(s:State){
 const known=new Set(personal(s).claims.map(c=>c.factId));
 const messages=new Map(s.eventSystem.runs.flatMap(r=>r.messages.map(m=>[m.factId,m] as const)));
 return s.memories.filter(m=>known.has(m.factId)&&(!messages.has(m.factId)||messages.get(m.factId)!.from===m.owner));
}
