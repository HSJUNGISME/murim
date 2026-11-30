import {initializeMortality} from './mortality';
import {advance} from './time';
import type {State,Command} from './game';
import {addG3Characters} from './g3Characters';
import {g3Fact,g3Known} from './g3Facts';
import {controlled} from './control';
import type {Offer} from './actions';
import {rainOffer,performRain,nextRain,processRain,startRain,selectRain,rainError} from './g3Rain';
import {tournamentOffer,performTournament,nextTournament,processTournament,selectTournament} from './g3Tournament';
import {g3SceneOffer,performG3Scene,selectG3Scenes,reconcileG3Scene,g3SceneError} from './g3Scenes';
import {g3Ids} from './g3Schema';
export {startRain};
export function initializeG3(s:State){if(s.g3||!controlled(s).alive)return;addG3Characters(s);initializeMortality(s);const entry=g3Fact(s,'g3_entry','사천의 다음 이야기로 이어갈 준비를 했다. 이전에 살아온 인물과 기록은 그대로 남는다.',[s.playerCharacterId],[],true);s.g3={version:1,started:s.now,entry,reservations:{},scene:null,scenes:[],tournament:null,rain:null}}
export function g3CanStartRain(s:State){if(!s.g3)return '먼저 사천의 확장 이야기를 선택하세요.';if(s.campaign?.phase==='open')return '이전 운송의 실제 기한이 남아 있습니다.';const pending=s.eventSystem.encounters.episodes.find(i=>i.template.startsWith('fracture_')&&i.status==='active');return pending?'기존 사연의 기한이 아직 남아 있습니다. 현재 활동과 그 사연을 먼저 이어갈 수 있습니다.':''}
export function g3Offer(s:State,target=''):Offer{
 if(target==='enable')return {action:'g3',target,label:'지금의 삶에서 사천의 다음 이야기를 연다',minutes:0,fee:0,reason:s.g3?'이미 확장 이야기를 열었습니다.':'',detail:'현재 인물·기록을 보존하고 새 여섯 인물과 다중 장을 추가합니다. 기존 진행은 초기화하지 않습니다.'};
 if(!s.g3)return {action:'g3',target,label:'사천의 이야기',minutes:0,fee:0,reason:'먼저 확장 이야기를 선택하세요.',detail:''};
 if(target.startsWith('rain:'))return rainOffer(s,target.slice(5));if(target.startsWith('t:'))return tournamentOffer(s,target.slice(2));return g3SceneOffer(s,target);
}
export function performG3(s:State,c:Command){if(c.target==='enable'){initializeG3(s);return ''}if(c.target?.startsWith('rain:')||c.target?.startsWith('t:')){const q=g3Offer(s,c.target),error=c.target.startsWith('rain:')?performRain(s,c.target.slice(5)):performTournament(s,c.target.slice(2));if(!error)advance(s,q.minutes);return error}return performG3Scene(s,c)}
export const nextG3=(s:State)=>s.g3?Math.min(nextRain(s),nextTournament(s)):Infinity;
export function processG3(s:State){if(!s.g3)return;processRain(s);processTournament(s);reconcileG3Scene(s)}
export function g3Error(s:State){const g=s.g3;if(!g)return '';const facts=new Map(s.facts.map(f=>[f.id,f]));if(!g3Known(s,g.entry)||facts.get(g.entry)?.kind!=='g3_entry'||g.started>s.now||g3Ids.some(id=>!s.npcs[id]||!s.autonomy?.schedules[id]||Object.keys(s.characterDefinitions).length>0&&!s.characterDefinitions[id]))return 'G3 인물/진입 참조 오류';if(new Set(g.scenes.map(r=>r.id)).size!==g.scenes.length||g.scenes.some(r=>!facts.has(r.entry)||!facts.has(r.result))||g.scene&&!facts.has(g.scene.entry))return 'G3 장면 참조 오류';if(Object.entries(g.reservations).some(([id,n])=>!g3Ids.includes(id as typeof g3Ids[number])||n>2))return 'G3 예약 자원 참조 오류';const t=g.tournament;if(t&&(t.announced>s.now||t.deadline<=t.announced||!facts.has(t.entry)||new Set(t.registered).size!==t.registered.length||t.registered.some(id=>id!==s.playerCharacterId&&!s.npcs[id])||t.matches.some(m=>new Set(m.actors).size!==2||m.actors.some(id=>id!==s.playerCharacterId&&!s.npcs[id])||m.winner&&!m.actors.includes(m.winner)||m.combat&&!s.wuxue.combats.some(c=>c.id===m.combat&&c.cause===t.entry&&c.actors.every(id=>m.actors.includes(id)))||m.draw&&!facts.has(m.draw)||m.result&&!facts.has(m.result))||t.result&&!facts.has(t.result)))return 'G3 대진/공방 참조 오류';return g3SceneError(s)||rainError(s)}
export function selectG3(s:State){return {enabled:!!s.g3,enable:g3Offer(s,'enable'),scenes:selectG3Scenes(s),rain:selectRain(s),tournament:selectTournament(s)}}
