import type {State,Command} from './game';
import type {Offer} from './actions';
import {characterById} from './people';
import {allTechniques,artKind,artName} from './martialContent';
import {type Technique} from './martialSchema';
import {observeMartial} from './martial';
export const creationStyles={flow:'보법과 공세의 전환',shelter:'호흡과 퇴로의 보전',counter:'방어와 되받음의 연결'};
export function creationOffer(s:State,id:string,target?:string,prepaid=0):Offer{const [,style,basesText]=target?.split(':')??[],bases=basesText?.split(',')??[],p=characterById(s,id),q:Offer={action:'wuxia',target,label:'독자 무학을 창안한다',minutes:7*1440,fee:300,reason:'',detail:'수련·실전·이해를7일 동안 검토해 비용과 약점을 가진 두 초식의 운용 구조를 만든다.'};
 if(!p?.alive||p.age<18||p.insight<5||p.money+prepaid<300)q.reason='성인·오성5·실제 연구비3량이 필요합니다.';
 else if(!Object.hasOwn(creationStyles,style)||bases.length!==2||bases[0]===bases[1]||bases.some(a=>(p.martial[a]??-1)<21||a.startsWith('created_')))q.reason='충분히 수련한 서로 다른 기존 두 무공이 필요합니다.';
 else if(!bases.some(a=>['권법','검법','도법','외공'].includes(artKind(s,a))))q.reason='공방 초식을 만드는 실제 공격 무학 기반이 필요합니다.';
 else if(s.wuxue.creations.filter(c=>c.creator===id).length>=2||s.wuxue.creations.some(c=>c.creator===id&&c.principle===style&&c.bases.every(a=>bases.includes(a))))q.reason='이미 검토한 운용 구조이거나 현재 창안 한도입니다.';
 else if(style==='flow'&&!bases.some(a=>['신법','경공'].includes(artKind(s,a)))||style==='shelter'&&!bases.some(a=>artKind(s,a)==='심법'))q.reason='원리에 맞는 실제 보법 또는 심법 기반이 필요합니다.';
 else {const evidence=bases.map(a=>s.wuxue.experience[id]?.[a]);if(evidence.some(e=>!e?.uses)||evidence.reduce((n,e)=>n+(e?.uses??0),0)<6||evidence.reduce((n,e)=>n+(e?.insights??0),0)<2)q.reason='두 기반의 실제 초식 운용6회와 이해2회가 필요합니다.';}
 return q;
}
export function createArt(s:State,cmd:Command,prepaid=0){const who=cmd.actorId??s.playerCharacterId,q=creationOffer(s,who,cmd.target,prepaid);if(q.reason)return q.reason;const [,style,basesText,...label]=cmd.target!.split(':'),bases=basesText.split(','),p=characterById(s,who)!,id='created_'+s.nextId++,name=label.join(':').trim().slice(0,20)||p.name+'의 '+(style==='flow'?'전환권':style==='shelter'?'호신권':'반조권');p.money-=300-prepaid;
 const base={art:id,unlock:0,range:[0,1] as [number,number],stance:'any' as const,cost:2,power:4,guard:0,move:0,recover:0,tag:'root' as const};
 const first:Technique={...base,id:id+'_1',name:name+' · 잇기',intent:style==='shelter'?'protect':'attack',power:style==='shelter'?0:4,guard:style==='shelter'?3:0,move:style==='flow'?-1:0,description:'두 기반의 운용을 이어 전환한다. 내공2를 써야 하며 원래 무공보다 강한 일격은 아니다.'};
 const second:Technique={...base,id:id+'_2',name:name+' · 거두기',unlock:7,intent:style==='counter'?'counter':'guard',power:style==='counter'?5:0,guard:3,move:style==='shelter'?1:0,requires:'guard',description:'직전 방어 뒤에만 잇는다. 내공2와7일의 새 수련이 필요하다.'};
 const f=observeMartial(s,[who],{kind:'martial_creation',text:p.name+'은 '+bases.map(a=>artName(s,a)).join('과 ')+'의 실제 수련과 공방을 비교해 '+name+'의 운용 구조를 정리했다. 완성된 절학이 아닌 새 입문이다.',actorIds:[who]});
 s.wuxue.creations.push({id,name,creator:who,at:s.now,bases,principle:style as 'flow',cards:[first,second],factId:f.id});p.martial[id]=0;return '';
}
export function creationChoices(s:State,id:string){const p=characterById(s,id)!,bases=Object.keys(p.martial).filter(a=>!a.startsWith('created_')&&p.martial[a]>=21).sort(),choices:Offer[]=[];
 for(let a=0;a<bases.length;a++)for(let b=a+1;b<bases.length;b++)for(const [style,label] of Object.entries(creationStyles)){const q=creationOffer(s,id,'create:'+style+':'+bases[a]+','+bases[b]);q.label=label+' · '+artName(s,bases[a])+'/'+artName(s,bases[b]);choices.push(q)}return choices;
}
