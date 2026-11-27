import { expect,test } from '@playwright/test'

const appOrigin='https://love-fishing.vercel.app'

test('gift-api accepts guest requests but rejects an unknown bearer token',async({request})=>{
  const response=await request.post('/functions/v1/gift-api',{
    headers:{Origin:appOrigin},
    data:{action:'open',token:'0'.repeat(43)},
  })
  expect(response.status()).toBe(404)
  expect(await response.json()).toMatchObject({error:{code:'GIFT_NOT_FOUND'}})
  expect(response.headers()['access-control-allow-origin']).toBe(appOrigin)
})

test('admin-api rejects requests without a user JWT',async({request})=>{
  const response=await request.post('/functions/v1/admin-api',{
    headers:{Origin:appOrigin},data:{action:'list'},
  })
  expect(response.status()).toBe(401)
  expect(response.headers()['sb-error-code']).toBe('UNAUTHORIZED_NO_AUTH_HEADER')
})

test('CORS never reflects an untrusted origin',async({request})=>{
  const response=await request.fetch('/functions/v1/gift-api',{
    method:'OPTIONS',
    headers:{Origin:'https://evil.example','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,apikey'},
  })
  expect(response.status()).toBe(200)
  expect(response.headers()['access-control-allow-origin']).toBe(appOrigin)
  expect(response.headers()['access-control-allow-origin']).not.toBe('https://evil.example')
})

test('gift-api rejects unsupported methods',async({request})=>{
  const response=await request.get('/functions/v1/gift-api',{headers:{Origin:appOrigin}})
  expect(response.status()).toBe(405)
  expect(await response.json()).toMatchObject({error:{code:'METHOD_NOT_ALLOWED'}})
})
