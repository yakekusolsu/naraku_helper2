const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const REQUEST_TIMEOUT_MS = 15_000

async function readJson(response) {
  return response.json().catch(() => ({}))
}

export async function submitApplication(application) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/applications`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(application),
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
