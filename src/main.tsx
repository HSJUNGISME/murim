import React, {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createGame,dispatch,selectPlayerView,type State} from './engine/game';
import * as storage from './storage/save';
import {NewGame,type Draft} from './ui/NewGame';
import {Play} from './ui/Play';
import './ui/style.css';

function App(){
 const world=useRef<State|null>(null),savedRevision=useRef<number|null>(null),busy=useRef(false),counter=useRef(0);
 const [view,setView]=useState<ReturnType<typeof selectPlayerView>|null>(null),
 [session,setSession]=useState(0),[status,setStatus]=useState(''),[available,setAvailable]=useState(false),
 [ready,setReady]=useState(false),[theme,setTheme]=useState<'dark'|'light'>('dark');
 useEffect(()=>{storage.load().then(x=>setAvailable(!!x)).catch(()=>setStatus('저장 데이터를 읽지 못했습니다. 저장 화면에서 복구를 시도하세요.')).finally(()=>setReady(true))},[]);
 const show=(s:State)=>{world.current=s;setView(selectPlayerView(s))};
 async function persist(s:State,replace=false){try{setStatus('저장 중…');await storage.save(s,'auto',savedRevision.current,replace);savedRevision.current=s.revision;setAvailable(true);setStatus('자동 저장됨')}catch(e){setStatus(`저장 실패: ${e instanceof Error?e.message:String(e)} 파일로 내보내기를 권합니다.`)}}
 async function start({seed,scenario,name,age,insight,sex}:Draft){if(available&&!window.confirm('새 생애를 시작하면 자동 저장이 교체됩니다. 기존 기록을 내보냈나요?'))return;const s=createGame(seed,scenario,name,age,insight,sex);show(s);setSession(n=>n+1);await persist(s,true)}
 async function resume(){try{const e=await storage.load();if(!e)throw Error('저장된 생애가 없습니다.');savedRevision.current=e.state.revision;show(e.state);setSession(n=>n+1);setStatus('자동 저장을 불러왔습니다.')}catch(e){setStatus(`불러오기 실패: ${e instanceof Error?e.message:String(e)}`)}}
 async function act(action:string,target?:string,amount?:number){if(!world.current||busy.current)return;busy.current=true;const result=dispatch(world.current,{id:`cmd-${world.current.revision}-${++counter.current}`,expectedRevision:world.current.revision,action,target,amount});if(!result.ok)setStatus(result.error);else{show(result.state);await persist(result.state)}busy.current=false}
 async function manualSave(){if(!world.current)return;try{const previous=await storage.load('manual');if(previous&&!window.confirm('수동 저장을 현재 생애로 교체할까요?'))return;await storage.save(world.current,'manual',previous?.state.revision??null,false,previous?.worldId);setStatus('수동 저장됨')}catch(e){setStatus(`수동 저장 실패: ${e instanceof Error?e.message:String(e)}`)}}
 async function manualLoad(){try{const slot=await storage.load('manual');if(!slot)throw Error('수동 저장이 없습니다.');if(!window.confirm('수동 저장을 불러와 자동 저장을 교체할까요?'))return;await storage.save(slot.state,'auto',null,true);savedRevision.current=slot.state.revision;show(slot.state);setStatus('수동 저장을 불러왔습니다.');setSession(n=>n+1)}catch(e){setStatus(`수동 불러오기 실패: ${e instanceof Error?e.message:String(e)}`)}}
 async function recover(){try{const b=await storage.backup();if(!b)throw Error('이전 백업이 없습니다.');if(!window.confirm('직전 백업으로 현재 자동 저장을 교체할까요?'))return;show(b.state);await persist(b.state,true);setSession(n=>n+1)}catch(e){setStatus(`복구 실패: ${e instanceof Error?e.message:String(e)}`)}}
 async function importSave(file:File){try{const s=await storage.importFile(file);if(!window.confirm('가져온 기록으로 자동 저장을 교체할까요?'))return;await storage.save(s,'auto',null,true);savedRevision.current=s.revision;show(s);setAvailable(true);setStatus('파일을 검증하고 가져왔습니다.');setSession(n=>n+1)}catch(e){setStatus(`가져오기 실패: ${e instanceof Error?e.message:String(e)}. 기존 저장은 보존되었습니다.`)}}
 const controls=<><h1>저장과 복원</h1><p>행동 후 이 브라우저에 자동 저장합니다. 파일로 내보내면 다른 기기에서 이어갈 수 있습니다.</p>
 <section><h2>브라우저 저장</h2><div className="storage-actions"><button disabled={!world.current} onClick={manualSave}>수동 저장하기</button><button onClick={manualLoad}>수동 저장 불러오기</button><button onClick={recover}>직전 백업 복구</button></div></section>
 <section><h2>파일 백업</h2><div className="storage-actions"><button disabled={!world.current} onClick={()=>{if(world.current)void storage.exportFile(world.current).catch(e=>setStatus('내보내기 실패: '+String(e)))}}>저장 파일 내보내기</button><label>저장 파일 가져오기<input type="file" accept="application/json,.json,.gz,application/gzip" onChange={e=>{const f=e.target.files?.[0];if(f)void importSave(f);e.target.value=''}}/></label></div></section>{view&&<section><h2>생애 선택</h2><button onClick={()=>setView(null)}>새로운 생애 살펴보기</button><p className="quiet">현재 자동 저장은 새 생애를 실제 시작하기 전까지 유지됩니다.</p></section>}</>;
 return <div className={'app '+theme}><header className="masthead"><div className="brand"><span>武林</span><b>무림</b></div><div className="mast-end"><small role="status">{status}</small><button aria-label={theme==='dark'?'밝은 테마로 전환':'어두운 테마로 전환'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?'밝게':'어둡게'}</button></div></header>
 {view?<Play key={session} v={view} act={act} save={controls}/>:ready?<NewGame available={available} resume={resume} start={start} manage={controls}/>:<main>저장 확인 중…</main>}</div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
