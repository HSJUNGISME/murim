import {it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import {createGame,dispatch,StateSchema,migrateState} from '../src/engine/game';
import {seedWord} from '../src/engine/creation';
import {quote} from '../src/engine/actions';
import {advance} from '../src/engine/time';
import {YEAR} from '../src/engine/lifecycle';
it('I21-01 정상 행동으로 교류·연애·혼인·자녀 합의 → 시간압축 출생·6년 성장',()=>{
let seed='';for(let i=0;i<30;i++){let a='life-path-'+i;if(seedWord(a+'-romance-choice-tang_soyeon')%5!==0&&seedWord(a+'-family-choice-tang_soyeon')%4!==0){seed=a;break}}
const journey:{action:string;target?:string;at:number;status?:string}[]=[];let s=createGame(seed,'commoner','강서',18,5,'male');
function act(action:string,target?:string){let r=dispatch(s,{id:'probe-'+s.revision,expectedRevision:s.revision,action,target});if(!r.ok)throw Error(action+' '+target+':'+r.error);s=r.state;journey.push({action,target,at:s.now,status:s.social.proposals.at(-1)?.status})}
act('social','company:tang_soyeon');act('wait');act('social','counsel:tang_soyeon');act('social','boundaries:tang_soyeon');act('social','interest:tang_soyeon');act('social','lover:tang_soyeon');act('social','marry:tang_soyeon');act('social','household:tang_soyeon');
// Ongoing consensual companionship, not gifts or a forced family wish.
for(let week=0;week<5;week++){
 advance(s,7*1440);
 if(s.player.location==='chengdu')act('travel','tang');
 let met=false;for(let day=0;day<30;day++){
  if(!quote(s,'player','social','company:tang_soyeon').reason){act('social','company:tang_soyeon');met=true;break}
  advance(s,1440);
 }expect(met).toBe(true);
}
const invitation=s.social.proposals.find(p=>p.kind==='family'&&p.from==='tang_soyeon'&&p.to==='player'&&p.status==='pending');act('social',invitation?'accept:'+invitation.id:'family_plan:tang_soyeon');expect(s.social.proposals.at(-1)!.status).toBe('accepted');
advance(s,271*1440);expect(s.family.pregnancies.find(g=>g.other==='player'||g.carrier==='player')!.status).toBe('born');
advance(s,6*YEAR);
writeFileSync('docs/validation/p2.1-life-journey.json',JSON.stringify({method:'정상 command로 교류/관계 형성, 기존 scheduler 시간압축. 출생/성장 수동 생성 없음',seed,journey,now:s.now,worldId:s.worldId,population:Object.keys(s.npcs).length,children:s.family.pregnancies.filter(g=>g.status==='born').map(g=>({id:g.childId,age:s.npcs[g.childId!].age,alive:s.npcs[g.childId!].alive})),households:s.family.households.length,npcOnlyMarriages:s.family.links.filter(l=>l.kind==='spouse'&&l.from!=='player'&&l.to!=='player').length,bytes:Buffer.byteLength(JSON.stringify(s)),valid:StateSchema.safeParse(s).success},null,2)+'\n');
expect(s.family.pregnancies.find(g=>g.other==='player'||g.carrier==='player')!.status).toBe('born');expect(s.npcs[s.family.pregnancies.find(g=>g.other==='player'||g.carrier==='player')!.childId!].alive).toBe(true);expect(StateSchema.safeParse(s).success).toBe(true);
expect(s.family.links.some(l=>l.kind==='spouse'&&l.from!=='player'&&l.to!=='player')).toBe(true);
expect(s.family.pregnancies.some(g=>g.status==='born'&&g.carrier!=='player'&&g.other!=='player')).toBe(true);
const heir=s.family.pregnancies.find(g=>g.other==='player'||g.carrier==='player')!.childId!;
if(s.player.location!=='chengdu')act('travel','chengdu');
// The death boundary uses explicit combat fixture stats; birth, kinship and growth above are not fixtures.
s.npcs[heir].location=s.player.location;s.player.hp=1;s.player.insight=1;const enemy=s.npcs.resident_01;enemy.location=s.player.location;enemy.realm=2;enemy.insight=10;
act('hostile',enemy.id);expect(s.player.alive).toBe(false);const world=s.worldId,now=s.now,rng=s.rng;
expect(dispatch(s,{id:'g1-no-heir',expectedRevision:s.revision,action:'succeed',target:heir}).ok).toBe(false);expect(s.playerCharacterId).toBe('player');expect(s.worldId).toBe(world);expect(s.now).toBe(now);expect(s.rng).toBe(rng);const allocation=dispatch(s,{id:'g1-npc-inherit',expectedRevision:s.revision,actorId:heir,action:'social',target:'inherit:estate_player'});expect(allocation.ok).toBe(true);if(!allocation.ok)throw Error(allocation.error);s=allocation.state;expect(s.playerCharacterId).toBe('player');expect(migrateState(JSON.parse(JSON.stringify(s)))).toEqual(s);
},60000);
