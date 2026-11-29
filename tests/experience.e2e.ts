import {test,expect,type Page} from '@playwright/test';
async function world(page:Page):Promise<any>{return page.evaluate(()=>new Promise((resolve,reject)=>{const req=indexedDB.open('murim-save-v1',1);req.onsuccess=()=>{const db=req.result,r=db.transaction('saves').objectStore('saves').get('auto');r.onsuccess=()=>{resolve(r.result.state);db.close()};r.onerror=()=>reject(r.error)};req.onerror=()=>reject(req.error)}))}
async function start(page:Page,seed='길4',scenario='commoner'){
 await page.goto('/');await page.getByRole('button',{name:/직접 만들기/}).click();if(scenario==='birth')await page.getByLabel('시작 시점').selectOption('birth');await page.getByLabel('출발지').selectOption(scenario);
 await page.getByText('고급 설정',{exact:true}).click();await page.getByLabel('세계 시드').fill(seed);await page.getByRole('button',{name:/이야기 시작하기/}).click();await expect(page.getByRole('status')).toHaveText('자동 저장됨');
}
async function command(page:Page,label:string,region?:string){const revision=(await world(page)).revision;const root=region?page.getByRole('region',{name:region,exact:true}):page.getByRole('main');await root.getByRole('button',{name:new RegExp('^'+label)}).click();await expect.poll(async()=>(await world(page)).revision).toBe(revision+1)}
async function goal(page:Page,label:string){const d=page.locator('.personal-goals');if(await d.getAttribute('open')===null)await d.locator('summary').click();await command(page,label);if(await d.getAttribute('open')!==null)await d.locator('summary').click()}
async function life(page:Page,label:string){const d=page.locator('.free-actions');if(await d.getAttribute('open')===null)await d.locator('summary').first().click();await d.getByRole('button',{name:'생활',exact:true}).click();await command(page,label)}
async function scene(page:Page,label:string){await command(page,label,'현재 상황')}
async function meet(page:Page,name:string){const d=page.locator('.free-actions');if(await d.getAttribute('open')===null)await d.locator('summary').first().click();await d.getByRole('button',{name:'교류',exact:true}).click();await d.getByRole('button',{name:new RegExp('^'+name)}).click();await command(page,'대화')}
test('X14-B01 정상 생업의 삶 · 수선 분담→새로고침→생업 목표 완수→다음 상황',async({page})=>{
 await start(page);await goal(page,'세 번의 생업');const before=await world(page);expect(before.now).toBe(0);
 await life(page,'생업에 힘쓰다');await expect(page.getByRole('heading',{name:'약방 문짝의 값'})).toBeVisible();await scene(page,'함께 문제를 해결한다');await scene(page,'문틀과 경첩을');
 const prepared=await world(page);await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();expect(await world(page)).toEqual(prepared);
 await scene(page,'수선 재료값');const fixed=await world(page);expect(fixed.player.money).toBe(prepared.player.money-100);expect(fixed.eventSystem.encounters.instances[0].status).toBe('resolved');
 await page.screenshot({path:'docs/screenshots/p1.4c/livelihood.png',fullPage:true});await scene(page,'열린 약방에서');await life(page,'생업에 힘쓰다');
 const end=await world(page);expect(end.goals.records.at(-1).status).toBe('completed');expect(end.goals.active).toBeNull();expect(end.player.money).toBe(before.player.money+200);
 expect(await page.getByRole('heading',{name:'약방 문짝의 값'}).count()).toBe(0);
});
test('X14-B02 정상 배움과 의술의 삶 · 조우 치료→수련→중단/재개→일곱 날 목표',async({page})=>{
 await start(page,'길7','aspirant');await goal(page,'의술로 한 사람');await page.getByRole('button',{name:'무학',exact:true}).click();await page.getByRole('button',{name:/산문보.*경공/}).click();await command(page,'산문보 배우기');await page.getByRole('button',{name:'강호',exact:true}).click();
 await expect(page.getByRole('heading',{name:'흔들린 발끝'})).toBeVisible();await scene(page,'부상과 충돌을 줄인다');await scene(page,'발 디딤과 호흡');const s=await world(page),id=s.eventSystem.encounters.instances[0].bindings.helper,hp=s.npcs[id].hp;
 await scene(page,'의술로 다리');const healed=await world(page);expect(healed.npcs[id].hp).toBeGreaterThan(hp);expect(healed.goals.records.at(-1).id).toBe('medicine');
 await page.screenshot({path:'docs/screenshots/p1.4c/study.png',fullPage:true});await goal(page,'한 무공을 일곱');await page.getByRole('button',{name:'무학',exact:true}).click();await page.getByRole('button',{name:/산문보.*경공/}).click();await command(page,'수련 시작');await page.getByRole('button',{name:'강호',exact:true}).click();
 for(let n=0;n<10&&(await world(page)).activity;n++)await command(page,'수련 이어가기');
 const end=await world(page);expect(end.player.martial.steps).toBe(7);expect(end.goals.records.at(-1).id).toBe('practice');expect(end.goals.records.at(-1).status).toBe('completed');
});
test('X14-B03 정상 강호행과 인연의 삶 · 협상→세 사람 기억→맥락 대화와 캠페인 기회',async({page})=>{
 await page.setViewportSize({width:390,height:844});await start(page,'길7');await goal(page,'세 사람과 기억');await life(page,'산길을 살피다');await scene(page,'함께 문제를 해결한다');await scene(page,'두 사람이 낼');await scene(page,'서로 감당할');
 const resolved=await world(page);expect(resolved.eventSystem.encounters.instances[0].status).toBe('resolved');expect(resolved.facts.some((f:any)=>f.kind==='persuade'&&f.check)).toBe(true);
 await expect(page.getByRole('heading',{name:'길목에 남은 약속',exact:true})).toBeInViewport();await page.screenshot({path:'docs/screenshots/p1.4c/journey-mobile.png',fullPage:true});await meet(page,'한석');const end=await world(page);expect(end.goals.records.at(-1).id).toBe('bonds');
 await command(page,'약방 문을 여는 값','현재 대화');await command(page,'문을 계속 열어','현재 대화');await command(page,'대화 종료','현재 대화');
 expect((await world(page)).campaign.heard).toContain('han');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('X14-B04 변조 fixture 별도 · 강한 상대 공격 불가/비전투 접근·이탈',async({page})=>{
 await start(page,'길7');await life(page,'산길을 살피다');await scene(page,'함께 문제를 해결한다');await scene(page,'두 사람이 낼');const s=await world(page);s.npcs.jin_mugyeol.realm=3;
 await page.getByRole('button',{name:'시스템',exact:true}).click();page.once('dialog',d=>d.accept());await page.locator('input[type=file]').setInputFiles({name:'strong-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'2026-11-27',state:s}))});
 await expect(page.getByRole('region',{name:'현재 상황'}).getByRole('button',{name:/^진무결에게 무력/})).toBeDisabled();
 expect(await page.getByRole('region',{name:'현재 상황'}).getByRole('button',{name:/^서로 감당할/}).isEnabled()).toBe(true);
 await scene(page,'자리를 떠나');expect((await world(page)).player.alive).toBe(true);
});
