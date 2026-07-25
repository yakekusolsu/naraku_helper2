const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const REQUEST_TIMEOUT_MS = 15_000

async function readJson(response) {
  return response.json().catch(() => ({}))
}

function normalizeApplication(application = {}) {
  const text = (value) => typeof value === 'string' ? value.trim() : ''
  return {
    discordName: text(application.discordName),
    discordHandle: text(application.discordHandle).replace(/^@+/, '').toLowerCase(),
    age: application.age === '' || application.age == null ? '' : Number(application.age),
    timezone: text(application.timezone) || '日本時間（JST）',
    activityDays: text(application.activityDays),
    activityHours: text(application.activityHours),
    motivation: text(application.motivation),
    idealHelper: text(application.idealHelper),
    staffExperience: text(application.staffExperience),
    communityExperience: text(application.communityExperience),
    skills: text(application.skills),
    strengths: text(application.strengths),
    weaknesses: text(application.weaknesses),
    teamwork: text(application.teamwork),
    conflict: text(application.conflict),
    scenarioGrief: text(application.scenarioGrief),
    scenarioDispute: text(application.scenarioDispute),
    scenarioUnknown: text(application.scenarioUnknown),
    finalMessage: text(application.finalMessage),
    agreement: application.agreement === true,
    website: text(application.website),
  }
}

export async function submitApplication(application) {
  const payload = normalizeApplication(application)
  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error('送信がタイムアウトしました。通信状況を確認してください。')
    }
    throw new Error('APIへ接続できませんでした。Renderの起動状態を確認してください。')
  }

  const data = await readJson(response)
  if (!response.ok) {
    const error = new Error(data.error || '送信に失敗しました')
    error.field = data.field || null
    throw error
  }
  return data
}

export async function checkApiHealth() {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    signal: AbortSignal.timeout(8_000),
  })
  if (!response.ok) throw new Error('API health check failed')
  return response.json()
}
