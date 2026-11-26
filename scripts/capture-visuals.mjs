import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const mode=process.argv[2]??'after'
const base=process.env.PREVIEW_URL??'http://127.0.0.1:5173'
const output=path.resolve('docs','screenshots',mode)
await mkdir(output,{recursive:true})
const browser=await chromium.launch()

async function open(viewport,name){
  const context=await browser.newContext({viewport,deviceScaleFactor:1})
  const page=await context.newPage()
  await page.goto(`${base}/demo`)
  await page.evaluate(()=>localStorage.clear())
  await page.reload()
  await page.screenshot({path:path.join(output,`${name}-title.png`),fullPage:true})
  await page.getByRole('button',{name:'Đi câu thử xem'}).click()
  await page.getByRole('button',{name:'Biết rồi, để tui câu'}).click()
  await page.waitForTimeout(500)
  await page.screenshot({path:path.join(output,`${name}-gameplay-day.png`),fullPage:true})
  if(mode==='after'){
    await page.evaluate(()=>{const key='love-fishing-demo-v1',s=JSON.parse(localStorage.getItem(key));const categories=['fish','fish','fish','oddity','oddity','bonus'],names=['Cá vàng tài lộc','Cá đại gia','Cá nóc đang quạu','Chiếc dép thất lạc','Chiếc ủng bí ẩn','Vịt vàng đi lạc'];s.catches=s.objects.slice(0,6).map((o,i)=>({objectId:o.id,kind:o.kind,name:names[i],category:categories[i],reward:i<3?(i+1)*12800:0,caughtAt:new Date().toISOString()}));s.objects.slice(0,6).forEach((o,i)=>{o.caught=true;o.revealedReward=s.catches[i].reward});s.catchTotal=76800;s.remainingTurns=1;s.screen='playing';localStorage.setItem(key,JSON.stringify(s))})
    await page.reload();await page.waitForTimeout(350);await page.screenshot({path:path.join(output,`${name}-gameplay-night.png`),fullPage:true})
    await page.getByRole('button',{name:/NHẬT KÝ/}).click();await page.waitForTimeout(200);await page.screenshot({path:path.join(output,`${name}-journal.png`),fullPage:true})
    await page.getByRole('button',{name:'Đóng sổ'}).click()
    await page.evaluate(()=>{const key='love-fishing-demo-v1',s=JSON.parse(localStorage.getItem(key));s.screen='reveal';localStorage.setItem(key,JSON.stringify(s))});await page.reload();await page.waitForTimeout(350);await page.screenshot({path:path.join(output,`${name}-reward.png`),fullPage:true})
    await page.evaluate(()=>{const key='love-fishing-demo-v1',s=JSON.parse(localStorage.getItem(key));s.screen='secret';s.finalReward=300000;s.sponsorBonus=223200;s.status='completed';localStorage.setItem(key,JSON.stringify(s))});await page.reload();await page.waitForTimeout(350);await page.screenshot({path:path.join(output,`${name}-secret-letter.png`),fullPage:true})
  }
  await context.close()
}

await open({width:390,height:844},'mobile-390x844')
await open({width:1366,height:768},'desktop-1366x768')
await browser.close()
