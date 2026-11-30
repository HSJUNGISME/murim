import {G3Panel,G3Conversation} from './G3Panel';
import {StoryPanel,isStoryPrimary} from './StoryPanel';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {content,dateText} from '../engine/game';
import {Artwork} from './Artwork';
import {Action,duration,moment,money,type View,type Act,type Navigate} from './shared';
import {PersonalGoals} from './PersonalGoals';
import {Family} from './PeopleWorkspace';
import {CombatWorkspace} from './CombatWorkspace';
const groups=['교류','생활','사연'] as const;
type Group=typeof groups[number];
function GMScene({v,act}:{v:View;act:Act}){
 const scene=v.gm;if(!scene||scene.source==='request')return null;
 return <section className="gm-scene" aria-label="현재 상황"><div className="section-line"><small>{scene.type}{scene.participant?' · '+scene.participant:''}</small>{scene.check&&<small>최근 접근 · {scene.check}</small>}</div>
 {!v.lastResult.includes(scene.text)&&<p>{scene.text}</p>}
 {scene.deadline!==null&&<p className="quiet">{scene.source==='campaign'?'알려진 인수 기한':'알려진 기한'} · {moment(scene.deadline)}</p>}
 {scene.clues.length>0&&<details className="scene-clues"><summary>확인한 단서 · {scene.clues.length}</summary><ul>{scene.clues.map(c=><li key={c.id}>{c.label}</li>)}</ul></details>}
 <div className="scene-options">{scene.options.map(q=><button className="action-row" key={q.target} disabled={!!q.reason} onClick={()=>act(q.action,q.target)}>
 <span>{q.label}</span><small>{q.reason||[q.intent,q.approach,duration(q.minutes),q.fee?money(q.fee):''].filter(Boolean).join(' · ')}</small>{!q.reason&&q.risk&&<small>{q.risk}</small>}{!q.reason&&q.effect&&<small>{q.effect}</small>}
 </button>)}</div></section>
}
function ConversationWorkspace({v,act,person}:{v:View;act:Act;person:(id:string)=>void}){
 const d=v.dialogue;if(!d)return null;
 return <section className="dialogue-scene conversation-workspace" aria-label="현재 대화"><div className="conversation-person"><Artwork art={v.images.speaker} variant="portrait"/><h2>{d.speaker}</h2>{v.dialoguePersonId&&!d.closed&&<button className="simple" onClick={()=>person(v.dialoguePersonId!)}>인물과 인연 살펴보기 ↗</button>}<p className="quiet">{d.closed?'마친 대화':'현재 발언'}</p></div><div className="conversation-content"><blockquote className="spoken" aria-live="polite">{d.speech}</blockquote>
 {d.result&&<div className="dialogue-result" aria-label="대화 결과" aria-live="polite">{d.result.split('\n').filter(line=>line&&line!==d.speech).map((line,i)=><p key={i}>{line}</p>)}</div>}
 <div className="scene-options">{d.options.map(q=><Action key={q.target} q={q} act={act}/>)}</div>
 {d.opportunities.length>0&&<section><h3>이야기에서 이어지는 행동</h3>{d.opportunities.map((q,i)=><Action key={i} q={q} act={act}/>)}</section>}
 {d.topics.length>0&&<><h3>나눌 이야기</h3><div className="topic-options">{d.topics.map(q=><Action key={q.target} q={q} label={q.label+(q.read?' · 다시 듣기':'')} act={act}/>)}</div></>}
 {d.history.length>0&&<details><summary>이전 대화의 기억</summary>{d.history.map((text,i)=><p key={i}>{text}</p>)}</details>}</div></section>;
}
export function NarrativeWorkspace({v,act,go,goFolio,person,interactId,remember,card,setCard,newLife}:{goFolio:()=>void;newLife:()=>void;v:View;act:Act;go:Navigate;person:(id:string)=>void;interactId:string;remember:(id:string)=>void;card:string;setCard:(id:string)=>void}){
 const [group,setGroup]=useState<Group|null>(null),[personId,setPerson]=useState(interactId),[batchDays,setBatchDays]=useState(1);
 const actions=useRef<HTMLDetailsElement>(null);
 const nearby=v.people.find(p=>p.id===personId),place=content.hubs.find(h=>h.id===v.player.location)!;
 useEffect(()=>{setGroup(null)},[v.revision]);
 useEffect(()=>{if(interactId)setPerson(interactId)},[interactId]);
 useEffect(()=>{if(personId&&!nearby){setPerson('');remember('')}},[personId,nearby]);
 useLayoutEffect(()=>{if(group)actions.current?.scrollIntoView({block:'start'})},[group,personId]);
 const open=(g:Group)=>setGroup(group===g?null:g);
 const selected=v.chronicle.find(c=>c.text===v.lastResult),prior=v.chronicle.find(c=>c.text!==v.lastResult);
 const heading=selected?.kind==='start'?content.events[v.scenario].title:selected&&content.events[selected.kind]?.title||place.name+'에서';
 if(v.combat?.active)return <><StoryPanel v={v} act={act} go={go}/><CombatWorkspace v={v} act={act} selected={card} select={setCard} person={person} go={go}/></>;
 if(v.g3.scenes.current&&(!v.dialogue||v.dialogue.closed))return <><StoryPanel v={v} act={act} go={go}/><G3Conversation v={v} act={act}/></>;
 return <><StoryPanel v={v} act={act} go={go}/><G3Panel v={v} act={act}/><div className="scene-heading"><div><small>{v.dialogue?'마주 앉은 이야기':v.gm?.type??'강호의 하루'}</small>{isStoryPrimary(v)?<h2>{v.gm?.title??heading}</h2>:<h1>{v.dialogue?'대화 · '+v.dialogue.speaker:v.gm?.title??heading}</h1>}</div></div>
 {!v.player.alive?<section><h2>생애가 끝났습니다</h2><p>{v.death?.name} · {v.death?.age}세 · {dateText(v.death?.at??v.now)}<br/>{({aging:'노쇠',neglect:'돌봄 부족',hostile:'무력 충돌',death:'사망 기록',unknown:'원인 미확인'} as Record<string,string>)[v.death?.cause??'unknown']??'실제 사건에 따른 사망'}. 이 삶은 세계의 기록에 남습니다.</p><details><summary>강호열전</summary>{v.death?.biography.map(f=><p key={f.id}><small>{dateText(f.at)} · {f.scope}</small><br/>{f.text}</p>)}</details><p>이 인물의 삶은 여기서 끝났습니다. 남은 사람들의 삶과 기록은 지워지지 않습니다.</p><button onClick={newLife}>새로운 생애 시작하기</button><button onClick={()=>go('기록')}>생애 기록 보기</button></section>:v.activity?<section><h2>{v.activity.action?'멈춘 활동':'멈춘 수련'}</h2><p>남은 시간 {duration(v.activity.remaining)}</p><button disabled={!!v.resumeReason} title={v.resumeReason||undefined} onClick={()=>act('resume')}>{v.activity.action?'활동 이어가기':'수련 이어가기'}</button><button onClick={()=>act('cancel')}>{v.activity.action?'남은 활동 그만두기':'남은 수련 그만두기'}</button></section>:<>
 <div className="action-dock" aria-label="자유 행동 바로가기"><button aria-label="교류 행동 열기" onClick={()=>open('교류')}>교류</button><button aria-label="생활 행동 열기" onClick={()=>open('생활')}>생업·휴식</button><button aria-label="사연 행동 열기" onClick={()=>open('사연')}>사건</button>{!group&&v.localActions.filter(q=>q.action==='explore').map(q=><Action key={q.action} q={q} act={act}/>)}{!group&&v.martial.activities.filter(q=>q.target==='treat:'+v.selfId).map(q=><Action key={q.target} q={q} act={act}/>)}<button onClick={()=>go('무학')}>수련 ↗</button><button onClick={()=>go('천하')}>이동 ↗</button></div>
 {v.dialogue&&!group?<ConversationWorkspace v={v} act={act} person={person}/>:!group&&<><div className="scene narrative-scene" aria-live="polite">{!isStoryPrimary(v)&&<Artwork art={v.artwork??v.images.campaign??v.images.location} variant={v.artwork?'scene':v.images.campaign?'key_visual':'location'}/>}{prior&&<details className="previous"><summary>앞선 장면</summary><p>{prior.text}</p></details>}{selected?.kind==='start'&&v.gm?<details className="previous"><summary>이 삶의 시작</summary><p>{v.lastResult}</p></details>:v.lastResult.split(/\n+/).filter(Boolean).map((line,i)=><p className={line.startsWith('“')?'dialogue':''} key={i}>{line}</p>)}</div><GMScene v={v} act={act}/></>}
 {v.requestKnown&&<section className="request">{v.gm?.source!=='request'&&<h2>당소연의 부탁</h2>}<p>약초가 필요하다는 소식을 받았다. {moment(v.requestDeadline!)}까지.</p><div className="action-grid">{v.storylets.map(q=><button className="action-row" key={q.action} disabled={!!q.disabled} onClick={()=>act(q.action)}>{q.label}<small>{q.disabled||q.detail}</small></button>)}</div></section>}
 {v.appeals.map(r=><section className="request" key={r.id}><h2>{r.name}의 부탁</h2><p>약초 한 묶음을 부탁받았다. {moment(r.deadline)}까지 답할 수 있다.</p><div className="action-grid"><Action q={r.give} act={act}/><Action q={r.decline} act={act}/></div></section>)}
 {v.proposals.length>0&&<section aria-label="다가온 제안"><h2>먼저 건네온 말</h2>{v.proposals.map(p=><div key={p.id}><p>{p.from} · {({lover:'서로를 알아가는 관계',mentor:'사사',spouse:'혼인',family:'자녀 계획'} as Record<string,string>)[p.kind]??'벗으로 지내기'}를 제안했다.</p>{p.actions.map(q=><Action key={q.target} q={q} act={act}/>)}</div>)}</section>}
 {v.character&&v.character.opportunities.length>0&&!v.dialogue&&<section aria-label="자신에게 열린 기회"><h2>경험에서 이어지는 일</h2>{v.character.opportunities.map(q=><Action key={q.target} q={q} act={act}/>)}</section>}{v.player.age<18&&<section aria-label="성장과 가족"><h2>성장하는 날들</h2><p>가족도 각자의 생계와 배움을 이어갑니다. 시간은 같은 세계에서 흐릅니다.</p><Action q={v.growth} act={act} label="한 해를 보낸다"/><Action q={v.growthStage} act={act} label="다음 생애 단계까지"/><Family v={v} act={act} person={person}/></section>}
 <section aria-label="견문첩의 기회"><h2>그림에서 시작하는 견문</h2>{!v.folio.owned?<Action q={v.folio.acquire} act={act}/>:<p>도판 {v.folio.count}장 중 {v.folio.noted}장을 읽었습니다. 그림의 독해와 실제 강호의 경험을 나누어 기록합니다.</p>}<button onClick={goFolio}>견문첩을 펼친다 ↗</button></section>
 <details ref={actions} className="free-actions" open={!!group||!v.gm?.focused}><summary>자유 행동</summary><section className="choices"><div className="section-line"><h2>다음 행동</h2>{group&&<button onClick={()=>setGroup(null)}>현재 장면으로</button>}</div>{!group&&!v.requestKnown&&<div className="suggestions">{v.suggestions.map(q=><Action q={q} act={act} key={q.action}/>)}</div>}<div className="switcher">{groups.map(g=><button key={g} aria-pressed={g===group} onClick={()=>open(g)}>{g}</button>)}</div>
 {group==='교류'&&(nearby?<><div className="section-line"><h3>{nearby.name} <small>{nearby.profession}</small></h3><button onClick={()=>person(nearby.id)}>인물 정보 ↗</button><button onClick={()=>{setPerson('');remember('')}}>다른 인물</button></div><div className="action-grid">{nearby.actions.filter(q=>q.action!=='social').map(q=><Action q={q} key={q.action+'>'+q.target} act={act}/>)}</div><details><summary>인연과 약속</summary>{nearby.actions.filter(q=>q.action==='social').map(q=><Action q={q} key={q.target} act={act}/>)}</details></>:<div className="targets">{v.people.map(p=><button className="pick-line" key={p.id} onClick={()=>{setPerson(p.id);remember(p.id)}}><Artwork art={p.portrait} variant="portrait" decorative/><b>{p.name}</b><small>{p.affiliation}</small><i>→</i></button>)}{!v.people.length&&<p>지금 만날 수 있는 인물이 없습니다.</p>}</div>)}
 {group==='생활'&&<><label className="inline-label">생활 활동 기간<select value={batchDays} onChange={e=>setBatchDays(+e.target.value)}>{[1,3,7,30].map(n=><option key={n} value={n}>{n}일</option>)}</select></label><p className="quiet">여러 날의 생업·휴식은 중요한 새 상황을 알게 되면 하루의 일을 마친 뒤 다음 날의 활동을 멈춥니다.</p><div className="action-grid">{v.localActions.map(q=><Action key={q.action} q={['work','rest'].includes(q.action)?v.batches.find(b=>b.action===q.action&&b.days===batchDays)!:q} amount={['work','rest'].includes(q.action)?batchDays:undefined} act={act}/>)}</div></>}
 {group==='사연'&&<>{v.opportunities.filter(q=>q.action==='encounter'&&q.target?.startsWith('discover:')).map(q=><Action key={q.target} q={q} act={act}/>)}{v.invitations.length?v.invitations.map(t=><button className="action-row" key={t.id} onClick={()=>act('story',t.id)}>{t.title}<small>{t.invitation} · 1시간</small></button>):<p className="quiet">주변 인물과 대화하거나 다른 거점을 찾아볼 수 있습니다.</p>}</>}</section></details>
 {v.excursions.some(q=>!q.reason)&&<section aria-label="단서에서 이어지는 길"><h2>직접 확인할 길</h2>{v.excursions.filter(q=>!q.reason).map(q=><Action key={q.target} q={q} act={act}/>)}</section>}<PersonalGoals v={v} act={act}/>{v.opportunities.length>0&&<details className="other-scenes"><summary>알고 있는 다른 기회</summary>{v.opportunities.map((q,i)=><Action key={i} q={q} act={act}/>)}</details>}
 {v.combat&&!v.combat.active&&<details><summary>지난 무학공방 · {v.combat.opponent}</summary><p>{v.combat.result}</p><button onClick={()=>go('무학')}>부상·수련과 편성 확인 ↗</button></details>}</>}
 {v.thread.length>1&&<details className="story-thread"><summary>이야기가 이어진 까닭</summary>{v.thread.filter(f=>f.text!==v.lastResult).map(f=><p key={f.id}><small>{dateText(f.at)}</small><br/>{f.text}</p>)}</details>}{v.newsSummary.length>0&&<details className="training-news"><summary>{v.lastResult.includes('수련')&&!v.activity?.action?'수련 중 직접 알게 된 소식':'활동 뒤 확인한 변화와 소식'}</summary>{v.newsSummary.map((text,i)=><p key={i}>{text}</p>)}</details>}</>;
}
