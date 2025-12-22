# 認証システムドキュメント

## 概要

このアプリケーションは Firebase Authentication を使用して、Googleアカウントによるログイン機能を提供しています。

## アーキテクチャ

認証システムは以下のファイルで構成されています:

- `src/lib/firebase.ts` - Firebase の初期化と設定
- `src/lib/auth.ts` - 認証関連のユーティリティ関数
- `src/lib/useAuth.tsx` - 認証状態を管理する React Context とカスタムフック

## セットアップ

### 1. 環境変数の設定

`.env.local` ファイルに以下の環境変数を設定してください:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

テンプレートは `.env.example` を参照してください。

### 2. Firebase Console での設定

1. [Firebase Console](https://console.firebase.google.com/) でプロジェクトを作成
2. Authentication > Sign-in method から Google を有効化
3. 承認済みドメインにアプリケーションのドメインを追加

## 使用方法

### コンポーネントで認証状態を使用する

```tsx
import { useAuth } from "../lib/useAuth";

function MyComponent() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (user) {
    return <div>Hello, {user.displayName}!</div>;
  }

  return <div>Not logged in</div>;
}
```

### ログイン

```tsx
import { loginWithGoogle } from "../lib/auth";

const handleLogin = async () => {
  try {
    const user = await loginWithGoogle();
    console.log("Logged in:", user);
  } catch (error) {
    console.error("Login failed:", error);
  }
};
```

### ログアウト

```tsx
import { logout } from "../lib/auth";

const handleLogout = async () => {
  try {
    await logout();
    console.log("Logged out");
  } catch (error) {
    console.error("Logout failed:", error);
  }
};
```

## API リファレンス

### `useAuth()`

認証状態を取得するカスタムフック。

**戻り値:**
- `user: User | null` - 現在ログインしているユーザー情報。未ログインの場合は `null`
- `loading: boolean` - 認証状態の初期化中は `true`

**使用例:**
```tsx
const { user, loading } = useAuth();
```

### `loginWithGoogle()`

Google アカウントでログインします。

**戻り値:** `Promise<User>` - ログインしたユーザー情報

**エラー:** ログインに失敗した場合、エラーがスローされます

### `logout()`

現在ログインしているユーザーをログアウトします。

**戻り値:** `Promise<void>`

**エラー:** ログアウトに失敗した場合、エラーがスローされます

### `onAuthStateChange(callback)`

認証状態の変更を監視します。

**引数:**
- `callback: (user: User | null) => void` - 認証状態が変化したときに呼ばれる関数

**戻り値:** `Unsubscribe` - 監視を解除する関数

**使用例:**
```tsx
const unsubscribe = onAuthStateChange((user) => {
  console.log("Auth state changed:", user);
});

// クリーンアップ
unsubscribe();
```

## ユーザー情報

Firebase の `User` オブジェクトには以下のプロパティが含まれます:

- `uid: string` - ユーザーの一意な ID
- `email: string | null` - メールアドレス
- `displayName: string | null` - 表示名
- `photoURL: string | null` - プロフィール画像の URL
- `emailVerified: boolean` - メールアドレスが確認済みかどうか

詳細は [Firebase Authentication のドキュメント](https://firebase.google.com/docs/auth/web/manage-users) を参照してください。

## 実装の詳細

### AuthProvider

`AuthProvider` は React Context を使用して、アプリケーション全体で認証状態を共有します。

`src/routes/__root.tsx` でアプリケーション全体をラップしています:

```tsx
<AuthProvider>
  {children}
</AuthProvider>
```

### 認証状態の監視

`AuthProvider` は `useEffect` 内で `onAuthStateChanged` を使用して、Firebase の認証状態の変化を監視しています。ログイン・ログアウトが発生すると、自動的に状態が更新されます。

## トラブルシューティング

### "Firebase: Error (auth/popup-blocked)" エラー

ブラウザのポップアップブロッカーによってログインウィンドウがブロックされています。

**解決方法:**
- ブラウザの設定でポップアップを許可する
- または、ユーザーの操作（ボタンクリックなど）に直接反応してログイン関数を呼び出す

### "Firebase: Error (auth/unauthorized-domain)" エラー

現在のドメインが Firebase Console で承認されていません。

**解決方法:**
1. Firebase Console を開く
2. Authentication > Settings > Authorized domains
3. アプリケーションのドメインを追加

### 環境変数が undefined になる

環境変数が正しく読み込まれていません。

**解決方法:**
1. `.env.local` ファイルが存在することを確認
2. 環境変数名が `VITE_` で始まることを確認（Vite の要件）
3. 開発サーバーを再起動

### ログイン後にページがリロードされる

これは正常な動作です。Firebase Authentication はポップアップウィンドウでログインを処理し、完了後に元のページに戻ります。

## Turso データベースとの統合

### 概要

Firebase Authentication でユーザー認証を行い、認証されたユーザー情報を Turso データベースに自動的に保存します。

### データフロー

1. ユーザーが Google でログイン
2. Firebase Authentication が認証を処理
3. `AuthProvider` が認証状態の変化を検知
4. 自動的に `/api/users/ensure` APIを呼び出し
5. Turso の `users` テーブルにユーザー情報を保存（初回のみ）

### 実装の詳細

#### 自動ユーザー作成

`src/lib/useAuth.tsx` の `AuthProvider` 内で、ユーザーがログインした際に自動的にデータベースにレコードを作成します:

```tsx
const ensureUserInDatabase = async (user: User) => {
  await fetch("/api/users/ensure", {
    method: "POST",
    body: JSON.stringify({
      firebaseUid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoUrl: user.photoURL,
    }),
  });
};
```

#### API エンドポイント

`/api/users/ensure` エンドポイントは冪等性を保証しており、既にユーザーが存在する場合は何もしません。

**保存されるデータ:**
- `firebaseUid` - Firebase UID（一意キー）
- `email` - メールアドレス
- `displayName` - 表示名（オプション）
- `photoUrl` - プロフィール画像URL（オプション）
- `createdAt` - 作成日時
- `updatedAt` - 更新日時

詳細は [データベースドキュメント](./database.md) を参照してください。

### データの使い分け

**Firebase Authentication（認証のみ）:**
- 認証状態の管理
- セッション管理
- ログイン・ログアウト

**Turso Database（アプリケーションデータ）:**
- ユーザーのプロフィール情報
- アプリケーション固有のデータ
- 他のテーブルとのリレーション

## セキュリティに関する注意事項

- Firebase の API キーは公開情報です。クライアントサイドのコードに含まれることは問題ありません
- セキュリティは Firebase Console のセキュリティルールで管理します
- 機密情報（データベースアクセスなど）は、Firebase のセキュリティルールで適切に保護してください
- 本番環境では、承認済みドメインを適切に設定してください
