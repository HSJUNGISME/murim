import {sharedExperiences} from './bonds';
import {z} from 'zod';
import raw from '../data/g3_scenes.json';
import type {State,Command} from './game';
import {quote,performAction,type Offer} from './actions';
import {controlled,personal} from './control';
import {g3Present,g3Fact,g3Known} from './g3Facts';
import {characterById} from './people';
import {relationship} from './social';
import {getTrust,changeTrust} from './effects';
import {advance} from './time';
const line=z.object({speaker:z.string().nullable(),text:z.string()}).strict();
export const g3Scenes=z.array(z.object({id:z.string(),title:z.string(),source:z.string(),cast:z.array(z.string()).min(1),location:z.enum(['chengdu','tang','qingcheng']),
 adult:z.boolean().default(false),condition:z.enum(['any','shared','hurt','tired','learned','lover','separated','refused','rain','rain_closed','martial_result']),requires:z.array(z.string()).default([]),lines:z.array(line).min(1),
 choices:z.array(z.object({id:z.string(),label:z.string(),reply:z.array(line),action:z.string().optional(),target:z.string().optional(),amount:z.number().int().positive().optional()}).strict()).min(2)
}).strict()).parse(raw);
if(new Set(g3Scenes.map(t=>t.id)).size!==g3Scenes.length||g3Scenes.some(t=>[...t.lines,...t.choices.flatMap(c=>c.reply)].some(l=>l.speaker&&!t.cast.includes(l.speaker))))throw Error('G3 화자/장면 참조 오류');
function valid(s:State,t:typeof g3Scenes[number]){
 const p=controlled(s),g=s.g3;if(!g||!p.alive||p.age<13||p.location!==t.location||t.adult&&(p.age<18||t.cast.some(id=>(characterById(s,id)?.age??0)<18))||t.cast.some(id=>!g3Present(s,id)||getTrust(s,id,p.id)<25||relationship(s,id,p.id).fear>=10||relationship(s,id,p.id).resentment>=20)||g.scenes.some(r=>r.id===t.id)||t.requires.some(id=>!g.scenes.some(r=>r.id===id)))return false;
 const shared=sharedExperiences(s,p.id,t.cast[0]),edge=relationship(s,p.id,t.cast[0]);
 switch(t.condition){case 'shared':return shared.some(f=>!['g3_scene_entry','g3_dialogue'].includes(f.kind));case 'hurt':return t.cast.some(id=>characterById(s,id)!.hp<70);case 'tired':return t.cast.some(id=>(characterById(s,id)!.profile?.fatigue??0)>=50);case 'learned':return Object.keys(p.martial).length>0;case 'lover':return p.age>=18&&t.cast.every(id=>characterById(s,id)!.age>=18)&&edge.types.includes('lover');case 'separated':return shared.some(f=>f.kind==='separation')&&!edge.types.includes('lover');case 'refused':return s.social.proposals.some(q=>q.kind==='lover'&&q.status==='refused'&&[q.from,q.to].includes(p.id)&&t.cast.some(id=>[q.from,q.to].includes(id)));case 'rain':return !!g.rain&&g3Known(s,g.rain.entry);case 'rain_closed':return !!g.rain?.result&&g3Known(s,g.rain.result);case 'martial_result':return shared.some(f=>f.kind==='spar'||f.kind==='martial_debate');default:return true}
}
export function g3SceneOffer(s:State,target:string):Offer{const [verb,id,choice]=target.split(':'),t=g3Scenes.find(t=>t.id===id),g=s.g3,q:Offer={action:'g3',target,label:t?.title??'대화를 잇는다',minutes:15,fee:0,reason:'',detail:'실제 현장에 있는 인물들과 나누는 이야기. 읽기만으로 시간이나 관계가 바뀌지 않습니다.'};
 if(verb==='leave'){q.label='대화를 마치고 내 일로 돌아간다';q.minutes=0;if(!g?.scene)q.reason='진행 중인 장면이 없습니다.';return q}
 if(!t||!valid(s,t))q.reason='지금 이 장면에 참여할 인물과 조건이 갖추어지지 않았습니다.';
 else if(verb==='open'){if(g?.scene&&g3Scenes.some(current=>current.id===g.scene!.id&&valid(s,current)))q.reason='현재 대화를 먼저 마쳐 주세요.';}
 else if(verb==='reply'){
  const c=t.choices.find(c=>c.id===choice);q.label=c?.label??'응답';if(g?.scene?.id!==id||!c)q.reason='현재 응답할 선택이 아닙니다.';
  else if(c.action){const actual=quote(s,s.playerCharacterId,c.action,c.target,c.amount);Object.assign(q,{minutes:actual.minutes,fee:actual.fee,reason:actual.reason,detail:actual.detail});}
 }else q.reason='지원하지 않는 장면 명령입니다.';return q;
}
export function performG3Scene(s:State,c:Command){const target=c.target??'';if(target.startsWith('open:'))reconcileG3Scene(s);const q=g3SceneOffer(s,target);if(q.reason)return q.reason;const [verb,id,choice]=target.split(':'),g=s.g3!;
 if(verb==='leave'){g.scene=null;return ''}
 const t=g3Scenes.find(t=>t.id===id)!;
 if(verb==='open'){const entry=g3Fact(s,'g3_scene_entry',t.title+'\n'+t.lines.map(l=>(l.speaker?characterById(s,l.speaker)!.name+' · ':'')+l.text).join('\n'),[s.playerCharacterId,...t.cast],[g.entry],true);g.scene={id,entry,at:s.now};advance(s,q.minutes);return ''}
 const entry=g.scene!.entry,answer=t.choices.find(v=>v.id===choice)!;
 g.scene=null;const before=s.facts.length;
 if(answer.action){const error=performAction(s,{...c,action:answer.action,target:answer.target,amount:answer.amount});if(error)return error;}
 const produced=s.facts.slice(before).filter(f=>f.actorIds?.includes(s.playerCharacterId)&&g3Known(s,f.id)),actual=produced.find(f=>f.kind===answer.action)??produced.find(f=>!f.kind.startsWith('story_')&&f.kind!=='birthday')??produced.at(-1),text=answer.action?'선택한 행동의 실제 기록 · '+(actual?.text??'') :answer.reply.map(l=>(l.speaker?characterById(s,l.speaker)!.name+' · ':'')+l.text).join('\n');
 const result=g3Fact(s,'g3_dialogue',t.title+'\n'+text,[s.playerCharacterId,...t.cast.filter(id=>g3Present(s,id))],[entry,...(answer.action&&actual?[actual.id]:[])],true);g.scenes.push({id,entry,result,choice});g.scene=null;
 if(!answer.action){for(const npc of t.cast)if(getTrust(s,npc,s.playerCharacterId)>=20)changeTrust(s,npc,1,s.playerCharacterId);advance(s,q.minutes)}return '';
}
export function reconcileG3Scene(s:State){const g=s.g3;if(g?.scene){const t=g3Scenes.find(t=>t.id===g.scene!.id);if(!t||!valid(s,t)){g3Fact(s,'g3_scene_cancel','함께 이야기할 조건이 달라져 대화를 마쳤다. 옛 화자를 다시 불러오지 않는다.',[s.playerCharacterId],[g.scene.entry],true);g.scene=null}}}
export function selectG3Scenes(s:State){const g=s.g3,t=g?.scene&&g3Scenes.find(t=>t.id===g.scene!.id),available=g3Scenes.filter(t=>valid(s,t));return {current:t&&valid(s,t)?{id:t.id,title:t.title,lines:t.lines.map(l=>({...l,name:l.speaker?characterById(s,l.speaker)!.name:''})),options:t.choices.map(c=>({...quote(s,s.playerCharacterId,'g3','reply:'+t.id+':'+c.id),amount:c.amount})),leave:quote(s,s.playerCharacterId,'g3','leave')}:null,opportunities:available.slice(0,6).map(t=>quote(s,s.playerCharacterId,'g3','open:'+t.id))}}

export function g3SceneError(s:State){const g=s.g3;if(!g)return '';const fs=new Map(s.facts.map(f=>[f.id,f]));if(g.scene&&(!g3Scenes.some(t=>t.id===g.scene!.id)||fs.get(g.scene.entry)?.kind!=='g3_scene_entry'||g.scene.at>s.now)||g.scenes.some(r=>!g3Scenes.some(t=>t.id===r.id&&t.choices.some(c=>c.id===r.choice))||fs.get(r.entry)?.kind!=='g3_scene_entry'||fs.get(r.result)?.kind!=='g3_dialogue'))return 'G3 화자/응답 참조 오류';return ''}
