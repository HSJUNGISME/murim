import {availableHerbs} from './effects';
import {allCharacters,characterById} from './people';
import {controlled,personal} from './control';
import {isDynamicId} from './identity';
import {roleRule} from './castingSchema';
export {roleRule} from './castingSchema';
import {getTrust,changeTrust,changeHerbs,learnFact,recordWorldFact} from './effects';
export {getTrust,changeTrust,changeHerbs,learnFact} from './effects';
import {travelling} from './people';
import { nextRandomWord } from './random';
import { z } from 'zod';
import {personIds} from './characters';
import manuscripts from '../data/correspondence.json';
import type { State } from './game';

const key = z.string().regex(/^[a-z][a-z0-9_]*$/);
const minute = z.number().int().nonnegative();
const hub = z.enum(['chengdu','qingcheng','tang']);
const personId = z.string().refine(id => personIds.has(id)||isDynamicId(id));
export const receiptEffect=z.discriminatedUnion('op',[
  z.object({op:z.literal('remember'),text:z.string().min(1)}),
  z.object({op:z.literal('trust'),delta:z.number().int().min(-100).max(100)}),
  z.object({op:z.literal('tick'),delta:minute.positive()})
]);
type ReceiptEffect=z.infer<typeof receiptEffect>;
const step = z.object({
  from: key, to: key, kind: z.enum(['letter','information','item']),
  delay: minute.positive(), remoteDelay: minute.default(0), text: z.string().min(1), threshold: minute, effects:z.array(receiptEffect)
}).strict();
const manuscript = z.object({
  context:z.enum(['campaign','dialogue','social']).optional(),autonomous:z.boolean().default(false),shareKnownKind:key.optional(),intent:z.literal('aid').optional(),id: key, title: z.string(), invitation: z.string(), duration: minute.positive(),
  roles: z.array(roleRule).min(2), steps: z.array(step).min(1),
  cooldown: minute.positive().optional()
}).strict().superRefine((t, ctx) => {
  const roles = new Set(t.roles.map(r => r.name));
  const previous=new Set<string>();
  for(const r of t.roles){
    if([r.trustToward,r.atRole].some(ref=>ref&&!previous.has(ref)))ctx.addIssue({code:'custom',message:'관계 대상 역할이 먼저 필요합니다.'});
    previous.add(r.name);
  }
  const origin=t.roles.find(r=>r.name===t.steps[0].from);
  if(!t.autonomous&&!origin?.nearby && origin?.person!=='player')ctx.addIssue({code:'custom',message:'현장 사건에는 발신자의 위치 조건이 필요합니다.'});
  if(t.steps[0].threshold!==0)ctx.addIssue({code:'custom',message:'첫 발송은 진행도 0에서 시작합니다.'});
  for(const stage of t.steps){
    const texts=[stage.text,...stage.effects.flatMap(e=>e.op==='remember'?[e.text]:[])];
    for(const text of texts)for(const match of text.matchAll(/\{([^{}]+)\}/g)){
      if(!roles.has(match[1]))ctx.addIssue({code:'custom',message:'원고에 정의되지 않은 역할이 있습니다.'});
    }
  }
  if(t.steps.some((step,i)=>i>0&&step.from!==t.steps[i-1].to))ctx.addIssue({code:'custom',message:'후속 메시지는 직전 수신자가 발송해야 합니다.'});
  if (roles.size !== t.roles.length || t.steps.some(x => !roles.has(x.from) || !roles.has(x.to) || x.from === x.to))
    ctx.addIssue({code:'custom', message:'배역 정의 오류'});
});
export const stories = z.array(manuscript).parse(manuscripts);
if (new Set(stories.map(t=>t.id)).size !== stories.length) throw Error('중복 사건 정의');
type Story = z.infer<typeof manuscript>;
export type Bindings = Record<string,string>;
const person=(s:State,id:string)=>characterById(s,id)!;
const active = (p:State['player']) => p.alive && p.hp > 0;

// Backtrack so a flexible first role cannot take the only eligible second actor.
export function bindRoles(s:State, roles:Story['roles'], offset=0,initiator?:string,forced:Record<string,string>={}): Bindings | null {
  const people = allCharacters(s).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  function bind(index:number, used:Bindings):Bindings|null {
    if (index === roles.length) return used;
    const r=roles[index];
    const candidates=people.filter(p => (!forced[r.name]||p.id===forced[r.name]) && active(p) && (!r.sharedWith||s.facts.some(f=>f.actorIds?.includes(p.id)&&f.actorIds.includes(used[r.sharedWith!])&&(!r.receivedFrom||f.kind==='gift'&&f.actorIds[0]===used[r.receivedFrom]&&f.actorIds[1]===p.id)&&(!r.sharedKind||f.kind===r.sharedKind)&&[p.id,used[r.sharedWith!]].every(id=>id==='player'?s.claims.some(k=>k.factId===f.id):s.eventSystem.knowledge.some(k=>k.owner===id&&k.factId===f.id)))) && (!r.idle||!s.autonomy?.schedules[p.id]?.task) && !travelling(s,p.id) && (!initiator||index>0||p.id===initiator) && (!r.excludePlayer||p.id!==s.playerCharacterId) && (!r.hook||p.profile?.hook===r.hook) && p.hp >= r.minHP && availableHerbs(s,p.id) >= r.minHerbs && (r.maxHerbs===undefined||p.herbs<=r.maxHerbs) &&
      !Object.values(used).includes(p.id) && (!r.person || p.id===(r.person==='player'?s.playerCharacterId:r.person)) &&
      (!r.location || p.location===r.location) && (!r.atRole || p.location===person(s,used[r.atRole]).location) &&
      (!r.remembers || s.memories.some(m=>m.owner===p.id&&m.text===r.remembers)) &&
      (!r.nearby || p.location===controlled(s).location) && (!r.affiliation || p.affiliation===r.affiliation) &&
      getTrust(s,p.id,r.trustToward?used[r.trustToward]:s.playerCharacterId)>=r.minTrust && (!r.knows || s.facts.some(f=>f.kind===r.knows &&
        (p.id==='player'?s.claims.some(c=>c.factId===f.id):s.eventSystem.knowledge.some(k=>k.owner===p.id&&k.factId===f.id)))));
    for(let n=0;n<candidates.length;n++){
      const candidate=candidates[(n+offset)%candidates.length];
      const result=bind(index+1,{...used,[r.name]:candidate.id});
      if(result) return result;
    }
    return null;
  }
  return bind(0,{});
}

export const routeSchema=z.object({from:personId,to:personId,origin:hub,destination:hub,sentAt:minute,at:minute});
function travelMinutes(origin:string,destination:string,base:number,remote:number){
  return base+(origin===destination?0:remote);
}
export function route(s:State, from:string,to:string, delay:number,remoteDelay=0){
  const origin=person(s,from).location,destination=person(s,to).location;
  return {from,to,origin,destination,sentAt:s.now,at:s.now+travelMinutes(origin,destination,delay,remoteDelay)};

}
export function canReceive(s:State,to:string,destination:string,traveller?:string){
  const recipient=person(s,to);
  return traveller!==to && !!recipient && active(recipient) && recipient.location===destination && !travelling(s,to);
}
export function receiveEffects(s:State,receiver:string,factId:string,effects:ReceiptEffect[],tick:(delta:number)=>void,toward='player'){
  for(const effect of effects){
    switch(effect.op){
      case 'remember': learnFact(s,receiver,factId,effect.text,'received'); break;
      case 'trust': if(receiver!=='player')changeTrust(s,receiver,effect.delta,toward); break;
      case 'tick': tick(effect.delta); break;
    }
  }
}
const message=routeSchema.extend({settledAt:minute.optional(),status:z.enum(['pending','delivered','expired','failed']),factId:z.string(),kind:step.shape.kind});
const run=z.object({controllerId:personId.optional(),causes:z.array(z.string()).optional(),expiresBy:minute.optional(),id:z.string(),story:key,bindings:z.record(key,personId),started:minute,
  deadline:minute,clock:minute,status:z.enum(['active','resolved','expired','cancelled']),messages:z.array(message).min(1)});
export const runsSchema=z.array(run).superRefine((runs,ctx)=>{
  const invalid=()=>ctx.addIssue({code:'custom',message:'연쇄 사건 저장 오류'});
  if(new Set(runs.map(r=>r.id)).size!==runs.length)invalid();
  const messageFacts=runs.flatMap(r=>r.messages.map(m=>m.factId));
  if(new Set(messageFacts).size!==messageFacts.length)invalid();
  const previous=new Map<string,Run>();
  for(const r of runs){
    const t=stories.find(t=>t.id===r.story);
    if(!t || r.deadline<=r.started || r.expiresBy!==undefined&&!t.context || r.messages.length>t.steps.length){invalid();continue}
    const prior=previous.get(r.story+(t.autonomous?'>'+r.bindings.author:''));
    if(prior&&(!t.cooldown||prior.status==='active'||r.started-prior.started<t.cooldown))invalid();
    previous.set(r.story+(t.autonomous?'>'+r.bindings.author:''),r);
    const names=t.roles.map(x=>x.name);
    if(names.length!==Object.keys(r.bindings).length || t.roles.some(role=>!r.bindings[role.name] || (role.person && (role.person==='player'?(r.controllerId??'player'):role.person)!==r.bindings[role.name])) || new Set(Object.values(r.bindings)).size!==names.length ||r.deadline!==Math.min(r.started+t.duration,r.expiresBy??Infinity))invalid();
    let clock=0;
    r.messages.forEach((m,i)=>{
      const spec=t.steps[i];
      if(spec.threshold>clock || (m.status==='delivered'&&m.at>=r.deadline) || m.kind!==spec.kind || m.from!==r.bindings[spec.from] || m.to!==r.bindings[spec.to] || m.at!==m.sentAt+travelMinutes(m.origin,m.destination,spec.delay,spec.remoteDelay) ||
        m.sentAt!==(i?r.messages[i-1].at:r.started) || (i<r.messages.length-1&&m.status!=='delivered'))invalid();
      if(m.status==='pending'?m.settledAt!==undefined:m.settledAt!==(m.status==='expired'?r.deadline:m.at))invalid();
      if(m.status==='delivered')for(const effect of spec.effects)if(effect.op==='tick')clock+=effect.delta;
    });
    const last=r.messages[r.messages.length-1];
    if(r.clock!==clock || ({active:'pending',resolved:'delivered',cancelled:last.status==='delivered'?'delivered':'failed',expired:'expired'}[r.status]!==last.status) ||
      (r.status==='resolved'&&r.messages.length!==t.steps.length))invalid();
  }
});
type Run=z.infer<typeof run>;
function repeatAllowed(s:State,t:Story,initiator?:string){
  return !s.eventSystem.runs.some(r=>r.story===t.id&&(!t.autonomous||r.bindings.author===initiator)&&(!t.cooldown||r.status==='active'||s.now-r.started<t.cooldown));
}
export function invitations(s:State){
  return stories.filter(t=>!t.context&&!t.autonomous&&repeatAllowed(s,t)&&bindRoles(s,t.roles)).map(({id,title,invitation})=>({id,title,invitation}));
}
function writeFact(s:State,kind:string,text:string,actors:string[],causes:string[]){
  return recordWorldFact(s,{kind,text,actorIds:actors,causeIds:causes});
}
function fillNames(text:string,s:State,bindings:Bindings){
  return text.replace(/\{([a-z][a-z0-9_]*)\}/g,(_,name:string)=>person(s,bindings[name]).name);
}
function post(s:State,t:Story,r:Run,observerAway=false){
  const i=r.messages.length, spec=t.steps[i], from=r.bindings[spec.from],to=r.bindings[spec.to];
  if(spec.kind==='item')changeHerbs(s,from,-1);
  const cause=i?[r.messages[i-1].factId]:[...(r.causes??[])];
  if(t.shareKnownKind){
    const known=new Set(s.eventSystem.knowledge.filter(k=>k.owner===from).map(k=>k.factId));
    const source=s.facts.find(f=>f.kind===t.shareKnownKind&&f.deaths?.length&&known.has(f.id));
    if(source)cause.push(source.id);
  }
  const f=writeFact(s,t.id,fillNames(spec.text,s,r.bindings),[from],cause);
  learnFact(s,from,f.id,f.text);
  if(from===s.playerCharacterId||(i===0&&(!t.autonomous||(!t.intent&&!observerAway&&person(s,from).location===controlled(s).location)))){
    personal(s).claims.push({factId:f.id,at:s.now,text:f.text,source:'현장'});
    personal(s).lastResult=f.text;
  }
  r.messages.push({...route(s,from,to,spec.delay,spec.remoteDelay),kind:spec.kind,status:'pending',factId:f.id});
}
export function beginStory(s:State,id:string,options:{initiator?:string;observerAway?:boolean;context?:'campaign'|'dialogue'|'social';expiresBy?:number;causes?:string[];bindings?:Record<string,string>}={}){
  const t=stories.find(t=>t.id===id);
  if(!t||options.expiresBy!==undefined&&options.expiresBy<=s.now||t.context!==options.context||t.autonomous!==!!options.initiator||!repeatAllowed(s,t,options.initiator))return false;
  const draw=nextRandomWord(s.rng);
  const bindings=bindRoles(s,t.roles,draw,options.initiator,options.bindings);
  if(!bindings)return false;
  const origin=bindings[t.steps[0].from];
  if(options.causes?.some(id=>!s.facts.some(f=>f.id===id&&f.at<=s.now)||(origin==='player'?!s.claims.some(c=>c.factId===id):!s.eventSystem.knowledge.some(k=>k.owner===origin&&k.factId===id))))return false;
  const first=t.steps[0];
  if(first.kind==='item'&&availableHerbs(s,bindings[first.from])<1)return false;
  s.rng=draw;
  const r:Run={controllerId:s.playerCharacterId,id:'event-'+s.nextId++,story:id,bindings,...(options.causes?{causes:options.causes}:{}),started:s.now,deadline:Math.min(s.now+t.duration,options.expiresBy??Infinity),...(options.expiresBy!==undefined?{expiresBy:options.expiresBy}:{}),clock:0,status:'active',messages:[]};
  s.eventSystem.runs.push(r);
  post(s,t,r,options.observerAway);
  return true;
}
export function nextCorrespondence(s:State){
  return s.eventSystem.runs.reduce((at,r)=>r.status==='active'?Math.min(at,r.deadline,r.messages[r.messages.length-1].at):at,Infinity);
}
export function expireCorrespondence(s:State){
  for(const r of s.eventSystem.runs){
    if(r.status!=='active'||r.deadline>s.now)continue;
    const m=r.messages[r.messages.length-1];
    r.status='expired';m.status='expired';m.settledAt=r.deadline;
    if(m.kind==='item')changeHerbs(s,m.from,1);
  }
}
export function deliverCorrespondence(s:State,traveller?:string){
  let notified=false;
  // Runs are appended in deterministic creation order. A terminal message cannot fire again.
  for(const r of s.eventSystem.runs){
    if(r.status!=='active')continue;
    const m=r.messages[r.messages.length-1], t=stories.find(x=>x.id===r.story)!;
    if(s.now<Math.min(r.deadline,m.at))continue;
    const expired=s.now>=r.deadline;
    m.settledAt=expired?r.deadline:m.at;
    if(expired||!canReceive(s,m.to,m.destination,traveller)||Object.values(r.bindings).some(id=>!active(person(s,id)))){
      m.status=expired?'expired':'failed';r.status=expired?'expired':'cancelled';
      if(m.kind==='item')changeHerbs(s,m.from,1);
      continue;
    }
    const spec=t.steps[r.messages.length-1];
    if(m.kind==='item')changeHerbs(s,m.to,1);
    const effects=spec.effects.map(e=>e.op==='remember'?{...e,text:fillNames(e.text,s,r.bindings)}:e);
    receiveEffects(s,m.to,m.factId,effects,delta=>{r.clock+=delta},m.from);
    if(t.shareKnownKind){
      const sent=s.facts.find(f=>f.id===m.factId)!;
      for(const causeId of sent.causeIds??[]){
        const origin=s.facts.find(f=>f.id===causeId&&f.kind===t.shareKnownKind);
        if(!origin)continue;
        const text=person(s,m.from).name+'의 전언 · '+origin.text;
        if(m.to===s.playerCharacterId){
          if(!personal(s).claims.some(c=>c.factId===origin.id))personal(s).claims.push({factId:origin.id,at:s.now,text,source:person(s,m.from).name+'에게 전해 들은 소식'});
        }else if(!s.eventSystem.knowledge.some(k=>k.owner===m.to&&k.factId===origin.id)){
          learnFact(s,m.to,origin.id,text,'received');
        }
      }
    }
    if((m.to===s.playerCharacterId||(t.autonomous&&m.destination===controlled(s).location&&traveller!==s.playerCharacterId))&&!personal(s).claims.some(c=>c.factId===m.factId)){
      const text=s.facts.find(f=>f.id===m.factId)!.text;
      personal(s).claims.push({factId:m.factId,at:s.now,text,source:m.to===s.playerCharacterId?person(s,m.from).name+'의 전언':'현장 목격'});
      personal(s).lastResult=text;notified=true;
    }
    if(m.to===s.playerCharacterId){personal(s).seen[m.from]={affiliation:personal(s).seen[m.from]?.affiliation??'소속 미확인',location:m.origin,at:m.sentAt}}
    m.status='delivered';
    if(r.messages.length===t.steps.length){r.status='resolved';continue}
    const follow=t.steps[r.messages.length];
    if(r.clock<follow.threshold||(follow.kind==='item'&&availableHerbs(s,r.bindings[follow.from])<1)){r.status='cancelled';continue}
    post(s,t,r);
  }
  return notified;
}
