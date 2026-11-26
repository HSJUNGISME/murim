import {mkdirSync,writeFileSync} from 'node:fs';
import {advance} from '../src/engine/time';
import {describe,it,expect} from 'vitest';
import {createGame,dispatch,classify,attackOutcome,selectPlayerView,StateSchema,validateContent,content,DAY,type State} from '../src/engine/game';
let serial=0;
function run(s:State,action:string,target?:string,amount?:number){const r=dispatch(s,{id:`test-${serial++}`,expectedRevision:s.revision,action,target,amount});if(!r.ok)throw Error(r.error);return r.state}
function initial(){return createGame('same','commoner','운',18,5)}
function script(help:boolean){let s=initial();s=run(s,'talk','tang_soyeon');s=run(s,'buy');s=run(s,'wait');s=run(s,'wait');s=run(s,'wait');if(help)s=run(s,'help');for(let i=0;i<10;i++)s=run(s,'wait');return s}
describe('P1 엔진 정합성',()=>{
 it('E01 동일 seed와 명령은 같은 상태를 재현한다',()=>{const a=initial(),b=initial();const c={id:'same-command',expectedRevision:0,action:'work'};expect(dispatch(a,c)).toEqual(dispatch(b,c))});
 it('E02 D20 다섯 결과 경계를 분류한다',()=>{expect([5,4,0,-1,-3,-4,-7,-8].map(classify)).toEqual(['critical_success','success','success','partial','partial','failure','failure','critical_failure'])});
 it('E04 실행 불가능한 명령은 원본 및 RNG를 바꾸지 않는다',()=>{const s=initial();const before=structuredClone(s);expect(dispatch(s,{id:'x',expectedRevision:0,action:'help'}).ok).toBe(false);expect(s).toEqual(before)});
 it('E05 중복 ID와 오래된 revision을 거절한다',()=>{const s=initial();const c={id:'once',expectedRevision:0,action:'work'};const r=dispatch(s,c);expect(r.ok).toBe(true);if(!r.ok)return;expect(dispatch(r.state,c).ok).toBe(false);expect(dispatch(r.state,{...c,expectedRevision:r.state.revision}).ok).toBe(false)});
 it('E07 자원과 기록 참조 검증을 적용한다',()=>{const s=initial();s.player.money=-1;expect(StateSchema.safeParse(s).success).toBe(false)});
 it('W09 같은 초기 상태에서 지원과 방치가 실제 진로와 기억을 바꾼다',()=>{const helped=script(true),ignored=script(false);expect(helped.npcs.tang_soyeon.profession).toBe('독립 의원');expect(ignored.npcs.tang_soyeon.profession).toBe('당가 의원');expect(helped.memories.some(m=>m.text==='약초를 받았다.')).toBe(true);expect(ignored.memories.some(m=>m.text==='약초를 받았다.')).toBe(false)});
 it('W07 결정 사실과 소식 전달을 분리한다',()=>{let s=initial();s=run(s,'talk','tang_soyeon');for(let i=0;i<9;i++)s=run(s,'wait');expect(s.facts.some(f=>f.kind==='decision')).toBe(true);expect(selectPlayerView(s).chronicle.some(c=>c.text.includes('가문 의원'))).toBe(false);s=run(s,'wait');s=run(s,'wait');expect(selectPlayerView(s).chronicle.some(c=>c.text.includes('가문 의원'))).toBe(true)});
 it('W02 수련은 실제 서신 수신 때 중단하고 남은 기간을 재개한다',()=>{let s=initial();s=run(s,'talk','tang_soyeon');s=run(s,'learn','breathing');s=run(s,'train','breathing',7);expect(s.activity?.remaining).toBeGreaterThan(0);const remaining=s.activity!.remaining;const before=s.now;let resumptions=0;while(s.activity&&resumptions++<30)s=run(s,'resume');expect(resumptions).toBeGreaterThan(0);expect(s.now).toBe(before+remaining);expect(s.activity).toBeNull()});
 it('W12 다른 거점 간 직접 이동은 거절한다',()=>{let s=initial();s=run(s,'travel','tang');expect(dispatch(s,{id:'invalid',expectedRevision:s.revision,action:'travel',target:'qingcheng'}).ok).toBe(false)});
 it('W13 다섯 seed로 30일·1년·5년을 같은 스케줄러에서 진행한다',()=>{
  const report=[];
  const start=performance.now();
  for(let seed=0;seed<5;seed++){
   const s=createGame(String(seed),'commoner','운',18,5);
   for(const days of [30,360,1800]){
    advance(s,days*DAY-s.now);
    expect(s.now).toBe(days*DAY);
    expect(StateSchema.safeParse(s).success).toBe(true);
    expect(Object.values(s.autonomy!.schedules).every(a=>a.next>=s.now)).toBe(true);
    expect(Object.values(s.npcs).every(p=>p.money>=0&&p.herbs>=0&&p.qi<=p.maxQi)).toBe(true);
    report.push({seed,days,decisions:s.autonomy!.decisions,facts:s.facts.length,people:Object.keys(s.npcs).length,completed:{...s.autonomy!.completed},living:Object.values(s.npcs).filter(p=>p.alive).length,privateRuns:s.eventSystem.runs.length});
   }
  }
  mkdirSync('docs/validation',{recursive:true});
  writeFileSync('docs/validation/p1.3-simulation.json',JSON.stringify({milliseconds:Math.round(performance.now()-start),runs:report},null,2)+'\n');
 },60000);

 it('U03 projection에 비공개 사실과 NPC 수치가 없다',()=>{let s=initial();for(let i=0;i<9;i++)s=run(s,'wait');const view=JSON.stringify(selectPlayerView(s));expect(view).not.toContain('가문 의원');expect(view).not.toContain('tang_soyeon\":30');expect(view).not.toContain('rng')});
});
describe('추가 저장 및 정보 경계',()=>{
 it('E08 거래는 돈과 약초를 구매자와 판매자 사이에 이동한다',()=>{const before=initial(),after=run(before,'buy');expect(after.player.money+after.npcs.han_seok.money).toBe(before.player.money+before.npcs.han_seok.money);expect(after.player.herbs+after.npcs.han_seok.herbs).toBe(before.player.herbs+before.npcs.han_seok.herbs)});
 it('U03 인물의 비공개 결정 기억은 전달 전 인연 화면에 나타나지 않는다',()=>{let s=initial();s=run(s,'talk','tang_soyeon');for(let i=0;i<9;i++)s=run(s,'wait');expect(s.memories.some(m=>m.text==='앞으로의 진로를 결정했다.')).toBe(true);expect(JSON.stringify(selectPlayerView(s))).not.toContain('앞으로의 진로를 결정했다.')});
 it('E07 변조된 인물 ID와 알려지지 않은 무공은 거부한다',()=>{const s=initial();s.npcs.han_seok.id='unknown';expect(StateSchema.safeParse(s).success).toBe(false);s.npcs.han_seok.id='han_seok';s.player.martial.unknown=1;expect(StateSchema.safeParse(s).success).toBe(false)});
});

it('E06 콘텐츠의 중복 ID와 잘못된 전수자 참조를 거절한다',()=>{const data=structuredClone(content);data.martial[0].teacher='missing';expect(()=>validateContent(data)).toThrow();const duplicate=structuredClone(content);duplicate.npcs.push(duplicate.npcs[0]);expect(()=>validateContent(duplicate)).toThrow()});

it('E03 정면 공격에서 경지 차의 성공 확률과 gate',()=>{const rates=[0,1,2,3].map(gap=>Array.from({length:20},(_,i)=>attackOutcome(i+1,5,0,0,5,0,gap)).filter(o=>o==='success'||o==='critical_success').length);expect(rates).toEqual([10,6,2,0]);expect(attackOutcome(20,10,5,0,1,0,3)).toBe('impossible')});
