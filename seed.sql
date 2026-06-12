INSERT INTO inventory (
  item_name,
  category,
  location,
  quantity,
  min_quantity,
  unit,
  note
) VALUES
  ('コピー用紙 A4', '消耗品', '総務棚A', 20, 5, '冊', '毎月補充対象'),
  ('ボールペン 黒', '文房具', '総務棚B', 50, 10, '本', '社員貸出用'),
  ('封筒 長形3号', '郵送用品', '総務棚C', 100, 20, '枚', '請求書・通知送付用');

INSERT INTO knowledge_base (
  title,
  content,
  source_type,
  source_name,
  chunk_index
) VALUES
  (
    '備品持ち出しルール',
    '備品を持ち出す場合は、利用者名、持ち出し日、数量、用途を記録してください。大量に使用する場合は総務部へ事前連絡が必要です。',
    'manual',
    '総務部運用ルール',
    0
  ),
  (
    'コピー用紙補充ルール',
    'コピー用紙の在庫が5冊以下になった場合、総務部担当者は補充手配を行います。各部署で最後の1冊を開封した場合は総務部に連絡してください。',
    'manual',
    '総務部運用ルール',
    1
  );