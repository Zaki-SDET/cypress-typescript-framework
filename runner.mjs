import cypress from 'cypress'
import { once } from 'node:events'
import { createApp } from './demo/server.mjs'

const [suite = 'all', browser = 'electron'] = process.argv.slice(2)
const server = createApp().listen(0, '127.0.0.1')
try {
  await once(server, 'listening')
  const config = { baseUrl: 'http://127.0.0.1:' + server.address().port }
  if (suite === 'open') {
    await cypress.open({ config })
  } else {
    const spec = suite === 'all' ? undefined : 'cypress/e2e/' + suite + '/*.cy.ts'
    const result = await cypress.run({ config, browser, ...(spec && { spec }) })
    if ('failures' in result || !result.totalTests || result.totalFailed || result.totalSkipped ||
        result.totalPending || result.runs.some(run => run.error)) process.exitCode = 1
  }
} finally {
  server.close()
}
