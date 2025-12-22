# Kakera ドキュメント

Kakera プロジェクトの技術ドキュメントです。

## 目次

### はじめに

- **[セットアップガイド](./setup.md)** - 開発環境のセットアップ手順

### 機能別ドキュメント

- **[認証システム](./authentication.md)** - Firebase Authentication を使用した認証機能
- **[データベース](./database.md)** - Turso と Drizzle ORM を使用したデータベース管理

## クイックリンク

### 開発を始める

1. [セットアップガイド](./setup.md) に従って環境を構築
2. [認証システム](./authentication.md) でログイン機能を理解
3. [データベース](./database.md) でデータ操作を学ぶ

### よくある質問

**Q: ローカル開発ではどのデータベースを使いますか？**
A: Turso（LibSQL）を使用します。開発用データベースを作成してください。詳細は [セットアップガイド](./setup.md) を参照。

**Q: ユーザー情報はどこに保存されますか？**
A: 認証情報は Firebase、アプリケーションデータは Turso に保存されます。詳細は [認証システム](./authentication.md#turso-データベースとの統合) を参照。

## 技術スタック

### フロントエンド
- React 19
- TanStack Router
- TanStack Start
- Vite
- TypeScript

### バックエンド
- Cloudflare Workers（デプロイ環境）

### 認証
- Firebase Authentication

### データベース
- Turso（LibSQL）
- Drizzle ORM

### コード品質
- Biome（フォーマット・Lint）
- TypeScript
- Vitest（テスト）

## プロジェクト構造

```
kakera/
├── docs/                   # ドキュメント
│   ├── README.md          # このファイル
│   ├── setup.md           # セットアップガイド
│   ├── authentication.md  # 認証システム
│   └── database.md        # データベース
├── src/
│   ├── components/        # React コンポーネント
│   ├── db/               # データベース設定
│   │   ├── index.ts      # DB接続
│   │   └── schema.ts     # スキーマ定義
│   ├── lib/              # ユーティリティ
│   │   ├── firebase.ts   # Firebase設定
│   │   ├── auth.ts       # 認証関数
│   │   └── useAuth.tsx   # 認証フック
│   └── routes/           # ルーティング
│       ├── api/          # APIエンドポイント
│       └── __root.tsx    # ルートレイアウト
├── drizzle/              # マイグレーションファイル
├── .env.example          # 環境変数のテンプレート
└── .env.local           # 環境変数（Git管理外）
```

## 貢献

このプロジェクトへの貢献を歓迎します。

### 開発ワークフロー

1. Issue を作成または確認
2. ブランチを作成（`feature/xxx` または `fix/xxx`）
3. 変更を実装
4. `pnpm run check` でコード品質を確認
5. プルリクエストを作成

### コーディング規約

- TypeScript を使用
- Biome でフォーマットと Lint を実行
- コミットメッセージは明確に

## ライセンス

[ライセンス情報を記載]

## サポート

問題が発生した場合:

1. [セットアップガイド](./setup.md) のトラブルシューティングを確認
2. 各機能のドキュメントを確認
3. Issue を作成

---

最終更新: 2025-12-22
