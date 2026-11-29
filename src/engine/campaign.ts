import {characterById} from './people';
import {controlled,personal} from './control';
import type {State,Command} from './game';
import {campaignContent as data,type CampaignChoice} from './campaignContent';
import {campaignSchema} from './campaignSchema';
import {quote,performAction,type Offer} from './actions';
import {beginStory,bindRoles,roleRule,invitations} from './correspondence';
import {travelling} from './people';
import {recordWorldFact,informPlayer,learnFact,getTrust,transferAsset} from './effects';

const who=(s:State,id:string)=>characterById(s,id)!;
export const campaignHere=(s:State,id:string)=>{
 const p=who(s,id);return !!p?.alive&&p.hp>0&&p.location===controlled(s).location&&!travelling(s,id);
};
export function initializeCampaign(s:State){
 if(s.campaign)return;
 s.campaign=campaignSchema.parse({version:1,id:data.id,started:s.now,deadline:s.now+data.duration,
  phase:'open',balanceDue:data.settlementCost,pressure:0,progress:0,focus:null,heard:[],clues:{},attempts:[],receipts:[],declined:false});
 // A local dispute is a fact, not universal knowledge. Qing Mu and Tang Soyeon have not received it.
 const f=recordWorldFact(s,{kind:'campaign_cause',text:'수레축의 손상으로 약재 운송이 지체되어 인수증과 추가 품삯의 정산이 어긋났다.',actorIds:['han_seok','seo_yeon']});
 for(const id of ['han_seok','seo_yeon'])if(campaignHere(s,id))learnFact(s,id,f.id,f.text);
}
function once(s:State,key:string,apply:()=>void){
 const c=s.campaign!;if(c.receipts.includes(key))return false;
 apply();c.receipts.push(key);return true;
}
function emit(s:State,key:string,text:string,actors:string[],known:boolean,causes:string[]=[],outcome?:State['facts'][number]['outcome']){
 let factId='';
 once(s,key,()=>{
  const f=recordWorldFact(s,{kind:'campaign_'+key,text,actorIds:actors,causeIds:causes,outcome});factId=f.id;
  for(const id of actors)learnFact(s,id,f.id,text);
  if(known)informPlayer(s,f.id,text);
 });
 return factId;
}
export function canInquire(s:State){
 const id=s.campaign?.resultFact;
 return !!id&&['han_seok','seo_yeon'].some(person=>campaignHere(s,person)&&s.eventSystem.knowledge.some(k=>k.owner===person&&k.factId===id));
}
const knows=(s:State,id?:string)=>!!id&&personal(s).claims.some(c=>c.factId===id);
export const campaignResultKnown=(s:State)=>knows(s,s.campaign?.resultFact);
export function parcelReady(s:State){
 return bindRoles(s,[roleRule.parse({name:'author',person:'han_seok',minHerbs:1}),roleRule.parse({name:'reader',person:'seo_yeon',atRole:'author'}),roleRule.parse({name:'closer',person:'player'})])!==null;
}
export function campaignOffer(s:State,id?:string):Offer{
 const choice=data.choices.find(c=>c.id===id);
 const q:Offer={action:'campaign',target:id,label:choice?.label??'',minutes:choice?.minutes??0,fee:choice?.cost??0,reason:'',detail:''};
 if(!choice){q.reason='알 수 없는 장면 선택입니다.';return q}
 const c=s.campaign;
 q.detail=[choice.intent,choice.approach,choice.risk,choice.effect].filter(Boolean).join(' · ');
 if(s.playerCharacterId!=='player')q.reason='이전 인물이 참여한 사천의 사건입니다.';
 else if(!controlled(s).alive||controlled(s).hp<=0||personal(s).activity)q.reason='지금은 장면에 참여할 수 없습니다.';
 else if(choice.kind==='leave')q.reason=c?'':'현재 이어가는 장면이 없습니다.';
 else if(choice.kind==='discover')q.reason=controlled(s).location!=='chengdu'?'성도의 현장에서 살필 수 있습니다.':c?.clues.origin?'이미 확인한 장부입니다.':!c&&(!campaignHere(s,'han_seok')||!campaignHere(s,'seo_yeon'))?'지금은 현장의 인수 당사자를 확인할 수 없습니다.':'';
 else if(!c||!c.clues.origin&&!(campaignResultKnown(s)&&['review','report','continue'].includes(choice.kind)))q.reason='먼저 현장의 사정을 확인하세요.';
 else if(choice.requestOpen&&s.request!=='open')q.reason='현재 진행 중인 부탁이 아닙니다.';
 else if(choice.knownKind&&!personal(s).claims.some(cl=>s.facts.some(f=>f.id===cl.factId&&f.kind===choice.knownKind)))q.reason='아직 전해 듣지 못한 부탁입니다.';
 else if(choice.requires.some(id=>!c.heard.includes(id)))q.reason='아직 듣지 못한 증언이 있습니다.';
 else if(choice.person&&!campaignHere(s,choice.person))q.reason='이곳에서 대화할 수 있는 상대가 아닙니다.';
 else if(['dialogue','plan','resolve','decline'].includes(choice.kind)&&(c.phase!=='open'||s.now>=c.deadline))q.reason='이 인수 건은 더는 앞서의 조건으로 진행되지 않습니다.';
 else if(choice.kind==='dialogue'&&c.heard.includes(choice.node!))q.reason='이미 들은 이야기는 기록에서 다시 읽을 수 있습니다.';
 else if(choice.kind==='decline'&&c.declined)q.reason='이미 이번 일을 맡지 않겠다고 밝혔습니다.';
 else if(choice.kind==='plan'&&c.focus==='approach')q.reason='현재 접근 방식을 정하고 있습니다.';
 else if(choice.kind==='resolve'){
  if(c.attempts.includes(choice.method!))q.reason='같은 접근을 반복하지 않고 다른 방법을 선택하세요.';
  else if(!parcelReady(s))q.reason='지금은 당사자와 발송 물량을 확인할 수 없습니다.';
  else if(choice.method==='mediate'&&s.npcs.han_seok.money<data.settlementCost)q.reason='약방이 정산할 은량을 마련해야 합니다.';
  else if(choice.method==='supply'&&controlled(s).herbs<1)q.reason='분담할 약초 한 묶음이 필요합니다.';
  else if(choice.method==='pledge'&&controlled(s).money<choice.cost)q.reason='담보할 품삯 1량이 필요합니다.';
  if(!q.reason&&choice.action){const base=quote(s,'player',choice.action,choice.person);q.reason=base.reason;}
 }else if(choice.kind==='wait'&&!c.runId)q.reason='발송한 약재가 없습니다.';
 else if(choice.kind==='inquire'&&!canInquire(s))q.reason='이곳에 인수 결과를 확인해 줄 당사자가 없습니다.';
 else if(choice.kind==='review'&&!campaignResultKnown(s))q.reason='아직 결과를 직접 확인하거나 전해 듣지 못했습니다.';
 else if(choice.kind==='report'){
  if(!campaignResultKnown(s)||c.phase!=='settled')q.reason='확인한 인수 결과가 필요합니다.';
  else if(c.reportId)q.reason='인수 내역은 이미 발송했습니다.';
  else if(!s.npcs.qing_mu.alive||s.npcs.qing_mu.hp<=0||travelling(s,'qing_mu'))q.reason='청무에게 지금 연락을 보낼 수 없습니다.';
 }else if(choice.kind==='continue'&&!invitations(s).length)q.reason='지금 현장에서 이어갈 다른 사연이 없습니다.';
 return q;
}
function visit(s:State,nodeId:string,clue?:string,focus=true){
 const c=s.campaign!,node=data.nodes.find(n=>n.id===nodeId)!;
 if(!c.heard.includes(nodeId)){
  const actors=['player',...(node.person?[node.person]:[])];
  const id=emit(s,'dialogue_'+nodeId,node.text,actors,true,Object.values(c.clues));
  c.heard.push(nodeId);if(clue)c.clues[clue]=id;
 }
 if(focus)c.focus=nodeId;
}
function discover(s:State,focus=true){
 initializeCampaign(s);const c=s.campaign!;
 if(!c.clues.origin){
  const node=data.nodes.find(n=>n.id==='sign')!;
  const text=c.phase==='open'?node.text:'성도의 운송 장부에는 약재 인수가 늦어졌던 흔적이 남아 있다. 이미 지난 일을 지금 맡겠다고 약속할 수는 없다.';
  c.clues.origin=emit(s,'discovery',text,['player'],true);c.heard.push('sign');
 }
 if(focus)c.focus='sign';
 if(c.resultFact&&controlled(s).location==='chengdu'&&(campaignHere(s,'han_seok')||campaignHere(s,'seo_yeon'))){
  const f=s.facts.find(f=>f.id===c.resultFact)!;informPlayer(s,f.id,f.text,'현장에서 확인한 장부');
 }
}
export function observeCampaignDialogue(s:State,target:string){
 const c=s.campaign;
 if(s.playerCharacterId!=='player'||!c||c.phase!=='open'||!['han_seok','seo_yeon'].includes(target)||!campaignHere(s,target))return;
 if(c.declined&&s.story&&s.story.phase!=='prologue')return;
 c.declined=false;discover(s,false);
 const first=target==='han_seok'?'han':'seo',second=first+'_detail';
 if(!c.heard.includes(first))visit(s,first,undefined,false);
 else if(!c.heard.includes(second))visit(s,second,first==='han'?'invoice':'wages',false);
}
export function observeCampaignAction(s:State,cmd:Command){
 const c=s.campaign;if(!c||cmd.actorId&&cmd.actorId!=='player')return;
 if(cmd.action!=='campaign'&&c.focus)c.focus=null;
}
function resolve(s:State,choice:CampaignChoice,cmd:Command){
 const c=s.campaign!;c.attempts.push(choice.method!);
 if(getTrust(s,'han_seok','player')<12||getTrust(s,'seo_yeon','player')<12){
  c.outcome='refused';emit(s,'refused_'+choice.method,data.outcomes.refused,['player',choice.person!],true,Object.values(c.clues));c.focus='setback';return;
 }
 let outcome:State['facts'][number]['outcome']='success';
 if(choice.action){
  const error=performAction(s,{...cmd,action:choice.action,target:choice.person},{scheduled:true,preserveCheck:true});
  if(error)throw Error(error);
  if(choice.method==='mediate')outcome=s.facts.at(-1)!.outcome!;
 }else transferAsset(s,'player','seo_yeon','money',choice.cost);
 c.outcome=outcome;
 if(choice.method==='mediate'&&['critical_success','success'].includes(outcome))once(s,'settle_cost',()=>transferAsset(s,'han_seok','seo_yeon','money',data.settlementCost));
 if(choice.method!=='mediate'||['critical_success','success'].includes(outcome))c.balanceDue=0;
 const cause=s.facts.at(-1)?.id;
 const approachFact=emit(s,'approach_'+choice.method,data.outcomes[choice.method==='mediate'?outcome:choice.method!],['player','han_seok','seo_yeon'],true,cause?[cause]:[],outcome);
 if(outcome==='failure'||outcome==='critical_failure'){c.focus='setback';return}
 if(!beginStory(s,'road_parcel',{initiator:'han_seok',context:'campaign',expiresBy:c.deadline,causes:[approachFact]}))throw Error('인수 조건이 바뀌어 발송하지 못했습니다.');
 const sent=s.eventSystem.runs.at(-1)!;
 personal(s).lastResult=data.outcomes[choice.method==='mediate'?outcome:choice.method!]+'\n\n'+s.facts.find(f=>f.id===sent.messages[0].factId)!.text;
 c.runId=sent.id;c.phase='shipping';c.method=choice.method;c.progress=outcome==='partial'?1:2;c.focus='waiting';
}
export function performCampaign(s:State,cmd:Command){
 const q=campaignOffer(s,cmd.target);if(q.reason)return q.reason;
 const choice=data.choices.find(c=>c.id===cmd.target)!;
 if(choice.kind==='discover'){discover(s);return ''}
 const c=s.campaign!;
 switch(choice.kind){
  case 'dialogue':c.declined=false;visit(s,choice.node!,choice.clue==='origin'?undefined:choice.clue);break;
  case 'plan':c.focus='approach';visit(s,'approach');break;
  case 'resolve':resolve(s,choice,cmd);break;
  case 'leave':c.focus=null;c.dismissed=campaignResultKnown(s);break;
  case 'decline':
   emit(s,'declined','당장의 운송을 맡지 않겠다고 밝혔다. 인수 기한은 그대로 흐르고, 그들은 자기 자원으로 판단할 것이다.',['player'],true,Object.values(c.clues));
   c.declined=true;c.focus=null;break;
  case 'wait':break;
  case 'inquire':{
   const f=s.facts.find(f=>f.id===c.resultFact)!;
   informPlayer(s,f.id,f.text,'현장 당사자의 증언');c.focus=c.phase==='settled'?'aftermath':'closed';break;
  }
  case 'review':{const f=s.facts.find(f=>f.id===c.resultFact)!;informPlayer(s,f.id,f.text,'확인한 기록');c.focus=c.phase==='settled'?'aftermath':'closed';break}
  case 'report':
   if(!beginStory(s,'road_report',{initiator:'player',context:'campaign',causes:[c.resultFact!]}))return '청무에게 보낼 서신의 조건이 바뀌었습니다.';
   c.reportId=s.eventSystem.runs.at(-1)!.id;c.focus=null;break;
  case 'continue':{
   const next=invitations(s)[0];if(!beginStory(s,next.id))return '다음 사연의 조건이 바뀌었습니다.';c.focus=null;break;
  }
 }
 return '';
}
export function nextCampaign(s:State){
 const c=s.campaign;if(!c||!['open','shipping'].includes(c.phase))return Infinity;
 return Math.max(s.now,Math.min(c.deadline,...data.warnings.filter((_,i)=>!c.receipts.includes('warning_'+i)).map(t=>c.started+t)));
}
// Runs in the same minute scheduler, before deliveries when a deadline is equal.
export function expireCampaign(s:State,away?:string){
 const c=s.campaign;if(!c||!['open','shipping'].includes(c.phase)||s.now<c.deadline)return;
 const visible=controlled(s).location==='chengdu'&&away!=='player';
 if(c.phase==='shipping'){
  c.phase='fractured';c.resultFact=emit(s,'expired',data.outcomes.expired,['han_seok','seo_yeon'].filter(id=>who(s,id).alive),visible,Object.values(c.clues));return;
 }
 const a=s.npcs.han_seok,b=s.npcs.seo_yeon;
 const eligible=a.alive&&b.alive&&a.hp>0&&b.hp>0&&!travelling(s,a.id)&&!travelling(s,b.id)&&a.location===b.location&&a.herbs>0&&b.money>=50&&getTrust(s,a.id,b.id)>=20&&!!a.profile?.values.includes('협의')&&!!b.profile?.values.includes('가족');
 c.method='independent';c.phase=eligible?'settled':'fractured';c.progress=eligible?3:0;
 if(eligible)c.balanceDue=0;
 if(eligible)once(s,'independent_assets',()=>{transferAsset(s,a.id,b.id,'herbs',1);transferAsset(s,b.id,a.id,'money',50)});
 const local=eligible?a.location==='chengdu':true;
 c.resultFact=emit(s,eligible?'independent':'fractured',data.outcomes[eligible?'independent':'fractured'],eligible?[a.id,b.id]:[],visible&&local,Object.values(c.clues));
 c.focus=null;
}
export function processCampaign(s:State,away?:string){
 const c=s.campaign;if(!c)return;
 const knownBefore=personal(s).claims.length;
 if(c.focus){const node=data.nodes.find(n=>n.id===c.focus);if(node?.person&&!campaignHere(s,node.person))c.focus=null;}
 if(['open','shipping'].includes(c.phase)){
  for(const [i,at] of data.warnings.entries())if(s.now>=c.started+at)emit(s,'warning_'+i,
   i===0?'약재 인수의 빈칸이 사흘째 남았다. 수레 옆에는 기한이 적힌 장부가 다시 펼쳐졌다.':'장부의 인수 기한이 다가온다. 지원이 없으면 당사자들이 자기 비용으로 결정해야 한다.',
   [],controlled(s).location==='chengdu'&&away!=='player',Object.values(c.clues));
  c.pressure=Math.min(2,data.warnings.filter(at=>s.now>=c.started+at).length);
  if(!s.npcs.han_seok.alive||s.npcs.han_seok.hp<=0||!s.npcs.seo_yeon.alive||s.npcs.seo_yeon.hp<=0){
   c.phase='cancelled';c.focus=null;
   c.resultFact=emit(s,'cancelled',data.outcomes.cancelled,[],s.facts.some(f=>f.deaths?.some(id=>['han_seok','seo_yeon'].includes(id))&&personal(s).claims.some(cl=>cl.factId===f.id)),Object.values(c.clues));
  }
 }
 if(c.runId){
  const run=s.eventSystem.runs.find(r=>r.id===c.runId)!;
  if(c.phase==='shipping'&&run.clock>=1){
   c.phase='settled';c.progress=c.outcome==='partial'?2:3;
   c.resultFact=emit(s,'received','약초 한 묶음이 실제로 인수되었다. '+(c.outcome==='partial'?'나머지 품삯과 물량의 갈등은 남았다.':'두 사람이 인수의 첫 약속을 이행했다.'),['seo_yeon'],false,[run.messages[0].factId]);
  }else if(c.phase==='shipping'&&run.status!=='active'){
   c.phase='fractured';c.resultFact=emit(s,'delivery_failed','약재의 인수는 도착 조건을 충족하지 못했다. 물품은 배송 기록에 따라 환원되며 새 수결은 만들지 않는다.',s.npcs.han_seok.alive?['han_seok']:[],false,[run.messages[0].factId]);
  }
  // Only a received reply or a direct view of the receipt reveals the result to the player.
  const receipt=run.messages[0];
  const returned=['failed','expired'].includes(receipt.status)&&campaignHere(s,'han_seok')&&away!=='player'&&s.now===receipt.settledAt;
  const witnessed=receipt.status==='delivered'&&controlled(s).location===receipt.destination&&away!=='player'&&s.now===receipt.at;
  const reply=run.messages[1];
  if(c.resultFact&&(returned||witnessed||reply?.status==='delivered'&&knows(s,reply.factId))&&!knows(s,c.resultFact)){
   const f=s.facts.find(f=>f.id===c.resultFact)!;informPlayer(s,f.id,f.text,returned?'현장 반송 확인':witnessed?'현장 인수 목격':'서연의 인수 답신');
   c.focus=null;
  }
 }
 return personal(s).claims.length>knownBefore;
}
