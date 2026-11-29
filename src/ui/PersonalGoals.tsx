import {type View,type Act,Action,money} from './shared';
import {dateText} from '../engine/game';
export function PersonalGoals({v,act}:{v:View;act:Act}){
 const g=v.goals,last=g.records.at(-1);return <details className="personal-goals"><summary>{g.active?'나의 목표 · '+g.active.label:last?.status==='completed'?'이룬 목표 · '+last.label:'나의 목표 · 정하지 않음'}</summary>
 {g.active&&<><p>{g.active.detail}</p><progress aria-label="목표 진척" value={g.active.progress} max={g.active.target}/><p>{g.active.id==='wealth'?money(g.active.progress)+' / '+money(g.active.target):g.active.progress+' / '+g.active.target}</p><Action q={g.abandon} act={act}/></>}
 <p className="quiet">목표 없이 살아가거나 언제든 방향을 바꿀 수 있습니다. 별도 보상이나 시간 비용은 없습니다.</p>
 <div className="topic-options">{g.choices.map(q=><Action key={q.target} q={q} act={act}/>)}</div>
 {g.records.slice(-3).map(r=><p key={r.id}>{r.label} · {r.status==='completed'?'이룸':'내려놓음'} · {dateText(r.at)}</p>)}</details>
}
