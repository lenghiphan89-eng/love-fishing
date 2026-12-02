import { expect,test } from '@playwright/test'
import { catchThroughCanvas,catchThroughTouch,dragHookUntilBite } from '../helpers/canvas'

test.beforeEach(async({page})=>{await page.goto('/demo');await page.evaluate(()=>localStorage.clear());await page.reload()})
test('invitation, tutorial and pond load',async({page})=>{
  await expect(page.getByText('Một chuyến câu nhỏ.')).toBeVisible()
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await expect(page.getByText('Nhận dụng cụ câu')).toBeVisible()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await expect(page.getByLabel('Hồ câu cá. Kéo để di chuyển lưỡi câu.')).toBeVisible()
})

test('Canvas catch shows Reward Reveal and survives reload',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='chromium','Full stochastic Canvas journey runs in the dedicated Chromium project.')
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await catchThroughCanvas(page)
  await expect(page.locator('.reveal-card')).toBeVisible()
  await page.waitForTimeout(1800)
  await expect(page.locator('.reveal-card')).toBeVisible()
  await expect(page.locator('.strike-button')).toBeDisabled()
  await expect(page.locator('.bite-signal')).toHaveCount(0)
  await page.locator('.reveal-card .primary').click()
  await expect(page.locator('.strike-button')).toBeDisabled()
  await page.waitForTimeout(700)
  await expect(page.locator('.strike-button')).toBeDisabled()
  const harvested=await page.locator('.hud-total b').textContent()
  await expect(page.locator('.journal-button')).toHaveCount(0)
  await expect(page.locator('.assist')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.hud-total b')).toHaveText(harvested??'')
})

test('intentional miss keeps gameplay active',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='chromium','Timing interaction runs in the dedicated Chromium project.')
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await dragHookUntilBite(page)
  await expect.poll(()=>page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('love-fishing-demo-v1')||'{}') as {misses?:number}
    return state.misses??0
  }),{timeout:3000}).toBeGreaterThan(0)
  await expect(page.locator('.game-screen')).toBeVisible()
  await expect(page.getByText('Không thể mở thư mời')).toHaveCount(0)
})

test('touch interaction catches and reveals a reward',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='android','Touch gameplay runs in the dedicated Android emulation project.')
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await catchThroughTouch(page)
  await expect(page.locator('.reveal-card')).toBeVisible()
  await page.waitForTimeout(1800)
  await expect(page.locator('.reveal-card')).toBeVisible()
  await expect(page.locator('.strike-button')).toBeDisabled()
  await expect(page.locator('.bite-signal')).toHaveCount(0)
  await page.locator('.reveal-card .primary').click()
  await expect(page.locator('.strike-button')).toBeDisabled()
  await page.waitForTimeout(700)
  await expect(page.locator('.strike-button')).toBeDisabled()
})

test('supported viewport has no horizontal overflow or hidden primary action',async({page})=>{
  await expect(page.locator('.invite-card .primary')).toBeVisible()
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(1)
})
test('Admin does not show an unreliable player progress indicator',async({page})=>{
  await page.goto('/admin')
  await page.getByRole('button',{name:'Vào Admin demo'}).click()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.getByText('Tiến độ')).toHaveCount(0)
  const list=page.locator('.gift-list-scroll')
  await expect(list).toHaveCSS('overflow-y','auto')
  await list.evaluate(element=>{const row=element.querySelector('.gift-row');if(row)for(let index=0;index<24;index++)element.append(row.cloneNode(true))})
  expect(await list.evaluate(element=>element.scrollHeight>element.clientHeight)).toBe(true)
  await list.evaluate(element=>{element.scrollTop=element.scrollHeight})
  expect(await list.evaluate(element=>element.scrollTop)).toBeGreaterThan(0)
})
test('home does not show missing token error',async({page})=>{await page.goto('/');await expect(page.getByRole('heading',{name:/Hồ đang chờ/})).toBeVisible()})
test('invalid gift has dedicated error',async({page})=>{await page.goto('/g/not-valid');await expect(page.getByText('Không tìm thấy thư mời')).toBeVisible()})
