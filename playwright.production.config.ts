import { defineConfig,devices } from '@playwright/test'

export default defineConfig({
  testDir:'./tests/production',
  globalSetup:'./tests/production/globalSetup.ts',
  timeout:30*60*1000,
  expect:{timeout:15000},
  workers:1,
  fullyParallel:false,
  outputDir:'test-results/production',
  reporter:[['list'],['html',{outputFolder:'playwright-report/production',open:'never'}],['json',{outputFile:'test-results/production/results.json'}]],
  use:{
    baseURL:process.env.PRODUCTION_BASE_URL??'https://love-fishing.vercel.app',
    trace:'off',video:'off',screenshot:'off',
  },
  projects:[
    {name:'production-desktop',use:{...devices['Desktop Chrome'],viewport:{width:1280,height:720}}},
    {name:'production-mobile',use:{...devices['Pixel 5']}},
  ],
})
