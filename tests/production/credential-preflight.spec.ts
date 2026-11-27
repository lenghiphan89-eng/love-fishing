import {expect,test} from '@playwright/test'

const site=process.env.PRODUCTION_BASE_URL??'https://love-fishing.vercel.app'
const projectUrl=process.env.SUPABASE_PROJECT_URL??'https://mcwrfsnzqkumbjblaaus.supabase.co'

test('@preflight validates both QA identities and authorization without creating data',async({browser,request})=>{
  const nonAdminContext=await browser.newContext(),nonAdmin=await nonAdminContext.newPage()
  let apikey=''
  nonAdmin.on('response',response=>{if(response.url().includes('/auth/v1/token'))apikey=response.request().headers().apikey??''})
  await nonAdmin.goto(`${site}/admin`)
  await nonAdmin.getByLabel('Email').fill(process.env.QA_NON_ADMIN_EMAIL!)
  await nonAdmin.getByLabel('Mật khẩu').fill(process.env.QA_NON_ADMIN_PASSWORD!)
  await nonAdmin.getByRole('button',{name:'Đăng nhập'}).click()
  await expect(nonAdmin.getByText('Tài khoản này không có quyền Admin.')).toBeVisible()
  await expect(nonAdmin.getByLabel('Mật khẩu')).toHaveValue('')
  expect(apikey).not.toBe('')

  const authResponse=await request.post(`${projectUrl}/auth/v1/token?grant_type=password`,{
    headers:{apikey,'content-type':'application/json'},data:{email:process.env.QA_NON_ADMIN_EMAIL!,password:process.env.QA_NON_ADMIN_PASSWORD!},
  })
  expect(authResponse.status()).toBe(200)
  const {access_token:accessToken}=await authResponse.json() as {access_token:string}
  const forbidden=await request.post(`${projectUrl}/functions/v1/admin-api`,{
    headers:{Authorization:`Bearer ${accessToken}`,apikey,Origin:site},data:{action:'create',recipientName:'forbidden',minReward:0,maxReward:0,idempotencyKey:crypto.randomUUID()},
  })
  expect(forbidden.status()).toBe(403)
  expect(await forbidden.json()).toMatchObject({error:{code:'ADMIN_FORBIDDEN'}})
  await request.post(`${projectUrl}/auth/v1/logout`,{headers:{Authorization:`Bearer ${accessToken}`,apikey}})
  await nonAdminContext.close()

  const adminContext=await browser.newContext(),admin=await adminContext.newPage()
  await admin.goto(`${site}/admin`)
  await admin.getByLabel('Email').fill(process.env.QA_ADMIN_EMAIL!)
  await admin.getByLabel('Mật khẩu').fill(process.env.QA_ADMIN_PASSWORD!)
  await admin.getByRole('button',{name:'Đăng nhập'}).click()
  await expect(admin.getByRole('heading',{name:'POND CONTROL ROOM'})).toBeVisible()
  await admin.getByRole('button',{name:'Đăng xuất'}).click()
  await expect(admin.getByRole('button',{name:'Đăng nhập'})).toBeVisible()
  await adminContext.close()
})
