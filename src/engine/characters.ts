import {g3Ids} from './g3Schema';
import {z} from 'zod';
import rawTraits from '../data/traits.json';
import {seedWord} from './creation';
import {nextRandomWord} from './random';
import type {State} from './game';
import catalog from '../data/content.json';

const bounded=z.number().int().min(0).max(100);
export const motive=z.enum(['wealth','study','aid','social','travel','survival']);
const attribute=z.enum(['strength','agility','perception','strategy','speech','will']);
export const traits=z.array(z.object({id:z.string(),name:z.string(),attribute,delta:z.number().int(),motive,weight:z.number()})).parse(rawTraits);
export const generatedIds=Array.from({length:15},(_,i)=>'resident_'+String(i+1).padStart(2,'0'));
export const npcIds=[...catalog.npcs.map(n=>n.id),...generatedIds];
export const personIds=new Set<string>(['player',...npcIds,...g3Ids]);
export const personality=z.object({
 altruism:bounded,loyalty:bounded,courage:bounded,ambition:bounded,pride:bounded,patience:bounded,sociability:bounded,order:bounded,mercy:bounded
});
export const values=z.enum(['무학','협의','은의','권력','재산','가족','애정','복수','신념','생존','명예','자유']);
export const profileSchema=z.object({
 origin:z.string(),biography:z.string(),attributes:z.record(attribute,z.number().int().min(1).max(10)),
 personality,values:z.array(values).min(2).max(3),traits:z.array(z.string().refine(id=>traits.some(t=>t.id===id))).max(3),
 longGoal:z.string(),shortGoal:motive,home:z.enum(['chengdu','tang','qingcheng']),
 hook:z.enum(['obligation','apprentice','exile','loss']),contact:z.string(),knownHubs:z.array(z.enum(['chengdu','tang','qingcheng'])),
 fatigue:bounded
});
export type Profile=z.infer<typeof profileSchema>;
type Character=State['player'];
const clamp=(n:number)=>Math.max(1,Math.min(10,n));
export function profileFor(seed:string,id:string,home:Character['location'],goal:string,age:number):Profile{
 let word=seedWord(seed+'-person-'+id);
 const draw=(n:number)=>{word=nextRandomWord(word);return word%n};
 const index=Math.max(0,generatedIds.indexOf(id));
 const trait=traits[index%traits.length];
 const attributes=Object.fromEntries(attribute.options.map(a=>[a,4+draw(4)])) as Profile['attributes'];
 if(generatedIds.includes(id))attributes[trait.attribute]=clamp(attributes[trait.attribute]+trait.delta);
 const fixed:Record<string,{goal:Profile['shortGoal'];values:Profile['values'];altruism:number;patience:number}>={
  tang_soyeon:{goal:'aid',values:['협의','신념','자유'],altruism:88,patience:74},
  han_seok:{goal:'aid',values:['협의','생존','은의'],altruism:85,patience:82},
  qing_mu:{goal:'study',values:['무학','명예','신념'],altruism:60,patience:90},
  jin_mugyeol:{goal:'study',values:['무학','명예','은의'],altruism:58,patience:70},
  seo_yeon:{goal:'wealth',values:['가족','재산','명예'],altruism:65,patience:60}
 };
 const policy=fixed[id];
 const hooks=['obligation','apprentice','exile'] as const;
 return {
  origin:home==='tang'?'당가 의약당':home==='qingcheng'?'청성 산문':'성도 골목',
  biography:trait.id==='noble'?'의약당 방계 집안에서 자랐다.':trait.id==='poor'?'품삯을 모아 약방 곁에 자리를 잡았다.':
   trait.id==='concealed'?'이전 소속을 밝히지 않고 품을 팔았다.':trait.id==='war_survivor'?'병화를 피한 뒤 사천에 정착했다.':
   trait.id==='expelled'?'옛 산문을 떠나 스스로 벌어 살아간다.':'일터의 동료와 작은 약속을 나누며 살아왔다.',
  attributes,personality:{altruism:policy?.altruism??20+draw(70),loyalty:20+draw(70),courage:20+draw(70),ambition:20+draw(70),pride:20+draw(70),
   patience:policy?.patience??20+draw(70),sociability:20+draw(70),order:20+draw(70),mercy:20+draw(70)},
  values:policy?.values??(home==='qingcheng'?['무학','명예','생존']:home==='tang'?['협의','신념','가족']:['재산','가족','자유']),
  traits:generatedIds.includes(id)?[trait.id]:[],longGoal:goal,shortGoal:policy?.goal??(home==='qingcheng'?'study':home==='tang'?'aid':'wealth'),
  home,hook:hooks[index%3],contact:generatedIds.includes(id)?generatedIds[(index+1)%15]:id==='han_seok'?'tang_soyeon':'han_seok',
  knownHubs:['chengdu','tang','qingcheng'],fatigue:0
 };
}
export function populate(s:State){
 for(const p of [s.player,...Object.values(s.npcs)]){
  p.profile??=profileFor(s.seed,p.id,p.location,p.goal,p.age);
 }
 const created:string[]=[];
 const surnames=['유','백','설','하','조','남','정','강','윤','임','소','허','장','노','문'];
 const names=['서진','연우','현수','지후','도윤','은재','시우','하람','수연','지명','유하','서안','우경','민서','태윤'];
 const reserved=new Set(Object.values(s.npcs).map(n=>n.name));
 const shift=seedWord(s.seed)%names.length;
 for(let i=0;i<15;i++){
  const id=generatedIds[i];if(s.npcs[id])continue;
  const home=i<4?'tang':i<8?'qingcheng':'chengdu';
  const profile=profileFor(s.seed,id,home,'',20+i);
  const study=home==='qingcheng',medicine=home==='tang';
  const goal=study?'한 가지 무공을 익혀 산문에서 제 몫을 한다':medicine?'약재와 품삯을 모아 환자를 돌본다':'품삯을 모으고 동료의 빚을 갚는다';
  profile.longGoal=goal;
  if(i===14){profile.home='chengdu';profile.hook='exile';profile.values=['자유','생존','무학']}
  let name=surnames[(i+shift)%15]+names[i];
  if(reserved.has(name))name+='선';reserved.add(name);
  const p:Character={id,name,age:20+(seedWord(s.seed+id)%25),location:home,alive:true,affiliation:medicine?'사천당가':study?'청성파':i<12?'성도 직업인':'성도 이웃',
   profession:medicine?'약재 담당':study?'청성 제자':i<12?'행상':'품팔이',goal,money:50+(seedWord(id+s.seed)%6)*50,
   herbs:medicine?1:0,hp:100,insight:4+(seedWord(s.seed+id)%4),medicine:medicine?1:0,realm:0,qi:3,maxQi:3,
   martial:study?{steps:0}:i===14?{fist:0}:{},profile};
  if(i===8)p.medicine=1;
  if(i===2)p.insight=clamp(p.insight+1);
  if(i===3)p.insight=clamp(p.insight-1);
  if(i===10){p.age=Math.max(22,p.age)}
  if(i===11)p.money=50;
  s.npcs[id]=p;created.push(id);
 }
 for(const id of created){
  const p=s.npcs[id],colleagues=generatedIds.filter(other=>s.npcs[other].location===p.location);
  const contact=colleagues[(colleagues.indexOf(id)+1)%colleagues.length];
  p.profile!.contact=contact;
  const factId='fact-'+s.nextId++;
  const text=p.name+' · '+s.npcs[contact].name+'\n같은 거점에서 일하며 작은 약속을 나누었다.';
  s.facts.push({id:factId,kind:'acquaintance',at:s.now,text,actorIds:[id,contact]});
  s.eventSystem.bonds[id+'>'+contact]=35+seedWord(s.seed+id)%12;
  for(const owner of [id,contact]){
   s.memories.push({owner,factId,at:s.now,text});
   s.eventSystem.knowledge.push({owner,factId,at:s.now,source:'experienced'});
  }
 }
}
