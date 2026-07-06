/**
 * 線上功能設定範本。
 *
 * 使用方法：
 *   1. 複製本檔為 `config.js`（同一資料夾）。
 *   2. 到 https://supabase.com 建立免費專案，於 Project Settings → API 取得：
 *        - Project URL        → 填入 SUPABASE_URL
 *        - anon public key     → 填入 SUPABASE_ANON_KEY   （此為「公開金鑰」，可安全放前端，寫入權限靠 RLS 保護）
 *   3. 在 Supabase SQL Editor 執行專案根目錄的 `supabase/schema.sql` 以建立資料表與 RLS 政策。
 *
 * 注意：`config.js` 已列入 .gitignore，請勿把真實金鑰提交到版本庫。
 * 若不建立 config.js，遊戲會自動以「離線模式」運行（AI 對手 + 本地排行榜），一切照玩。
 */
window.GAME_CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT-ref.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR-ANON-PUBLIC-KEY',
};
