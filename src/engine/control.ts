import type {State} from './game';
/** Physical identity never changes: `player` is the original person, NPC IDs remain their own IDs. */
export const controlled=(s:State)=>s.playerCharacterId==='player'?s.player:s.npcs[s.playerCharacterId];
export function personal(s:State):Pick<State,'claims'|'goals'|'activity'|'seen'|'newsSummary'|'lastResult'>{
 if(s.playerCharacterId==='player')return s;
 const life=s.lives[s.playerCharacterId];if(!life)throw Error('조작 인물의 개인 상태가 없습니다.');return life;
}
