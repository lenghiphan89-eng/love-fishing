import { defineConfig,devices } from '@playwright/test'
export default defineConfig({
  testDir:'./tests/e2e',
  timeout:120000,
  outputDir:'test-results/local-e2e',
  reporter:[['list'],['html',{outputFolder:'playwright-report/local',open:'never'}]],
  workers:process.env.CI?1:undefined,
  use:{baseURL:process.env.E2E_BASE_URL??'http://127.0.0.1:4173',trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:process.env.E2E_BASE_URL?undefined:{command:'npm run build && node node_modules/vite/bin/vite.js preview --host 127.0.0.1',url:'http://127.0.0.1:4173',reuseExistingServer:true},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    {name:'firefox',use:{...devices['Desktop Firefox']}},
    {name:'webkit',use:{...devices['Desktop Safari']}},
    {name:'iphone-11',use:{...devices['iPhone 11']}},
    {name:'android',use:{...devices['Pixel 5']}},
    {name:'small-320',use:{viewport:{width:320,height:640}}},
    {name:'mobile-375',use:{viewport:{width:375,height:667},isMobile:true,hasTouch:true}},
    {name:'mobile-390',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}},
    {name:'mobile-414',use:{viewport:{width:414,height:896},isMobile:true,hasTouch:true}},
    {name:'mobile-landscape',use:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}},
    {name:'tablet',use:{viewport:{width:768,height:1024},hasTouch:true}},
    {name:'desktop-1366',use:{viewport:{width:1366,height:768}}},
    {name:'desktop-1920',use:{viewport:{width:1920,height:1080}}},
  ]
})
