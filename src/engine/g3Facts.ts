import type {State} from './game';
import {controlled,personal} from './control';
import {characterById,travelling} from './people';
import {activeCombat} from './martial';
import {recordWorldFact,learnFact,informPlayer} from './effects';
export const g3Known=(s:State,id:string)=>personal(s).claims.some(c=>c.factId===id);
export function g3Present(s:State,id:string,location=controlled(s).location){const n=characterById(s,id);return !!n?.alive&&n.hp>0&&n.location===location&&!travelling(s,id)&&!s.autonomy?.schedules[id]?.task&&!activeCombat(s,id)}
export function g3Fact(s:State,kind:string,text:string,actors:string[],causes:string[]=[],visible=false){const unique=[...new Set(actors)],f=recordWorldFact(s,{kind,text,actorIds:unique,causeIds:[...new Set(causes)]});for(const who of unique)learnFact(s,who,f.id,text);if(visible)informPlayer(s,f.id,text);return f.id}
export function g3Witness(s:State,actors:string[]){const p=controlled(s);return p.alive&&actors.some(id=>characterById(s,id)?.location===p.location)&&!travelling(s,p.id)}
