import {test,expect,type Page} from '@playwright/test';

async function world(page:Page):Promise<any>{
 return page.evaluate(()=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('murim-save-v1',1);
  request.onsuccess=()=>{const db=request.result,r=db.transaction('saves').objectStore('saves').get('auto');
   r.onsuccess=()=>{resolve(r.result.state);db.close()};r.onerror=()=>reject(r.error)};
  request.onerror=()=>reject(request.error);
 }));
}
async function start(page:Page,seed='회담0'){
 await page.goto('/');await page.getByRole('button',{name:/직접 만들기/}).click();
 await page.getByText('고급 설정',{exact:true}).click();await page.getByLabel('세계 시드').fill(seed);
 await page.getByRole('button',{name:/이야기 시작하기/}).click();
 await expect(page.getByRole('status')).toHaveText('자동 저장됨');
}
async function choose(page:Page,label:string){
 const revision=(await world(page)).revision;
 await page.getByRole('region',{name:'현재 상황',exact:true}).getByRole('button',{name:new RegExp('^'+label)}).click();
 await expect.poll(async()=>(await world(page)).revision).toBe(revision+1);
}
async function prepare(page:Page){
 for(const label of ['수레와 장부를 살핀다','한석에게 인수증을 묻는다','비어 있는 수결 칸을 묻는다','서연에게 운송 사정을 묻는다','품삯과 인수 조건을 확인한다','두 사람의 말을 모은다'])await choose(page,label);
}
async function ordinary(page:Page,group:string,label:string){
 const revision=(await world(page)).revision;
 const summary=page.locator('.free-actions > summary');
 if(!(await page.getByRole('button',{name:group,exact:true}).isVisible()))await summary.click();
 await page.getByRole('button',{name:group,exact:true}).click();
 await page.getByRole('button',{name:new RegExp('^'+label)}).click();
 await expect.poll(async()=>(await world(page)).revision).toBe(revision+1);
}
for(const path of [
 {id:'mediate',label:'두 장부를 맞춰 중재한다'},
 {id:'supply',label:'내 약초 한 묶음을 분담한다'},
 {id:'pledge',label:'품삯 1량을 담보한다'}
])test('C14-B01 세로 단면 · '+path.id,async({page})=>{
 await start(page);await expect(page.getByRole('heading',{name:'멈춰 선 수레'})).toBeVisible();
 await prepare(page);
 if(path.id==='supply')await ordinary(page,'생활','약초를 사다');
 const before=await world(page);await choose(page,path.label);
 const sent=await world(page);
 expect(sent.campaign.phase).toBe('shipping');expect(sent.campaign.method).toBe(path.id);
 if(path.id==='supply')expect(sent.player.herbs).toBe(before.player.herbs-1);
 if(path.id==='pledge')expect(sent.player.money).toBe(before.player.money-100);
 expect(sent.npcs.seo_yeon.herbs).toBe(0);
 await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();
 expect(await world(page)).toEqual(sent);
 await choose(page,'답신을 기다린다');
 await expect(page.getByRole('heading',{name:'수결 뒤의 일'})).toBeVisible();
 const arrived=await world(page);expect(arrived.npcs.seo_yeon.herbs).toBe(1);
 expect(arrived.campaign.progress).toBe(3);
 await page.screenshot({path:'docs/screenshots/p1.4a/'+path.id+'.png',fullPage:true});
 await choose(page,'청무에게 인수 내역을 전한다');
 const report=(await world(page)).campaign.reportId;expect(report).toBeTruthy();
 for(let i=0;i<3;i++)await ordinary(page,'생활','시간을 보내다');
 const end=await world(page);expect(end.eventSystem.runs.find((r:any)=>r.id===report).status).toBe('resolved');
 await page.getByRole('button',{name:'기록',exact:true}).click();
 await expect(page.getByText(/빈칸은 거짓 수결로/).first()).toBeVisible();
});
test('C14-B02 부분 성공·실패가 다른 상황을 만들고 실패 뒤 담보로 진행한다',async({page})=>{
 await start(page,'회담6');await prepare(page);await choose(page,'두 장부를 맞춰 중재한다');
 await expect(page.getByRole('heading',{name:'서로 다른 계산'}).first()).toBeVisible();
 expect((await world(page)).campaign.outcome).toBe('failure');
 await choose(page,'품삯 1량을 담보한다');await choose(page,'답신을 기다린다');
 expect((await world(page)).campaign.phase).toBe('settled');
});
test('C14-B03 모바일 키보드 장면·조회 불변·기한/단서·overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await start(page,'회담7');
 const before=await world(page);
 await page.getByRole('button',{name:'☰　메뉴',exact:true}).click();
 await page.getByRole('dialog',{name:'주요 메뉴',exact:true}).getByRole('button',{name:'기록',exact:true}).click();
 await page.getByRole('button',{name:'☰　메뉴',exact:true}).click();
 await page.getByRole('dialog',{name:'주요 메뉴',exact:true}).getByRole('button',{name:'강호',exact:true}).click();
 expect(await world(page)).toEqual(before);
 const discover=page.getByRole('button',{name:/^수레와 장부를 살핀다/});await discover.focus();await page.keyboard.press('Enter');
 await expect.poll(async()=>(await world(page)).revision).toBe(before.revision+1);
 expect(await page.evaluate(()=>document.activeElement?.tagName)).toBe('MAIN');
 for(const label of ['한석에게 인수증을 묻는다','비어 있는 수결 칸을 묻는다','서연에게 운송 사정을 묻는다','품삯과 인수 조건을 확인한다','두 사람의 말을 모은다'])await choose(page,label);
 await choose(page,'두 장부를 맞춰 중재한다');expect((await world(page)).campaign.outcome).toBe('partial');
 await expect(page.locator('.scene')).toContainText('나머지 운송의 비용 문제는 남았다.');
 await choose(page,'답신을 기다린다');expect((await world(page)).campaign.progress).toBe(2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'docs/screenshots/p1.4a/mobile-partial.png',fullPage:true});
});
test('C14-B04 대화 중 핵심 NPC 사망 상태를 복원해도 배역을 되살리지 않는다',async({page})=>{
 await start(page);await choose(page,'수레와 장부를 살핀다');await choose(page,'한석에게 인수증을 묻는다');
 const fixture=await world(page);fixture.npcs.han_seok.alive=false;fixture.npcs.han_seok.hp=0;
 await page.getByRole('button',{name:'시스템',exact:true}).click();page.once('dialog',d=>d.accept());
 await page.locator('input[type=file]').setInputFiles({name:'dead-speaker.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schemaVersion:2,contentVersion:'2',worldId:fixture.worldId,savedAtISO:'2026-11-27',slotId:'export',state:fixture}))});
 await expect(page.getByRole('status')).toContainText('가져왔습니다');
 await expect(page.getByRole('region',{name:'현재 상황'}).getByRole('button',{name:/^비어 있는 수결 칸을 묻는다/})).toHaveCount(0);
 await ordinary(page,'생활','시간을 보내다');
 expect((await world(page)).campaign.phase).toBe('cancelled');expect((await world(page)).npcs.han_seok.alive).toBe(false);
});
