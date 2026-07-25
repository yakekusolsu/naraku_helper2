import 'dotenv/config'
import { createApp } from './app.js'
import { getEnv } from './config/env.js'

const env = getEnv()
const app = createApp(env)

app.listen(env.port, '0.0.0.0', () => {
  console.log(`Naraku Helper API listening on port ${env.port}`)
  console.log(`Allowed origins: ${env.frontendOrigins.join(', ')}`)
})
