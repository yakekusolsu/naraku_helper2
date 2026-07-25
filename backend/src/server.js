import 'dotenv/config'
import { createApp } from './app.js'
import { getEnv } from './config/env.js'

const env = getEnv()
const app = createApp(env)
const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`Naraku Helper API listening on port ${env.port}`)
  console.log(`Allowed origins: ${env.frontendOrigins.join(', ')}`)
})

function shutdown(signal) {
  console.log(`${signal} received. Closing HTTP server...`)
  server.close((error) => {
    if (error) {
      console.error('Failed to close HTTP server:', error)
      process.exit(1)
    }
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('unhandledRejection', (error) => console.error('Unhandled rejection:', error))
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error)
  shutdown('uncaughtException')
})
