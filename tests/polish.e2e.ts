import {test,expect,type Page} from '@playwright/test';
const base={version:'test',status:'CANON',source:'test fixture',creator:'test fixture',license:'test fixture',rightsRecord:'test fixture'};
const images=[
 {...base,id:'portrait',type:'portrait',characterId:'han_seok',path:'/art/characters/portrait.png',alt:'한석 초상 검수'},
 {...base,id:'character',type:'character',characterId:'han_seok',path:'/art/characters/character.png',alt:'한석 대표 이미지 검수'},
 {...base,id:'location',type:'location',locationId:'chengdu',path:'/art/locations/chengdu.png',alt:'성도 장소 검수'},
 {...base,id:'key',type:'key_visual',campaignId:'sichuan_fracture',path:'/art/key-visuals/test.png',alt:'캠페인 검수'},
 {...base,id:'scene',type:'scene',eventId:'jin_reason',path:'/art/scenes/test.png',alt:'개인 사건 검수'}
];
const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jKX8AAAAASUVORK5CYII=','base64');
async function assets(page:Page,failed=false){await page.route('**/src/data/assets.json*',r=>r.fulfill({contentType:'application/javascript',body:'export default '+JSON.stringify(images)}));await page.route('**/art/**/*.png',r=>r.fulfill(failed?{status:404,body:''}:{contentType:'image/png',body:pixel}))}
async function start(page:Page){await page.goto('/');await page.getByRole('button',{name:/직접 만들기/}).click();await page.getByPlaceholder('무명').fill('검수인');await page.getByText('고급 설정',{exact:true}).click();await page.getByLabel('세계 시드').fill('회담0');await page.getByRole('button',{name:/이야기 시작하기/}).click();await expect(page.getByRole('status')).toHaveText('자동 저장됨')}
async function menu(page:Page,label:string){if(await page.locator('.mobile-tools').isVisible()){await page.getByRole('button',{name:/☰.*메뉴/}).click();await page.getByRole('dialog',{name:'주요 메뉴',exact:true}).getByRole('button',{name:label,exact:true}).click()}else await page.getByRole('button',{name:label,exact:true}).click()}
const main=(page:Page)=>page.getByRole('main');
test('P15-B01 이미지 manifest fixture · 각 유형을 실제 정상 플레이 화면에 분리하고 저장/이어하기',async({page})=>{
 await assets(page);await start(page);await expect(main(page).getByRole('img',{name:'성도 장소 검수'})).toBeVisible();await expect(main(page).getByRole('img',{name:'캠페인 검수'})).toHaveCount(0);
 await main(page).getByRole('button',{name:/한석 · 이야기/}).click();await expect(page.locator('.dialogue-scene .portrait-artwork img')).toBeVisible();await expect(main(page).locator('.location-artwork')).toHaveCount(0);await main(page).getByRole('button',{name:/^대화 종료/}).click();await expect(main(page).getByRole('img',{name:'캠페인 검수'})).toBeVisible();
 await menu(page,'인연');await main(page).getByRole('button',{name:/한석/}).click();await expect(main(page).getByRole('img',{name:'한석 대표 이미지 검수'})).toBeVisible();await expect(main(page).locator('.key_visual-artwork')).toHaveCount(0);
 await menu(page,'천하');await expect(main(page).getByRole('img',{name:'성도 장소 검수'})).toBeVisible();await menu(page,'강호');if(!await page.locator('.free-actions').getAttribute('open').then(v=>v!==null))await page.locator('.free-actions > summary').click();await main(page).getByRole('button',{name:'사연',exact:true}).click();await main(page).getByRole('button',{name:/검을 내려놓는 까닭 · 현장의/}).click();await expect(main(page).getByRole('img',{name:'개인 사건 검수'})).toBeVisible();await expect(main(page).locator('.key_visual-artwork')).toHaveCount(0);
 await page.screenshot({path:'docs/screenshots/p1.5/asset-slots-fixture.png',fullPage:true});await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();await expect(main(page).getByRole('heading',{name:'검을 내려놓는 까닭'})).toBeVisible();await expect(main(page).getByRole('img',{name:'개인 사건 검수'})).toBeVisible();
});
test('P15-B02 모바일 이미지 실패 fixture · 전수/수련/이동/저장이 텍스트로 유지',async({page})=>{
 await page.setViewportSize({width:390,height:844});await assets(page,true);await start(page);await expect(main(page).locator('.location-artwork img')).toHaveCount(0);
 await main(page).getByRole('button',{name:/한석 · 이야기/}).click();await expect(page.locator('.dialogue-scene .portrait-artwork img')).toHaveCount(0);await main(page).getByRole('button',{name:/^대화 종료/}).click();
 await menu(page,'무학');await main(page).getByRole('button',{name:/^기초토납.*심법/}).click();await main(page).getByRole('button',{name:/기초토납 배우기/}).click();await page.getByLabel('수련 기간').selectOption('1');await main(page).getByRole('button',{name:/수련 시작/}).click();await expect(main(page).locator('.sheet-detail')).toContainText('1일');await expect(main(page).locator('.sheet-detail')).toBeInViewport();
 await menu(page,'천하');await main(page).getByRole('button',{name:'당가으로 이동'}).click();await menu(page,'강호');await expect(main(page).getByText(/사천.*당가/).first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'docs/screenshots/p1.5/mobile-fallback.png',fullPage:true});
 await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();await expect(main(page).getByText(/사천.*당가/).first()).toBeVisible();
});
