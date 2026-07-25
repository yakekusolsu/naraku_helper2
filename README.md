# naraku_helper2

奈落鯖ヘルパー採用応募フォームのVue 3再構築版です。

## 構成
- `frontend`: Vue 3 + Vite（Vercel）
- `backend`: Node.js + Express（Render）

## ローカル起動
```bash
npm run install:all
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
npm run dev:backend
# 別ターミナル
npm run dev:frontend
```

## Vercel
1. リポジトリをImport
2. Root Directoryを`frontend`
3. Environment Variable: `VITE_API_BASE_URL=https://あなたのRenderドメイン`
4. Build Command: `npm run build`
5. Output Directory: `dist`

## Render
`render.yaml`からBlueprintを作るか、Web ServiceでRoot Directoryを`backend`にします。

Environment Variables:
- `FRONTEND_URL=https://あなたのVercelドメイン`
- `DISCORD_WEBHOOK_URL=Discord Webhook URL`

複数のVercelドメインを許可する場合、`FRONTEND_URL`はカンマ区切りにできます。

## GitHubへPush
```bash
git init
git add .
git commit -m "Build Vue 3 recruitment form"
git branch -M main
git remote add origin https://github.com/yakekusolsu/naraku_helper2.git
git push -u origin main
```

## Phase 2 実装内容
- 6ステップ応募フォーム
- ステップごとの必須項目チェック
- DiscordユーザーID・年齢の形式検証
- 長文回答の最低文字数チェック
- 項目別エラーメッセージ
- LocalStorageへの自動保存と復元通知
- 最終確認画面
- 下書き削除
- レスポンシブUI

Phase 2時点では送信ボタンがRender APIの`POST /api/applications`を呼び出します。実際のDiscord連携設定はPhase 3で行います。
