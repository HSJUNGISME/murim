import type {State,Command} from './game';
import {allCharacters,characterById,travelling} from './people';
import {controlled,personal} from './control';
import {content} from './content';
import {allTechniques,artName,artKind} from './martialContent';
import {type Loadout,type Technique} from './martialSchema';
import {recordWorldFact,learnFact,informPlayer,getTrust} from './effects';
import type {Offer} from './actions';
export const MARTIAL_LIMITS={cards:10,aux:2,special:2,exchangeMinutes:1,maxExchanges:12};
export const defaultLoadout=():Loadout=>({foundation:null,main:null,aux:[],movement:null,special:[],cards:[]});
export function activeCombat(s:State,id:string){return s.wuxue.combats.find(c=>c.status==='active'&&c.actors.includes(id)&&c.deadline>s.now&&c.actors.every(who=>{const p=characterById(s,who);return p?.alive&&p.hp>0&&p.location===c.location&&!travelling(s,who)}))}
export function unlocked(s:State,id:string){const p=characterById(s,id);return p?allTechniques(s).filter(t=>p.martial[t.art]!==undefined&&p.martial[t.art]>=t.unlock):[]}
export function mastery(s:State,id:string,art:string){const p=characterById(s,id),e=s.wuxue.experience[id]?.[art],points=(p?.martial[art]??-1)+(e?.uses??0)/4+(e?.insights??0)*2;return points<0?'미습득':points<7?'입문':points<21?'소성':points<60?'대성':points<120?'원숙':'완성'}
export function injuryPenalty(s:State,id:string){return s.wuxue.injuries.filter(i=>i.person===id&&i.until>s.now).reduce((a,i)=>a+i.severity,0)}
export function equipped(s:State,id:string){return s.wuxue.loadouts[id]??defaultLoadout()}
export function equipError(s:State,id:string,l:Loadout){const p=characterById(s,id);if(!p)return '인물이 없습니다.';const arts=[l.foundation,l.main,...l.aux,l.movement,...l.special].filter((v):v is string=>!!v);
 if(new Set(arts).size!==arts.length||new Set(l.cards).size!==l.cards.length||arts.some(a=>p.martial[a]===undefined))return '중복 또는 미습득 무학입니다.';
 if(l.special.some(a=>!['암기','독','특수'].includes(artKind(s,a))))return '현재 특수무학 운용은 미개방입니다.';
 if(l.foundation&&artKind(s,l.foundation)!=='심법'||l.movement&&!['경공','신법'].includes(artKind(s,l.movement))||[l.main,...l.aux].some(a=>a&&['심법','경공','신법'].includes(artKind(s,a))))return '편성 자리와 무공 계열이 맞지 않습니다.';
 if(l.cards.some(id=>!unlocked(s,p.id).some(t=>t.id===id&&arts.includes(t.art))))return '편성한 무공의 해금 초식만 고를 수 있습니다.';return '';
}
export function experience(s:State,id:string,art:string,insight=false){const owned=s.wuxue.experience[id]??={};const e=owned[art]??={uses:0,insights:0};e.uses++;if(insight)e.insights++}
export function observeMartial(s:State,ids:string[],data:Parameters<typeof recordWorldFact>[1]){const f=recordWorldFact(s,data);for(const id of [...new Set(ids)])learnFact(s,id,f.id,f.text);if(ids.includes(s.playerCharacterId))informPlayer(s,f.id,f.text);return f}
export function initializeMartial(s:State,newGame=false){if(!newGame)return;for(const m of content.martial.filter(m=>m.playable))s.npcs[m.teacher].martial[m.id]??=7}
export function teaching(s:State,teacher:string,student:string,art:string,factId:string){const p=characterById(s,teacher)!,n=characterById(s,student)!;if(n.martial[art]===undefined)return;const ids=allTechniques(s).filter(t=>t.art===art&&t.unlock===0).map(t=>t.id);if(s.wuxue.teachings.some(t=>t.factId===factId&&t.art===art))return;
 // An actual successful legacy lesson confirms the registered teacher's introductory knowledge; loading never does.
 if(p.martial[art]===undefined&&content.martial.some(m=>m.id===art&&m.teacher===teacher))p.martial[art]=0;
 s.wuxue.teachings.push({id:'teaching-'+s.nextId++,teacher,student,art,allowTeaching:false,cards:ids,at:s.now,factId});
}
export function martialOffer(s:State,actor:string,target?:string):Offer{
 const [op,id,extra]=target?.split(':')??[],p=characterById(s,actor),q:Offer={action:'martial',target,label:'무학',minutes:0,fee:0,reason:'',detail:''};
 if(!p?.alive||activeCombat(s,actor)||travelling(s,actor)||s.autonomy?.schedules[actor]?.task){q.reason='진행 중인 공방이나 일정부터 마쳐야 합니다.';return q}
 if(op==='auto'){q.label='익힌 무학으로 자동 편성한다';}
 else if(op==='slot'){
  q.label='편성을 바꾼다';const l=structuredClone(equipped(s,actor));if(['foundation','main','movement'].includes(id))l[id as 'main']=extra==='none'?null:extra;else if(id==='aux'||id==='special'){const a=l[id];if(a.includes(extra))a.splice(a.indexOf(extra),1);else a.push(extra);if(a.length>(id==='aux'?2:2))q.reason='보조 편성은 두 무공까지입니다.'}else q.reason='편성 자리가 없습니다.';q.reason||=equipError(s,actor,l);
 }else if(op==='card'){q.label='활성 초식을 바꾼다';const l=structuredClone(equipped(s,actor));l.cards=l.cards.includes(id)?l.cards.filter(t=>t!==id):[...l.cards,id];if(l.cards.length>10)q.reason='활성 초식은10개까지입니다.';q.reason||=equipError(s,actor,l);
 }else q.reason='알 수 없는 무학 명령입니다.';return q;
}
export function performMartial(s:State,cmd:Command){const actor=cmd.actorId??s.playerCharacterId,q=martialOffer(s,actor,cmd.target);if(q.reason)return q.reason;const [op,id,extra]=cmd.target!.split(':');if(op==='auto'){s.wuxue.loadouts[actor]=autoLoadout(s,actor);return ''}const l=s.wuxue.loadouts[actor]??=defaultLoadout();if(op==='card')l.cards=l.cards.includes(id)?l.cards.filter(x=>x!==id):[...l.cards,id];else if(['foundation','main','movement'].includes(id)){l[id as 'main']=extra==='none'?null:extra;l.cards=l.cards.filter(x=>!equipError(s,actor,{...l,cards:[x]}))}else{const list=l[id as 'aux'];if(list.includes(extra))list.splice(list.indexOf(extra),1);else list.push(extra);l.cards=l.cards.filter(x=>!equipError(s,actor,{...l,cards:[x]}))}return ''}
export function healInjuries(s:State,id:string,treatment=false){for(const i of s.wuxue.injuries)if(i.person===id&&i.until>s.now){if(treatment){i.until=Math.max(s.now,i.until-3*1440);i.treated=true}else i.until=Math.max(s.now,i.until-1440)}}
export function martialError(s:State){const people=new Set(allCharacters(s).map(p=>p.id)),facts=new Map(s.facts.map(f=>[f.id,f])),all=allTechniques(s),arts=new Set([...content.martial.map(m=>m.id),...s.wuxue.creations.map(c=>c.id)]);
 if([s.wuxue.combats,s.wuxue.injuries,s.wuxue.tools,s.wuxue.creations,s.wuxue.teachings].some(rows=>new Set(rows.map(r=>r.id)).size!==rows.length))return '무학 원장 중복 ID';
 if(Object.entries(s.wuxue.techniqueUses).some(([id,uses])=>!people.has(id)||Object.keys(uses).some(k=>!all.some(t=>t.id===k))))return '초식 운용 참조 오류';
 if(Object.entries(s.wuxue.loadouts).some(([id,l])=>!people.has(id)||!!equipError(s,id,l))||Object.entries(s.wuxue.experience).some(([id,es])=>!people.has(id)||Object.keys(es).some(a=>!arts.has(a))))return '무학 편성/경험 참조 오류';
 if(allCharacters(s).some(p=>Object.keys(p.martial).some(a=>!arts.has(a)))||new Set(all.map(t=>t.id)).size!==all.length)return '무학 ID 오류';
 if(s.wuxue.injuries.some(i=>!people.has(i.person)||i.at>s.now||!facts.has(i.source)||i.until<i.at)||s.wuxue.tools.some(t=>!people.has(t.owner)||!people.has(t.issuer)||t.at>s.now))return '부상/도구 참조 오류';
 const occupied=new Set<string>();for(const c of s.wuxue.combats){if(c.actors[0]===c.actors[1]||c.actors.some(id=>!people.has(id)||!c.postures[id])||c.at>s.now||c.deadline!==c.at+60||c.round!==c.exchanges.length+1||c.cause&&!facts.has(c.cause)||c.factId&&!facts.has(c.factId)||c.exchanges.some((e,i)=>e.number!==i+1||!facts.has(e.factId)||e.at>s.now)||Object.entries(c.committed).some(([id,card])=>!c.actors.includes(id)||(!/^basic_(attack|guard|advance|retreat|recover|observe|protect|negotiate|leave|yield|argue)$/.test(card)&&!all.some(t=>t.id===card&&equipped(s,id).cards.includes(card)&&characterById(s,id)!.martial[t.art]>=t.unlock))))return '공방 참조 오류';if(c.status==='active'){if(c.actors.some(id=>occupied.has(id)))return '중복 공방';c.actors.forEach(id=>occupied.add(id));}}
 if(s.wuxue.creations.some(c=>!people.has(c.creator)||c.at>s.now||!facts.has(c.factId)||c.bases.some(a=>!content.martial.some(m=>m.id===a&&m.playable))||c.cards.some(t=>t.art!==c.id))||new Set(s.wuxue.creations.map(c=>c.id)).size!==s.wuxue.creations.length||s.wuxue.teachings.some(t=>!people.has(t.teacher)||!people.has(t.student)||t.teacher===t.student||!arts.has(t.art)||!facts.has(t.factId)||t.at>s.now))return '창안/전승 참조 오류';return '';
}
export function autoLoadout(s:State,id:string){const p=characterById(s,id)!;const l=defaultLoadout(),known=Object.keys(p.martial).filter(a=>allTechniques(s).some(t=>t.art===a)).sort();l.foundation=known.find(a=>artKind(s,a)==='심법')??null;l.movement=known.find(a=>['경공','신법'].includes(artKind(s,a)))??null;const attacks=known.filter(a=>!['심법','경공','신법'].includes(artKind(s,a)));l.main=attacks[0]??null;l.aux=attacks.slice(1,3);const selected=[l.foundation,l.movement,l.main,...l.aux];l.cards=unlocked(s,id).filter(t=>selected.includes(t.art)).slice(0,10).map(t=>t.id);return l}
export function selectMartial(s:State){const id=s.playerCharacterId,p=controlled(s),l=equipped(s,id);const cards=unlocked(s,id);return {loadout:l,cards:cards.map(t=>({...t,uses:s.wuxue.techniqueUses[id]?.[t.id]??0,selected:l.cards.includes(t.id),offer:martialOffer(s,id,'card:'+t.id)})),slots:['foundation','main','movement','aux','special'].map(slot=>({id:slot,label:({foundation:'주심법',main:'주무공',movement:'신법',aux:'보조무공',special:'특수무학'} as Record<string,string>)[slot],choices:Object.keys(p.martial).filter(a=>!martialOffer(s,id,'slot:'+slot+':'+a).reason).map(a=>({id:a,name:artName(s,a),offer:martialOffer(s,id,'slot:'+slot+':'+a)}))})),injuries:s.wuxue.injuries.filter(i=>i.person===id&&i.until>s.now).map(i=>({...i})),teachings:s.wuxue.teachings.filter(t=>t.teacher===id||t.student===id).map(t=>({...t,teacher:characterById(s,t.teacher)!.name,student:characterById(s,t.student)!.name,name:artName(s,t.art)}))}}
