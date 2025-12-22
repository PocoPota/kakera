# セットアップガイド

## 概要

このドキュメントでは、Kakera プロジェクトの開発環境をセットアップする手順を説明します。

## 前提条件

以下のツールがインストールされている必要があります:

- **Node.js** 20.x 以上
- **pnpm** 10.x 以上
- **Git**

## クイックスタート

```bash
# リポジトリをクローン
git clone <repository-url>
cd kakera

# 依存関係をインストール
pnpm install

# 環境変数を設定（後述）
cp .env.example .env.local

# 開発サーバーを起動
pnpm run dev
```

開発サーバーは `http://localhost:3000` で起動します。

## 詳細セットアップ

### 1. プロジェクトのクローンと依存関係のインストール

```bash
git clone <repository-url>
cd kakera
pnpm install
```

### 2. Firebase の設定

#### 2.1 Firebase プロジェクトの作成

1. [Firebase Console](https://console.firebase.google.com/) にアクセス
2. 新しいプロジェクトを作成
3. プロジェクト名: `kakera`（任意）

#### 2.2 Firebase Authentication の設定

1. Firebase Console で「Authentication」を選択
2. 「始める」をクリック
3. 「Sign-in method」タブを開く
4. 「Google」を有効化
5. プロジェクトのサポートメールを設定
6. 「保存」をクリック

#### 2.3 Web アプリの追加

1. Firebase Console のプロジェクト設定を開く
2. 「全般」タブで「アプリを追加」を選択
3. Web アイコン（</>）をクリック
4. アプリのニックネーム: `kakera-web`（任意）
5. 「Firebase Hosting」はチェック不要
6. 「アプリを登録」をクリック
7. 表示される設定情報をコピー

### 3. Turso の設定

#### 3.1 Turso にアクセス

1. [https://app.turso.tech](https://app.turso.tech) にアクセス
2. GitHub アカウントでログイン

#### 3.2 データベースの作成

1. ダッシュボードで「Create Database」ボタンをクリック
2. データベース名を入力: `kakera-dev`
3. リージョンを選択（日本の場合は Tokyo を推奨）
4. 「Create」をクリック

#### 3.3 接続情報の取得

データベースが作成されたら、以下の情報を取得します:

1. データベースの詳細ページを開く
2. **Database URL** をコピー
   - 形式: `libsql://kakera-dev-[your-name].turso.io`
3. **Auth Token** の「Generate Token」をクリック
4. 生成されたトークンをコピー

これらの値を後で使用するので、メモしておきます。

> **オプション: CLI を使用する場合**
>
> CLI でも同様の操作が可能です:
> ```bash
> # CLI のインストール
> curl -sSfL https://get.tur.so/install.sh | bash
>
> # ログイン
> turso auth login
>
> # データベース作成
> turso db create kakera-dev
>
> # URL とトークン取得
> turso db show kakera-dev --url
> turso db tokens create kakera-dev
> ```

### 4. 環境変数の設定

`.env.example` をコピーして `.env.local` を作成:

```bash
cp .env.example .env.local
```

`.env.local` を編集して、以下の値を設定:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Turso Database Configuration
DATABASE_URL=libsql://kakera-dev-your-name.turso.io
TURSO_AUTH_TOKEN=your_turso_auth_token
```

**Firebase の値:**
- Firebase Console のプロジェクト設定から取得した値を入力

**Turso の値:**
- `turso db show kakera-dev --url` で取得した URL
- `turso db tokens create kakera-dev` で取得したトークン

### 5. データベースのマイグレーション

```bash
# マイグレーションファイルを生成（既に生成済み）
pnpm run db:generate

# マイグレーションを適用
pnpm run db:push
```

マイグレーションが成功すると、Turso に `users` と `todos` テーブルが作成されます。

### 6. 開発サーバーの起動

```bash
pnpm run dev
```

ブラウザで `http://localhost:3000` を開きます。

### 7. 動作確認

1. ヘッダーの「Login」ボタンをクリック
2. Google アカウントでログイン
3. ログイン成功後、ヘッダーにユーザー名が表示される
4. Turso データベースにユーザー情報が保存される

## 便利なコマンド

### 開発

```bash
# 開発サーバー起動
pnpm run dev

# ビルド
pnpm run build

# プレビュー
pnpm run preview

# テスト実行
pnpm run test
```

### コード品質

```bash
# フォーマット
pnpm run format

# Lint
pnpm run lint

# チェック（フォーマット + Lint）
pnpm run check
```

### データベース

```bash
# マイグレーション生成
pnpm run db:generate

# マイグレーション適用
pnpm run db:push

# Drizzle Studio 起動
pnpm run db:studio
```

### デプロイ

```bash
# ビルド & デプロイ（Cloudflare Workers）
pnpm run deploy
```

## トラブルシューティング

### ポート 3000 が既に使用されている

別のポートで起動:

```bash
pnpm run dev -- --port 3001
```

### Firebase ログインエラー

**"Firebase: Error (auth/unauthorized-domain)"**

Firebase Console で承認済みドメインを追加:
1. Authentication > Settings > Authorized domains
2. `localhost` を追加（開発環境）

### データベース接続エラー

環境変数が正しく設定されているか確認:

```bash
# .env.local の内容を確認
cat .env.local
```

開発サーバーを再起動:

```bash
# Ctrl+C で停止後
pnpm run dev
```

### マイグレーションエラー

Turso データベースが作成されているか確認:

[https://app.turso.tech](https://app.turso.tech) のダッシュボードでデータベース一覧を確認してください。

データベースが存在しない場合は、上記の手順に従って作成してください。

## 本番環境のセットアップ

### 1. 本番用 Firebase プロジェクト

開発用と本番用で別々の Firebase プロジェクトを作成することを推奨します。

### 2. 本番用 Turso データベース

[https://app.turso.tech](https://app.turso.tech) で本番用データベースを作成:

1. 「Create Database」をクリック
2. データベース名: `kakera-prod`
3. 本番環境に近いリージョンを選択
4. Database URL と Auth Token を取得

### 3. 環境変数の設定

デプロイ環境（Cloudflare Workers など）で環境変数を設定します。

### 4. デプロイ

```bash
pnpm run deploy
```

## 開発ワークフロー

### 1. 新機能の開発

```bash
# ブランチを作成
git checkout -b feature/new-feature

# 開発
pnpm run dev

# コードチェック
pnpm run check

# コミット
git add .
git commit -m "Add new feature"

# プッシュ
git push origin feature/new-feature
```

### 2. データベーススキーマの変更

```bash
# schema.ts を編集

# マイグレーション生成
pnpm run db:generate

# マイグレーション適用
pnpm run db:push

# コミット
git add .
git commit -m "Update database schema"
```

## 関連ドキュメント

- [認証システムドキュメント](./authentication.md)
- [データベースドキュメント](./database.md)

## サポート

問題が発生した場合は、以下を確認してください:

1. Node.js と pnpm のバージョンが要件を満たしているか
2. 環境変数が正しく設定されているか
3. Firebase と Turso の設定が完了しているか

それでも解決しない場合は、Issue を作成してください。
