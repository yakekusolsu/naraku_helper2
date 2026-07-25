function splitText(value, size = 950) {
  const text = value || '未記入'
  return Array.from({ length: Math.ceil(text.length / size) }, (_, index) =>
    text.slice(index * size, (index + 1) * size),
  )
}

function createFields(data) {
  const rows = [
    ['Discord表示名', data.discordName, true],
    ['Discord ID', data.discordId, true],
    ['Minecraft ID', data.minecraftId, true],
    ['年齢', String(data.age), true],
    ['タイムゾーン', data.timezone || '日本時間（JST）', true],
    ['活動可能日', data.activityDays, true],
    ['活動時間', data.activityHours, true],
    ['志望動機', data.motivation],
    ['理想のヘルパー像', data.idealHelper],
    ['運営経験', data.staffExperience || 'なし'],
    ['Minecraft経験', data.minecraftExperience],
    ['スキル', data.skills],
    ['長所', data.strengths],
    ['短所と改善方法', data.weaknesses],
    ['チームワーク', data.teamwork],
    ['意見対立時', data.conflict || '未記入'],
    ['荒らし対応', data.scenarioGrief],
    ['揉め事対応', data.scenarioDispute],
    ['判断困難時', data.scenarioUnknown],
    ['運営へのメッセージ', data.finalMessage || 'なし'],
  ]

  return rows.flatMap(([name, value, inline = false]) => {
    const parts = splitText(String(value))
    return parts.map((part, index) => ({
      name: index === 0 ? name : `${name}（続き${index + 1}）`,
      value: part,
      inline: inline && parts.length === 1,
    }))
  })
}

function createPayload(data, mentionRoleId) {
  const fields = createFields(data)
  const embeds = []

  for (let index = 0; index < fields.length; index += 25) {
    embeds.push({
      title: index === 0 ? '🌌 奈落鯖 ヘルパー応募' : '応募内容（続き）',
      description: index === 0 ? `<@${data.discordId}> から新しい応募が届きました。` : undefined,
      color: 0x5865f2,
      fields: fields.slice(index, index + 25),
      timestamp: new Date().toISOString(),
      footer: { text: 'Naraku Helper Recruitment' },
    })
  }

  const content = mentionRoleId ? `<@&${mentionRoleId}> 新しい応募が届きました。` : undefined
  return {
    content,
    username: '奈落鯖 採用フォーム',
    allowed_mentions: {
      parse: [],
      users: [data.discordId],
      roles: mentionRoleId ? [mentionRoleId] : [],
    },
    embeds,
  }
}

export async function sendApplicationToDiscord(data, env) {
  if (!env.discordWebhookUrl) {
    const error = new Error('サーバーの送信先が設定されていません')
    error.statusCode = 503
    throw error
  }

  const response = await fetch(`${env.discordWebhookUrl}?wait=true`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(createPayload(data, env.discordMentionRoleId)),
    signal: AbortSignal.timeout(env.webhookTimeoutMs),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Discord webhook failed (${response.status}): ${body.slice(0, 500)}`)
  }

  return response.json().catch(() => null)
}
