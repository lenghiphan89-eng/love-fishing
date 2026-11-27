import { expect,test,type APIRequestContext,type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { catchThroughCanvas,catchThroughTouch,dragHookUntilBite,tapHookUntilBite } from '../helpers/canvas'
import { assertQaDatabase,revokeQaGift } from './db'

const site=process.env.PRODUCTION_BASE_URL??'https://love-fishing.vercel.app'
const projectUrl=process.env.SUPABASE_PROJECT_URL??'https://mcwrfsnzqkumbjblaaus.supabase.co'
type PlayerState={
  status:string;screen:string;remainingTurns:number;bonusTurns:number;misses:number;catchTotal:number;finalReward:number;
  catches:Array<{objectId:string;reward:number}>;objects:Array<{id:string;caught:boolean}>;finalMessage:string;
}

const actionOf=(response:{request():{postDataJSON():unknown}})=>{
  try{return (response.request().postDataJSON() as {action?:string})?.action}catch{return undefined}
}

const waitAction=(page:Page,action:string)=>page.waitForResponse(response=>response.url().includes('/functions/v1/gift-api')&&actionOf(response)===action,{timeout:120000})

test.describe.serial('protected production journey',()=>{
  let giftId='',giftUrl='',lastCatchBody:Record<string,unknown>|null=null,lastCatchHeaders:Record<string,string>={},playerHeaders:Record<string,string>={}
  const sanitizedNetwork:Array<Record<string,unknown>>=[]

  test.afterAll(()=>{if(giftId)revokeQaGift(giftId,'production_suite_cleanup')})

  test('non-admin Auth user cannot enter or invoke Admin',async({browser,request})=>{
    const context=await browser.newContext(),page=await context.newPage()
    let apikey=''
    page.on('response',async response=>{
      if(!response.url().includes('/auth/v1/token'))return
      apikey=response.request().headers()['apikey']??''
    })
    await page.goto(`${site}/admin`)
    await page.getByLabel('Email').fill(process.env.QA_NON_ADMIN_EMAIL!)
    await page.getByLabel('Mật khẩu').fill(process.env.QA_NON_ADMIN_PASSWORD!)
    await page.getByRole('button',{name:'Đăng nhập'}).click()
    await expect(page.getByText('Tài khoản này không có quyền Admin.')).toBeVisible()
    await expect(page.getByLabel('Mật khẩu')).toHaveValue('')
    expect(apikey).not.toBe('')
    const authResponse=await request.post(`${projectUrl}/auth/v1/token?grant_type=password`,{
      headers:{apikey,'content-type':'application/json'},
      data:{email:process.env.QA_NON_ADMIN_EMAIL!,password:process.env.QA_NON_ADMIN_PASSWORD!},
    })
    expect(authResponse.status()).toBe(200)
    const {access_token:accessToken}=await authResponse.json() as {access_token:string}
    expect(accessToken).not.toBe('')
    const response=await request.post(`${projectUrl}/functions/v1/admin-api`,{
      headers:{Authorization:`Bearer ${accessToken}`,apikey,Origin:site},data:{action:'create',recipientName:'forbidden',minReward:0,maxReward:0,idempotencyKey:crypto.randomUUID()},
    })
    expect(response.status()).toBe(403)
    expect(await response.json()).toMatchObject({error:{code:'ADMIN_FORBIDDEN'}})
    await request.post(`${projectUrl}/auth/v1/logout`,{headers:{Authorization:`Bearer ${accessToken}`,apikey}})
    await context.close()
  })

  test('Admin creates QA gift and guest completes the real Canvas journey',async({browser},testInfo)=>{
    const mobile=testInfo.project.name==='production-mobile'
    const catchOnCanvas=()=>mobile?catchThroughTouch(guest):catchThroughCanvas(guest)
    const waitForBite=()=>mobile?tapHookUntilBite(guest):dragHookUntilBite(guest)
    const recipient=`QA-${new Date().toISOString().replace(/\D/g,'').slice(0,14)}-${mobile?'M':'D'}-R${testInfo.repeatEachIndex}-NO-REAL-PAYMENT`
    const adminContext=await browser.newContext(),admin=await adminContext.newPage()
    await admin.goto(`${site}/admin`)
    await admin.getByLabel('Email').fill(process.env.QA_ADMIN_EMAIL!)
    await admin.getByLabel('Mật khẩu').fill(process.env.QA_ADMIN_PASSWORD!)
    await admin.getByRole('button',{name:'Đăng nhập'}).click()
    await expect(admin.getByRole('heading',{name:'POND CONTROL ROOM'})).toBeVisible()

    const createResponse=admin.waitForResponse(response=>response.url().includes('/functions/v1/admin-api')&&response.status()===201)
    await admin.getByLabel('Tên người nhận').fill(recipient)
    await admin.getByLabel('Ngân sách tối thiểu').fill('300000')
    await admin.getByLabel('Ngân sách tối đa').fill('500000')
    await admin.getByLabel('Lời nhắn cuối').fill('QA hoàn tất. Đây chỉ là dữ liệu thử nghiệm, không có thanh toán thật.')
    await admin.getByRole('button',{name:'Tạo hồ câu bí mật'}).click()
    const createHttp=await createResponse
    const created=await createHttp.json() as {giftId:string;token:string}
    giftId=created.giftId
    giftUrl=await admin.getByLabel('Gift link chỉ hiển thị lần này').inputValue()
    expect(giftUrl).toContain('/g/')
    await admin.getByLabel('Gift link chỉ hiển thị lần này').evaluate((element:HTMLInputElement)=>{element.value='[REDACTED]'})
    const createRequest=createHttp.request(),createHeaders=createRequest.headers()
    const idempotentReplay=await adminContext.request.post(`${projectUrl}/functions/v1/admin-api`,{
      headers:{authorization:createHeaders.authorization,apikey:createHeaders.apikey,'content-type':'application/json',origin:site},
      data:createRequest.postDataJSON(),
    })
    expect(idempotentReplay.status()).toBe(200)
    const replayGiftId=(await idempotentReplay.json() as {giftId:string}).giftId
    expect(replayGiftId).toBe(giftId)

    const guestContext=await browser.newContext(),guest=await guestContext.newPage()
    let latest:PlayerState|null=null
    guest.on('response',async response=>{
      if(!response.url().includes('/functions/v1/gift-api'))return
      let body:any={};try{body=await response.json()}catch{}
      const action=actionOf(response)
      sanitizedNetwork.push({action,status:response.status(),error:body?.error?.code??null,remainingTurns:body?.remainingTurns,caughtCount:body?.catches?.length,catchTotal:body?.catchTotal,screen:body?.screen})
      const headers=response.request().headers()
      playerHeaders={apikey:headers.apikey,authorization:headers.authorization,'content-type':'application/json',origin:site}
      if(response.ok()&&body?.objects)latest=body
      if(action==='catch'){
        lastCatchBody=response.request().postDataJSON() as Record<string,unknown>
        lastCatchHeaders={apikey:headers.apikey,authorization:headers.authorization,'content-type':'application/json',origin:site}
      }
    })

    const open=waitAction(guest,'open');await guest.goto(giftUrl);expect((await (await open).json()).screen).toBe('invite')
    await expect(guest.locator('.invite-card')).toContainText(recipient)
    await testInfo.attach('01-invite',{body:await guest.screenshot(),contentType:'image/png'})
    const start=waitAction(guest,'start');await guest.locator('.invite-card .primary').click();await start
    await guest.locator('.paper-card .primary').click()

    await waitForBite()
    const reloadDuringBite=waitAction(guest,'open');await guest.reload();const afterBiteReload=await (await reloadDuringBite).json() as PlayerState
    expect(afterBiteReload.remainingTurns).toBe(7)

    const secondTab=await guestContext.newPage(),secondOpen=waitAction(secondTab,'open')
    await secondTab.goto(giftUrl);const secondState=await (await secondOpen).json() as PlayerState
    expect(secondState.remainingTurns).toBe(afterBiteReload.remainingTurns);await secondTab.close()

    const finalizeUrl=`${projectUrl}/functions/v1/gift-api`
    const token=giftUrl.split('/g/')[1]
    const earlyFinalize=await guestContext.request.post(finalizeUrl,{headers:playerHeaders,data:{action:'finalize',token}})
    expect(earlyFinalize.status()).toBe(409)
    expect(await earlyFinalize.json()).toMatchObject({error:{code:'CANNOT_FINALIZE'}})
    const idInsteadOfToken=await guestContext.request.post(finalizeUrl,{headers:playerHeaders,data:{action:'open',token:giftId}})
    expect(idInsteadOfToken.status()).toBe(404)
    const playerConfirmsPayment=await guestContext.request.post(`${projectUrl}/functions/v1/admin-api`,{headers:playerHeaders,data:{action:'confirm-payout',giftId}})
    expect([401,403]).toContain(playerConfirmsPayment.status())
    const playerEditsGift=await guestContext.request.patch(`${projectUrl}/rest/v1/gifts?id=eq.${giftId}`,{headers:{...playerHeaders,Prefer:'return=representation'},data:{status:'paid',min_reward:0,max_reward:999999999}})
    expect([401,403]).toContain(playerEditsGift.status())
    const playerEditsLedger=await guestContext.request.patch(`${projectUrl}/rest/v1/reward_ledger?id=eq.0`,{headers:{...playerHeaders,Prefer:'return=representation'},data:{amount:999999999}})
    expect([401,403]).toContain(playerEditsLedger.status())
    const firstCatch=waitAction(guest,'catch');await catchOnCanvas();const first=await (await firstCatch).json() as PlayerState
    expect(first.screen).toBe('reveal');expect(first.catches).toHaveLength(1)
    await expect(guest.locator('.reveal-card')).toBeVisible()
    await testInfo.attach('02-first-reveal',{body:await guest.screenshot(),contentType:'image/png'})
    await guest.locator('.reveal-card .primary').click()
    await guest.locator('.journal-button').click();await expect(guest.locator('.journal-entry.found')).toHaveCount(1);await guest.locator('.journal-close').click()

    const beforeReload={remaining:first.remainingTurns,catches:first.catches.length,total:first.catchTotal}
    const resumedResponse=waitAction(guest,'open');await guest.reload();const resumed=await (await resumedResponse).json() as PlayerState
    expect({remaining:resumed.remainingTurns,catches:resumed.catches.length,total:resumed.catchTotal}).toEqual(beforeReload)

    await guestContext.setOffline(true)
    await expect(guest.reload({waitUntil:'domcontentloaded',timeout:10000})).rejects.toThrow()
    await guestContext.setOffline(false)
    const onlineAgain=waitAction(guest,'open');await guest.reload();const recovered=await (await onlineAgain).json() as PlayerState
    expect({remaining:recovered.remainingTurns,catches:recovered.catches.length,total:recovered.catchTotal}).toEqual(beforeReload)

    await waitForBite();const miss=waitAction(guest,'miss');const missed=await (await miss).json() as PlayerState
    expect(missed.misses).toBeGreaterThan(0);expect(missed.remainingTurns).toBe(resumed.remainingTurns)

    latest=resumed
    let guard=0
    while(latest.remainingTurns>0&&guard++<12){
      const responsePromise=waitAction(guest,'catch');await catchOnCanvas();const state=await (await responsePromise).json() as PlayerState
      expect(state.screen).toBe('reveal');await expect(guest.locator('.reveal-card')).toBeVisible()
      const finalizing=state.remainingTurns===0?waitAction(guest,'finalize'):null
      await guest.locator('.reveal-card .primary').click()
      if(finalizing)latest=await (await finalizing).json() as PlayerState
    }
    expect(latest.remainingTurns).toBe(0)
    expect(latest.finalReward).toBeGreaterThanOrEqual(300000)
    expect(latest.finalReward).toBeLessThanOrEqual(500000)
    await expect(guest.locator('.secret-screen')).toBeVisible()
    await guest.locator('.secret-screen .primary').click();await expect(guest.locator('.summary-screen')).toBeVisible()
    await testInfo.attach('03-summary',{body:await guest.screenshot(),contentType:'image/png'})

    const payoutResponse=waitAction(guest,'request-payout');await guest.locator('.summary-screen .primary').click();const payout=await (await payoutResponse).json() as PlayerState
    expect(payout.status).toBe('payout_requested');await expect(guest.locator('.waiting-screen')).toBeVisible()

    await admin.getByRole('button',{name:'Làm mới'}).click()
    const row=admin.locator('.gift-row').filter({hasText:recipient});await expect(row).toContainText('payout_requested')
    const confirmResponse=admin.waitForResponse(response=>response.url().includes('/functions/v1/admin-api')&&response.status()===200)
    admin.once('dialog',dialog=>dialog.accept());await row.getByRole('button',{name:'Xác nhận đã chuyển'}).click();await confirmResponse

    await expect(guest.locator('.final-screen')).toBeVisible({timeout:20000})
    await expect(guest.locator('.final-letter')).toContainText('QA hoàn tất')
    await testInfo.attach('04-final-letter',{body:await guest.screenshot(),contentType:'image/png'})

    expect(lastCatchBody).not.toBeNull()
    const concurrentReplays=await Promise.all([
      guestContext.request.post(finalizeUrl,{headers:lastCatchHeaders,data:lastCatchBody!}),
      guestContext.request.post(finalizeUrl,{headers:lastCatchHeaders,data:lastCatchBody!}),
    ])
    expect(concurrentReplays.map(response=>response.status())).toEqual([409,409])
    const openAfterReplay=await guestContext.request.post(finalizeUrl,{headers:lastCatchHeaders,data:{action:'open',token}})
    const stable=await openAfterReplay.json() as PlayerState
    expect(stable.finalReward).toBe(payout.finalReward)
    expect(stable.catches.length).toBe(payout.catches.length)

    assertQaDatabase(giftId)

    const rateResponses=[]
    for(let i=0;i<125;i++)rateResponses.push(await guestContext.request.post(finalizeUrl,{headers:lastCatchHeaders,data:{action:'open',token}}))
    expect(rateResponses.some(response=>response.status()===429)).toBe(true)

    await writeFile(testInfo.outputPath('network-sanitized.json'),JSON.stringify(sanitizedNetwork,null,2))
    await testInfo.attach('network-sanitized',{path:testInfo.outputPath('network-sanitized.json'),contentType:'application/json'})
    await guestContext.close();await adminContext.close()
  })

  test('revoked QA gift is unusable after cleanup',async({request})=>{
    expect(giftId).not.toBe('')
    revokeQaGift(giftId,'production_suite_assert_revoked')
    const token=giftUrl.split('/g/')[1]
    const response=await request.post(`${projectUrl}/functions/v1/gift-api`,{headers:{Origin:site},data:{action:'open',token}})
    expect(response.status()).toBe(410)
    expect(await response.json()).toMatchObject({error:{code:'GIFT_REVOKED'}})
  })
})
