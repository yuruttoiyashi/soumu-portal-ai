-- 総務部業務改善ポータル 初期DB設計
-- D1はSQLite互換のSQLを使います

PRAGMA foreign_keys = ON;

-- 備品管理テーブル
CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '未分類',
  location TEXT,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  min_quantity INTEGER NOT NULL DEFAULT 0 CHECK (min_quantity >= 0),
  unit TEXT NOT NULL DEFAULT '個',
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 備品の増減履歴テーブル
-- 「誰が・いつ・何を・いくつ増減したか」を残すため
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inventory_id INTEGER NOT NULL,
  change_type TEXT NOT NULL CHECK (change_type IN ('add', 'remove', 'adjust')),
  quantity_delta INTEGER NOT NULL,
  before_quantity INTEGER NOT NULL,
  after_quantity INTEGER NOT NULL,
  reason TEXT,
  operator_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (inventory_id) REFERENCES inventory(id) ON DELETE CASCADE
);

-- ナレッジ保存テーブル
-- 社内規程やFAQなど、RAGで使う元テキストを保存
CREATE TABLE IF NOT EXISTS knowledge_base (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'manual',
  source_name TEXT,
  chunk_index INTEGER NOT NULL DEFAULT 0,
  vector_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 検索・一覧表示を速くするためのインデックス
CREATE INDEX IF NOT EXISTS idx_inventory_category
ON inventory(category);

CREATE INDEX IF NOT EXISTS idx_inventory_item_name
ON inventory(item_name);

CREATE INDEX IF NOT EXISTS idx_knowledge_base_title
ON knowledge_base(title);

CREATE INDEX IF NOT EXISTS idx_knowledge_base_vector_id
ON knowledge_base(vector_id);