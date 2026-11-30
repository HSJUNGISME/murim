import {useState} from 'react';
import {folioPages,type FolioProject} from '../engine/folio';
import {Artwork} from './Artwork';
import {Action,type View,type Act} from './shared';
const names={place:'풍경',person:'인물',item:'물품',technique:'무학'};
const variants:Record<string,string>={'室內':'실내','野營':'야영','孕期肖像':'임신 인물화','平常':'평상시','怒氣':'분노','困惑':'당황','微笑':'미소','冷笑':'냉소','愁色':'근심','靜坐':'정좌','疑惑':'의문','輕蔑':'멸시','失意':'실의','振奮':'분발','警戒':'경계','震怒':'격노','喜悅':'기쁨','笑聲':'웃음','柔情':'다정함','羞澀':'수줍음','悲泣':'슬픔','對峙':'대치','日景':'낮','夜景':'밤','原形':'온전한 형태','損傷':'손상된 형태','墨勢':'붓의 흐름','輿圖':'지도','肖像':'초상','風景':'풍경'};
export function FolioWorkspace({v,act,project}:{v:View;act:Act;project:FolioProject}){
 const [category,setCategory]=useState('place'),[search,setSearch]=useState(''),[offset,setOffset]=useState(0),[selected,select]=useState(''),[npc,setNpc]=useState('');
 const book=project(selected,npc),rows=folioPages.filter(p=>p.category===category&&(!search||[p.sourceKey,p.subject,variants[p.variant]??p.variant,p.id].some(t=>t.toLowerCase().includes(search.toLowerCase())))),shown=rows.slice(offset,offset+30);
 const page=book.page,art=page?{id:'folio_'+page.id,type:'scene' as const,path:page.path,alt:page.title+' · '+(variants[page.variant]??page.variant),version:'1',status:'REVIEW' as const,usage:'enabled' as const,source:'사용자 제공 Risu 무협 이미지 묶음',creator:'개별 제작자 메타데이터 미제공',license:'사용자 확인: MURIM 사용 및 Public GitHub 재배포 허용',rightsRecord:'ASSET_REGISTRY.md#risu-folio',conditions:{alive:true,present:true}}:null;
 return <section className="folio-workspace" aria-label="강호 견문첩"><h2>강호 견문첩</h2><p>소문과 상상이 뒤섞인 화첩입니다. 모양과 쓰임을 읽고 눈앞의 사람과 문답을 나누며, 직접 겪은 강호의 일과 나누어 기록합니다.</p>
 {!book.owned?<Action q={book.acquire} act={act}/>:<>
 {book.result&&<section aria-label="마지막 견문 기록" aria-live="polite">{book.result.split('\n').map((line,i)=><p key={i}>{line}</p>)}</section>}
 <p className="quiet">전체 {book.count}장 · 독해 {book.noted}장. 그림을 펼치거나 분류를 고르는 데 시간과 주사위를 쓰지 않습니다.</p>
 <div className="subnav" role="group" aria-label="견문 분야">{Object.entries(names).map(([id,name])=><button key={id} aria-pressed={category===id} onClick={()=>{setCategory(id);setOffset(0);select('')}}>{name}</button>)}</div>
 <label>도판 찾기<input aria-label="도판 찾기" value={search} onChange={e=>{setSearch(e.target.value);setOffset(0)}} placeholder="원본 이름, 표정, 도판 번호"/></label>
 <div className="folio-layout"><div className="folio-list"><p>{rows.length}장 중 {rows.length?offset+1:0}–{Math.min(rows.length,offset+30)}</p>{shown.map(p=><button key={p.id} className="pick-line" aria-pressed={selected===p.id} onClick={()=>select(p.id)}>{names[p.category]} {p.id.replace('dlc_','강호-').replace('card_','별책-')}<small>{variants[p.variant]??p.variant}</small></button>)}<div className="switcher"><button disabled={offset===0} onClick={()=>setOffset(Math.max(0,offset-30))}>이전 도판</button><button disabled={offset+30>=rows.length} onClick={()=>setOffset(offset+30)}>다음 도판</button></div></div>
 <div className="folio-page">{page?<><h3>{page.title}</h3><Artwork key={page.id} art={art} variant="scene" priority/><p>{variants[page.variant]??page.variant}의 표현을 살펴봅니다.</p><details><summary>도판 출처</summary><p>{page.sourceKey} · {page.id}</p><p>원본 비율/형식 유지 · 출처와 권리는 ASSET_REGISTRY에 기록되어 있습니다.</p></details>{book.note&&<p className="quiet">이미 독해 기록을 남겼습니다. 같은 도판의 보상/판정을 반복하지 않습니다.</p>}<Action q={book.observe} act={act}/><Action q={book.compare} act={act}/><label>함께 볼 사람<select value={npc} onChange={e=>setNpc(e.target.value)}><option value="">현장의 인물을 고른다</option>{v.people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><Action q={book.discuss} act={act}/></>:<p>도판을 골라 펼쳐 보세요. 선택한 한 장만 불러옵니다.</p>}</div></div>
 <section aria-label="견문 과제"><h3>독해에서 이어지는 일</h3>{book.missions.map(t=><article key={t.id}><h4>{t.title}</h4><p>{t.text}</p><p>서로 다른 대상 {Math.min(3,t.progress)}/3</p><Action q={t.offer} act={act}/></article>)}</section>
 </>}
 </section>;
}
