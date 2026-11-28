import type {State} from './game';
/** References the existing player/npcs entities; never creates a second person state. */
export const characterById=(s:State,id:string)=>id==='player'?s.player:Object.hasOwn(s.npcs,id)?s.npcs[id]:undefined;
export const allCharacters=(s:State)=>[s.player,...Object.values(s.npcs)].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);

export const travelling=(s:State,id:string)=>s.autonomy?.schedules[id]?.task?.action==='travel';
