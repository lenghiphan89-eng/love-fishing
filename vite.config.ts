import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { target: 'es2020', sourcemap: true, emptyOutDir: false },
  server: { host: true },
  test: { exclude: ['tests/e2e/**', 'tests/api/**', 'tests/production/**', 'node_modules/**', 'dist/**'] },
})
