import {z} from 'zod';
import raw from '../data/excursions.json';
import type {State,Command} from './game';
import type {Offer} from './actions';
import {characterById,travelling} from './people';
import {controlled,personal} from './control';
import {recordWorldFact,learnFact,informPlayer} from './effects';
import {practice} from './characterPotential';
import {experience,activeCombat} from './martial';
const key=z.string().regex(/^[a-z][a-z0-9_]*$/);
export const excursionDefinitions=z.array(z.object({id:key,name:z.string(),hub:z.enum(['chengdu','qingcheng','tang']),topic:key,choice:key,minutes:z.number().int().positive(),fee:z.number().int().nonnegative(),requiresArt:key.nullable(),predecessor:key.nullable(),text:z.string(),artwork:key,benefit:z.enum(['trade','practice','understanding'])}).strict()).parse(raw);
export const excursionKind=(id:string)=>'visit_'+id;
function clue(s:State,actor:string,id:string){const d=excursionDefinitions.find(d=>d.id===id)!;return s.dialogue.receipts.find(r=>r.actor===actor&&r.topic===d.topic&&r.choice.endsWith('_'+d.choice))}
export function excursionOffer(s:State,actor:string,target?:string):Offer{const d=excursionDefinitions.find(d=>d.id===target),p=characterById(s,actor),q:Offer={action:'excursion',target,label:d?'다녀온다 · '+d.name:'단서를 따라 다녀온다',minutes:d?.minutes??0,fee:d?.fee??0,reason:'',detail:'거점 안의 실제 길을 왕복한다. 다른 지역으로 이동하지 않는다.'};
 if(!d||!p?.alive||p.hp<50||p.age<13||travelling(s,actor)||activeCombat(s,actor)||s.autonomy?.schedules[actor]?.task||actor===s.playerCharacterId&&personal(s).activity)q.reason='몸과 현재 일정을 먼저 돌봐야 합니다.';
 else if(p.location!==d.hub||!clue(s,actor,d.id))q.reason='현장에서 직접 들은 길의 단서가 필요합니다.';
 else if(d.predecessor&&!s.facts.some(f=>f.kind===excursionKind(d.predecessor!)&&f.actorIds?.includes(actor)))q.reason='먼저 들은 물길의 흔적을 현장에서 확인해야 합니다.';
 else if(d.requiresArt&&p.martial[d.requiresArt]===undefined)q.reason='직접 배운 무학을 가지고 길에 나서야 합니다.';
 else if(s.facts.some(f=>f.kind===excursionKind(d.id)&&f.actorIds?.includes(actor)))q.reason='같은 단서의 확인과 배움은 이미 마쳤습니다.';
 else if(p.money<d.fee)q.reason='여정에 쓸 은량이 부족합니다.';
 if(d){const time=s.now%1440,latest=18*60-d.minutes;const wait=time<6*60?6*60-time:time>latest?1440-time+6*60:0;q.minutes+=wait;if(wait)q.detail+=' · 날이 밝을 때 떠나기 위한 대기 '+wait+'분 포함';}
 q.detail+=' · '+(d?.benefit==='trade'?'실제 생활 배움':d?.benefit==='practice'?'배운 산문보의 실습':'배운 토납의 이해')+' · 같은 단서로 보상을 반복하지 않는다.';return q;
}
export function completeExcursion(s:State,cmd:Command,source:string){const actor=cmd.actorId??s.playerCharacterId,p=characterById(s,actor)!,d=excursionDefinitions.find(d=>d.id===cmd.target)!;
 if(!p.alive||p.hp<=0)return;
 const f=recordWorldFact(s,{kind:excursionKind(d.id),text:p.name+' · '+d.text,actorIds:[actor],causeIds:[source,...s.facts.filter(f=>f.kind===excursionKind(d.predecessor??'')&&f.actorIds?.includes(actor)).map(f=>f.id)]});
 learnFact(s,actor,f.id,f.text);if(actor===s.playerCharacterId)informPlayer(s,f.id,f.text);
 if(d.benefit==='trade'){p.education??={reading:0,trade:0};p.education.trade=Math.min(100,p.education.trade+1)}
 else if(d.benefit==='practice')practice(s,p,'steps');else experience(s,actor,'breathing',true);
}
export function excursionClue(s:State,actor:string,id:string){return clue(s,actor,id)?.factId}
export function selectExcursions(s:State){return excursionDefinitions.filter(d=>!!clue(s,s.playerCharacterId,d.id)).map(d=>({...excursionOffer(s,s.playerCharacterId,d.id),name:d.name,hub:d.hub,visited:s.facts.some(f=>f.kind===excursionKind(d.id)&&f.actorIds?.includes(s.playerCharacterId))}))}
export function excursionScene(s:State){const f=[...personal(s).claims].reverse().map(c=>s.facts.find(f=>f.id===c.factId)!).find(f=>excursionDefinitions.some(d=>excursionKind(d.id)===f.kind));if(!f||s.now-f.at>1440||s.eventSystem.encounters.dismissed.includes(f.id))return null;const d=excursionDefinitions.find(d=>excursionKind(d.id)===f.kind)!;if(controlled(s).location!==d.hub)return null;return {fact:f,definition:d}}
