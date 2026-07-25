import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { applicationSchema } from '../schemas/application.js'
import { sendApplicationToDiscord } from '../services/discord.js'

export function createApplicationsRouter(env) {
  const router = Router()
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: '短時間に複数回送信されています。15分ほど空けてください。' },
  })

  router.post('/', limiter, async (req, res, next) => {
    const parsed = applicationSchema.safeParse(req.body)
    if (!parsed.success) {
      const issue = parsed.error.issues[0]
      return res.status(400).json({
        error: issue?.message || '入力内容を確認してください',
        details: issue?.code || null,
        field: issue?.path?.[0] || null,
      })
    }

    try {
      await sendApplicationToDiscord(parsed.data, env)
      return res.status(201).json({
        success: true,
        message: '応募を送信しました',
        requestId: req.requestId,
      })
    } catch (error) {
      if (error.name === 'TimeoutError') {
        return res.status(504).json({ error: 'Discordへの送信がタイムアウトしました' })
      }
      if (error.statusCode) {
        return res.status(error.statusCode).json({ error: error.message })
      }
      return next(error)
    }
  })

  return router
}
