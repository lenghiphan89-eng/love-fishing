import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir:'./tests/api',
  outputDir:'test-results/api',
  reporter:[['list'],['html',{outputFolder:'playwright-report/api',open:'never'}]],
  workers:1,
  use:{baseURL:process.env.SUPABASE_PROJECT_URL??'https://mcwrfsnzqkumbjblaaus.supabase.co',trace:'off'},
})
