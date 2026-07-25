# naraku_helper2

奈落鯖ヘルパー応募フォームを、Vue 3 + Vite（Vercel）とNode.js + Express（Render）で再構築したプロジェクトです。

## Phase 3 実装内容

- 6ステップ応募フォーム
- LocalStorageによる下書き保存・復元
- フロント・サーバー双方の入力検証
- Render APIからDiscord Webhookへ安全に送信
- Discord Embedの25フィールド制限と文字数制限への対応
- Discordユーザー・任意ロールのメンション
- 15分間3回までのレート制限
- CORS、Helmet、JSONサイズ制限
- Webhook送信タイムアウト
- APIエラーを該当フォーム項目へ反映
- ヘルスチェック `GET /api/health`

## ローカル起動

### 1. 環境変数

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

`backend/.env` の `DISCORD_WEBHOOK_URL` を実際のWebhook URLへ変更してください。

### 2. インストール

```bash
npm run install:all
```

### 3. 起動

フロントエンド：

```bash
npm run dev:frontend
```

バックエンド：

```bash
npm run dev:backend
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- Health: `http://localhost:3000/api/health`

## Render設定

Web Serviceを作成し、以下を設定します。

```text
Root Directory: backend
Build Command: npm ci
Start Command: npm start
Health Check Path: /api/health
```

環境変数：

```env
NODE_ENV=production
FRONTEND_URL=https://あなたのVercelドメイン.vercel.app
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
DISCORD_MENTION_ROLE_ID=任意のロールID
```

プレビュー用Vercelドメインなど複数を許可する場合、`FRONTEND_URL`をカンマ区切りにします。

```env
FRONTEND_URL=https://example.vercel.app,https://helper.example.jp
```

## Vercel設定

```text
Root Directory: frontend
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
```

環境変数：

```env
VITE_API_BASE_URL=https://あなたのRenderサービス.onrender.com
```

環境変数を変更した後は再デプロイしてください。

## GitHubへPush

```bash
git init
git add .
git commit -m "Complete Phase 3 Discord integration"
git branch -M main
git remote add origin https://github.com/yakekusolsu/naraku_helper2.git
git push -u origin main
```

すでにremoteが登録済みの場合は、`git remote add origin`を実行せず次を使用します。

```bash
git remote set-url origin https://github.com/yakekusolsu/naraku_helper2.git
git push -u origin main
```

## セキュリティ

Discord Webhook URLはフロントエンドやVercelの `VITE_` 環境変数へ置かないでください。Webhook URLはRenderの `DISCORD_WEBHOOK_URL` にのみ保存します。

## Phase 4: UI/UX仕上げ

- Discord風UIの全面調整
- PC・タブレット・スマートフォン対応
- ステップ切り替えアニメーション
- モバイル用ステップナビゲーション
- API接続状態表示
- 自動保存時刻表示
- 入力エラー項目への自動フォーカス
- 確認画面から各ステップを直接編集
- 送信中オーバーレイ
- 種類別トースト通知
- 下書き削除確認ダイアログ
- アクセシビリティ属性とモーション軽減対応

## Phase 5: 本番公開対応

- Web App Manifestとホーム画面追加対応
- Service Workerによるアプリシェルのキャッシュ
- オフライン表示と送信防止
- API接続の60秒ごとの再確認
- PWAインストールボタン
- 更新検知バナー
- SEO・OGP・favicon設定
- VercelのSPA rewriteとセキュリティヘッダー
- Renderの`package-lock.json`なしでも動作するビルド設定
- `/api/ready`による本番設定確認
- Render停止時の安全なシャットダウン
- GitHub Actionsによるフロントビルド・バックエンド構文検査
- `DEPLOYMENT.md`の公開前チェックリスト

詳細な公開手順は[`DEPLOYMENT.md`](./DEPLOYMENT.md)を参照してください。

## Phase 6 changes

- Discordの数値ユーザーID入力を廃止し、`@`の後ろのハンドルネーム入力へ変更
- Minecraft ID・Minecraft経験の項目を削除
- 経験欄をコミュニティ・運営全般の内容へ変更
- スキル例を接客、文章作成、デザイン、動画編集、企画、SNS運用、相談対応などへ変更
- Discord Webhookではハンドルネームを表示し、数値IDによるユーザーメンションは行わない安全な仕様へ変更


## Phase 6 hotfix

- 送信ペイロードを明示的に正規化
- `undefined` のままAPIへ送らないよう修正
- Phase 5以前の一部フィールド名をバックエンドで互換変換
- Discordハンドルネーム先頭の `@` を自動除去
