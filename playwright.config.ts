import { defineConfig,devices } from '@playwright/test'
export default defineConfig({
  testDir:'./tests/e2e', use:{baseURL:'http://127.0.0.1:5173'}, webServer:{command:'npm run dev -- --host 127.0.0.1',url:'http://127.0.0.1:5173',reuseExistingServer:true},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    {name:'iphone-11',use:{...devices['iPhone 11']}},
    {name:'android',use:{...devices['Pixel 5']}},
    {name:'small-320',use:{viewport:{width:320,height:640}}},
  ]
})
