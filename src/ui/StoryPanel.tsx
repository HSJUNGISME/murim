import {Artwork} from './Artwork';
import {Action,duration,moment,type View,type Act,type Navigate} from './shared';
export const isStoryPrimary=(v:View)=>v.story.mode!=='entry'&&v.story.mode!=='ended'&&!v.dialogue&&!v.g3.scenes.current&&!v.combat?.active&&!(v.story.mode==='prologue'&&v.gm?.source==='activity'&&v.artwork)&&!(v.gm?.focused&&(v.story.mode==='prologue'||v.gm.type!=='결과'));
const names:Record<string,string>={prologue:'서장',story:'이야기와 판단',development:'육성 기간',combat:'이야기 속 공방',conclusion:'장의 결과',aftermath:'남아 있는 이야기',ended:'생애의 끝'};
/** The director supplies facts, valid actions and time quotes; the UI only presents them. */
export function StoryPanel({v,act,go}:{v:View;act:Act;go:Navigate}){
 const d=v.story;if(d.mode==='entry')return v.player.alive?<section className="story-entry" aria-label="이야기 진입"><h2>지금의 삶에서 잇는 이야기</h2><p>진행하던 대화와 공방, 이미 겪은 일은 그대로 남습니다. 준비되면 현재 시점에서 사천의 첫 장을 열 수 있습니다.</p><Action q={d.offer} act={act}/></section>:null;
 if(d.mode==='ended')return null;
 if(!isStoryPrimary(v))return <div className="story-context" aria-label="현재 장">제{d.number}장 · {d.chapter} <span>{names[d.mode]}</span></div>;
 return <section className={'story-director story-'+d.mode} aria-label="현재 이야기">
  <header><small>제{d.number}장 · {d.chapter} / {names[d.mode]}</small><h1>{d.title}</h1></header>
  <Artwork art={v.artwork??v.images.campaign??v.images.location} variant={v.artwork?'scene':v.images.campaign?'key_visual':'location'} priority/>
  {d.participants.length>0&&d.phase!=='aftermath'&&<div className="story-cast" aria-label="이곳에서 만나는 사람">{d.participants.map(p=><figure key={p.id}><Artwork art={v.people.find(n=>n.id===p.id)?.portrait??null} variant="portrait"/><figcaption>{p.name}</figcaption></figure>)}</div>}
  <div className="story-prose">{d.text.split('\n').map((line,i)=><p key={i}>{line}</p>)}</div>
  {d.body&&<p className="quiet" aria-label="현재 몸 상태">{d.body}</p>}
  {d.remaining!==null&&<div className="development-time"><strong>남은 육성 기간 · {duration(d.remaining)}</strong><span>다음 판단 · {moment(d.until!)}</span><p>활동에 쓰는 시간과 NPC의 일정은 같은 세계에서 흐릅니다. 기간을 넘는 이동·연구 등은 시작할 수 없습니다.</p></div>}
  {d.childhood&&<section className="childhood-story"><h3>아직 자라는 날들</h3><p>지금의 나이와 실제 가족의 생활을 따라 성장합니다. 지나간 성도의 운송 사건을 다시 만들지 않습니다.</p><Action q={v.growthStage} label="다음 생애 단계까지 성장한다" act={act}/><button onClick={()=>go('인물')}>가족과 실제 배움 살펴보기 ↗</button></section>}
  {d.options.length>0&&<div className="story-decisions">{d.options.map(q=><Action q={q} act={act} key={q.target}/>)}</div>}
  {v.activity&&d.phase==='story'&&<p className="quiet">멈춘 활동의 남은 시간은 보존했습니다. 이야기의 판단을 마치고 다음 육성 기간에서 이어가거나 그만둘 수 있습니다.</p>}
  {d.common.length>0&&<section className="development-actions"><h3>{d.phase==='development'?'이 기간에 할 수 있는 일':'지금 만날 수 있는 사람'}</h3><div className="action-grid">{d.common.map((q,i)=><Action q={q} amount={q.amount} act={act} key={q.action+i}/>)}</div><div className="development-links"><button onClick={()=>go('무학')}>전수·수련·연구 ↗</button><button onClick={()=>go('인연')}>알고 있는 인연 ↗</button><button onClick={()=>go('천하')}>길과 실제 이동 ↗</button></div></section>}
  {d.phase==='development'&&d.opportunities.length>0&&<details className="story-opportunities"><summary>현재 이어질 수 있는 사건과 길</summary>{d.opportunities.map((q,i)=><Action q={q} act={act} key={(q.target??q.action)+i}/>)}</details>}
  {d.phase!=='prologue'&&<details className="development-summary"><summary>{d.phase==='conclusion'||d.phase==='aftermath'?'이번 장에서 실제로 남은 경험':'이 기간에 쌓인 경험과 알려진 소식'}</summary><p>{d.summary.days}일의 실제 시간 · {d.summary.growth}</p>{d.summary.choices.map(f=><p key={f.id}>{f.text}</p>)}{d.summary.relationships.length>0&&<><h3>함께 겪은 일</h3>{d.summary.relationships.map(f=><p key={f.id}>{f.text}</p>)}</>}{d.summary.news.length>0&&<><h3>실제로 알게 된 소식</h3>{d.summary.news.map(f=><p key={f.id}>{f.text}</p>)}</>}</details>}
  {d.closed&&<p className="quiet">이 장의 기록을 반복 완료하지 않고 현재 지원되는 사연·성장·인연을 계속 이용할 수 있습니다. 이후 장과 전체 생애의 최종 엔딩은 별도 개발 범위입니다.</p>}
 </section>;
}
