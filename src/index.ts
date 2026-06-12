import { Hono } from 'hono'

type Bindings = {
  DB: D1Database
  AI: Ai
  VECTORIZE: Vectorize
}

type InventoryInput = {
  item_name?: string
  category?: string
  location?: string
  quantity?: number
  min_quantity?: number
  unit?: string
  note?: string
}

type StockChangeInput = {
  change_type?: 'add' | 'remove' | 'adjust'
  quantity?: number
  reason?: string
  operator_name?: string
}


type KnowledgeInput = {
  title?: string
  content?: string
  source_type?: string
  source_name?: string
}

type AssistantInput = {
  question?: string
}

type EmbeddingResponse = {
  shape: number[]
  data: number[][]
}

type LlmResponse = {
  response?: string
}

async function createEmbedding(env: Bindings, text: string): Promise<number[]> {
  const embedding = (await env.AI.run('@cf/baai/bge-base-en-v1.5', {
    text: [text],
  })) as EmbeddingResponse

  if (!embedding.data || !embedding.data[0]) {
    throw new Error('ベクトル化に失敗しました')
  }

  return embedding.data[0]
}
const app = new Hono<{ Bindings: Bindings }>()

app.get('/', (c) => {
  return c.html(`
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>総務部業務改善ポータル</title>
  <style>
    * {
      box-sizing: border-box;
    }

    :root {
      --bg: #eef4ff;
      --bg2: #f8fafc;
      --panel: rgba(255, 255, 255, 0.88);
      --panel-solid: #ffffff;
      --text: #0f172a;
      --muted: #64748b;
      --line: #dbeafe;
      --primary: #2563eb;
      --primary-dark: #1d4ed8;
      --primary-soft: #dbeafe;
      --cyan: #06b6d4;
      --green: #16a34a;
      --red: #dc2626;
      --amber: #f59e0b;
      --shadow: 0 24px 70px rgba(15, 23, 42, 0.12);
      --radius: 24px;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: Arial, "Hiragino Sans", "Yu Gothic", sans-serif;
      color: var(--text);
      background:
        radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 36%),
        radial-gradient(circle at top right, rgba(6, 182, 212, 0.18), transparent 32%),
        linear-gradient(180deg, #eff6ff 0%, #f8fafc 46%, #eef2ff 100%);
    }

    body::before {
      content: "";
      position: fixed;
      inset: 0;
      background-image:
        linear-gradient(rgba(37, 99, 235, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(37, 99, 235, 0.045) 1px, transparent 1px);
      background-size: 36px 36px;
      pointer-events: none;
      z-index: -1;
    }

    a {
      color: inherit;
      text-decoration: none;
    }

    .shell {
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px;
    }

    .hero {
      position: relative;
      overflow: hidden;
      min-height: 320px;
      border-radius: 34px;
      padding: 36px;
      background:
        linear-gradient(135deg, rgba(15, 23, 42, 0.98), rgba(30, 64, 175, 0.92)),
        linear-gradient(135deg, #0f172a, #2563eb);
      color: white;
      box-shadow: var(--shadow);
    }

    .hero::after {
      content: "";
      position: absolute;
      width: 360px;
      height: 360px;
      right: -90px;
      top: -100px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(125, 211, 252, 0.42), transparent 64%);
    }

    .hero::before {
      content: "";
      position: absolute;
      width: 280px;
      height: 280px;
      left: 42%;
      bottom: -170px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(96, 165, 250, 0.42), transparent 68%);
    }

    .hero-content {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
      gap: 28px;
      align-items: center;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: fit-content;
      padding: 8px 13px;
      border: 1px solid rgba(255,255,255,0.22);
      border-radius: 999px;
      background: rgba(255,255,255,0.12);
      backdrop-filter: blur(10px);
      font-size: 13px;
      color: #dbeafe;
    }

    .hero h1 {
      margin: 18px 0 12px;
      font-size: clamp(32px, 5vw, 56px);
      line-height: 1.08;
      letter-spacing: -0.04em;
    }

    .hero p {
      margin: 0;
      max-width: 720px;
      color: #dbeafe;
      line-height: 1.8;
      font-size: 15px;
    }

    .hero-actions {
      margin-top: 24px;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .hero-card {
      padding: 22px;
      border: 1px solid rgba(255,255,255,0.16);
      border-radius: 26px;
      background: rgba(255,255,255,0.11);
      backdrop-filter: blur(14px);
    }

    .hero-card h3 {
      margin: 0 0 16px;
      font-size: 15px;
      color: #bfdbfe;
    }

    .stack-list {
      display: grid;
      gap: 10px;
    }

    .stack-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 11px 12px;
      border-radius: 16px;
      background: rgba(255,255,255,0.1);
      color: #eff6ff;
      font-size: 13px;
    }

    .stack-item span:last-child {
      color: #93c5fd;
      font-weight: bold;
    }

    .nav {
      position: sticky;
      top: 0;
      z-index: 5;
      margin: 22px 0;
      padding: 10px;
      border: 1px solid rgba(219, 234, 254, 0.9);
      border-radius: 999px;
      background: rgba(255,255,255,0.78);
      backdrop-filter: blur(16px);
      box-shadow: 0 14px 36px rgba(15, 23, 42, 0.08);
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: center;
    }

    .nav a {
      padding: 10px 15px;
      border-radius: 999px;
      color: #334155;
      font-weight: bold;
      font-size: 13px;
    }

    .nav a:hover {
      background: var(--primary-soft);
      color: var(--primary-dark);
    }

    .section-title {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 16px;
      margin: 34px 0 16px;
    }

    .section-title h2 {
      margin: 0;
      font-size: 26px;
      letter-spacing: -0.03em;
    }

    .section-title p {
      margin: 6px 0 0;
      color: var(--muted);
      line-height: 1.7;
      font-size: 14px;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      gap: 22px;
    }

    .card {
      border: 1px solid rgba(219, 234, 254, 0.92);
      border-radius: var(--radius);
      background: var(--panel);
      backdrop-filter: blur(18px);
      box-shadow: 0 16px 48px rgba(15, 23, 42, 0.08);
      overflow: hidden;
    }

    .card-inner {
      padding: 24px;
    }

    .span-7 {
      grid-column: span 7;
    }

    .span-5 {
      grid-column: span 5;
    }

    .span-6 {
      grid-column: span 6;
    }

    .span-12 {
      grid-column: span 12;
    }

    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }

    .card-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .icon {
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      border-radius: 16px;
      background: linear-gradient(135deg, #2563eb, #06b6d4);
      color: white;
      box-shadow: 0 14px 28px rgba(37, 99, 235, 0.22);
      font-size: 18px;
    }

    .card h3 {
      margin: 0;
      font-size: 19px;
      letter-spacing: -0.02em;
    }

    .card .sub {
      margin: 4px 0 0;
      color: var(--muted);
      font-size: 13px;
      line-height: 1.6;
    }

    .mini-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      width: fit-content;
      padding: 6px 10px;
      border-radius: 999px;
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: bold;
      font-size: 12px;
    }

    label {
      display: block;
      margin: 14px 0 7px;
      color: #334155;
      font-size: 13px;
      font-weight: bold;
    }

    input,
    select,
    textarea {
      width: 100%;
      border: 1px solid #cbd5e1;
      border-radius: 15px;
      padding: 12px 13px;
      font-size: 14px;
      background: rgba(255,255,255,0.95);
      color: var(--text);
      outline: none;
      transition: 0.18s;
    }

    textarea {
      min-height: 110px;
      resize: vertical;
      line-height: 1.7;
    }

    input:focus,
    select:focus,
    textarea:focus {
      border-color: #60a5fa;
      box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.18);
    }

    .two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    button {
      border: none;
      cursor: pointer;
      border-radius: 999px;
      padding: 12px 18px;
      font-weight: bold;
      font-size: 14px;
      color: white;
      background: linear-gradient(135deg, #2563eb, #06b6d4);
      box-shadow: 0 14px 28px rgba(37, 99, 235, 0.22);
      transition: 0.18s;
    }

    button:hover {
      transform: translateY(-1px);
      box-shadow: 0 18px 34px rgba(37, 99, 235, 0.28);
    }

    button:disabled {
      opacity: 0.65;
      cursor: wait;
      transform: none;
    }

    .btn-dark {
      background: linear-gradient(135deg, #0f172a, #334155);
      box-shadow: 0 14px 28px rgba(15, 23, 42, 0.18);
    }

    .btn-soft {
      color: #1d4ed8;
      background: #dbeafe;
      box-shadow: none;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 16px;
    }

    .status {
      display: none;
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: 16px;
      background: #eff6ff;
      color: #1e40af;
      border: 1px solid #bfdbfe;
      font-size: 13px;
      line-height: 1.6;
      white-space: pre-wrap;
    }

    .status.error {
      background: #fef2f2;
      color: #991b1b;
      border-color: #fecaca;
    }

    .answer-box {
      min-height: 180px;
      padding: 20px;
      border-radius: 22px;
      background:
        linear-gradient(180deg, rgba(248,250,252,0.98), rgba(239,246,255,0.96));
      border: 1px solid #dbeafe;
      line-height: 1.9;
      white-space: pre-wrap;
      color: #0f172a;
    }

    .answer-empty {
      color: #64748b;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-top: 22px;
    }

    .stat {
      padding: 18px;
      border: 1px solid rgba(219, 234, 254, 0.9);
      border-radius: 22px;
      background: rgba(255,255,255,0.76);
      box-shadow: 0 12px 36px rgba(15, 23, 42, 0.06);
    }

    .stat span {
      display: block;
      color: var(--muted);
      font-size: 12px;
      font-weight: bold;
    }

    .stat strong {
      display: block;
      margin-top: 8px;
      font-size: 26px;
      letter-spacing: -0.04em;
    }

    .table-wrap {
      overflow-x: auto;
      border-radius: 20px;
      border: 1px solid #dbeafe;
      background: white;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 860px;
      font-size: 14px;
    }

    th {
      padding: 14px 14px;
      text-align: left;
      background: #eff6ff;
      color: #1e3a8a;
      font-size: 12px;
      letter-spacing: 0.03em;
      white-space: nowrap;
    }

    td {
      padding: 14px;
      border-top: 1px solid #e2e8f0;
      vertical-align: top;
      color: #334155;
    }

    td strong {
      color: #0f172a;
    }

    .stock-badge {
      display: inline-flex;
      align-items: center;
      min-width: 54px;
      justify-content: center;
      padding: 6px 10px;
      border-radius: 999px;
      background: #dcfce7;
      color: #166534;
      font-weight: bold;
    }

    .stock-badge.low {
      background: #fee2e2;
      color: #991b1b;
    }

    .empty {
      padding: 28px;
      text-align: center;
      color: var(--muted);
    }

    .footer {
      margin: 34px 0 10px;
      text-align: center;
      color: #64748b;
      font-size: 13px;
    }

    @media (max-width: 920px) {
      .hero-content {
        grid-template-columns: 1fr;
      }

      .span-7,
      .span-5,
      .span-6,
      .span-12 {
        grid-column: span 12;
      }

      .stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .shell {
        padding: 16px;
      }

      .hero {
        padding: 24px;
        border-radius: 26px;
      }

      .two-col {
        grid-template-columns: 1fr;
      }

      .stats {
        grid-template-columns: 1fr;
      }

      .nav {
        border-radius: 24px;
      }
    }
  </style>
</head>

<body>
  <div class="shell">
    <section class="hero">
      <div class="hero-content">
        <div>
          <div class="badge">Cloudflare Workers / D1 / Vectorize / Workers AI</div>
          <h1>総務部業務改善ポータル</h1>
          <p>
            備品管理、在庫変更履歴、社内ルール検索、AI回答生成をひとつにまとめた
            サーバーレス業務改善アプリです。総務部の問い合わせ対応と管理業務を効率化します。
          </p>
          <div class="hero-actions">
            <a href="#assistant"><button>AIアシスタントを使う</button></a>
            <a href="#inventory"><button class="btn-soft">備品一覧を見る</button></a>
          </div>
        </div>

        <div class="hero-card">
          <h3>System Architecture</h3>
          <div class="stack-list">
            <div class="stack-item"><span>Frontend</span><span>HTML / CSS / Vanilla JS</span></div>
            <div class="stack-item"><span>Backend</span><span>Hono on Workers</span></div>
            <div class="stack-item"><span>Database</span><span>Cloudflare D1</span></div>
            <div class="stack-item"><span>AI Search</span><span>Vectorize + Workers AI</span></div>
          </div>
        </div>
      </div>
    </section>

    <nav class="nav">
      <a href="#assistant">AIアシスタント</a>
      <a href="#knowledge">ナレッジ登録</a>
      <a href="#inventory">備品一覧</a>
      <a href="#add">備品追加</a>
      <a href="#stock">在庫変更</a>
    </nav>

    <section class="stats">
      <div class="stat">
        <span>Inventory Items</span>
        <strong id="statInventory">-</strong>
      </div>
      <div class="stat">
        <span>Low Stock</span>
        <strong id="statLowStock">-</strong>
      </div>
      <div class="stat">
        <span>AI Knowledge</span>
        <strong>RAG</strong>
      </div>
      <div class="stat">
        <span>Runtime</span>
        <strong>Edge</strong>
      </div>
    </section>

    <div class="section-title" id="assistant">
      <div>
        <h2>AI社内アシスタント</h2>
        <p>登録済みの社内ルールを検索し、根拠に基づいて回答します。</p>
      </div>
    </div>

    <section class="grid">
      <div class="card span-7">
        <div class="card-inner">
          <div class="card-head">
            <div class="card-title">
              <div class="icon">AI</div>
              <div>
                <h3>社内問い合わせ対応</h3>
                <p class="sub">総務ルールを参照して、社員からの質問に回答します。</p>
              </div>
            </div>
            <span class="mini-pill">RAG検索</span>
          </div>

          <label for="question">質問内容</label>
          <textarea id="question" placeholder="例：コピー用紙を大量に使いたい場合はどうすればいいですか？">コピー用紙を大量に使いたい場合はどうすればいいですか？</textarea>

          <div class="actions">
            <button id="askButton" onclick="askAssistant()">AIに質問する</button>
            <button class="btn-dark" onclick="clearAnswer()">回答をクリア</button>
          </div>

          <div id="assistantStatus" class="status"></div>

          <label>AI回答</label>
          <div id="answer" class="answer-box answer-empty">まだ質問されていません。</div>
        </div>
      </div>

      <div class="card span-5" id="knowledge">
        <div class="card-inner">
          <div class="card-head">
            <div class="card-title">
              <div class="icon">KB</div>
              <div>
                <h3>ナレッジ登録</h3>
                <p class="sub">社内規程・FAQ・総務ルールをAI検索用に保存します。</p>
              </div>
            </div>
          </div>

          <label for="knowledgeTitle">タイトル</label>
          <input id="knowledgeTitle" value="備品持ち出しルール" />

          <label for="knowledgeSource">資料名</label>
          <input id="knowledgeSource" value="総務部運用ルール" />

          <label for="knowledgeContent">本文</label>
          <textarea id="knowledgeContent">備品を持ち出す場合は、利用者名、持ち出し日、数量、用途を記録してください。大量に使用する場合は総務部へ事前連絡が必要です。</textarea>

          <div class="actions">
            <button id="knowledgeButton" onclick="registerKnowledge()">ナレッジを登録</button>
          </div>

          <div id="knowledgeStatus" class="status"></div>
        </div>
      </div>
    </section>

    <div class="section-title" id="inventory">
      <div>
        <h2>スマート備品管理</h2>
        <p>D1に保存された備品データを一覧表示し、在庫不足も自動で見える化します。</p>
      </div>
      <button class="btn-dark" onclick="loadInventory()">一覧を更新</button>
    </div>

    <section class="card span-12">
      <div class="card-inner">
        <div id="inventoryStatus" class="status"></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>備品名</th>
                <th>カテゴリ</th>
                <th>保管場所</th>
                <th>在庫</th>
                <th>最低在庫</th>
                <th>単位</th>
                <th>メモ</th>
              </tr>
            </thead>
            <tbody id="inventoryTableBody">
              <tr>
                <td colspan="8">
                  <div class="empty">読み込み中...</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <div class="section-title">
      <div>
        <h2>管理操作</h2>
        <p>備品の追加、持ち出し、補充、棚卸し調整を登録できます。</p>
      </div>
    </div>

    <section class="grid">
      <div class="card span-6" id="add">
        <div class="card-inner">
          <div class="card-head">
            <div class="card-title">
              <div class="icon">＋</div>
              <div>
                <h3>備品追加</h3>
                <p class="sub">新しい備品をD1データベースに登録します。</p>
              </div>
            </div>
          </div>

          <label for="itemName">備品名</label>
          <input id="itemName" placeholder="例：クリアファイル A4" />

          <div class="two-col">
            <div>
              <label for="category">カテゴリ</label>
              <input id="category" placeholder="例：文房具" />
            </div>
            <div>
              <label for="location">保管場所</label>
              <input id="location" placeholder="例：総務棚A" />
            </div>
          </div>

          <div class="two-col">
            <div>
              <label for="quantity">在庫数</label>
              <input id="quantity" type="number" min="0" value="0" />
            </div>
            <div>
              <label for="minQuantity">最低在庫数</label>
              <input id="minQuantity" type="number" min="0" value="0" />
            </div>
          </div>

          <label for="unit">単位</label>
          <input id="unit" value="個" />

          <label for="note">メモ</label>
          <textarea id="note" placeholder="例：毎月補充対象"></textarea>

          <div class="actions">
            <button onclick="addInventory()">備品を追加</button>
          </div>

          <div id="addStatus" class="status"></div>
        </div>
      </div>

      <div class="card span-6" id="stock">
        <div class="card-inner">
          <div class="card-head">
            <div class="card-title">
              <div class="icon">⇄</div>
              <div>
                <h3>在庫変更</h3>
                <p class="sub">持ち出し・補充・棚卸し調整を履歴付きで登録します。</p>
              </div>
            </div>
          </div>

          <label for="stockItemId">備品ID</label>
          <input id="stockItemId" type="number" min="1" placeholder="例：1" />

          <div class="two-col">
            <div>
              <label for="changeType">変更種別</label>
              <select id="changeType">
                <option value="remove">持ち出し</option>
                <option value="add">補充</option>
                <option value="adjust">棚卸し調整</option>
              </select>
            </div>
            <div>
              <label for="stockQuantity">数量</label>
              <input id="stockQuantity" type="number" min="0" value="1" />
            </div>
          </div>

          <label for="reason">理由</label>
          <input id="reason" placeholder="例：部署利用" />

          <label for="operatorName">担当者</label>
          <input id="operatorName" placeholder="例：佐藤" />

          <div class="actions">
            <button onclick="changeStock()">在庫を変更</button>
          </div>

          <div id="stockStatus" class="status"></div>
        </div>
      </div>
    </section>

    <div class="footer">
      Soumu Portal / Serverless Business Improvement App / Powered by Cloudflare
    </div>
  </div>

  <script>
    function showStatus(id, message, isError) {
      var el = document.getElementById(id);
      el.style.display = "block";
      el.textContent = message;
      el.className = isError ? "status error" : "status";
    }

    function hideStatus(id) {
      var el = document.getElementById(id);
      el.style.display = "none";
      el.textContent = "";
    }

    async function requestJson(url, options) {
      var response = await fetch(url, options || {});
      var data = await response.json();

      if (!response.ok || data.ok === false) {
        throw new Error(data.message || data.error || "リクエストに失敗しました");
      }

      return data;
    }

    async function loadInventory() {
      try {
        showStatus("inventoryStatus", "備品一覧を読み込み中です...", false);

        var data = await requestJson("/api/inventory");
        var tbody = document.getElementById("inventoryTableBody");
        tbody.innerHTML = "";

        var inventory = data.inventory || [];
        var lowCount = 0;

        document.getElementById("statInventory").textContent = inventory.length;

        if (inventory.length === 0) {
          document.getElementById("statLowStock").textContent = "0";
          tbody.innerHTML = '<tr><td colspan="8"><div class="empty">備品がまだ登録されていません。</div></td></tr>';
          showStatus("inventoryStatus", "備品はまだ登録されていません。", false);
          return;
        }

        inventory.forEach(function(item) {
          var quantity = Number(item.quantity || 0);
          var minQuantity = Number(item.min_quantity || 0);
          var isLow = quantity <= minQuantity;

          if (isLow) {
            lowCount++;
          }

          var tr = document.createElement("tr");

          tr.innerHTML =
            "<td>" + item.id + "</td>" +
            "<td><strong>" + escapeHtml(item.item_name || "") + "</strong></td>" +
            "<td>" + escapeHtml(item.category || "") + "</td>" +
            "<td>" + escapeHtml(item.location || "") + "</td>" +
            "<td><span class='stock-badge " + (isLow ? "low" : "") + "'>" + quantity + "</span></td>" +
            "<td>" + minQuantity + "</td>" +
            "<td>" + escapeHtml(item.unit || "") + "</td>" +
            "<td>" + escapeHtml(item.note || "") + "</td>";

          tbody.appendChild(tr);
        });

        document.getElementById("statLowStock").textContent = lowCount;
        showStatus("inventoryStatus", "備品一覧を更新しました。", false);
      } catch (error) {
        showStatus("inventoryStatus", error.message, true);
      }
    }

    async function addInventory() {
      try {
        var body = {
          item_name: document.getElementById("itemName").value,
          category: document.getElementById("category").value,
          location: document.getElementById("location").value,
          quantity: Number(document.getElementById("quantity").value),
          min_quantity: Number(document.getElementById("minQuantity").value),
          unit: document.getElementById("unit").value,
          note: document.getElementById("note").value
        };

        await requestJson("/api/inventory", {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8"
          },
          body: JSON.stringify(body)
        });

        showStatus("addStatus", "備品を追加しました。", false);

        document.getElementById("itemName").value = "";
        document.getElementById("category").value = "";
        document.getElementById("location").value = "";
        document.getElementById("quantity").value = "0";
        document.getElementById("minQuantity").value = "0";
        document.getElementById("unit").value = "個";
        document.getElementById("note").value = "";

        await loadInventory();
      } catch (error) {
        showStatus("addStatus", error.message, true);
      }
    }

    async function changeStock() {
      try {
        var id = document.getElementById("stockItemId").value;

        if (!id) {
          throw new Error("備品IDを入力してください。");
        }

        var body = {
          change_type: document.getElementById("changeType").value,
          quantity: Number(document.getElementById("stockQuantity").value),
          reason: document.getElementById("reason").value,
          operator_name: document.getElementById("operatorName").value
        };

        var data = await requestJson("/api/inventory/" + id + "/stock", {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8"
          },
          body: JSON.stringify(body)
        });

        var item = data.item;
        showStatus(
          "stockStatus",
          "在庫を変更しました。\\n" + item.item_name + "： " + item.before_quantity + " → " + item.after_quantity,
          false
        );

        await loadInventory();
      } catch (error) {
        showStatus("stockStatus", error.message, true);
      }
    }

    async function registerKnowledge() {
      try {
        var button = document.getElementById("knowledgeButton");
        button.disabled = true;
        button.textContent = "登録中...";

        showStatus("knowledgeStatus", "ナレッジを登録中です。AIベクトル化に少し時間がかかります...", false);

        var body = {
          title: document.getElementById("knowledgeTitle").value,
          content: document.getElementById("knowledgeContent").value,
          source_type: "manual",
          source_name: document.getElementById("knowledgeSource").value
        };

        var data = await requestJson("/api/knowledge", {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8"
          },
          body: JSON.stringify(body)
        });

        showStatus(
          "knowledgeStatus",
          "ナレッジを登録しました。\\nvector_id: " + data.knowledge.vector_id,
          false
        );
      } catch (error) {
        showStatus("knowledgeStatus", error.message, true);
      } finally {
        var button = document.getElementById("knowledgeButton");
        button.disabled = false;
        button.textContent = "ナレッジを登録";
      }
    }

    async function askAssistant() {
      try {
        var button = document.getElementById("askButton");
        button.disabled = true;
        button.textContent = "回答生成中...";

        showStatus("assistantStatus", "AIが社内ナレッジを検索して回答を作成中です...", false);

        var answer = document.getElementById("answer");
        answer.className = "answer-box";
        answer.textContent = "回答生成中...";

        var body = {
          question: document.getElementById("question").value
        };

        var data = await requestJson("/api/assistant", {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8"
          },
          body: JSON.stringify(body)
        });

        var referenceText = "";
        if (data.references && data.references.length > 0) {
          referenceText = "\\n\\n参照ナレッジ： " + data.references.map(function(ref) {
            return ref.title;
          }).join("、");
        }

        answer.textContent = data.answer + referenceText;
        showStatus("assistantStatus", "回答を生成しました。", false);
      } catch (error) {
        document.getElementById("answer").textContent = "回答生成に失敗しました。";
        showStatus("assistantStatus", error.message, true);
      } finally {
        var button = document.getElementById("askButton");
        button.disabled = false;
        button.textContent = "AIに質問する";
      }
    }

    function clearAnswer() {
      hideStatus("assistantStatus");
      var answer = document.getElementById("answer");
      answer.className = "answer-box answer-empty";
      answer.textContent = "まだ質問されていません。";
    }

    function escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
    }

    loadInventory();
  </script>
</body>
</html>
  `)
})

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    app: 'soumu-portal',
    message: 'API is healthy',
  })
})

/**
 * 備品一覧取得
 * GET /api/inventory
 */
app.get('/api/inventory', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      `
      SELECT
        id,
        item_name,
        category,
        location,
        quantity,
        min_quantity,
        unit,
        note,
        created_at,
        updated_at
      FROM inventory
      ORDER BY id DESC
      `
    ).all()

    return c.json({
      ok: true,
      inventory: results,
    })
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: '備品一覧の取得に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * 備品詳細取得
 * GET /api/inventory/:id
 */
app.get('/api/inventory/:id', async (c) => {
  try {
    const id = Number(c.req.param('id'))

    if (!Number.isInteger(id) || id <= 0) {
      return c.json(
        {
          ok: false,
          message: 'IDが不正です',
        },
        400
      )
    }

    const item = await c.env.DB.prepare(
      `
      SELECT
        id,
        item_name,
        category,
        location,
        quantity,
        min_quantity,
        unit,
        note,
        created_at,
        updated_at
      FROM inventory
      WHERE id = ?
      `
    )
      .bind(id)
      .first()

    if (!item) {
      return c.json(
        {
          ok: false,
          message: '指定された備品が見つかりません',
        },
        404
      )
    }

    return c.json({
      ok: true,
      item,
    })
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: '備品詳細の取得に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * 備品追加
 * POST /api/inventory
 */
app.post('/api/inventory', async (c) => {
  try {
    const body = await c.req.json<InventoryInput>()

    const itemName = body.item_name?.trim()
    const category = body.category?.trim() || '未分類'
    const location = body.location?.trim() || ''
    const quantity = Number(body.quantity ?? 0)
    const minQuantity = Number(body.min_quantity ?? 0)
    const unit = body.unit?.trim() || '個'
    const note = body.note?.trim() || ''

    if (!itemName) {
      return c.json(
        {
          ok: false,
          message: '備品名は必須です',
        },
        400
      )
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      return c.json(
        {
          ok: false,
          message: '在庫数は0以上の整数で入力してください',
        },
        400
      )
    }

    if (!Number.isInteger(minQuantity) || minQuantity < 0) {
      return c.json(
        {
          ok: false,
          message: '最低在庫数は0以上の整数で入力してください',
        },
        400
      )
    }

    const result = await c.env.DB.prepare(
      `
      INSERT INTO inventory (
        item_name,
        category,
        location,
        quantity,
        min_quantity,
        unit,
        note,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      `
    )
      .bind(itemName, category, location, quantity, minQuantity, unit, note)
      .run()

    return c.json(
      {
        ok: true,
        message: '備品を追加しました',
        result,
      },
      201
    )
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: '備品の追加に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * 在庫数変更
 * POST /api/inventory/:id/stock
 *
 * change_type:
 * - add: 補充
 * - remove: 持ち出し
 * - adjust: 棚卸しなどで在庫数を直接調整
 */
app.post('/api/inventory/:id/stock', async (c) => {
  try {
    const id = Number(c.req.param('id'))
    const body = await c.req.json<StockChangeInput>()

    if (!Number.isInteger(id) || id <= 0) {
      return c.json(
        {
          ok: false,
          message: 'IDが不正です',
        },
        400
      )
    }

    const changeType = body.change_type
    const quantity = Number(body.quantity)
    const reason = body.reason?.trim() || ''
    const operatorName = body.operator_name?.trim() || ''

    if (!changeType || !['add', 'remove', 'adjust'].includes(changeType)) {
      return c.json(
        {
          ok: false,
          message: 'change_typeは add / remove / adjust のいずれかを指定してください',
        },
        400
      )
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      return c.json(
        {
          ok: false,
          message: '数量は0以上の整数で入力してください',
        },
        400
      )
    }

    const currentItem = await c.env.DB.prepare(
      `
      SELECT id, item_name, quantity
      FROM inventory
      WHERE id = ?
      `
    )
      .bind(id)
      .first<{ id: number; item_name: string; quantity: number }>()

    if (!currentItem) {
      return c.json(
        {
          ok: false,
          message: '指定された備品が見つかりません',
        },
        404
      )
    }

    const beforeQuantity = currentItem.quantity

    let afterQuantity: number
    let quantityDelta: number

    if (changeType === 'add') {
      afterQuantity = beforeQuantity + quantity
      quantityDelta = quantity
    } else if (changeType === 'remove') {
      afterQuantity = beforeQuantity - quantity
      quantityDelta = -quantity
    } else {
      afterQuantity = quantity
      quantityDelta = quantity - beforeQuantity
    }

    if (afterQuantity < 0) {
      return c.json(
        {
          ok: false,
          message: '在庫数がマイナスになるため変更できません',
          before_quantity: beforeQuantity,
          requested_quantity: quantity,
        },
        400
      )
    }

    await c.env.DB.prepare(
      `
      UPDATE inventory
      SET
        quantity = ?,
        updated_at = datetime('now')
      WHERE id = ?
      `
    )
      .bind(afterQuantity, id)
      .run()

    await c.env.DB.prepare(
      `
      INSERT INTO inventory_transactions (
        inventory_id,
        change_type,
        quantity_delta,
        before_quantity,
        after_quantity,
        reason,
        operator_name,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `
    )
      .bind(
        id,
        changeType,
        quantityDelta,
        beforeQuantity,
        afterQuantity,
        reason,
        operatorName
      )
      .run()

    return c.json({
      ok: true,
      message: '在庫数を変更しました',
      item: {
        id,
        item_name: currentItem.item_name,
        before_quantity: beforeQuantity,
        after_quantity: afterQuantity,
        quantity_delta: quantityDelta,
      },
    })
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: '在庫数の変更に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * 備品の増減履歴取得
 * GET /api/inventory/:id/transactions
 */
app.get('/api/inventory/:id/transactions', async (c) => {
  try {
    const id = Number(c.req.param('id'))

    if (!Number.isInteger(id) || id <= 0) {
      return c.json(
        {
          ok: false,
          message: 'IDが不正です',
        },
        400
      )
    }

    const { results } = await c.env.DB.prepare(
      `
      SELECT
        id,
        inventory_id,
        change_type,
        quantity_delta,
        before_quantity,
        after_quantity,
        reason,
        operator_name,
        created_at
      FROM inventory_transactions
      WHERE inventory_id = ?
      ORDER BY id DESC
      `
    )
      .bind(id)
      .all()

    return c.json({
      ok: true,
      transactions: results,
    })
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: '増減履歴の取得に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * 備品削除
 * DELETE /api/inventory/:id
 */
app.delete('/api/inventory/:id', async (c) => {
  try {
    const id = Number(c.req.param('id'))

    if (!Number.isInteger(id) || id <= 0) {
      return c.json(
        {
          ok: false,
          message: 'IDが不正です',
        },
        400
      )
    }

    const existingItem = await c.env.DB.prepare(
      `
      SELECT id
      FROM inventory
      WHERE id = ?
      `
    )
      .bind(id)
      .first()

    if (!existingItem) {
      return c.json(
        {
          ok: false,
          message: '指定された備品が見つかりません',
        },
        404
      )
    }

    await c.env.DB.prepare(
      `
      DELETE FROM inventory
      WHERE id = ?
      `
    )
      .bind(id)
      .run()

    return c.json({
      ok: true,
      message: '備品を削除しました',
    })
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: '備品の削除に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * ナレッジ一覧取得
 * GET /api/knowledge
 */
app.get('/api/knowledge', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      `
      SELECT
        id,
        title,
        content,
        source_type,
        source_name,
        chunk_index,
        vector_id,
        created_at,
        updated_at
      FROM knowledge_base
      ORDER BY id DESC
      `
    ).all()

    return c.json({
      ok: true,
      knowledge: results,
    })
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: 'ナレッジ一覧の取得に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * ナレッジ登録
 * POST /api/knowledge
 *
 * D1に本文を保存し、Workers AIでベクトル化してVectorizeにも保存します。
 */
app.post('/api/knowledge', async (c) => {
  try {
    const body = await c.req.json<KnowledgeInput>()

    const title = body.title?.trim()
    const content = body.content?.trim()
    const sourceType = body.source_type?.trim() || 'manual'
    const sourceName = body.source_name?.trim() || '総務部ナレッジ'

    if (!title) {
      return c.json(
        {
          ok: false,
          message: 'タイトルは必須です',
        },
        400
      )
    }

    if (!content) {
      return c.json(
        {
          ok: false,
          message: '本文は必須です',
        },
        400
      )
    }

    const insertResult = await c.env.DB.prepare(
      `
      INSERT INTO knowledge_base (
        title,
        content,
        source_type,
        source_name,
        chunk_index,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, 0, datetime('now'), datetime('now'))
      `
    )
      .bind(title, content, sourceType, sourceName)
      .run()

    const knowledgeId = insertResult.meta.last_row_id
    const vectorId = `knowledge-${knowledgeId}`

    const vector = await createEmbedding(c.env, `${title}\n${content}`)

    await c.env.VECTORIZE.upsert([
      {
        id: vectorId,
        values: vector,
        metadata: {
          knowledge_id: String(knowledgeId),
          title,
          source_name: sourceName,
        },
      },
    ])

    await c.env.DB.prepare(
      `
      UPDATE knowledge_base
      SET
        vector_id = ?,
        updated_at = datetime('now')
      WHERE id = ?
      `
    )
      .bind(vectorId, knowledgeId)
      .run()

    return c.json(
      {
        ok: true,
        message: 'ナレッジを登録し、Vectorizeに保存しました',
        knowledge: {
          id: knowledgeId,
          title,
          source_type: sourceType,
          source_name: sourceName,
          vector_id: vectorId,
        },
      },
      201
    )
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: 'ナレッジ登録に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

/**
 * AI社内アシスタント
 * POST /api/assistant
 *
 * 質問をベクトル化
 * → Vectorizeで関連ナレッジ検索
 * → D1から本文取得
 * → Workers AIで回答生成
 */
app.post('/api/assistant', async (c) => {
  try {
    const body = await c.req.json<AssistantInput>()
    const question = body.question?.trim()

    if (!question) {
      return c.json(
        {
          ok: false,
          message: '質問内容は必須です',
        },
        400
      )
    }

    const questionVector = await createEmbedding(c.env, question)

    const matches = await c.env.VECTORIZE.query(questionVector, {
      topK: 3,
      returnMetadata: true,
    })

    const vectorIds = matches.matches.map((match) => match.id)

    if (vectorIds.length === 0) {
      return c.json({
        ok: true,
        answer: '関連する社内ナレッジがまだ登録されていません。',
        references: [],
      })
    }

    const placeholders = vectorIds.map(() => '?').join(', ')

    const { results } = await c.env.DB.prepare(
      `
      SELECT
        id,
        title,
        content,
        source_name,
        vector_id
      FROM knowledge_base
      WHERE vector_id IN (${placeholders})
      `
    )
      .bind(...vectorIds)
      .all<{
        id: number
        title: string
        content: string
        source_name: string
        vector_id: string
      }>()

    const sortedResults = vectorIds
      .map((vectorId) => results.find((item) => item.vector_id === vectorId))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))

    const contextText = sortedResults
      .map((item, index) => {
        return `【参考${index + 1}】${item.title}\n${item.content}`
      })
      .join('\n\n')

    const prompt = `
あなたは総務部の社内アシスタントです。
以下の社内ナレッジだけを根拠に、社員からの質問に日本語でわかりやすく回答してください。

ルール:
- 社内ナレッジに書かれていないことは断定しない
- 不明な場合は「登録されているナレッジからは確認できません」と伝える
- 回答は簡潔にする
- 必要に応じて、確認先として総務部を案内する

# 社員からの質問
${question}

# 社内ナレッジ
${contextText}
`

    const aiResponse = (await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [
        {
          role: 'system',
          content: 'あなたは社内規程や総務ルールに基づいて回答する総務部AIアシスタントです。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    })) as LlmResponse

    return c.json({
      ok: true,
      question,
      answer: aiResponse.response || '回答を生成できませんでした。',
      references: sortedResults.map((item) => ({
        id: item.id,
        title: item.title,
        source_name: item.source_name,
      })),
      matches,
    })
  } catch (error) {
    return c.json(
      {
        ok: false,
        message: 'AIアシスタントの回答生成に失敗しました',
        error: error instanceof Error ? error.message : String(error),
      },
      500
    )
  }
})

export default app