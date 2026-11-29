import {test,expect,type Page} from '@playwright/test';
async function world(page:Page):Promise<any>{return page.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open('murim-save-v1',1);r.onsuccess=()=>{const db=r.result,q=db.transaction('saves').objectStore('saves').get('auto');q.onsuccess=()=>{resolve(q.result.state);db.close()};q.onerror=()=>reject(q.error)};r.onerror=()=>reject(r.error)}))}
async function start(page:Page,scenario='commoner',seed='회담0'){
 await page.goto('/');await page.getByRole('button',{name:/직접 만들기/}).click();if(scenario==='birth')await page.getByLabel('시작 시점').selectOption('birth');await page.getByLabel('출발지').selectOption(scenario);await page.getByText('고급 설정',{exact:true}).click();await page.getByLabel('세계 시드').fill(seed);await page.getByRole('button',{name:/이야기 시작하기/}).click();await expect(page.getByRole('status')).toHaveText('자동 저장됨');
}
async function click(page:Page,label:string,region?:string){const rev=(await world(page)).revision;const root=region?page.getByRole('region',{name:region,exact:true}):page.getByRole('main');await root.getByRole('button',{name:new RegExp('^'+label)}).click();await expect.poll(async()=>(await world(page)).revision).toBe(rev+1)}
const scene=(p:Page,label:string)=>click(p,label,'현재 상황');
async function free(page:Page,group:string,label:string){const d=page.locator('.free-actions');if(await d.getAttribute('open')===null)await d.locator('summary').first().click();await d.getByRole('button',{name:group,exact:true}).click();await click(page,label)}
async function discover(page:Page,title:string){
 for(let n=0;n<4;n++){const d=page.locator('.free-actions');if(await d.getAttribute('open')===null)await d.locator('summary').first().click();await d.getByRole('button',{name:'사연',exact:true}).click();const b=d.getByRole('button',{name:new RegExp('^'+title+' · 현장의 사정을')});if(await b.count()){await click(page,title+' · 현장의 사정을');return}await free(page,'생활','시간을 보내다')}throw Error('정상 대기 후에도 현장 기회가 없음: '+title);
}
async function help(page:Page,listen:string,commit:string){await scene(page,'내 몫을 보태고');await scene(page,listen);await scene(page,commit)}
async function menu(page:Page,label:string){if(await page.locator('.mobile-tools').isVisible()){await page.getByRole('button',{name:/메뉴$/}).click();await page.getByRole('dialog',{name:'주요 메뉴',exact:true}).getByRole('button',{name:label,exact:true}).click()}else await page.getByRole('button',{name:label,exact:true}).click()}
async function capture(page:Page,name:string){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'docs/screenshots/p1.4d/'+name+'.png',fullPage:true})}
test('C15-B01 정상 성도 캠페인 도입→동행의 증언→후속4편의 강호',async({page})=>{
 await start(page);for(const label of ['수레와 장부를 살핀다','한석에게 인수증을 묻는다','비어 있는 수결 칸을 묻는다','서연에게 운송 사정을 묻는다','품삯과 인수 조건을 확인한다','두 사람의 말을 모은다','품삯 1량을 담보한다','답신을 기다린다'])await scene(page,label);
 await discover(page,'두 번 묶인 매듭');await help(page,'두 사람의 말을 따로','품삯을 보태');let s=await world(page);expect(s.eventSystem.encounters.episodes.at(-1).status).toBe('resolved');
 await scene(page,'이야기를 마치고');await menu(page,'천하');await click(page,'청성으로 이동');await menu(page,'강호');await discover(page,'칼집 없는 가르침');await help(page,'시범을 멈추고','쉬는 제자의');
 await scene(page,'이야기를 마치고');await menu(page,'천하');await click(page,'성도으로 이동');await menu(page,'강호');await discover(page,'빈 마당의 차례');await help(page,'겨룰 목적과','마당 정리를');
 await scene(page,'이야기를 마치고');await free(page,'생활','약초를 사다');await menu(page,'천하');await click(page,'당가으로 이동');await menu(page,'강호');await discover(page,'각자의 강호');await help(page,'약과 함께','개인 재고를');
 s=await world(page);expect(s.eventSystem.encounters.episodes.filter((i:any)=>i.template.startsWith('fracture_')&&i.status==='resolved')).toHaveLength(4);expect(s.player.herbs).toBe(0);await capture(page,'campaign');
});
test('C15-B02 정상 청성 입문→스승의 빈자리→실제 심법 전수와 수련',async({page})=>{
 await start(page,'aspirant','회담0');await discover(page,'남겨 둘 빈자리');await help(page,'제자가 틀린 이유','제자의 속도');const before=await world(page);await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();expect(await world(page)).toEqual(before);
 await menu(page,'무학');await page.getByRole('button',{name:/^청성심법/}).click();await click(page,'청성심법 배우기');expect((await world(page)).player.martial.qing_breath).toBe(0);await page.getByLabel('수련 기간').selectOption('1');await click(page,'수련 시작');expect((await world(page)).player.martial.qing_breath).toBe(1);
 await capture(page,'study');await menu(page,'강호');await discover(page,'칼날 밖의 문답');await help(page,'제자의 대답을','검을 내려놓고');expect((await world(page)).eventSystem.encounters.episodes.at(-1).status).toBe('resolved');
});
test('C15-B03 정상 강호행/표행→청성 이동/기연→이미지 없는 모바일 서사',async({page})=>{
 await page.setViewportSize({width:390,height:844});await start(page,'commoner','길7');await discover(page,'돌아가는 길의 동행');await help(page,'짐의 무게와','품삯을 내고');await scene(page,'이야기를 마치고');await menu(page,'천하');await click(page,'청성으로 이동');await menu(page,'강호');await free(page,'생활','시간을 보내다');await free(page,'생활','시간을 보내다');await menu(page,'무학');await page.getByRole('button',{name:/^산문보/}).click();await click(page,'산문보 배우기');await menu(page,'강호');
 await discover(page,'돌에 남지 않은 발자국');await help(page,'젖은 돌과','먼저 가는 사람');await capture(page,'journey-mobile');expect((await world(page)).eventSystem.encounters.episodes.at(-1).status).toBe('resolved');expect(await page.locator('.scene-artwork img').count()).toBe(0);
});
test('C15-B04 정상 독자 생업→인물의 약속→후속 기억 대화/미참여 캠페인 진행',async({page})=>{
 await start(page);await discover(page,'검을 내려놓는 까닭');await help(page,'그가 누구와','그와 함께 동료');await scene(page,'지금 함께 있는 당사자');await click(page,'검을 내려놓는 까닭에 관하여');await expect(page.getByText(/검집을 맡아/).first()).toBeVisible();await click(page,'그 말에 담긴');await click(page,'답을 정하지');await click(page,'대화 종료');
 for(let n=0;n<15;n++)await free(page,'생활','생업에 힘쓰다');const s=await world(page);expect(s.campaign.attempts).toEqual([]);expect(s.campaign.phase).not.toBe('open');expect(s.eventSystem.encounters.episodes.some((i:any)=>i.template==='jin_reason'&&i.status==='resolved')).toBe(true);await capture(page,'independent');
});
test('C15-B05 에셋 manifest fixture: 이미지 404여도 현재 장면과 선택 정상',async({page})=>{
 let requested=false;await page.route('**/src/data/assets.json*',route=>route.fulfill({contentType:'application/javascript',body:'export default '+JSON.stringify([{id:'test',eventId:'jin_reason',type:'scene',path:'/art/test.webp',alt:'검수용 이미지',version:'1',status:'CANON',source:'test fixture',creator:'test fixture',license:'test fixture',rightsRecord:'test fixture'}])}));
 await page.route('**/art/test.webp',route=>{requested=true;return route.fulfill({status:404,body:''})});await start(page);await discover(page,'검을 내려놓는 까닭');await expect.poll(()=>requested).toBe(true);await expect(page.locator('.scene-artwork img')).toHaveCount(0);await help(page,'그가 누구와','그와 함께 동료');expect((await world(page)).eventSystem.encounters.episodes.at(-1).status).toBe('resolved');
});
