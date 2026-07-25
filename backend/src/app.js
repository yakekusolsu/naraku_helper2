import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { createApplicationsRouter } from './routes/applications.js'
import { errorHandler, notFoundHandler } from './middleware/errors.js'
import { requestId } from './middleware/requestId.js'

export function createApp(env) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)

  app.use(requestId)
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(cors({
    origin(origin, callback) {
      if (!origin || env.frontendOrigins.includes(origin)) return callback(null, true)
      return callback(new Error('許可されていないオリジンです'))
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['content-type', 'x-request-id'],
  }))
  app.use(express.json({ limit: '60kb' }))

  app.get('/api/health', (req, res) => {
    res.set('cache-control', 'no-store')
    res.json({
      status: 'ok',
      service: 'naraku-helper-api',
      version: process.env.RENDER_GIT_COMMIT?.slice(0, 7) || 'local',
      time: new Date().toISOString(),
    })
  })
  app.get('/api/ready', (req, res) => {
    const ready = Boolean(env.discordWebhookUrl && env.frontendOrigins.length)
    res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not-ready' })
  })
  app.use('/api/applications', createApplicationsRouter(env))

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
