import { defineConfig } from 'cypress'

export default defineConfig({
  video: false,
  screenshotOnRunFailure: true,
  retries: { runMode: 1, openMode: 0 },
  viewportWidth: 1280,
  viewportHeight: 800,
  reporter: process.env.CI ? 'junit' : 'spec',
  reporterOptions: { mochaFile: 'reports/results-[hash].xml', toConsole: true },
  e2e: {
    baseUrl: 'http://127.0.0.1:4173',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    testIsolation: true
  }
})
