const requiredInProduction = ['DISCORD_WEBHOOK_URL', 'FRONTEND_URL']

export function getEnv() {
  const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 3000,
    frontendOrigins: (process.env.FRONTEND_URL || 'http://localhost:5173')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
    discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL || '',
    discordMentionRoleId: process.env.DISCORD_MENTION_ROLE_ID || '',
    webhookTimeoutMs: Number(process.env.WEBHOOK_TIMEOUT_MS) || 10_000,
  }

  if (env.nodeEnv === 'production') {
    const missing = requiredInProduction.filter((key) => !process.env[key])
    if (missing.length) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
    }
  }

  if (env.discordWebhookUrl && !/^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\//.test(env.discordWebhookUrl)) {
    throw new Error('DISCORD_WEBHOOK_URL must be a Discord webhook URL')
  }

  return env
}
