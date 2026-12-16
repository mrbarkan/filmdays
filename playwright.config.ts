import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

const chrome = existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 25000,
  use: {
    baseURL: 'http://127.0.0.1:4174/',
    browserName: 'chromium',
    channel: chrome ? 'chrome' : undefined,
    viewport: { width:1280, height:720 },
    screenshot: 'only-on-failure',
    actionTimeout: 3000,
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4174 --strictPort',
    url: 'http://127.0.0.1:4174/',
  },
})
