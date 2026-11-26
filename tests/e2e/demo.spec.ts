import { expect,test } from '@playwright/test'
test.beforeEach(async({page})=>{await page.goto('/demo');await page.evaluate(()=>localStorage.clear());await page.reload()})
test('invitation, tutorial and pond load',async({page})=>{
  await expect(page.getByText('Một chuyến câu nhỏ.')).toBeVisible()
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await expect(page.getByText('Nhận dụng cụ câu')).toBeVisible()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await expect(page.getByLabel('Hồ câu cá. Kéo để di chuyển lưỡi câu.')).toBeVisible()
})
test('home does not show missing token error',async({page})=>{await page.goto('/');await expect(page.getByRole('heading',{name:/Hồ đang chờ/})).toBeVisible()})
test('invalid gift has dedicated error',async({page})=>{await page.goto('/g/not-valid');await expect(page.getByText('Không tìm thấy thư mời')).toBeVisible()})
