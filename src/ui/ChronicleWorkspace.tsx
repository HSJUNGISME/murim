import {FolioWorkspace} from './FolioWorkspace';
import type {FolioProject} from '../engine/folio';
import type {Act} from './shared';
import {useState} from 'react';
import {dateText} from '../engine/game';
import {type View} from './shared';
export function ChronicleWorkspace({v,person,act,folioProject,scope,setScope}:{scope:string;setScope:(scope:string)=>void;act:Act;folioProject:FolioProject;v:View;person:(id:string)=>void}){
 const [filter,setFilter]=useState('전체'),[fold,compress]=useState(true),[subject,setSubject]=useState('');
 const records=v.chronicle.filter(e=>(filter==='전체'||e.category===filter)&&(!subject||e.actors.some(a=>a.id===subject))&&(scope==='전체'||scope==='개인 기록'&&e.actors.some(a=>a.id===v.selfId)||scope==='생애 기록'&&/^(birth|grow|birthday|social|family|learn|breakthrough|succession|death|life_end|character|fate)(_|$)/.test(e.kind)||scope==='강호열전'&&e.deaths.length>0||scope==='강호 소식'&&e.category==='강호 소식'));
 const people=[...new Map(v.chronicle.flatMap(c=>c.actors).map(a=>[a.id,a])).values()];
 const rows:{entry:typeof records[number];count:number}[]=[];
 for(const entry of records){const prev=rows.at(-1);if(fold&&entry.category==='일상'&&prev?.entry.kind===entry.kind&&prev.entry.text===entry.text){prev.count++;continue}rows.push({entry,count:1})}
 return <><div className="workspace-heading"><div><small>{v.player.name}가 알고 있는 이야기</small><h1>생애 기록</h1></div><p className="quiet">현재 인물의 기억과 전언</p></div><div className="subnav" role="group" aria-label="기록 종류">{['전체','개인 기록','생애 기록','강호열전','강호 소식','견문첩'].map(s=><button key={s} aria-pressed={scope===s} onClick={()=>setScope(s)}>{s}</button>)}</div>{scope==='견문첩'?<FolioWorkspace v={v} act={act} project={folioProject}/>:<><div className="filters"><label>분류 <select value={filter} onChange={e=>setFilter(e.target.value)}>{['전체','일상','인연','무학','주요 사건','강호 소식'].map(n=><option key={n}>{n}</option>)}</select></label><label>관련 인물<select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">모든 인물</option>{people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label><input type="checkbox" checked={fold} onChange={e=>compress(e.target.checked)}/>반복 일상 요약</label></div><div className="chronicle-timeline">{rows.length?rows.map(({entry:e,count})=><article className="log" key={e.id+'-'+e.at}><small>{dateText(e.at)} · {e.category} · {e.source}{count>1?' · '+count+'회':''}</small><p>{e.text}</p><div className="record-people">{e.actors.map(a=><button className="text-link" key={a.id} onClick={()=>person(a.id)}>{a.name} ↗</button>)}</div></article>):<p className="empty-state">이 분류에서 확인한 기록이 없습니다.</p>}</div></>}</>;
}
