import {useState} from 'react';
import {starts,initialChoices,type Start} from '../engine/creation';
import {content} from '../engine/game';
import {Atlas} from './Atlas';

export type Draft={seed:string;scenario:Start;name:string;age:number;insight:number;sex?:'male'|'female'|'unknown'};
const newSeed=()=>crypto.randomUUID();
function randomDraft(){const seed=newSeed();return {seed,...initialChoices(seed)}}
export function NewGame({available,resume,start}:{available:boolean;resume:()=>void;start:(d:Draft)=>void}){
 const [mode,setMode]=useState<'custom'|'random'|null>(null);
 const [draft,setDraft]=useState<Draft>(()=>({...randomDraft(),scenario:'commoner',name:'',age:18,insight:5}));
 const change=(patch:Partial<Draft>)=>setDraft({...draft,...patch});
 const point=starts[draft.scenario],hub=draft.scenario==='aspirant'?'qingcheng':'chengdu';
 return <main className="new-game">
  <section className="origin"><div className="meta gold">강호력 138년 · 사천</div><h1>{mode==='custom'?'인물 만들기':mode==='random'?'무작위 인물':'새로운 생애'}</h1>
  {!mode?<><p className="opening-copy">성도의 약방에서 일하거나, 청성의 산문에서 입문을 기다린다. 어디에서 첫걸음을 뗄지 선택하세요.</p>
    {available&&<button className="primary resume" onClick={resume}>이어하기 <span aria-hidden="true">→</span></button>}
    <div className="entry-choices"><button onClick={()=>setMode('custom')}><strong>직접 만들기</strong><small>이름과 출발지, 나이, 오성을 정합니다.</small><i>→</i></button>
    <button onClick={()=>{setDraft(randomDraft());setMode('random')}}><strong>무작위 생성</strong><small>새 시드로 인물과 출발지를 뽑습니다.</small><i>→</i></button></div></>:
    <form onSubmit={e=>{e.preventDefault();start(draft)}}><button type="button" className="back" onClick={()=>setMode(null)}>← 생성 방식</button>
     {mode==='custom'?<div className="fields"><label>출발지<select value={draft.scenario} onChange={e=>change({scenario:e.target.value as Start,age:e.target.value==='birth'?0:18})}>{Object.entries(starts).map(([id,s])=><option key={id} value={id}>{s.label}</option>)}</select></label>
     <label>성별<select value={draft.sex??'unknown'} onChange={e=>change({sex:e.target.value as 'male'|'female'|'unknown'})}><option value="unknown">미정</option><option value="male">남성</option><option value="female">여성</option></select></label><label>이름<span className="input-row"><input placeholder="무명" maxLength={20} value={draft.name} onChange={e=>change({name:e.target.value})}/><button type="button" onClick={()=>change({name:initialChoices(newSeed()).name})}>이름 뽑기</button></span></label>
     <div className="pair"><label>나이<select value={draft.age} onChange={e=>change({age:+e.target.value})}>{point.ages.map(n=><option key={n} value={n}>{n}세</option>)}</select></label><label>오성<select disabled={draft.scenario==='birth'} value={draft.scenario==='birth'?2:draft.insight} onChange={e=>change({insight:+e.target.value})}>{(draft.scenario==='birth'?[2]:[3,4,5,6,7,8]).map(n=><option key={n}>{n}</option>)}</select></label></div></div>:
     <div className="random-profile"><h2>{draft.name}</h2><p>{point.label} · {draft.age}세 · 오성 {draft.insight}</p><button type="button" onClick={()=>setDraft(randomDraft())}>다시 뽑기</button></div>}
     <details className="advanced"><summary>고급 설정</summary><label>세계 시드<input value={draft.seed} required maxLength={80} readOnly={mode==='random'} onChange={e=>change({seed:e.target.value})}/></label></details>
     <button className="primary" type="submit">이야기 시작하기 <span aria-hidden="true">→</span></button>
    </form>}
  </section><section className="origin-map"><div className="map-top"><span>사천 거점도</span></div><Atlas current={hub}/>
  <h2>{mode?point.label:'사천의 세 거점'}</h2><p>{mode?content.events[draft.scenario].text:'성도에서 북서쪽 산길은 청성으로, 남쪽 길은 당가로 이어진다.'}</p>
  {mode&&<div className="map-foot">{point.place} 출발 · 은량 {point.money}량 · {point.skill}</div>}</section>
 </main>;
}
