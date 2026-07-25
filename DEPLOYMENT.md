# 本番公開チェックリスト

## Render

1. GitHubリポジトリからBlueprintまたはWeb Serviceを作成する。
2. Root Directoryを`backend`にする。
3. `FRONTEND_URL`へVercelの本番URLを設定する。
4. `DISCORD_WEBHOOK_URL`へDiscord Webhookを設定する。
5. `/api/health`がHTTP 200を返すことを確認する。
6. `/api/ready`が`ready`を返すことを確認する。

## Vercel

1. Root Directoryを`frontend`にする。
2. `VITE_API_BASE_URL`へRenderのURLを設定する。
3. Productionへ再デプロイする。
4. ブラウザでAPI表示が「応募受付中」になることを確認する。
5. テスト応募を1件送り、Discord Embedを確認する。

## 公開前

- Webhook URLがGitHub履歴やフロント側環境変数に入っていない。
- Discord通知先チャンネルの権限を確認した。
- スマートフォンで全6ステップを確認した。
- VercelとRender双方の本番URLでCORSエラーが出ない。
- 送信連打、未入力、オフライン状態を確認した。
