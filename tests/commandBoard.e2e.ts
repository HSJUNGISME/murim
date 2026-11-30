import {test,expect,type Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
async function world(p:Page){return p.evaluate(async()=>{const root='/src/storage/';return (await (await import(root+'save.ts')).load())!.state})}
async function start(p:Page){await p.goto('/');await p.getByRole('button',{name:/직접 만들기/}).click();await p.getByText('고급 설정',{exact:true}).click();await p.getByLabel('세계 시드').fill('command-board-normal');await p.getByRole('button',{name:/이야기 시작하기/}).click();await expect(p.getByRole('status')).toHaveText('자동 저장됨')}
async function shot(p:Page,name:string){mkdirSync('docs/screenshots/command-board',{recursive:true});await p.screenshot({path:'docs/screenshots/command-board/'+name+'.png',fullPage:true})}
test('BOARD-B01 정상 PC 현황판·7탐색/현장 분류·일지 조회 무효과→실제 판단/활동·복원',async({page:p})=>{
 await p.setViewportSize({width:1440,height:1000});await start(p);const before=await world(p);
 const board=p.getByRole('region',{name:'진행 현황판'});await expect(board).toContainText('사천');await expect(board.locator('[aria-current=step]')).toHaveText('01상황');await expect(p.getByRole('meter')).toHaveCount(2);
 const nav=p.locator('.sidebar').getByRole('navigation');await expect(nav.getByRole('button')).toHaveCount(7);
 for(const t of ['인물','인연','무학','천하','기록','시스템','강호']){await nav.getByRole('button',{name:t,exact:true}).focus();await p.keyboard.press('Enter')}
 const context=p.locator('.world');for(const label of ['사건','소식','현장'])await context.getByRole('group',{name:'주변 정보 보기'}).getByRole('button',{name:label,exact:true}).click();
 await p.locator('.action-journal>summary').click();expect(await world(p)).toEqual(before);await shot(p,'desktop');
 const story=p.getByRole('region',{name:'현재 이야기',exact:true});await story.getByRole('button',{name:/^의술과 생업/}).click();await expect(p.getByRole('status')).toHaveText('자동 저장됨');await expect(board.locator('[aria-current=step]')).toHaveText('03판단과 공방');
 await story.getByRole('button',{name:/^뜻을 정하고/}).click();await expect(board.locator('[aria-current=step]')).toHaveText('02준비와 활동');const active=await world(p);await expect(board).toContainText('활동 가능 시간');await shot(p,'preparation');
 await p.reload();await p.getByRole('button',{name:'이어하기',exact:true}).click();expect(await world(p)).toEqual(active);await expect(board.locator('[aria-current=step]')).toHaveText('02준비와 활동');
});
test('BOARD-B02 정상 모바일 현황/현장 패널·일지·Escape/키보드 메뉴·화면 넘침',async({page:p})=>{
 await p.setViewportSize({width:390,height:844});await start(p);const before=await world(p);
 await p.getByRole('button',{name:/성도 · 주변 소식/}).click();const news=p.getByRole('dialog',{name:'주변 소식',exact:true});await news.getByRole('button',{name:'사건',exact:true}).click();await expect(news.getByRole('heading',{name:'알려진 사건'})).toBeVisible();await p.keyboard.press('Escape');await expect(news).not.toBeVisible();
 await p.getByRole('button',{name:'전체 메뉴 열기'}).click();const menu=p.getByRole('dialog',{name:'주요 메뉴',exact:true});await menu.getByRole('button',{name:'무학',exact:true}).focus();await p.keyboard.press('Enter');await expect(menu).not.toBeVisible();await expect(p.getByRole('main')).toContainText('무학');await p.getByRole('button',{name:'강호 화면',exact:true}).click();expect(await world(p)).toEqual(before);
 expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await shot(p,'mobile');
 await p.setViewportSize({width:360,height:740});expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(p.getByRole('button',{name:'전체 메뉴 열기'})).toBeInViewport();
});
