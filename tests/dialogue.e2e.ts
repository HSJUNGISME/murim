import {test,expect,type Page} from '@playwright/test';
async function world(page:Page):Promise<any>{return page.evaluate(()=>new Promise((resolve,reject)=>{const req=indexedDB.open('murim-save-v1',1);req.onsuccess=()=>{const db=req.result,r=db.transaction('saves').objectStore('saves').get('auto');r.onsuccess=()=>{resolve(r.result.state);db.close()};r.onerror=()=>reject(r.error)};req.onerror=()=>reject(req.error)}))}
async function start(page:Page){await page.goto('/');await page.getByRole('button',{name:/직접 만들기/}).click();await page.getByRole('button',{name:/이야기 시작하기/}).click();await expect(page.getByRole('status')).toHaveText('자동 저장됨')}
async function click(page:Page,label:string,dialogue=true){const revision=(await world(page)).revision;const region=dialogue?page.getByRole('region',{name:'현재 대화',exact:true}):page.getByRole('main');await region.getByRole('button',{name:new RegExp('^'+label)}).click();await expect.poll(async()=>(await world(page)).revision).toBe(revision+1)}
async function meet(page:Page,name:string){const free=page.locator('.free-actions');if(!await free.getByRole('button',{name:'교류',exact:true}).isVisible())await free.locator('summary').first().click();await free.getByRole('button',{name:'교류',exact:true}).click();await free.getByRole('button',{name:new RegExp('^'+name)}).click();await click(page,'대화',false)}
async function life(page:Page){const free=page.locator('.free-actions');if(!await free.getByRole('button',{name:'생활',exact:true}).isVisible())await free.locator('summary').first().click();await free.getByRole('button',{name:'생활',exact:true}).click();await click(page,'시간을 보내다',false)}
test('D14-B01 한석의 환자 화제→서연 구급 약재→수령 답신→다른 행동',async({page})=>{
 await start(page);await meet(page,'한석');await click(page,'환자의 다음 끼니');await click(page,'약방 밖에서 필요한 일을 묻는다');await click(page,'서연에게 구급 약재를');
 const sent=await world(page);expect(sent.eventSystem.runs.find((r:any)=>r.story==='dialogue_clinic').clock).toBe(0);expect(sent.npcs.seo_yeon.herbs).toBe(0);
 await page.screenshot({path:'docs/screenshots/p1.4b/clinic.png',fullPage:true});
 await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();expect(await world(page)).toEqual(sent);
 await click(page,'대화 종료');await life(page);const end=await world(page);expect(end.npcs.seo_yeon.herbs).toBe(1);expect(end.eventSystem.runs.find((r:any)=>r.story==='dialogue_clinic').status).toBe('resolved');
 await meet(page,'서연');await click(page,'표물과 사람');await click(page,'표행에 필요한 도움을 묻는다');await click(page,'약방에 확인을');expect((await world(page)).eventSystem.runs.some((r:any)=>r.story==='waybill')).toBe(true);
});
test('D14-B02 진무결 문답→청무 답신→이동→청성보법 전수',async({page})=>{
 await start(page);await meet(page,'진무결');await click(page,'사문의 이름');await click(page,'스승에게도 반론');await click(page,'청무에게 문답을');
 await click(page,'대화 종료');for(let i=0;i<3;i++)await life(page);
 expect((await world(page)).eventSystem.runs.find((r:any)=>r.story==='dialogue_lesson').status).toBe('resolved');
 await page.getByRole('button',{name:'천하',exact:true}).click();await click(page,'청성으로 이동',false);
 await page.getByRole('button',{name:'강호',exact:true}).click();await meet(page,'청무');await click(page,'가르치는 사람의 빚');await click(page,'질문을 받는 스승');await click(page,'청성보법을 배울');
 await page.screenshot({path:'docs/screenshots/p1.4b/lesson.png',fullPage:true});
 await click(page,'전수받기');expect((await world(page)).player.martial.steps).toBe(0);
});
test('D14-B03 모바일 키보드·다른 의견·재독·종료·저장복원·조회 불변',async({page})=>{
 await page.setViewportSize({width:390,height:844});await start(page);await meet(page,'한석');await click(page,'살린다는 말의 무게');await click(page,'실패한 치료 뒤에도');
 await click(page,'다른 생각을 이야기한다');const s=await world(page);expect(s.facts.at(-1).outcome).toBeTruthy();
 expect(await page.getByRole('region',{name:'현재 대화'}).getByRole('button',{name:/^다른 생각/}).isDisabled()).toBe(true);
 await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();expect(await world(page)).toEqual(s);
 await page.getByRole('region',{name:'현재 대화'}).getByRole('button',{name:/^다른 화제/}).focus();await page.keyboard.press('Enter');
 await expect.poll(async()=>(await world(page)).revision).toBe(s.revision+1);const before=await world(page);
 await page.getByRole('region',{name:'현재 대화'}).getByRole('button',{name:/^약방 문/}).focus();expect(await world(page)).toEqual(before);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'docs/screenshots/p1.4b/mobile.png',fullPage:true});await click(page,'대화 종료');
 expect(await page.getByRole('region',{name:'현재 대화'}).count()).toBe(0);
});
test('D14-B04 대화 중 상대 사망 저장을 가져와 현재 대사를 닫는다',async({page})=>{
 await start(page);await meet(page,'한석');await click(page,'약방 문');const s=await world(page);s.npcs.han_seok.alive=false;
 await page.getByRole('button',{name:'시스템',exact:true}).click();page.once('dialog',d=>d.accept());
 await page.locator('input[type=file]').setInputFiles({name:'dead.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:s.worldId,slotId:'auto',savedAtISO:'2026-11-27',state:s}))});
 await expect(page.getByRole('region',{name:'현재 대화'})).toContainText('더는 대화할 수');
 expect(await page.getByRole('region',{name:'현재 대화'}).getByRole('button').count()).toBe(1);
 await click(page,'대화 종료');
});
