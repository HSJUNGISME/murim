import {useState} from 'react';
import {duration,moment,type View,type Navigate} from './shared';

const stages=['상황','준비와 활동','판단과 공방','결산'] as const;
/** Read-only presentation of the existing director; never a second phase machine. */
export function JourneyDashboard({v,go,compact=false}:{v:View;go:Navigate;compact?:boolean}){
 const d=v.story;
 const current=!v.player.alive||['conclusion','aftermath','ended'].includes(d.mode)?3:v.combat?.active||v.dialogue&&!v.dialogue.closed||v.g3.scenes.current||d.mode==='story'?2:d.mode==='development'?1:0;
 const label=v.combat?.active?'무학공방 · '+v.combat.round+'합':v.g3.scenes.current?.title??(v.dialogue&&!v.dialogue.closed?'대화 · '+v.dialogue.speaker:d.mode==='entry'?'지금의 삶':d.title);
 return <section className={'journey-dashboard'+(compact?' compact-board':'')} aria-label="진행 현황판">
  <div className="board-title"><span>{d.mode==='entry'?'강호 현황':'제'+d.number+'장 · '+d.chapter}</span><button onClick={()=>go('강호')}>{label}<span aria-hidden="true"> ↗</span></button></div>
  <ol className="journey-stages" aria-label="현재 진행 단계">{stages.map((s,i)=><li key={s} aria-current={i===current?'step':undefined}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{s}</li>)}</ol>
  <div className="board-ledger"><span>{v.activity?'중단된 활동 · '+duration(v.activity.remaining)+' 남음':d.remaining!=null?'활동 가능 시간 · '+duration(d.remaining):v.combat?.active?'합마다 실제 시간·내공을 정산합니다.':'행동을 실행할 때 세계의 시간이 흐릅니다.'}</span>{d.until!=null&&d.remaining!=null&&<span>다음 판단 · {moment(d.until)}</span>}</div>
 </section>;
}

export function ActionJournal({v,go}:{v:View;go:Navigate}){
 const [open,setOpen]=useState(false);
 const prior=v.chronicle.filter(c=>c.text!==v.lastResult).slice(0,3);
 return <details className="action-journal" onToggle={e=>setOpen(e.currentTarget.open)}><summary>행동 일지 · 최근 확인한 기록</summary>{open&&<div>{prior.map(c=><p key={c.id}><small>{moment(c.at)}</small>{c.text}</p>)}{!prior.length&&<p>현재 장면 이전의 기록이 없습니다.</p>}<button onClick={()=>go('기록')}>기록 전체 보기 ↗</button></div>}</details>;
}
