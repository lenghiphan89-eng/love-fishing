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

test('Canvas catch shows Reward Reveal, Journal and survives reload',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='chromium','Full stochastic Canvas journey runs in the dedicated Chromium project.')
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await catchThroughCanvas(page)
  await expect(page.locator('.reveal-card')).toBeVisible()
  await page.locator('.reveal-card .primary').click()
  await page.locator('.journal-button').click()
  await expect(page.locator('.journal-entry.found')).toHaveCount(1)
  await page.locator('.journal-close').click()
  await page.reload()
  await expect(page.locator('.journal-button b')).toHaveText('1')
})

test('intentional miss keeps gameplay active',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='chromium','Timing interaction runs in the dedicated Chromium project.')
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await dragHookUntilBite(page)
  await expect(page.locator('.strike-button')).toBeDisabled({timeout:3000})
  await expect(page.locator('.game-screen')).toBeVisible()
  await expect(page.getByText('Không thể mở thư mời')).toHaveCount(0)
})

test('touch interaction catches and reveals a reward',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='android','Touch gameplay runs in the dedicated Android emulation project.')
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await catchThroughTouch(page)
  await expect(page.locator('.reveal-card')).toBeVisible()
})

test('supported viewport has no horizontal overflow or hidden primary action',async({page})=>{
  await expect(page.locator('.invite-card .primary')).toBeVisible()
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(1)
})
test('Admin shows an accessible player progress bar',async({page})=>{
  await page.goto('/admin')
  await page.getByRole('button',{name:'Vào Admin demo'}).click()
  const progress=page.getByRole('progressbar',{name:'Tiến độ: Chưa bắt đầu'})
  await expect(progress).toBeVisible()
  await expect(progress).toHaveAttribute('aria-valuenow','0')
  await expect(page.getByText('0/7 lượt · còn 7 lượt · 0%')).toBeVisible()
})
test('home does not show missing token error',async({page})=>{await page.goto('/');await expect(page.getByRole('heading',{name:/Hồ đang chờ/})).toBeVisible()})
test('invalid gift has dedicated error',async({page})=>{await page.goto('/g/not-valid');await expect(page.getByText('Không tìm thấy thư mời')).toBeVisible()})
