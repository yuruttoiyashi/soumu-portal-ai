# Soumu Portal AI

Cloudflare Workers / Hono / D1 / Vectorize / Workers AI を使用した、総務部向けの業務改善ポータルアプリです。

備品管理、在庫変更履歴、社内ルールのナレッジ登録、RAGによるAI社内アシスタントをひとつの画面で操作できます。

## 公開URL

デプロイ後にURLを記載します。

```text
https://soumu-portal.yuruttoiyashi-apps.workers.dev
```

## 主な機能

* AI社内アシスタント

  * 登録済みの社内ルールをVectorizeで検索
  * 関連ナレッジをもとにWorkers AIが回答生成
  * RAG構成により、社内規程に基づいた回答を実現

* ナレッジ登録

  * 社内規程、総務ルール、FAQなどを登録
  * Workers AIでテキストをベクトル化
  * Vectorizeへ検索用ベクトルを保存
  * D1へ本文データを保存

* スマート備品管理

  * 備品一覧の表示
  * 備品追加
  * 在庫数の変更
  * 持ち出し、補充、棚卸し調整に対応
  * 最低在庫数以下の備品を見える化

* 在庫変更履歴

  * 変更前在庫数
  * 変更後在庫数
  * 変更理由
  * 操作担当者
  * 操作日時

## 使用技術

| 分類              | 技術                              |
| --------------- | ------------------------------- |
| Runtime         | Cloudflare Workers              |
| Framework       | Hono                            |
| Database        | Cloudflare D1                   |
| Vector Database | Cloudflare Vectorize            |
| AI              | Cloudflare Workers AI           |
| Frontend        | HTML / CSS / Vanilla JavaScript |
| Language        | TypeScript                      |
| CLI             | Wrangler                        |

## アーキテクチャ

```text
User Browser
  ↓
Cloudflare Workers + Hono
  ├─ D1
  │   ├─ inventory
  │   ├─ inventory_transactions
  │   └─ knowledge_base
  │
  ├─ Workers AI
  │   ├─ Text Embeddings
  │   └─ Text Generation
  │
  └─ Vectorize
      └─ Knowledge Vector Search
```

## RAGの流れ

```text
1. 社内ルールを登録
2. Workers AIでテキストをベクトル化
3. Vectorizeにベクトルを保存
4. ユーザーが質問
5. 質問文をベクトル化
6. Vectorizeで関連ナレッジを検索
7. D1から本文を取得
8. Workers AIが回答を生成
```

## データベース設計

### inventory

備品情報を保存します。

| カラム          | 内容    |
| ------------ | ----- |
| id           | 備品ID  |
| item_name    | 備品名   |
| category     | カテゴリ  |
| location     | 保管場所  |
| quantity     | 現在在庫数 |
| min_quantity | 最低在庫数 |
| unit         | 単位    |
| note         | メモ    |
| created_at   | 作成日時  |
| updated_at   | 更新日時  |

### inventory_transactions

在庫変更履歴を保存します。

| カラム             | 内容                    |
| --------------- | --------------------- |
| id              | 履歴ID                  |
| inventory_id    | 備品ID                  |
| change_type     | add / remove / adjust |
| quantity_delta  | 増減数                   |
| before_quantity | 変更前在庫数                |
| after_quantity  | 変更後在庫数                |
| reason          | 変更理由                  |
| operator_name   | 操作担当者                 |
| created_at      | 作成日時                  |

### knowledge_base

AI社内アシスタント用のナレッジ本文を保存します。

| カラム         | 内容           |
| ----------- | ------------ |
| id          | ナレッジID       |
| title       | タイトル         |
| content     | 本文           |
| source_type | 情報種別         |
| source_name | 資料名          |
| chunk_index | チャンク番号       |
| vector_id   | VectorizeのID |
| created_at  | 作成日時         |
| updated_at  | 更新日時         |

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Cloudflareへログイン

```bash
npx wrangler login
```

### 3. D1データベース作成

```bash
npx wrangler d1 create soumu-portal-db
```

作成後、表示された `database_id` を `wrangler.jsonc` に設定します。

### 4. Vectorizeインデックス作成

```bash
npx wrangler vectorize create soumu-portal-knowledge-prod --dimensions=768 --metric=cosine
```

### 5. D1スキーマ適用

ローカルDBへ適用する場合：

```bash
npx wrangler d1 execute soumu-portal-db --local --file=./schema.sql
```

本番DBへ適用する場合：

```bash
npx wrangler d1 execute soumu-portal-db --remote --file=./schema.sql
```

### 6. 初期データ投入

```bash
npx wrangler d1 execute soumu-portal-db --local --file=./seed.sql
```

本番DBへ投入する場合：

```bash
npx wrangler d1 execute soumu-portal-db --remote --file=./seed.sql
```

## ローカル開発

```bash
npm run dev
```

ブラウザで以下を開きます。

```text
http://127.0.0.1:8787/
```

## デプロイ

```bash
npx wrangler deploy
```

## API一覧

| メソッド   | エンドポイント                           | 内容        |
| ------ | --------------------------------- | --------- |
| GET    | `/`                               | フロントエンドUI |
| GET    | `/api/health`                     | ヘルスチェック   |
| GET    | `/api/inventory`                  | 備品一覧取得    |
| GET    | `/api/inventory/:id`              | 備品詳細取得    |
| POST   | `/api/inventory`                  | 備品追加      |
| POST   | `/api/inventory/:id/stock`        | 在庫変更      |
| GET    | `/api/inventory/:id/transactions` | 在庫変更履歴取得  |
| DELETE | `/api/inventory/:id`              | 備品削除      |
| GET    | `/api/knowledge`                  | ナレッジ一覧取得  |
| POST   | `/api/knowledge`                  | ナレッジ登録    |
| POST   | `/api/assistant`                  | AI回答生成    |

## 工夫したポイント

* Cloudflareのサーバーレス構成で低コスト運用を想定
* Honoを使い、シンプルで保守しやすいAPI構成にした
* D1で備品管理とナレッジ本文を永続化
* VectorizeとWorkers AIを組み合わせてRAGを実装
* Reactを使わず、WorkersからHTMLを返す軽量構成で構築
* ポートフォリオ向けに、業務改善アプリらしいUIに調整
* 在庫不足がひと目で分かるように、最低在庫数以下の備品を強調表示

## 今後の改善案

* ログイン機能の追加
* 担当者ごとの操作履歴管理
* QRコードによる備品持ち出し登録
* CSVインポート / エクスポート
* ナレッジの編集・削除機能
* PDFや社内規程ファイルのアップロード対応
* 回答根拠の引用表示をより詳細化
* 部署別の備品管理

## 作者

Yumi

AIを活用した業務改善アプリ、バックオフィス支援ツール、Webアプリ開発に取り組んでいます。
