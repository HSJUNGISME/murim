import {test,expect,type Page} from '@playwright/test';
async function start(page:Page){
 await page.getByRole('button',{name:/직접 만들기/}).click();
 await page.getByRole('button',{name:/이야기 시작하기/}).click();
}
async function talk(page:Page){
 await page.getByRole('button',{name:'교류',exact:true}).click();
 await page.getByRole('main').getByRole('button',{name:/당소연/}).click();
 await page.getByRole('button',{name:/^대화/}).click();
}
async function life(page:Page,name:RegExp){
 await page.getByRole('button',{name:'생활',exact:true}).click();
 await page.getByRole('button',{name}).click();
}
async function navigate(page:Page,name:string){
 if(await page.locator('.mobile-tools').isVisible())await page.getByRole('button',{name:/☰.*메뉴/}).click();
 await page.getByRole('navigation',{name:'주요 메뉴'}).getByRole('button',{name,exact:true}).click();
}
async function saved(page:Page){await expect(page.getByRole('status').last()).toHaveText('자동 저장됨')}
test('U02 시작, 교류, 수련, 요청, 저장과 새로고침',async({page})=>{
 await page.goto('/');await start(page);await saved(page);
 await talk(page);await expect(page.getByText(/당소연이라 해요/)).toBeVisible();await saved(page);
 await life(page,/약초를 사다/);await expect(page.getByText(/약초 한 묶음을 샀다/)).toBeVisible();await saved(page);
 await page.getByRole('button',{name:'무학',exact:true}).click();await page.getByRole('button',{name:/기초토납.*심법/}).click();await page.getByRole('button',{name:/기초토납 배우기/}).click();await saved(page);
 await page.getByRole('button',{name:/수련 시작/}).click();await saved(page);await page.getByRole('button',{name:'강호',exact:true}).click();
 await expect(page.getByText(/멈춘 수련/)).toBeVisible();await page.getByRole('button',{name:/남은 수련 그만두기/}).click();await saved(page);
 await page.getByRole('button',{name:/약초 한 묶음 보내기/}).click();await expect(page.getByText(/약초를 꾸려/)).toBeVisible();await saved(page);
 await page.reload();await page.getByRole('button',{name:'이어하기'}).click();await expect(page.getByText(/약초를 꾸려/)).toBeVisible();
 await page.getByRole('button',{name:'기록',exact:true}).click();await expect(page.getByText(/약초를 꾸려/)).toBeVisible();
});
for(const [width,height] of [[360,800],[390,844],[768,1024],[1440,900]])test(`U04 ${width}×${height} 가로 넘침 없음`,async({page})=>{await page.setViewportSize({width,height});await page.goto('/');await start(page);await saved(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();await navigate(page,'천하');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy()});
test('S02 유효하지 않은 가져오기는 기존 저장을 보존한다',async({page})=>{
 await page.goto('/');await start(page);await saved(page);await life(page,/생업에 힘쓰다/);await saved(page);await page.getByRole('button',{name:'시스템',exact:true}).click();
 await page.locator('input[type=file]').setInputFiles({name:'future.json',mimeType:'application/json',buffer:Buffer.from('{"schemaVersion":999}')});await expect(page.getByRole('status').last()).toContainText('가져오기 실패');
 await page.reload();await page.getByRole('button',{name:'이어하기'}).click();await expect(page.getByText(/품삯 1량/)).toBeVisible();
});
test('S04 두 탭에서 오래된 저장은 덮어쓰지 않는다',async({browser})=>{
 const context=await browser.newContext();const a=await context.newPage();await a.goto('/');await start(a);await saved(a);
 const b=await context.newPage();await b.goto('/');await b.getByRole('button',{name:'이어하기'}).click();await expect(b.getByRole('status').last()).toHaveText('자동 저장을 불러왔습니다.');
 await life(a,/생업에 힘쓰다/);await expect(a.getByText(/품삯 1량/)).toBeVisible();await expect.poll(()=>a.evaluate(()=>new Promise<number>((resolve,reject)=>{const req=indexedDB.open('murim-save-v1',1);req.onsuccess=()=>{const db=req.result;const get=db.transaction('saves').objectStore('saves').get('auto');get.onsuccess=()=>{resolve(get.result.state.revision);db.close()};get.onerror=()=>reject(get.error)};req.onerror=()=>reject(req.error)}))).toBe(1);
 await life(b,/시간을 보내다/);await expect(b.getByRole('status').last()).toContainText('충돌');
 await b.reload();await b.getByRole('button',{name:'이어하기'}).click();await expect(b.getByText(/품삯 1량/)).toBeVisible();await context.close();
});
test('S02 내보낸 파일을 검증해 이전 상태로 복원한다',async({page},info)=>{
 await page.goto('/');await start(page);await saved(page);await life(page,/생업에 힘쓰다/);await saved(page);await page.getByRole('button',{name:'시스템',exact:true}).click();
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:/저장 파일 내보내기/}).click();const download=await downloadPromise;const path=info.outputPath('save.json');await download.saveAs(path);
 await page.getByRole('button',{name:'강호',exact:true}).click();await life(page,/시간을 보내다/);await expect(page.getByText('하루가 흘렀다.')).toBeVisible();await saved(page);
 await page.getByRole('button',{name:'시스템',exact:true}).click();page.once('dialog',dialog=>dialog.accept());await page.locator('input[type=file]').setInputFiles(path);await expect(page.getByText(/품삯 1량/)).toBeVisible();
});
test('수동 슬롯에 저장하고 불러온다',async({page})=>{
 await page.goto('/');await start(page);await saved(page);await life(page,/생업에 힘쓰다/);await saved(page);await page.getByRole('button',{name:'시스템',exact:true}).click();await page.getByRole('button',{name:/수동 저장하기/}).click();await expect(page.getByRole('status').last()).toHaveText('수동 저장됨');
 await page.getByRole('button',{name:'강호',exact:true}).click();await life(page,/시간을 보내다/);await expect(page.getByText('하루가 흘렀다.')).toBeVisible();await saved(page);await page.getByRole('button',{name:'시스템',exact:true}).click();page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:/수동 저장 불러오기/}).click();await expect(page.getByText(/품삯 1량/)).toBeVisible();
});
test('S01 기존 v1 자동 저장을 불러와 다음 행동에서 v2로 보존한다',async({page})=>{
 await page.goto('/');await start(page);await saved(page);
 await page.evaluate(()=>new Promise<void>((resolve,reject)=>{const req=indexedDB.open('murim-save-v1',1);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('saves','readwrite');const store=tx.objectStore('saves');const get=store.get('auto');get.onsuccess=()=>{const e=get.result;delete e.state.eventSystem;delete e.state.player.medicine;Object.values(e.state.npcs).forEach((npc)=>delete (npc as {medicine?:number}).medicine);e.schemaVersion=e.state.schemaVersion=1;e.contentVersion=e.state.contentVersion='1';store.put(e,'auto')};tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)};req.onerror=()=>reject(req.error)}));
 await page.reload();await page.getByRole('button',{name:'이어하기'}).click();await expect(page.getByRole('status').last()).toHaveText('자동 저장을 불러왔습니다.');await life(page,/생업에 힘쓰다/);await expect(page.getByText(/품삯 1량/)).toBeVisible();await saved(page);
 const savedVersion=await page.evaluate(()=>new Promise<number>((resolve,reject)=>{const req=indexedDB.open('murim-save-v1',1);req.onsuccess=()=>{const db=req.result;const get=db.transaction('saves').objectStore('saves').get('auto');get.onsuccess=()=>{resolve(get.result.schemaVersion);db.close()};get.onerror=()=>reject(get.error)};req.onerror=()=>reject(req.error)}));expect(savedVersion).toBe(2);
});
async function revision(page:Page){return page.evaluate(()=>new Promise<number>((resolve,reject)=>{const request=indexedDB.open('murim-save-v1',1);request.onsuccess=()=>{const db=request.result;const get=db.transaction('saves').objectStore('saves').get('auto');get.onsuccess=()=>{resolve(get.result.state.revision);db.close()};get.onerror=()=>reject(get.error)};request.onerror=()=>reject(request.error)}))}
async function requestScene(page:Page){await page.goto('/');await start(page);await saved(page);await talk(page);await expect.poll(()=>revision(page)).toBe(1);for(let n=2;n<=4;n++){await life(page,/시간을 보내다/);await expect.poll(()=>revision(page)).toBe(n)}await expect(page.getByText('당소연의 부탁')).toBeVisible()}
test('U02 직접 치료 선택의 판정 결과가 저장된다',async({page})=>{await requestScene(page);await page.getByRole('button',{name:/곁에서 치료를 돕기/}).click();await expect.poll(()=>revision(page)).toBe(5);const result=await page.evaluate(()=>new Promise<{outcome:string;memories:number}>((resolve,reject)=>{const req=indexedDB.open('murim-save-v1',1);req.onsuccess=()=>{const db=req.result;const get=db.transaction('saves').objectStore('saves').get('auto');get.onsuccess=()=>{const s=get.result.state;resolve({outcome:s.eventSystem.instances.find((x:{templateId:string})=>x.templateId==='care')?.outcome,memories:s.memories.filter((m:{text:string})=>m.text==='치료를 함께했다.').length});db.close()};get.onerror=()=>reject(get.error)};req.onerror=()=>reject(req.error)}));expect(result.outcome).toBeTruthy();expect(result.memories).toBe(1)});
test('U02 제3자에게 도움을 맡기면 약초가 전달 대기열에 들어간다',async({page})=>{await requestScene(page);await page.getByRole('button',{name:/의원에게 도움을 부탁하기/}).click();await expect.poll(()=>revision(page)).toBe(5);await expect(page.getByText(/한석에게 당소연의 환자를 도와 달라고/)).toBeVisible();const parcel=await page.evaluate(()=>new Promise<{from:string;herbs:number}>((resolve,reject)=>{const req=indexedDB.open('murim-save-v1',1);req.onsuccess=()=>{const db=req.result;const get=db.transaction('saves').objectStore('saves').get('auto');get.onsuccess=()=>{const s=get.result.state;resolve({from:s.eventSystem.jobs.find((j:{kind:string})=>j.kind==='item')?.from,herbs:s.npcs.tang_soyeon.herbs});db.close()};get.onerror=()=>reject(get.error)};req.onerror=()=>reject(req.error)}));expect(parcel.from).toBe('han_seok');expect(parcel.herbs).toBe(0)});
test('새 사연을 시작하고 발송 중 새로고침한 뒤 답신을 읽는다',async({page})=>{
 await page.goto('/');await start(page);await saved(page);
 await page.getByRole('button',{name:'사연',exact:true}).click();await page.getByRole('button',{name:/찢어진 표행 장부/}).click();
 await expect.poll(()=>revision(page)).toBe(1);
 await page.reload();await page.getByRole('button',{name:'이어하기'}).click();
 for(let i=2;i<=3;i++){await life(page,/시간을 보내다/);await expect.poll(()=>revision(page)).toBe(i)}
 await page.getByRole('button',{name:'기록',exact:true}).click();
 await expect(page.getByText(/이름 대신 손도장/)).toBeVisible();
});

test('P1.2 화면 기록 · 로컬 서체 · 조회 불변 · 키보드 행동',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const external:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url())});
 await page.goto('/');
 await page.getByRole('button',{name:/직접 만들기/}).waitFor();
 await page.evaluate(()=>document.fonts.ready);
 const shot=(name:string)=>page.screenshot({path:'docs/screenshots/p1.2/'+name+'.png',animations:'disabled'});
 await shot('01-start');
 await page.getByRole('button',{name:/직접 만들기/}).click();
 await page.getByPlaceholder('무명').fill('윤지안');
 await shot('02-creation');
 await page.getByRole('button',{name:/이야기 시작하기/}).click();await saved(page);
 expect(await page.evaluate(()=>[...document.fonts].some(f=>f.family==='Pretendard'&&f.status==='loaded'))).toBe(true);
 expect(await page.locator('h1').evaluate(n=>getComputedStyle(n).fontFamily)).toContain('Pretendard');
 expect(await page.locator('.brand span').evaluate(n=>getComputedStyle(n).fontFamily)).toBe('serif');
 await shot('03-scene');
 await navigate(page,'인물');await shot('04-character');
 await navigate(page,'무학');await expect(page.getByRole('button',{name:/수련 시작/})).toHaveCount(0);
 await page.getByRole('button',{name:/기초토납.*심법/}).click();await shot('05-martial');
 await navigate(page,'천하');await shot('06-map');
 await navigate(page,'강호');await page.getByRole('button',{name:'교류',exact:true}).press('Enter');await page.getByRole('main').getByRole('button',{name:/당소연/}).focus();await page.keyboard.press('Enter');
 await expect.poll(()=>revision(page)).toBe(0);
 await page.getByRole('button',{name:/^대화/}).focus();await page.keyboard.press('Space');
 await expect.poll(()=>revision(page)).toBe(1);await navigate(page,'인연');
 await page.getByRole('main').getByRole('button',{name:/당소연/}).click();await shot('07-relationship');
 await navigate(page,'기록');await shot('08-chronicle');
 await page.setViewportSize({width:390,height:844});await navigate(page,'강호');
 await shot('09-mobile-scene');
 await page.getByRole('button',{name:/☰.*메뉴/}).focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('dialog')).toBeVisible();await shot('10-mobile-menu');await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
test('무작위 생성은 새 시드를 쓰고 두 시작점 모두 설계 나이로 제한한다',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:/무작위 생성/}).click();
 await page.getByText('고급 설정',{exact:true}).click();
 const seed=await page.getByLabel('세계 시드').inputValue();await page.getByRole('button',{name:'다시 뽑기'}).click();
 expect(await page.getByLabel('세계 시드').inputValue()).not.toBe(seed);
 await page.getByRole('button',{name:/생성 방식/}).click();await page.getByRole('button',{name:/직접 만들기/}).click();
 await page.getByRole('button',{name:'이름 뽑기'}).click();expect(await page.getByPlaceholder('무명').inputValue()).toBeTruthy();
 for(const id of ['commoner','aspirant']){
  await page.getByLabel('출발지').selectOption(id);
  expect(await page.getByLabel('나이').locator('option').allTextContents()).toEqual(['16세','17세','18세','19세','20세']);
 }
 await page.getByRole('button',{name:/이야기 시작하기/}).click();await saved(page);
 await expect(page.getByRole('button',{name:/입문 시험에 응하다/})).toBeVisible();
});

test('모바일에서 주변 소식으로 인물을 선택하고 설득 결과를 기록에서 확인한다',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto('/');await start(page);await saved(page);
 await page.getByRole('button',{name:'성도 · 주변 소식'}).click();
 await page.getByRole('dialog',{name:'주변 소식'}).getByRole('button',{name:/서연/}).click();
 await expect.poll(()=>revision(page)).toBe(0);
 const persuade=page.getByRole('button',{name:/^설득/});
 await expect(persuade).toBeInViewport();
 await persuade.click();await expect.poll(()=>revision(page)).toBe(1);
 const result=await page.locator('.scene > p').allTextContents();
 await navigate(page,'기록');await page.getByLabel('분류').selectOption('인연');
 await expect(page.locator('.log').first()).toContainText(result.at(-1)!);
 await expect(page.locator('.log').first()).toContainText('서연');
});
