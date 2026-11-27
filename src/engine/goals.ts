import {visibleMemories} from './knowledge';
import {z} from 'zod';
import type {State,Command} from './game';
import type {Offer} from './actions';
import {recordWorldFact,informPlayer} from './effects';
const ids=['realm','learning','practice','medicine','work','wealth','bonds','campaign'] as const;
const goalId=z.enum(ids),minute=z.number().int().nonnegative();
export const goalsSchema=z.object({active:z.object({id:goalId,started:minute,baseline:minute}).nullable(),records:z.array(z.object({id:goalId,started:minute,ended:minute,status:z.enum(['completed','abandoned']),factId:z.string()}))}).strict();
export const initialGoals=()=>({active:null,records:[]});
const specifications=[
 {id:'realm',label:'삼류의 문턱 넘기',target:1,detail:'현재 구현된 경지 돌파로 삼류에 이른다.'},
 {id:'learning',label:'첫 무공 익히기',target:1,detail:'현재 전수 가능한 무공 한 가지를 실제로 배운다.'},
 {id:'practice',label:'한 무공을 일곱 날 수련하기',target:7,detail:'배운 무공의 실제 수련 일수7일을 쌓는다.'},
 {id:'medicine',label:'의술로 한 사람 돕기',target:1,detail:'실제 치료 또는 조우의 의술 시도에서 도움을 준다.'},
 {id:'work',label:'세 번의 생업 이어가기',target:3,detail:'목표를 정한 뒤 생업 행동을 세 번 마친다.'},
 {id:'wealth',label:'은량 서른 량 모으기',target:3000,detail:'실제로 가진 은량30량을 모은다.'},
 {id:'bonds',label:'세 사람과 기억 나누기',target:3,detail:'실제 교류의 기억을 세 인물과 남긴다.'},
 {id:'campaign',label:'사천의 첫 갈등에 참여하기',target:1,detail:'현재 캠페인의 해결 접근 한 가지를 실제 실행한다.'}
] as const;
function metric(s:State,id:typeof ids[number]){
 switch(id){
  case 'realm':return s.player.realm;
  case 'learning':return Object.keys(s.player.martial).length;
  case 'practice':return Math.max(0,...Object.values(s.player.martial));
  case 'work':return s.facts.filter(f=>f.kind==='work'&&f.actorIds?.includes('player')).length;
  case 'wealth':return s.player.money;
  case 'bonds':return new Set(visibleMemories(s).filter(m=>m.owner!=='player').map(m=>m.owner)).size;
  case 'medicine':return s.facts.filter(f=>s.claims.some(c=>c.factId===f.id)&&((f.kind==='care'&&s.eventSystem.instances.some(i=>i.templateId==='care'&&i.at===f.at&&['critical_success','success','partial'].includes(i.outcome??'')))||(f.kind==='scene_medicine'&&['critical_success','success','partial'].includes(f.outcome??'')))).length;
  case 'campaign':return s.campaign?.attempts.length?1:0;
 }
}
export function goalOffer(s:State,target?:string):Offer{
 const q:Offer={action:'goal',target,label:'목표',minutes:0,fee:0,reason:'',detail:'시간과 보상 없이 내가 정하는 생애의 방향'};
 if(target==='abandon'){q.label='현재 목표를 내려놓는다';if(!s.goals.active)q.reason='설정한 목표가 없습니다.'}
 else{const spec=specifications.find(g=>g.id===target);if(!spec)q.reason='현재 구현된 목표가 아닙니다.';else {q.label=spec.label;q.detail=spec.detail;if(s.goals.records.some(r=>r.id===spec.id&&r.status==='completed'))q.reason='이미 이룬 생애 목표입니다.';else if(s.goals.active?.id===spec.id)q.reason='현재 이어가는 목표입니다.'}}
 return q;
}
function finish(s:State,status:'completed'|'abandoned'){
 const g=s.goals.active!;const label=specifications.find(x=>x.id===g.id)!.label;
 const previous=s.lastResult,f=recordWorldFact(s,{kind:'personal_goal',text:label+' · '+(status==='completed'?'스스로 정한 목표를 이루었다.':'지금은 이 목표를 내려놓았다.'),actorIds:['player']});
 informPlayer(s,f.id,f.text);s.lastResult=previous;
 s.goals.records.push({id:g.id,started:g.started,ended:s.now,status,factId:f.id});s.goals.active=null;
}
export function performGoal(s:State,cmd:Command):string{
 const q=goalOffer(s,cmd.target);if(q.reason)return q.reason;
 if(s.goals.active)finish(s,'abandoned');
 if(cmd.target!=='abandon'){
  const id=goalId.parse(cmd.target);s.goals.active={id,started:s.now,baseline:id==='work'?metric(s,id):0};
  s.lastResult='지금은 '+specifications.find(g=>g.id===id)!.label+'에 마음을 두기로 했다. 목표는 언제든 바꿀 수 있다.';
 }else s.lastResult='목표를 내려놓았다. 새 목표 없이도 계속 살아갈 수 있다.';
 return '';
}
export function processGoals(s:State){
 const active=s.goals.active;if(!active)return;const spec=specifications.find(g=>g.id===active.id)!;
 if(metric(s,active.id)-active.baseline>=spec.target)finish(s,'completed');
}
export function selectGoals(s:State){const a=s.goals.active,spec=specifications.find(g=>g.id===a?.id);return {
 active:a&&spec?{id:a.id,label:spec.label,progress:Math.min(spec.target,Math.max(0,metric(s,a.id)-a.baseline)),target:spec.target,detail:spec.detail}:null,
 choices:specifications.map(g=>goalOffer(s,g.id)),abandon:goalOffer(s,'abandon'),
 records:s.goals.records.map(r=>({id:r.factId,label:specifications.find(g=>g.id===r.id)!.label,status:r.status,at:r.ended}))
}}
