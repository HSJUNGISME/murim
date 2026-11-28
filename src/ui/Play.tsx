import {Artwork} from './Artwork';
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {content,dateText,DAY,type selectPlayerView} from '../engine/game';
import type {Offer} from '../engine/actions';
import {Atlas} from './Atlas';

export type View=ReturnType<typeof selectPlayerView>;
export type Act=(action:string,target?:string,amount?:number)=>void;
export type Tab='현재'|'인물'|'무공'|'인연'|'천하'|'기록'|'저장';
const tabs:Tab[]=['현재','인물','무공','인연','천하','기록','저장'];
const groups=['교류','생활','사연'] as const;
type Group=typeof groups[number];
const rank=(n:number)=>['범인','삼류','이류','일류','절정','초절정','화경','현경','생사경'][n]??'무인';
const money=(n:number)=>String(n/100)+'량';
const moment=(n:number)=>dateText(n)+' '+Math.floor(n%DAY/60)+'시 '+n%60+'분';
const duration=(n:number)=>n===0?'시간 소모 없음':n%DAY===0?n/DAY+'일':n%60===0?n/60+'시간':n+'분';
function detail(q:Offer){return [duration(q.minutes),q.fee?money(q.fee):'',q.detail].filter(Boolean).join(' · ')}
function Action({q,act,amount,label}:{q:Offer;act:Act;amount?:number;label?:string}){
 return <button className="action-row" disabled={!!q.reason} onClick={()=>act(q.action,q.target,amount)}><span>{label??q.label}</span><small>{q.reason||detail(q)}</small></button>
}
function Facts({values}:{values:[string,ReactNode][]}){
 return <dl className="facts">{values.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
}
function Profile({view:v}:{view:View}){
 const p=v.player;return <><div className="profile"><small>{p.profession}</small><h2>{p.name}</h2><p>{p.age}세 <span> / </span> {rank(p.realm)}</p></div>
 <Facts values={[[ '체력',p.hp+' / 100'],['내공',p.qi+' / '+p.maxQi],['은량',money(p.money)]]}/></>
}
function Navigation({tab,go}:{tab:Tab;go:(t:Tab)=>void}){
 return <nav aria-label="주요 메뉴">{tabs.map(t=><button key={t} aria-current={t===tab?'page':undefined} onClick={()=>go(t)}>{t}<span aria-hidden="true">↗</span></button>)}</nav>
}
function World({v,person,go,act}:{v:View;person:(id:string)=>void;go:(t:Tab)=>void;act:Act}){
 return <><div className="section-line"><h2>머무는 곳</h2><button onClick={()=>go('천하')}>지도 열기 ↗</button></div><Atlas compact current={v.player.location}/>
 <section><h2>주변 인물</h2>{v.people.length?v.people.map(n=><button key={n.id} className="person-line" onClick={()=>person(n.id)}><Artwork art={n.portrait} variant="portrait" decorative/><span>{n.name}</span><small>{n.activity}</small></button>):<p>지금 만날 수 있는 인물이 없습니다.</p>}</section>
 <section><h2>알려진 사건</h2>{v.requestKnown&&<p>약초 지원 요청 <small>{dateText(v.requestDeadline!)}까지</small></p>}
 {v.replyInChronicle&&<p>당소연의 부탁 <small>응답 발송 · 도착 미확인</small></p>}{v.threads.map(t=><p key={t.id}>{t.title} <small>{t.news}</small></p>)}
 {v.opportunities.filter(q=>q.action==='encounter').map(q=><p key={q.target}><button className="simple" disabled={!!q.reason} onClick={()=>{go('현재');act(q.action,q.target)}}>{q.label}</button></p>)}
 {!v.requestKnown&&!v.replyInChronicle&&!v.threads.length&&!v.opportunities.some(q=>q.action==='encounter')&&<p className="quiet">전해 들은 요청이 없습니다.</p>}</section>
 <section><h2>서신과 소식</h2>{v.letters[0]?<button className="simple" onClick={()=>go('기록')}>{v.letters[0].source} · {dateText(v.letters[0].at)}</button>:<p className="quiet">도착한 소식이 없습니다.</p>}</section></>
}
function GMScene({v,act}:{v:View;act:Act}){
 const scene=v.gm;if(!scene||scene.source==='request')return null;
 return <section className="gm-scene" aria-label="현재 상황"><div className="section-line"><small>{scene.type}{scene.participant?' · '+scene.participant:''}</small>{scene.check&&<small>최근 접근 · {scene.check}</small>}</div>
 {!scene.focused&&<h2>{scene.title}</h2>}{!v.lastResult.includes(scene.text)&&<p>{scene.text}</p>}
 {scene.deadline!==null&&<p className="quiet">{scene.source==='campaign'?'알려진 인수 기한':'알려진 기한'} · {moment(scene.deadline)}</p>}
 {scene.clues.length>0&&<details className="scene-clues"><summary>확인한 단서 · {scene.clues.length}</summary><ul>{scene.clues.map(c=><li key={c.id}>{c.label}</li>)}</ul></details>}
 <div className="scene-options">{scene.options.map(q=><button className="action-row" key={q.target} disabled={!!q.reason} onClick={()=>act(q.action,q.target)}>
 <span>{q.label}</span><small>{q.reason||[q.intent,q.approach,duration(q.minutes),q.fee?money(q.fee):''].filter(Boolean).join(' · ')}</small>{!q.reason&&q.risk&&<small>{q.risk}</small>}{!q.reason&&q.effect&&<small>{q.effect}</small>}
 </button>)}</div></section>
}
function DialogueScene({v,act}:{v:View;act:Act}){
 const d=v.dialogue;if(!d)return null;
 return <section className="dialogue-scene" aria-label="현재 대화"><div className="section-line"><div className="identity"><Artwork art={v.images.speaker} variant="portrait" decorative/><h2>{d.speaker}</h2></div><small>{d.closed?'대화 종료':'현재 발언'}</small></div><p className="spoken" aria-live="polite">{d.speech}</p>
 {d.result&&<div className="dialogue-result" aria-label="대화 결과" aria-live="polite">{d.result.split('\n').filter(Boolean).map((line,i)=><p key={i}>{line}</p>)}</div>}
 {d.topics.length>0&&<><h3>나눌 이야기</h3><div className="topic-options">{d.topics.map(q=><Action key={q.target} q={q} label={q.label+(q.read?' · 다시 듣기':'')} act={act}/>)}</div></>}
 <div className="scene-options">{d.options.map(q=><Action key={q.target} q={q} act={act}/>)}</div>
 {d.opportunities.length>0&&<section><h3>이야기에서 이어지는 행동</h3>{d.opportunities.map((q,i)=><Action key={i} q={q} act={act}/>)}</section>}
 {d.history.length>0&&<details><summary>이전 대화의 기억</summary>{d.history.map((text,i)=><p key={i}>{text}</p>)}</details>}</section>
}
function CombatScene({v,act}:{v:View;act:Act}){const c=v.combat;if(!c)return null;return <section className="martial-combat" aria-label="무학공방"><div className="meta">{c.mode} · {c.active?c.round+'합':'종료'}</div><h1>{c.opponent}과의 공방</h1><p>{c.distance} · {c.stance}</p><p>{c.sign}</p><p>체력 {v.player.hp} / 100 · 내공 {v.player.qi} / {v.player.maxQi}</p>{c.history.map((h,i)=><p className="exchange-result" key={i}>{h.text}<br/>{h.die!==undefined&&<small>D20 {h.die} · 내 공개 보정 {h.modifier} · {h.outcome}</small>}</p>)}{c.result&&<p>{c.result}</p>}<div className="technique-hand">{[...c.options.filter(q=>q.art!=='basic'),...c.options.filter(q=>q.art==='basic'&&!['논검에서 다룰 원리입니다.','논검에서는 몸을 공격하지 않습니다.'].includes(q.reason))].map(q=><div key={q.id}><Artwork art={v.martial.cards.find(t=>t.id===q.id)?.artwork??null} variant="martial_card"/><Action q={q} act={act}/></div>)}</div></section>}
function PersonalGoals({v,act}:{v:View;act:Act}){
 const g=v.goals,last=g.records.at(-1);return <details className="personal-goals"><summary>{g.active?'나의 목표 · '+g.active.label:last?.status==='completed'?'이룬 목표 · '+last.label:'나의 목표 · 정하지 않음'}</summary>
 {g.active&&<><p>{g.active.detail}</p><p>{g.active.id==='wealth'?money(g.active.progress)+' / '+money(g.active.target):g.active.progress+' / '+g.active.target}</p><Action q={g.abandon} act={act}/></>}
 <p className="quiet">목표 없이 살아가거나 언제든 방향을 바꿀 수 있습니다. 별도 보상이나 시간 비용은 없습니다.</p>
 <div className="topic-options">{g.choices.map(q=><Action key={q.target} q={q} act={act}/>)}</div>
 {g.records.slice(-3).map(r=><p key={r.id}>{r.label} · {r.status==='completed'?'이룸':'내려놓음'} · {dateText(r.at)}</p>)}</details>
}
function Loadout({v,act}:{v:View;act:Act}){const m=v.martial;return <details className="loadout"><summary>무학편성 · 활성 초식 {m.loadout.cards.length}/10</summary><Action q={m.auto} act={act}/><p>주심법의 호흡, 보법 뒤의 권로, 지킨 뒤의 반격을 비교하세요. 기본행동은 별도로 사용할 수 있습니다.</p>{m.slots.map(slot=><section key={slot.id}><h3>{slot.label}</h3><div className="action-grid">{slot.choices.map(c=><Action q={c.offer} act={act} key={c.id} label={c.name+' 편성'}/>)}</div></section>)}<h3>해금한 초식</h3><div className="technique-hand">{m.cards.map(t=><div key={t.id}><Artwork art={t.artwork} variant="martial_card"/><Action q={t.offer} act={act} label={(t.selected?'편성 해제 · ':'편성 · ')+t.name}/><small>{t.description} · 내공 {t.cost} · 운용 {t.uses}회</small></div>)}</div></details>}
function Arts({v,act}:{v:View;act:Act}){
 const [id,select]=useState<string>(),[days,setDays]=useState(7),[artName,setArtName]=useState('');
 const m=v.arts.find(x=>x.id===id);const known=v.arts.filter(x=>x.days!==undefined);
 const unlearned=v.arts.filter(x=>x.days===undefined&&x.playable),catalogue=v.arts.filter(x=>x.days===undefined&&!x.playable);
 const detailPanel=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{if(id){detailPanel.current?.focus({preventScroll:true});detailPanel.current?.scrollIntoView({block:'start'})}},[id]);
 return <><h1>무공</h1><Loadout v={v} act={act}/>{v.martial.injuries.length>0&&<section><h2>부상과 회복</h2>{v.martial.injuries.map(i=><p key={i.id}>{i.kind==='trauma'?'외상':'내상'} · {i.severity}단계 · 회복 예상 {dateText(i.until)}</p>)}<p>휴식과 실제 의술·약초를 쓰는 치료로 회복할 수 있습니다.</p></section>}<div className="summary-line"><strong>{rank(v.player.realm)}</strong><span>내공 {v.player.qi} / {v.player.maxQi}</span></div>
 {m&&<section ref={detailPanel} className="sheet-detail" tabIndex={-1}><h2>{m.name}</h2><p>{m.description}</p><p>{m.catalogue.principle}</p><p className="quiet">{m.catalogue.limits}</p><Facts values={[[ '계열',m.kind],['전수자',m.teacherName],['등급',m.catalogue.grade],['습득 조건',m.catalogue.requirements],['누적 수련',m.days===undefined?'미습득':m.days+'일']]}/>
 <p>숙련 · {m.mastery}</p>{m.techniques.map(t=><p key={t.id}>{t.name} · {t.unlocked?'해금':'수련 '+t.unlock+'일 필요'} · 내공 {t.cost}<br/>{t.description}</p>)}{m.days===undefined?m.playable?<Action q={m.lesson} label={m.name+' 배우기'} act={act}/>:<p className="quiet">설정 등록 · 전수/운용 미개방</p>:<><label className="inline-label">수련 기간<select value={days} onChange={e=>setDays(+e.target.value)}>{[1,7,30,90].map(n=><option key={n} value={n}>{n}일</option>)}</select></label><Action q={m.training.find(q=>q.minutes===DAY*days)!} amount={days} act={act}/></>}</section>}
 {[{label:'습득한 무공',rows:known},{label:'전수 목록',rows:unlearned}].map(g=><section key={g.label}><h2>{g.label}</h2>
 {g.rows.length?g.rows.map(a=><button key={a.id} className="pick-line" aria-pressed={m?.id===a.id} onClick={()=>select(a.id)}><b>{a.name}</b><small>{a.kind} · {a.days===undefined?(a.lesson.reason||'지금 배울 수 있음'):'수련 '+a.days+'일'}</small><i>→</i></button>):<p className="quiet">아직 습득한 무공이 없습니다. 아래에서 전수자를 확인하세요.</p>}</section>)}

 <details className="martial-catalogue"><summary>설정 무공 도감 · {catalogue.length}종</summary><p className="quiet">설정만 등록되어 전수와 운용은 미개방입니다.</p>{catalogue.map(a=><button key={a.id} className="pick-line" onClick={()=>select(a.id)}><b>{a.name}</b><small>{a.kind}</small></button>)}</details>
 <section><h2>무학 연구와 전승</h2><p>실제 수련·공방 경험과 재전수 권한을 확인합니다. 새로운 무학은 이름만으로 익혀지지 않습니다.</p>{v.martial.activities.map(q=><Action q={q} act={act} key={q.target}/>)}{v.martial.teachings.map(t=><p key={t.id}>{t.teacher} → {t.student} · {t.name} · {dateText(t.at)}{t.allowTeaching?' · 재전수 허락':''}</p>)}</section>
 <section><h2>독자 무학</h2><label>무학명<input value={artName} maxLength={20} onChange={e=>setArtName(e.target.value)} placeholder="이름은 효과를 바꾸지 않습니다"/></label>{v.martial.research.length?v.martial.research.map(q=><Action q={{...q,target:q.target+':'+artName}} act={act} key={q.target}/>):<p>서로 다른 두 무공을21일 이상 수련한 뒤 실제 초식 운용과 이해를 쌓을 수 있습니다.</p>}{v.martial.created.map(c=><details key={c.id}><summary>{c.name} · 창안자 {c.creatorName}</summary><p>{c.days}일 수련 · {c.baseNames.join(' / ')}</p>{c.cards.map(t=><p key={t.id}>{t.name} · {t.description}</p>)}<Action q={c.training.find(q=>q.minutes===7*DAY)!} amount={7} act={act} label={c.name+'7일 수련'}/></details>)}</section>
 <section><h2>경지 돌파</h2><p>{v.breakthrough.detail}</p><button disabled={!v.player.alive||!v.breakthrough.ready||!!v.activity} onClick={()=>act('breakthrough')}>경지 돌파 시도 · 1일</button></section>
 <button className="simple" onClick={()=>act('settings')} disabled={!!v.activity}>중요 연락에서 수련 중단 · {v.stopOnNews?'켜짐':'꺼짐'}</button></>
}
function Chronicle({v}:{v:View}){
 const [filter,setFilter]=useState('전체'),[fold,compress]=useState(true);
 const records=v.chronicle.filter(e=>filter==='전체'||e.category===filter);
 const rows:{entry:typeof records[number];count:number}[]=[];
 for(const entry of records){
  const prev=rows.at(-1);
  if(fold&&entry.category==='일상'&&prev?.entry.kind===entry.kind&&prev.entry.text===entry.text){prev.count++;continue}
  rows.push({entry,count:1});
 }
 return <><h1>생애 기록</h1><div className="filters"><label>분류 <select value={filter} onChange={e=>setFilter(e.target.value)}>{['전체','일상','인연','무학','주요 사건','강호 소식'].map(n=><option key={n}>{n}</option>)}</select></label><label><input type="checkbox" checked={fold} onChange={e=>compress(e.target.checked)}/>반복 일상 요약</label></div>
 {rows.length?rows.map(({entry:e,count})=><article className="log" key={e.id+'-'+e.at}><small>{dateText(e.at)} · {e.category} · {e.source}{count>1?' · '+count+'회':''}</small><p>{e.text}</p></article>):<p>이 분류의 기록이 없습니다.</p>}</>
}
function Sheet({v}:{v:View}){
 const p=v.player;return <><h1>인물 시트</h1><h2 className="sheet-name">{p.name}</h2><Artwork art={v.images.player} variant="character"/>
 <section><h2>신분과 생애</h2><Facts values={[[ '시작',v.originLabel],['나이',p.age+'세'+(v.lifecycle?' · '+v.lifecycle.stage:'')],['출생 기록',v.lifecycle?.birth?`강호력 ${v.lifecycle.birth.year}년 ${v.lifecycle.birth.month}월 ${v.lifecycle.birth.day}일${v.lifecycle.estimated?' (추정)':''}`:'미확인'],['소속',p.affiliation],['직업',p.profession],['시작 후 경과',Math.floor(v.now/DAY)+'일']]}/></section>
 <section><h2>건강과 능력</h2><Facts values={[[ '체력',p.hp+' / 100'],['오성',p.insight],['의술 숙련',p.medicine],['근골',p.profile?.attributes.strength??'미확인'],['민첩',p.profile?.attributes.agility??'미확인'],
 ['감각',p.profile?.attributes.perception??'미확인'],['지략',p.profile?.attributes.strategy??'미확인'],
 ['화술',p.profile?.attributes.speech??'미확인'],['정신',p.profile?.attributes.will??'미확인'],['현재 경지',rank(p.realm)],['내공',p.qi+' / '+p.maxQi]]}/></section>
 <section><h2>기술과 소지품</h2><Facts values={[[ '배운 무공',v.arts.filter(m=>m.days!==undefined).map(m=>m.name).join(', ')||'없음'],['은량',money(p.money)],['약초',p.herbs+'묶음']]}/></section></>
}
function Family({v,act}:{v:View;act:Act}){return v.family.length>0?<section aria-label="가족"><h2>가족과 생활</h2>{v.family.map(p=><details key={p.id}><summary>{p.name} · {p.type}</summary><p>{p.status} · {p.location==='chengdu'?'성도':p.location==='tang'?'당가':p.location==='qingcheng'?'청성':p.location}</p>{p.education&&<p>읽기 {p.education.reading} · 생활 배움 {p.education.trade}</p>}{p.actions.map(q=><Action key={q.target} q={q} act={act}/>)}</details>)}</section>:null}
export function Play({v,act,save}:{v:View;act:Act;save:ReactNode}){
 const [tab,setTab]=useState<Tab>('현재'),[group,setGroup]=useState<Group|null>(null),[personId,setPerson]=useState(''),[relation,selectRelation]=useState('');
 const menu=useRef<HTMLDialogElement>(null),news=useRef<HTMLDialogElement>(null),panel=useRef<HTMLElement>(null);
 const go=(t:Tab)=>{menu.current?.close();news.current?.close();setTab(t);if(t===tab)panel.current?.focus({preventScroll:true})};
 useLayoutEffect(()=>{panel.current?.focus({preventScroll:true});window.scrollTo(0,0)},[tab]);
 useLayoutEffect(()=>{if(tab==='현재'){panel.current?.focus({preventScroll:true});window.scrollTo(0,0)}},[v.revision,tab]);
 const meet=(id:string)=>{go('현재');setGroup('교류');setPerson(id)};
 const nearby=v.people.find(p=>p.id===personId),related=v.relationships.find(r=>r.id===relation);
 useLayoutEffect(()=>{if(group==='교류'&&personId)panel.current?.querySelector<HTMLElement>('.choices .section-line')?.scrollIntoView({block:'start'})},[group,personId]);
 const place=content.hubs.find(h=>h.id===v.player.location)!;
 const world=<World v={v} person={meet} go={go} act={act}/>;
 const selectedScene=v.chronicle.find(c=>c.text===v.lastResult);
 const heading=selectedScene?.kind==='start'?content.events[v.scenario].title:
   selectedScene&&content.events[selectedScene.kind]?.title||place.name+'에서';
 const prior=v.chronicle.find(c=>c.text!==v.lastResult);
 useEffect(()=>{if(personId&&!nearby)setPerson('')},[personId,nearby]);
 useEffect(()=>{setGroup(null)},[v.revision]);
 return <><div className="mobile-tools"><button onClick={()=>menu.current?.showModal()}>☰　메뉴</button><button onClick={()=>news.current?.showModal()}>{place.name} · 주변 소식</button></div>
 <dialog ref={news} aria-label="주변 소식" className="menu-dialog"><button autoFocus onClick={()=>news.current?.close()}>소식 닫기</button>{world}</dialog>
 <dialog ref={menu} aria-label="주요 메뉴" className="menu-dialog"><button autoFocus onClick={()=>menu.current?.close()}>메뉴 닫기</button><Profile view={v}/><Navigation tab={tab} go={go}/></dialog>
 <div className={'layout'+(v.activity||v.requestKnown?' focused':'')}><aside className="sidebar"><Profile view={v}/><Navigation tab={tab} go={go}/></aside>
 <main className="reader" ref={panel} tabIndex={-1}><div className="breadcrumb">사천 <span>/</span> {place.name} <span>/</span> {tab==='현재'?'현재 장면':tab}</div>
 {tab==='현재'&&<><div className="scene-heading"><h1>{v.dialogue?'대화 · '+v.dialogue.speaker:v.gm?.focused?v.gm.title:heading}</h1><small>{moment(v.now)}</small></div>
 {!v.dialogue&&!v.combat?.active&&<div className="scene" aria-live="polite">{prior&&<details className="previous"><summary>앞선 장면</summary><p>{prior.text}</p></details>}
 {v.lastResult.split(/\n+/).filter(Boolean).map((line,i)=><p className={line.startsWith('“')?'dialogue':''} key={i}>{line}</p>)}</div>}
 {v.newsSummary.length>0&&<details className="training-news"><summary>수련 중 직접 알게 된 소식</summary>{v.newsSummary.map((text,i)=><p key={i}>{text}</p>)}</details>}
 {(!v.activity?v.appeals:[]).map(r=><section className="request" key={r.id}><h2>{r.name}의 부탁</h2><p>약초 한 묶음을 부탁받았다. {dateText(r.deadline)}까지 답할 수 있다.</p><div className="action-grid"><Action q={r.give} act={act}/><Action q={r.decline} act={act}/></div></section>)}
 {v.activity?<section><h2>멈춘 수련</h2>{v.goals.active&&<p className="quiet">현재 목표 · {v.goals.active.label}</p>}<p>남은 시간 {duration(v.activity.remaining)}</p><button onClick={()=>act('resume')}>수련 이어가기</button> <button onClick={()=>act('cancel')}>남은 수련 그만두기</button></section>:
 !v.player.alive?<section><h2>생애가 끝났습니다</h2><p>{v.death?.name} · {v.death?.age}세 · {dateText(v.death?.at??v.now)}<br/>{{aging:'노쇠',neglect:'돌봄 부족',hostile:'무력 충돌',death:'사망 기록',unknown:'원인 미확인'}[v.death?.cause as 'aging']??'실제 사건에 따른 사망'}. 이 삶은 세계의 기록에 남습니다.</p><details><summary>강호열전</summary>{v.death?.biography.map(f=><p key={f.id}><small>{dateText(f.at)} · {f.scope}</small><br/>{f.text}</p>)}</details><h3>이어갈 수 있는 삶</h3>{v.death?.successors.map(p=><button key={p.id} onClick={()=>act('succeed',p.id)}>{p.name} · {p.age}세의 삶을 잇는다</button>)}{!v.death?.successors.length&&<p>현재 적격한 생존 자녀나 제자가 없습니다.</p>}<button disabled={v.death?.ended} onClick={()=>act('life_end')}>이 생애를 마친다</button><button onClick={()=>go('기록')}>생애 기록 보기</button></section>:
 <>{v.combat?.active&&<CombatScene v={v} act={act}/>} {!v.combat?.active&&v.requestKnown&&<section className="request"><h2>당소연의 부탁</h2><p>약초가 필요하다는 소식을 받았다. {dateText(v.requestDeadline!)}까지.</p><div className="action-grid">{v.storylets.map(c=><button className="action-row" key={c.action} disabled={!!c.disabled} onClick={()=>act(c.action)}>{c.label}<small>{c.disabled||c.detail}</small></button>)}</div></section>}
 
 {!v.combat?.active&&!group&&(v.dialogue?<DialogueScene v={v} act={act}/>:<><Artwork art={v.artwork??v.images.campaign??v.images.location} variant={v.artwork?'scene':v.images.campaign?'key_visual':'location'}/><GMScene v={v} act={act}/></>)}
 {v.proposals.length>0&&<section aria-label="다가온 제안"><h2>먼저 건네온 말</h2>{v.proposals.map(p=><div key={p.id}><p>{p.from} · {p.kind==='lover'?'서로를 알아가는 관계':p.kind==='mentor'?'사사':p.kind==='spouse'?'혼인':p.kind==='family'?'자녀 계획':'벗으로 지내기'}를 제안했다.</p>{p.actions.map(q=><Action key={q.target} q={q} act={act}/>)}</div>)}</section>}{v.player.age<18&&<section aria-label="성장과 가족"><h2>성장하는 날들</h2><p>가족도 각자의 생계와 배움을 이어갑니다. 시간은 같은 세계에서 흐릅니다.</p><Action q={v.growth} act={act} label="한 해를 보낸다"/><Action q={v.growthStage} act={act} label="다음 생애 단계까지"/><Family v={v} act={act}/></section>}<PersonalGoals v={v} act={act}/>{v.opportunities.length>0&&<details className="other-scenes"><summary>알고 있는 다른 기회</summary>{v.opportunities.map((q,i)=><Action key={i} q={q} act={act}/>)}</details>}<details className="free-actions" key={v.gm?.focused?'focused':'free'} open={!!group||!v.gm?.focused}><summary>자유 행동</summary><section className="choices"><h2>다음 행동</h2>{!group&&!v.requestKnown&&<div className="suggestions">{v.suggestions.map(q=><Action q={q} act={act} key={q.action}/>)}</div>}<div className="switcher">{groups.map(g=><button key={g} aria-pressed={g===group} onClick={()=>setGroup(g)}>{g}</button>)}<button onClick={()=>go('무공')}>수련 ↗</button><button onClick={()=>go('천하')}>이동 ↗</button></div>
 {group==='교류'&&(nearby?<><div className="section-line"><h3>{nearby.name} <small>{nearby.profession}</small></h3><button onClick={()=>setPerson('')}>다른 인물</button></div><div className="action-grid">{nearby.actions.filter(q=>q.action!=='social').map(q=><Action q={q} key={q.action+'>'+q.target} act={act}/>)}</div><details><summary>인연과 약속</summary>{nearby.actions.filter(q=>q.action==='social').map(q=><Action q={q} key={q.target} act={act}/>)}</details></>:
 <div className="targets">{v.people.map(p=><button className="pick-line" key={p.id} onClick={()=>setPerson(p.id)}><b>{p.name}</b><small>{p.affiliation}</small><i>→</i></button>)}{!v.people.length&&<p>지금 만날 수 있는 인물이 없습니다.</p>}</div>)}
 {group==='생활'&&<div className="action-grid">{v.localActions.map(q=><Action key={q.action} q={q} act={act}/>)}</div>}
 {group==='사연'&&<>{v.opportunities.filter(q=>q.action==='encounter'&&q.target?.startsWith('discover:')).map(q=><Action key={q.target} q={q} act={act}/>)}{v.invitations.length?v.invitations.map(t=><button className="action-row" key={t.id} onClick={()=>act('story',t.id)}>{t.title}<small>{t.invitation} · 1시간</small></button>):<p className="quiet">주변 인물과 대화하거나 다른 거점을 찾아볼 수 있습니다.</p>}</>}</section></details></>}</>}
 {tab==='인물'&&<><Sheet v={v}/>{v.inheritances.length>0&&<section><h2>상속 절차</h2>{v.inheritances.map(q=><Action key={q.target} q={q} act={act}/>)}</section>}<Family v={v} act={act}/>{(!v.player.sex||v.player.sex==='unknown')&&<section><h2>미정인 생애 정보</h2><p>출생과 가족 계획에 필요한 자신의 성별을 정합니다.</p><button onClick={()=>act('set_sex','male')}>남성으로 정한다</button><button onClick={()=>act('set_sex','female')}>여성으로 정한다</button></section>}</>}
 {tab==='무공'&&<Arts v={v} act={act}/>}
 {tab==='인연'&&<>{v.obligations.length>0&&<section><h2>은원과 약속</h2>{v.obligations.map(o=><div key={o.id}><p>{o.fromName} → {o.toName} · {o.kind==='promise'?'자원 지급 약속':o.kind==='gratitude'?'도움에 대한 감사':'피해와 원한'} · {o.status==='fulfilled'?'이행':o.status==='disputed'?'분쟁':o.status==='open'?'미해결':'종료'}</p>{['open','disputed'].includes(o.status)&&o.actions.map(q=><Action key={q.target} q={q} act={act}/>)}</div>)}</section>}<h1>인연</h1>{!v.relationships.length?<><p>아직 함께 겪은 일이 없습니다. 주변 인물과 대화를 나누면 첫 기억이 남습니다.</p><button onClick={()=>{setGroup('교류');go('현재')}}>주변 인물 보기</button></>:v.relationships.map(r=><button className="pick-line" key={r.id} onClick={()=>selectRelation(r.id)}><Artwork art={r.portrait} variant="portrait" decorative/><b>{r.name}</b><small>{r.affiliation} · {r.relation}</small><i>→</i></button>)}
 {related&&<section className="sheet-detail" data-person={related.id}><h2>{related.name}</h2><Artwork art={related.artwork} variant="character"/><p>{related.affiliation} · {related.relation}</p><h3>마지막으로 확인한 소식</h3><small>{dateText(related.at)}</small><p>{related.news}</p>{!related.visit.reason&&<Action q={related.visit} act={act}/>}<h3>함께 겪은 일</h3><ul>{related.memories.map((m,i)=><li key={i}>{m}</li>)}</ul>{v.people.some(n=>n.id===related.id)&&<button onClick={()=>meet(related.id)}>이곳에서 교류하기</button>}</section>}</>}
 {tab==='천하'&&<><h1>사천 거점도</h1><Artwork art={v.images.location} variant="location"/><p>{place.description}</p><Atlas current={v.player.location}/><div className="map-foot"><span>◎ 현재 위치 · {place.name}</span><span>┄ 이동로</span></div><section><h2>이곳에서 출발</h2>{v.journeys.map(q=><Action key={q.target} q={q} act={act} label={content.hubs.find(h=>h.id===q.target)!.name+'으로 이동'}/>)}</section></>}
 {tab==='기록'&&<Chronicle v={v}/>}
 {tab==='저장'&&save}
 </main><aside className="world">{world}</aside></div></>
}
