import {useLayoutEffect,useRef,type ReactNode} from 'react';
import {content} from '../engine/game';
import {JourneyDashboard,ActionJournal} from './JourneyDashboard';
import {Facts,rank,money,moment,duration,type View,type Tab,type Navigate} from './shared';
export const mainTabs:Tab[]=['강호','인물','인연','무학','천하','기록','시스템'];
function Profile({v}:{v:View}){return <><div className="profile"><small>{v.player.profession}</small><h2>{v.player.name}</h2><p>{v.player.age}세 / {rank(v.player.realm)}</p></div><Facts values={[[ '체력',v.player.hp+' / 100'],['내공',v.player.qi+' / '+v.player.maxQi],['은량',money(v.player.money)]]}/></>}
function Navigation({tab,go}:{tab:Tab;go:Navigate}){return <nav aria-label="주요 메뉴">{mainTabs.map(t=><button key={t} aria-current={tab===t?'page':undefined} onClick={()=>go(t)}>{t}<span aria-hidden="true">↗</span></button>)}</nav>}
export function GameShell({v,tab,go,self,context,children}:{v:View;tab:Tab;go:Navigate;self:()=>void;context?:(close:()=>void)=>ReactNode;children:ReactNode}){
 const menu=useRef<HTMLDialogElement>(null),news=useRef<HTMLDialogElement>(null),panel=useRef<HTMLElement>(null);
 const close=()=>{menu.current?.close();news.current?.close()};
 const world=context?.(close);
 const navigate:Navigate=t=>{menu.current?.close();news.current?.close();go(t)};
 const mode=tab==='강호'?(v.combat?.active?'combat':v.dialogue||v.g3.scenes.current?'conversation':'narrative'):({인물:'character',인연:'relationship',무학:'martial',천하:'world',기록:'chronicle',시스템:'system'} as Record<string,string>)[tab];
 const place=content.hubs.find(h=>h.id===v.player.location)!;
 useLayoutEffect(()=>{panel.current?.focus({preventScroll:true});window.scrollTo(0,0);panel.current?.parentElement?.scrollTo(0,0)},[tab]);
 useLayoutEffect(()=>{if(tab==='강호'&&!v.combat?.active){panel.current?.focus({preventScroll:true});window.scrollTo(0,0);panel.current?.parentElement?.scrollTo(0,0)}},[v.revision,tab,v.combat?.active]);
 return <div className={'game-shell command-board mode-'+mode+(v.story.mode!=='entry'?' narrative-v4':'')}>
 <a className="skip-link" href="#workspace">현재 화면으로 건너뛰기</a>
 <div className="mobile-tools"><button onClick={()=>menu.current?.showModal()}>☰　메뉴</button><button onClick={()=>news.current?.showModal()}>{place.name} · 주변 소식</button></div>
 <div className="status-bar" aria-label="현재 인물과 세계"><button className="status-identity" onClick={self}><strong>{v.player.name}</strong><span>{v.player.age}세 · {rank(v.player.realm)}</span></button><div className="status-resources"><label>체력 <strong>{v.player.hp}/100</strong><meter min={0} max={100} value={v.player.hp}/></label><label>내공 <strong>{v.player.qi}/{v.player.maxQi}</strong><meter min={0} max={Math.max(1,v.player.maxQi)} value={v.player.qi}/></label><span>은량 <strong>{money(v.player.money)}</strong></span></div><span className="status-place">{place.name} · {moment(v.now)}</span>{v.character?.mode==='iron'&&<span className="quiet">철인</span>}{v.story.mode!=='entry'&&tab!=='강호'&&!v.dialogue&&!v.g3.scenes.current&&!v.combat?.active&&<button onClick={()=>navigate('강호')}>현재 이야기로 돌아가기</button>}{v.g3.scenes.current&&!v.combat?.active&&<button onClick={()=>navigate('강호')}>대화로 돌아가기 · {v.g3.scenes.current.title}</button>}{v.activity&&<button onClick={()=>navigate('강호')}>{v.activity.action?'활동 일정':'수련 일정'} · {duration(v.activity.remaining)} 남음</button>}{v.combat?.active&&<button onClick={()=>navigate('강호')}>공방으로 돌아가기 · {v.combat.round}합</button>}{v.dialogue&&!v.combat?.active&&<button onClick={()=>navigate('강호')}>대화로 돌아가기 · {v.dialogue.speaker}</button>}</div>
 <dialog ref={menu} aria-label="주요 메뉴" className="menu-dialog"><button autoFocus onClick={()=>menu.current?.close()}>메뉴 닫기</button><Profile v={v}/><Navigation tab={tab} go={navigate}/></dialog>
 <dialog ref={news} aria-label="주변 소식" className="menu-dialog"><button autoFocus onClick={()=>news.current?.close()}>소식 닫기</button>{world??<p>강호 화면에서 현재 장소의 사람과 소식을 확인할 수 있습니다.</p>}</dialog>
 <div className={'layout workspace-layout'+(mode==='narrative'?' with-context':'')}><aside className="sidebar" aria-label="작업 공간 탐색"><Navigation tab={tab} go={navigate}/></aside><main id="workspace" className="reader" ref={panel} tabIndex={-1}><div className="breadcrumb">사천 <span>/</span> {place.name} <span>/</span> {tab}</div><JourneyDashboard v={v} go={navigate} compact={tab!=='강호'}/>{children}<ActionJournal key={tab+v.revision} v={v} go={navigate}/></main>{mode==='narrative'&&<aside className="world">{world}</aside>}</div>
 <nav className="mobile-navigation" aria-label="빠른 탐색">{(['강호','인연','무학'] as Tab[]).map(t=><button key={t} aria-label={t+' 화면'} aria-current={tab===t?'page':undefined} onClick={()=>navigate(t)}>{t}</button>)}<button aria-label="전체 메뉴 열기" onClick={()=>menu.current?.showModal()}>전체</button></nav>
 </div>;
}
