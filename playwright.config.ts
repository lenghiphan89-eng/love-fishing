import { defineConfig,devices } from '@playwright/test'
export default defineConfig({
  testDir:'./tests/e2e', use:{baseURL:'http://127.0.0.1:5173'}, webServer:{command:'node node_modules/vite/bin/vite.js --host 127.0.0.1',url:'http://127.0.0.1:5173',reuseExistingServer:true},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    {name:'iphone-11',use:{...devices['iPhone 11']}},
    {name:'android',use:{...devices['Pixel 5']}},
    {name:'small-320',use:{viewport:{width:320,height:640}}},
    {name:'mobile-375',use:{viewport:{width:375,height:667},isMobile:true,hasTouch:true}},
    {name:'mobile-390',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}},
    {name:'mobile-414',use:{viewport:{width:414,height:896},isMobile:true,hasTouch:true}},
    {name:'tablet',use:{viewport:{width:768,height:1024},hasTouch:true}},
    {name:'desktop-1366',use:{viewport:{width:1366,height:768}}},
    {name:'desktop-1920',use:{viewport:{width:1920,height:1080}}},
  ]
})
