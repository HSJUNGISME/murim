import retiredRaw from '../data/folio_retired.json';
import rawBindings from '../../artwork/packs/risu/live-bindings.json';
import {z} from 'zod';
import raw from '../data/folio_pages.json';
import written from '../data/folio_commissions.json';
import type {State,Command} from './game';
import {quote,type Offer} from './actions';
import {controlled,personal} from './control';
import {characterById,travelling} from './people';
import {recordWorldFact,learnFact,informPlayer,getTrust,changeTrust} from './effects';
import {classify,roll} from './checks';
import {checkAttribute} from './characterPotential';
const category=z.enum(['place','person','item','technique']);
export const folioPages=z.array(z.object({id:z.string().regex(/^(dlc|card)_\d{5}$/),path:z.string().regex(/^\/art\/folio\/[0-9a-f]{64}\.(webp|png|avif)$/),category,subject:z.string(),variant:z.string(),sourceKey:z.string()}).strict()).parse(raw);
const pages=new Map(folioPages.map(p=>[p.id,p]));
const retired=z.array(z.object({id:z.string(),subject:z.string(),category}).strict()).parse(retiredRaw);
const historicalPages=new Map([...retired,...folioPages].map(p=>[p.id,p]));
export const folioCommissions=z.array(z.object({id:category,title:z.string(),text:z.string(),ending:z.string()}).strict()).parse(written);
const names={place:'풍경',person:'인물',item:'물품',technique:'무학'};
export const folioTitle=(p:typeof folioPages[number])=>names[p.category]+' 도판 '+p.id.replace('dlc_','강호-').replace('card_','별책-');
function emit(s:State,text:string,kind:string,causes:string[],npc?:string,check?:State['facts'][number]['check'],outcome?:State['facts'][number]['outcome']){const f=recordWorldFact(s,{kind,text,actorIds:[s.playerCharacterId,...(npc?[npc]:[])],causeIds:causes,...(check?{check,outcome}:{})});learnFact(s,s.playerCharacterId,f.id,text);informPlayer(s,f.id,text);if(npc)learnFact(s,npc,f.id,text);personal(s).lastResult=text;return f.id}
export function folioOffer(s:State,target?:string):Offer{
 const p=controlled(s),book=s.folios[p.id],parts=(target??'').split(':'),page=pages.get(parts[1]),q:Offer={action:'folio',target,label:'견문첩을 읽는다',minutes:30,fee:0,reason:'',detail:'그림에 관한 독해 경험이다. 실제 방문·인물의 비밀·무공 습득을 만들지 않는다.'};
 if(!p.alive||p.hp<=0||p.age<13)q.reason='지금은 견문첩의 일을 맡을 수 없습니다.';
 if(target==='acquire'){q.label='서화방의 견문첩을 구한다';q.minutes=60;q.fee=100;q.detail='성도 서화방의 도판 묶음 · 1량 · 실제 세계의 사실과 별도로 읽는다.';if(book)q.reason='이미 이 삶의 견문첩이 있습니다.';else if(p.location!=='chengdu')q.reason='성도에서 구할 수 있습니다.';else if(p.money<q.fee)q.reason='견문첩 값 1량이 필요합니다.';return q}
 if(!book){q.reason='먼저 성도 서화방에서 견문첩을 구해야 합니다.';return q}
 if(parts[0]==='report'){
  const task=folioCommissions.find(t=>t.id===parts[1]);q.label=task?task.title+' · 기록을 정리한다':'견문을 정리한다';
  if(!task||new Set(book.notes.filter(n=>historicalPages.get(n.page)?.category===task.id&&(!n.outcome||!['failure','critical_failure'].includes(n.outcome))).map(n=>n.subject)).size<3)q.reason='서로 다른 대상 세 종류의 독해가 필요합니다.';
  if(book.reports.some(r=>r.category===parts[1]))q.reason='이미 정리한 견문입니다.';return q;
 }
 if(!page){q.reason='등록된 도판을 선택하세요.';return q}
 if(parts[0]==='observe'||parts[0]==='compare'){
  q.label=parts[0]==='observe'?'형태와 흔적을 관찰한다':'구도와 쓰임을 대조한다';q.minutes=parts[0]==='observe'?15:30;
  q.detail=parts[0]==='observe'?'판정 없음 · 도판의 실제 형태를 기록한다. 같은 도판/대상의 보상을 반복하지 않는다.':'D20 + 오성 + 독해 경험, 기준15 · 다섯 결과 · 실패한 도판의 같은 판정을 반복하지 않는다.';
  if(book.notes.some(n=>n.page===page.id))q.reason='이미 기록한 도판입니다. 다른 대상을 살피거나 견문을 정리할 수 있습니다.';return q;
 }
 if(parts[0]==='discuss'){
  const npc=characterById(s,parts[2]);q.label=(npc?.name??'인물')+'과 도판을 이야기한다';q.minutes=60;
  if(!book.notes.some(n=>n.page===page.id))q.reason='먼저 이 도판을 직접 읽어야 합니다.';
  else if(!npc?.alive||npc.hp<=0||npc.id===p.id||npc.location!==p.location||travelling(s,npc.id)||s.autonomy?.schedules[npc.id]?.task)q.reason='지금 함께 도판을 볼 인물이 없습니다.';
  else if(getTrust(s,npc.id,p.id)<25)q.reason='상대가 지금 이 문답을 원하지 않습니다.';
  else if(book.discussions.some(d=>d.npc===npc.id&&d.category===page.category))q.reason='이 인물과 같은 분야의 문답은 이미 기록했습니다.';return q;
 }
 q.reason='지원하지 않는 견문 행동입니다.';return q;
}
export function performFolio(s:State,cmd:Command){const q=folioOffer(s,cmd.target);if(q.reason)return q.reason;const p=controlled(s),parts=cmd.target!.split(':'),book=s.folios[p.id];
 if(cmd.target==='acquire'){p.money-=q.fee;const fact=emit(s,'성도 서화방에서 견문첩을 구했다. 그림 속 길과 인물은 도판의 기록이며 내가 직접 겪은 강호와는 구분한다.','folio_acquire',[]);s.folios[p.id]={version:1,purchase:fact,notes:[],reports:[],discussions:[]};return ''}
 if(parts[0]==='report'){const task=folioCommissions.find(t=>t.id===parts[1])!;const causes=book.notes.filter(n=>historicalPages.get(n.page)?.category===task.id).map(n=>n.fact);const fact=emit(s,task.title+'\n'+task.ending,'folio_report',[book.purchase,...causes]);book.reports.push({category:task.id,fact});p.education??={reading:0,trade:0};p.education.reading=Math.min(100,p.education.reading+2);return ''}
 const page=pages.get(parts[1])!,previous=book.notes.find(n=>n.page===page.id);
 if(parts[0]==='discuss'){
  const npc=characterById(s,parts[2])!;const replies:Record<string,string>={han_seok:'“그림에 약장이 있다고 처방까지 적힌 것은 아니지. 모르는 자리는 남겨 두게.”',tang_soyeon:'“그려진 얼굴을 보았다고 그 사람의 뜻까지 알았다고 쓰지는 말아요.”',qing_mu:'“선의 흐름을 읽었느냐. 이제 네 몸으로 확인할 일과 종이에 남길 일을 나누어라.”',jin_mugyeol:'“그림 속 검이 제 검보다 화려하군요. 어느 쪽이 나은지는 이 도판만으로 겨루지 않겠습니다.”',seo_yeon:'“길은 잘 그렸네요. 오늘 그 길의 물살과 나룻삯까지 같다는 보증은 없지만요.”'};
  const fact=emit(s,folioTitle(page)+'를 함께 보았다.\n'+(replies[npc.id]??'“그림에서 확인한 것과 직접 겪은 일은 나누어 이야기합시다.”'),'folio_discuss',[book.purchase,previous!.fact],npc.id);book.discussions.push({category:page.category,npc:npc.id,fact});changeTrust(s,npc.id,1,p.id);return '';
 }
 const check=parts[0]==='compare'?{die:roll(s),modifier:checkAttribute(s,p,'insight')+Math.floor((p.education?.reading??0)/20),dc:15}:undefined,outcome=check?classify(check.die+check.modifier-check.dc):undefined;
 const success=!outcome||!['failure','critical_failure'].includes(outcome),novel=!book.notes.some(n=>n.subject===page.subject&&(!n.outcome||!['failure','critical_failure'].includes(n.outcome)));
 const labels={critical_success:'대성공',success:'성공',partial:'부분 성공',failure:'실패',critical_failure:'대실패'};
 const observation=page.category==='place'?(page.variant==='夜景'?'빛이 닿는 자리와 가려진 길의 경계를 살폈다.':'그림 속 길과 건물의 배치를 나누어 기록했다. 직접 가 보아야 알 수 있는 사정은 여백으로 남겼다.'):page.category==='item'?(page.variant==='損傷'?'남은 형태와 끊어진 흔적을 비교했다. 누가 언제 망가뜨렸는지는 이 그림만으로 적지 않았다.':'물건의 형태와 쓰임을 구분해 기록했다. 그림에 있는 비급이나 물건을 손에 넣은 것은 아니다.'):page.category==='technique'?'응축된 선과 흩어지는 흐름을 비교했다. 붓의 움직임을 읽은 일은 실제 전수와 수련의 자리를 대신하지 않는다.':page.variant==='孕期肖像'?'인물화에 보이는 복식과 외형을 관찰했다. 도판의 모습을 현재 만나는 인물의 건강이나 생애로 옮겨 적지는 않았다.':'눈매와 자세가 드러내는 표현을 살폈다. 그림 밖 인물의 속마음과 지금의 행방은 알 수 없는 채로 남았다.';
 const result=success?(outcome==='partial'?'대조하지 못한 부분은 비워 두고 눈에 보이는 흔적만 기록했다. ':outcome==='critical_success'?'다른 도판과 구분할 지점까지 찾아 적었다. ':'')+observation:'도판을 충분히 읽지 못했다. 같은 조건의 판정을 되풀이하지 않고 다른 그림이나 눈앞의 사람과 나눌 문답을 남겼다.';
 const text=folioTitle(page)+' · '+(check?'D20 '+check.die+' + 공개 보정 '+check.modifier+' / 기준15 · '+labels[outcome!]+'\n':'')+result;
 const fact=emit(s,text,'folio_study',[book.purchase],undefined,check,outcome);book.notes.push({page:page.id,subject:page.subject,fact,at:s.now,approach:parts[0] as 'observe'|'compare',...(outcome?{outcome}:{})});
 if(success&&novel){p.education??={reading:0,trade:0};p.education.reading=Math.min(100,p.education.reading+1)}return '';
}
export function folioError(s:State){const facts=new Map(s.facts.map(f=>[f.id,f]));for(const [id,b] of Object.entries(s.folios)){
 if(!characterById(s,id)||facts.get(b.purchase)?.kind!=='folio_acquire'||!facts.get(b.purchase)?.actorIds?.includes(id)||new Set(b.notes.map(n=>n.page)).size!==b.notes.length||new Set(b.reports.map(r=>r.category)).size!==b.reports.length||new Set(b.discussions.map(d=>d.npc+':'+d.category)).size!==b.discussions.length)return '견문첩 인물/소유 참조 오류';
 if(b.notes.some(n=>!historicalPages.has(n.page)||historicalPages.get(n.page)!.subject!==n.subject||n.at>s.now||facts.get(n.fact)?.kind!=='folio_study'||!facts.get(n.fact)?.actorIds?.includes(id))||b.reports.some(r=>facts.get(r.fact)?.kind!=='folio_report'||!facts.get(r.fact)?.actorIds?.includes(id))||b.discussions.some(d=>!characterById(s,d.npc)||facts.get(d.fact)?.kind!=='folio_discuss'||!facts.get(d.fact)?.actorIds?.includes(id)))return '견문첩 기록 참조 오류';
 }return ''}
export function selectFolio(s:State,id?:string,npc?:string){const offer=(target:string)=>quote(s,s.playerCharacterId,'folio',target),b=s.folios[s.playerCharacterId],page=pages.get(id??'');return {result:b?s.facts.find(f=>f.kind.startsWith('folio_')&&f.actorIds?.includes(s.playerCharacterId)&&f.text===personal(s).lastResult)?.text??'':'',owned:!!b,count:folioPages.length,noted:b?.notes.length??0,acquire:offer('acquire'),page:page?{...page,title:folioTitle(page)}:null,observe:offer('observe:'+id),compare:offer('compare:'+id),discuss:offer('discuss:'+id+':'+npc),note:b?.notes.find(n=>n.page===id),missions:folioCommissions.map(t=>({...t,progress:new Set(b?.notes.filter(n=>historicalPages.get(n.page)?.category===t.id&&(!n.outcome||!['failure','critical_failure'].includes(n.outcome))).map(n=>n.subject)).size,offer:offer('report:'+t.id)}))}}
export type FolioProject=(id?:string,npc?:string)=>ReturnType<typeof selectFolio>;

const liveBindings=z.array(z.object({kind:z.enum(['rest','explore','train','work','encounter']),eventId:z.string().optional(),hub:z.enum(['chengdu','qingcheng','tang']).nullable(),profession:z.string().optional(),key:z.string(),label:z.string()}).strict()).parse(rawBindings);
const bySourceKey=new Map(folioPages.filter(p=>p.id.startsWith('dlc_')).map(p=>[p.sourceKey,p]));
export function folioActivityArtwork(s:State,factId?:string){
 if(!factId||!controlled(s).alive)return null;
 const p=controlled(s),instance=[...s.eventSystem.encounters.instances,...s.eventSystem.encounters.episodes].find(i=>i.id===factId);
 const fact=s.facts.find(f=>f.id===factId&&f.actorIds?.includes(s.playerCharacterId)&&personal(s).claims.some(c=>c.factId===f.id));
 if(instance&&(instance.status!=='active'||instance.location!==p.location||!personal(s).claims.some(c=>c.factId===instance.sign)||Object.values(instance.bindings).some(id=>{const n=characterById(s,id);return !n?.alive||n.hp<=0||n.location!==p.location||travelling(s,id)||!!s.autonomy?.schedules[id]?.task})))return null;
 const rule=liveBindings.find(r=>(instance?r.kind==='encounter'&&r.eventId===instance.template:r.kind===fact?.kind)&&(!r.hub||r.hub===p.location)&&(!r.profession||p.profession.includes(r.profession)));if(!rule)return null;
 const hour=Math.floor(s.now%1440/60),page=bySourceKey.get(rule.key+(hour<6||hour>=18?'_night':''));if(!page)return null;
 return {id:'folio_'+page.id,type:'scene' as const,path:page.path,alt:rule.label,version:'1',status:'REVIEW' as const,usage:'enabled' as const,source:'사용자 제공 무림 속으로 DLC 통팩 / '+page.sourceKey,creator:'개별 제작자 미제공',license:'사용자 확인: MURIM 사용·Public GitHub 재배포 허용',rightsRecord:'ASSET_REGISTRY.md#risu-folio',conditions:{alive:true,present:true}};
}
