import {z} from 'zod';
import raw from '../data/techniques.json';
import {techniqueSchema,type Technique} from './martialSchema';
import {content,martialCatalogue} from './content';
import type {State} from './game';
export const techniques=z.array(techniqueSchema).parse(raw);
if(new Set(techniques.map(t=>t.id)).size!==techniques.length||techniques.some(t=>!martialCatalogue.some(m=>m.id===t.art&&m.playable&&m.techniques.some(c=>c.id===t.id))))throw Error('초식 참조 오류');
export function allTechniques(s:State):Technique[]{return [...techniques,...s.wuxue.creations.flatMap(c=>c.cards)]}
export function artName(s:State,id:string){return content.martial.find(m=>m.id===id)?.name??s.wuxue.creations.find(c=>c.id===id)?.name??id}
export function artKind(s:State,id:string){return content.martial.find(m=>m.id===id)?.kind??(s.wuxue.creations.some(c=>c.id===id)?'권법':'미개방')}
