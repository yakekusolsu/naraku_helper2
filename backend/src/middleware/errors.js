export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'APIエンドポイントが見つかりません' })
}

export function errorHandler(error, req, res, next) {
  console.error(`[${req.requestId || 'unknown'}]`, error)

  if (error?.message === '許可されていないオリジンです') {
    return res.status(403).json({ error: error.message })
  }

  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: '送信データが大きすぎます' })
  }

  return res.status(500).json({ error: 'サーバーエラーが発生しました' })
}
