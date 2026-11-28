import {it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import {createGame,dispatch,selectPlayerView,migrateState,StateSchema,type State,DAY} from '../src/engine/game';
import {quote} from '../src/engine/actions';
import {activeCombat} from '../src/engine/martial';
it('M22-I01 정상 습득/수련→실제 공방/이해→창안/새 수련→적격 타인 전수',()=>{
 let s=createGame('martial-life-0','aspirant','무학인',18,7),trace:{action:string;target?:string;at:number}[]=[];s.stopOnNews=false;
 const act=(action:string,target?:string,amount?:number)=>{const r=dispatch(s,{id:'journey-'+s.revision,expectedRevision:s.revision,action,target,amount});if(!r.ok)throw Error(action+' '+target+' '+r.error);s=r.state;trace.push({action,target,at:s.now})};
 act('learn','steps');act('travel','chengdu');act('learn','fist');act('learn','breathing');act('train','breathing',7);act('train','fist',30);act('train','steps',30);
 for(let match=0;match<3;match++){
  let opening=selectPlayerView(s).people.flatMap(n=>n.actions).find(q=>q.action==='bout'&&q.target?.startsWith('spar:')&&!q.reason);
  for(let n=0;!opening&&n<10;n++){act('wait');opening=selectPlayerView(s).people.flatMap(n=>n.actions).find(q=>q.action==='bout'&&q.target?.startsWith('spar:')&&!q.reason)}
  expect(opening).toBeDefined();act('bout',opening!.target);
  while(activeCombat(s,s.playerCharacterId)){
   const options=selectPlayerView(s).combat!.options;
   const choice=['steps_1','fist_1','basic_recover','basic_advance','basic_guard'].map(id=>options.find(q=>q.id===id&&!q.reason)).find(Boolean)!;act('exchange',choice.target);
  }
  if(s.player.hp<50)act('rest');act('wait');
 }
 expect(s.wuxue.experience.player.fist.uses+s.wuxue.experience.player.steps.uses).toBeGreaterThanOrEqual(6);
 act('wuxia','create:flow:fist,steps:회천보권');const art=s.wuxue.creations[0];act('train',art.id,7);
 let target=selectPlayerView(s).people.find(n=>!quote(s,'player','wuxia','teach:'+art.id+':'+n.id).reason);
 for(let n=0;!target&&n<10;n++){act('wait');target=selectPlayerView(s).people.find(n=>!quote(s,'player','wuxia','teach:'+art.id+':'+n.id).reason)}
 expect(target).toBeDefined();act('wuxia','teach:'+art.id+':'+target!.id);expect(s.npcs[target!.id].martial[art.id]).toBe(0);expect(s.player.martial[art.id]).toBe(7);expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s);expect(StateSchema.safeParse(s).success).toBe(true);
 writeFileSync('docs/validation/p2.2-martial-journey.json',JSON.stringify({method:'정상 생성/공통 command와 실제 수련 시간. 습득/경험/승패/창안/전수 상태 변조 없음',worldId:s.worldId,seed:s.seed,trace,now:s.now,combats:s.wuxue.combats.map(c=>({mode:c.mode,exchanges:c.exchanges.length,result:c.result})),creation:{id:art.id,name:art.name,bases:art.bases},teaching:s.wuxue.teachings.filter(t=>t.art===art.id),valid:true},null,2)+'\n');
},60000);
