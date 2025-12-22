# データベースドキュメント

## 概要

このアプリケーションは Turso（LibSQL）をデータベースとして使用し、Drizzle ORM でデータ操作を行います。

## 技術スタック

- **データベース:** Turso（LibSQL）- SQLite 互換の分散データベース
- **ORM:** Drizzle ORM
- **クライアント:** @libsql/client

## データベース構成

### 接続設定

`src/db/index.ts` でデータベース接続を管理:

```typescript
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

const client = createClient({
  url: process.env.DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
```

### 環境変数

```env
DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=your_turso_auth_token
```

## スキーマ定義

### users テーブル

ユーザー情報を管理するテーブル。Firebase Authentication と連携して使用します。

**ファイル:** `src/db/schema.ts`

```typescript
export const users = sqliteTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  firebaseUid: text("firebase_uid").notNull().unique(),
  email: text("email").notNull(),
  displayName: text("display_name"),
  photoUrl: text("photo_url"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});
```

**カラム説明:**

| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | TEXT | PRIMARY KEY | 内部ID（UUID） |
| firebase_uid | TEXT | NOT NULL, UNIQUE | Firebase UID（Firebase Authとの紐付けキー） |
| email | TEXT | NOT NULL | メールアドレス |
| display_name | TEXT | NULL | 表示名 |
| photo_url | TEXT | NULL | プロフィール画像URL |
| created_at | INTEGER | NOT NULL, DEFAULT unixepoch() | 作成日時（Unixタイムスタンプ） |
| updated_at | INTEGER | NOT NULL, DEFAULT unixepoch() | 更新日時（Unixタイムスタンプ） |

**インデックス:**
- `firebase_uid` に UNIQUE インデックスが自動作成される

## データ操作

### ユーザーの取得

```typescript
import { db } from "./db";
import { users } from "./db/schema";
import { eq } from "drizzle-orm";

// Firebase UIDでユーザーを取得
const user = await db
  .select()
  .from(users)
  .where(eq(users.firebaseUid, firebaseUid))
  .get();
```

### ユーザーの作成

```typescript
const newUser = await db
  .insert(users)
  .values({
    firebaseUid: "firebase_uid_here",
    email: "user@example.com",
    displayName: "User Name",
    photoUrl: "https://example.com/photo.jpg",
  })
  .returning()
  .get();
```

### ユーザーの更新

```typescript
await db
  .update(users)
  .set({
    displayName: "New Name",
    updatedAt: new Date(),
  })
  .where(eq(users.firebaseUid, firebaseUid));
```

## マイグレーション

### マイグレーションの生成

スキーマを変更した後、マイグレーションファイルを生成:

```bash
pnpm run db:generate
```

これにより `drizzle/` ディレクトリにマイグレーションファイルが生成されます。

### マイグレーションの適用

```bash
pnpm run db:push
```

または

```bash
pnpm run db:migrate
```

### ローカル開発での注意点

Tursoはクラウドデータベースなので、ローカル開発でもリモートのデータベースに接続します。開発用とプロダクション用で別々のデータベースを作成することを推奨します。

[https://app.turso.tech](https://app.turso.tech) で以下の2つのデータベースを作成:
- `kakera-dev` - 開発用
- `kakera-prod` - 本番用

## Drizzle Studio

Drizzle Studio を使用してデータベースを視覚的に管理できます:

```bash
pnpm run db:studio
```

ブラウザで `https://local.drizzle.studio` が開き、テーブルの確認やデータの編集が可能です。

## API エンドポイント

### POST /api/users/ensure

ユーザーの存在を確認し、存在しない場合は作成します。

**リクエスト:**
```json
{
  "firebaseUid": "string",
  "email": "string",
  "displayName": "string (optional)",
  "photoUrl": "string (optional)"
}
```

**レスポンス:**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firebaseUid": "...",
    "email": "...",
    "displayName": "...",
    "photoUrl": "...",
    "createdAt": 1234567890,
    "updatedAt": 1234567890
  },
  "created": true
}
```

## ベストプラクティス

### 1. トランザクション

複数のテーブルを操作する場合はトランザクションを使用:

```typescript
await db.transaction(async (tx) => {
  await tx.insert(users).values({ ... });
  await tx.insert(todos).values({ ... });
});
```

### 2. 型安全性

Drizzle ORM は完全な型安全性を提供します。スキーマから TypeScript の型が自動生成されます:

```typescript
type User = typeof users.$inferSelect;
type NewUser = typeof users.$inferInsert;
```

### 3. インデックス

頻繁に検索するカラムにはインデックスを作成:

```typescript
// Firebase UID は既に UNIQUE 制約でインデックスが作成されている
firebaseUid: text("firebase_uid").notNull().unique(),
```

### 4. タイムスタンプ

作成日時・更新日時は Unix タイムスタンプ（整数）で保存し、アプリケーション側で変換:

```typescript
const createdAtDate = new Date(user.createdAt * 1000);
```

## トラブルシューティング

### "No such table" エラー

マイグレーションが実行されていません。

**解決方法:**
```bash
pnpm run db:push
```

### 接続エラー

環境変数が正しく設定されているか確認:

```bash
# 環境変数を確認
echo $DATABASE_URL
echo $TURSO_AUTH_TOKEN
```

### Turso データベースの管理

[https://app.turso.tech](https://app.turso.tech) のダッシュボードで以下の操作が可能です:

- データベース一覧の確認
- データベース詳細の表示
- 接続情報（URL, Auth Token）の取得
- データベースの削除

**オプション: CLI を使用する場合**

```bash
# データベース一覧
turso db list

# データベース情報
turso db show kakera

# データベース削除
turso db destroy kakera
```

## 関連ドキュメント

- [認証システムドキュメント](./authentication.md)
- [セットアップガイド](./setup.md)
- [Turso 公式ドキュメント](https://docs.turso.tech/)
- [Drizzle ORM 公式ドキュメント](https://orm.drizzle.team/)
