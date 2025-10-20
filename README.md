# Mobile POS App - Frontend

Next.jsを使用したモバイルPOSアプリのフロントエンド

## 機能

- 商品コード入力・検索
- 商品情報表示
- 購入リスト管理（個数調整）
- 会計処理（現金・QRコード読み取り機能）

## 技術スタック

- Next.js 14
- TypeScript
- Tailwind CSS
- Axios

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 開発サーバーの起動

```bash
npm run dev
```

### 3. アクセス

http://localhost:3000

## 使用方法

1. 商品コードを入力（例: 12345678901）
2. 「商品コード読み込み」ボタンをクリック
3. 商品情報が表示されたら「追加」ボタンで購入リストに追加
4. +/-ボタンで個数を調整
5. 「会計」ボタンで決済処理

## デプロイ

Azure Container InstancesまたはAzure App Serviceでデプロイ可能

詳細は `../azure-deploy.md` を参照
