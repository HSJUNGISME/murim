import {g3Ids} from '../src/engine/g3Schema';
import {test,expect,type Page} from '@playwright/test';

async function start(page:Page,seed:string){
 await page.goto('/');
 await page.getByRole('button',{name:/직접 만들기/}).click();
 await page.getByText('고급 설정',{exact:true}).click();
 await page.getByLabel('세계 시드').fill(seed);
 await page.getByRole('button',{name:/이야기 시작하기/}).click();
 await saved(page);
}
async function saved(page:Page){await expect(page.getByRole('status')).toHaveText('자동 저장됨')}
async function world(page:Page){
 return page.evaluate(()=>new Promise<any>((resolve,reject)=>{
  const req=indexedDB.open('murim-save-v1',1);
  req.onsuccess=()=>{const db=req.result;const get=db.transaction('saves').objectStore('saves').get('auto');
   get.onsuccess=()=>{resolve(get.result.state);db.close()};get.onerror=()=>reject(get.error)};
  req.onerror=()=>reject(req.error);
 }));
}
async function wait(page:Page){
 const before=(await world(page)).revision;
 await page.getByRole('button',{name:'생활',exact:true}).click();
 await page.getByRole('button',{name:/시간을 보내다/}).click();
 await expect.poll(async()=>(await world(page)).revision).toBe(before+1);
}
test('P1.3 경로1 · 30일 미개입 후 기록과 인연의 실제 변화를 확인한다',async({page})=>{
 await start(page,'스무 사람');
 const first=await world(page);
 for(let i=0;i<30;i++)await wait(page);
 const after=await world(page);
 expect(Object.keys(after.npcs).filter(id=>!g3Ids.includes(id as typeof g3Ids[number]))).toHaveLength(20);
 expect(after.autonomy.decisions).toBeGreaterThan(60);
 expect(Object.values(after.npcs).some((p:any)=>p.money!==first.npcs[p.id].money)).toBe(true);
 expect(after.eventSystem.runs.some((r:any)=>r.story==='unfinished_lesson'&&r.status==='resolved')).toBe(true);
 await page.getByRole('button',{name:'기록',exact:true}).click();
 await expect(page.locator('.log').first()).toBeVisible();
 await page.screenshot({path:'docs/screenshots/p1.3/01-thirty-days.png'});
 await page.getByRole('button',{name:'인연',exact:true}).click();
 expect(await page.getByRole('main').getByRole('button').count()).toBeGreaterThan(0);
});
test('P1.3 경로2 · 장기 수련과 NPC 일정의 저장·새로고침·이동을 잇는다',async({page})=>{
 await start(page,'산문과 약방');
 await page.getByRole('button',{name:'무학',exact:true}).click();
 await page.getByRole('button',{name:/기초토납.*심법/}).click();
 await page.getByRole('button',{name:/기초토납 배우기/}).click();await saved(page);
 await page.getByRole('button',{name:/중요 연락에서 수련 중단/}).click();await saved(page);
 await page.getByLabel('수련 기간').selectOption('30');
 await page.getByRole('button',{name:/수련 시작/}).click();
 await expect.poll(async()=>(await world(page)).now).toBe(31*1440);
 const before=await world(page);
 expect(before.autonomy.decisions).toBeGreaterThan(60);
 await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();
 expect(await world(page)).toEqual(before);
 await page.getByRole('button',{name:'강호',exact:true}).click();
 await expect(page.getByText('수련 중 직접 알게 된 소식')).toBeVisible();
 await page.screenshot({path:'docs/screenshots/p1.3/02-training-news.png'});
 await page.getByRole('button',{name:'천하',exact:true}).click();
 await page.getByRole('button',{name:/당가으로 이동/}).click();await saved(page);
 expect((await world(page)).player.location).toBe('tang');
});
test('P1.3 경로3 · 핵심 인물 사망 뒤 후속 서신과 생존자의 이야기를 읽는다',async({page})=>{
 await start(page,'빈자리');
 // Build a reachable combat fixture through the supported import path.
 const fixture=await world(page);
 fixture.npcs.tang_soyeon.hp=1;fixture.player.realm=3;
 await page.getByRole('button',{name:'시스템',exact:true}).click();
 page.once('dialog',d=>d.accept());
 await page.locator('input[type=file]').setInputFiles({name:'combat-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({
  schemaVersion:2,contentVersion:'2',worldId:fixture.worldId,savedAtISO:'2026-11-27',slotId:'export',state:fixture
 }))});
 await expect(page.getByRole('status')).toContainText('가져왔습니다');
 await page.getByRole('button',{name:'교류',exact:true}).click();
 await page.getByRole('main').getByRole('button',{name:/당소연/}).click();
 await page.getByRole('button',{name:/^적대 행동/}).click();await saved(page);
 expect((await world(page)).npcs.tang_soyeon.alive).toBe(false);
 for(let i=0;i<10;i++)await wait(page);
 const after=await world(page);
 expect(after.autonomy.schedules.tang_soyeon.task).toBeNull();
 expect(after.eventSystem.runs.some((r:any)=>r.story==='survivors_word')).toBe(true);
 await page.getByRole('button',{name:'기록',exact:true}).click();
 await expect(page.getByText(/가까운 사람의 죽음을 직접 알게 된 뒤/).first()).toBeVisible();
 await page.screenshot({path:'docs/screenshots/p1.3/03-survivors.png'});
});
