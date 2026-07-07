# 學霸精靈 · 育成衝關 🥚✨

一個給**初中至高中 DSE** 學生的**育成 + 衝關**教育遊戲：孵化並養育一隻小精靈，透過答對**中文、英文、數學、ICT** 四科題目讓牠成長進化，還能**與真實學生線上即時對戰**、衝上排行榜。

純前端 vanilla HTML/CSS/JS，可離線遊玩；設定 Supabase 後即開啟真人對戰與全球排行榜。

---

## 🎮 玩法

| 模式 | 說明 |
|------|------|
| **育成** | 孵蛋 → 答題賺 EXP/金幣 → 累積 EXP 觸發進化（蛋 → 幼體 → 成長體 → 成熟體 → 完全體）；金幣可餵食、玩耍提升心情與飽足。 |
| **衝關** | 選科目進入關卡，每關 5 題，依正確率給 ★1–3；過關解鎖下一關，難度由初中遞增到 DSE。 |
| **競技對戰** | 快速配對真實學生即時競速、建房號邀同學、或與 AI 對手練習；離線可用**挑戰碼**跟朋友非同步比分。 |
| **排行榜** | 全球 / 班級 / 分科排名；線上顯示真人成績，離線顯示本地紀錄。 |

## 🚀 快速開始（離線即玩）

```bash
# 在專案根目錄
python3 -m http.server 8000
# 瀏覽器開啟：
# http://localhost:8000/game/
```

不需任何設定就能玩育成、衝關、AI 對戰與挑戰碼比分。

## 🌐 開啟「與真實學生線上對戰」（選用）

線上功能由 [Supabase](https://supabase.com)（免費方案即可）提供：Postgres 排行榜 + 匿名登入 + Realtime 即時對戰。

1. **建立 Supabase 專案**，於 *Project Settings → API* 取得 `Project URL` 與 `anon public` key。
2. **開啟匿名登入**：*Authentication → Providers → Anonymous sign-ins* 打開。
3. **建立資料表**：在 *SQL Editor* 貼上並執行專案根目錄的 [`supabase/schema.sql`](../supabase/schema.sql)（會建立 `profiles`/`scores`/`matchmaking`/`matches` 及 RLS 政策，並把 `matchmaking` 加入 Realtime）。
4. **填入前端設定**：把 `game/config.example.js` 複製為 `game/config.js`，填入你的 URL 與 anon key：
   ```js
   window.GAME_CONFIG = {
     SUPABASE_URL: 'https://xxxx.supabase.co',
     SUPABASE_ANON_KEY: 'eyJ....'
   };
   ```
   > `config.js` 已列入 `.gitignore`，不會被提交。anon key 為**公開金鑰**，安全性由資料庫的 Row Level Security 保障。

重新整理後，登入畫面會顯示「🟢 線上可用」，即可快速配對真人對戰。

## ☁️ 部署（讓真實學生連線）

前端是純靜態檔，任何靜態主機皆可：

- **Zeabur**（已附設定檔，推薦一鍵部署）：
  1. 到 [zeabur.com](https://zeabur.com) 建立專案 → *Deploy New Service* → *GitHub* → 選本 repo 與分支。
  2. 根目錄的 **`zbpack.json`** 會讓 Zeabur 以 **static** 模式零建置部署（`build_command` 為空、`output_dir` 為根目錄）。
  3. 綁定網域後：`https://<app>.zeabur.app/` 是物理練習 App，`https://<app>.zeabur.app/game/` 是本遊戲。
  4. 若要開線上對戰：因 `game/config.js` 不入版控，請用 Zeabur 服務設定的 **Config file / File mount** 功能把 `config.js` 掛載到 `game/config.js`（內容照 `config.example.js` 填入你的 Supabase URL 與 anon key）。
  5. 偏好 Docker？把根目錄的 `Dockerfile.zeabur` 改名為 `Dockerfile` 再部署，會以 Caddy 靜態伺服器運行（80 埠）。
- **Vercel**：`vercel` 專案指向本 repo，Output/根目錄設為專案根，網址加 `/game/` 即可；或把 `game/` 設為根目錄。
- **Netlify**：拖曳資料夾或連 Git，Publish directory 設為 `game`（或專案根）。
- **GitHub Pages**：啟用 Pages 指向分支根目錄，訪問 `.../game/`。

Supabase 為託管服務，無需自行部署伺服器。記得在正式網域上放好 `config.js`（每個部署自行提供，不入版控）。

## 🧩 檔案結構

```
game/
├── index.html          # 各畫面容器 + HUD + Canvas 舞台
├── styles.css          # production 級主題（設計 token、動畫、RWD、深/淺色）
├── questions.js        # 四科題庫（junior/senior）+ 關卡切割 + 亂數工具
├── pet.js              # 寵物成長模型（EXP→階段、餵食、心情衰減）
├── render.js           # Canvas 寵物渲染 + 待機/開心/進化動畫 + 粒子
├── audio.js            # WebAudio 即時合成音效（可靜音）
├── compete.js          # 離線競技：AI 對手、挑戰碼、本地排行榜
├── online.js           # 線上層：Supabase Auth / 配對 / Realtime / 排行榜
├── config.example.js   # 設定範本（複製為 config.js 填金鑰）
├── game.js             # 主控：畫面狀態機、衝關/對戰流程、批改、存檔
└── README.md
supabase/schema.sql     # 資料表 + RLS + Realtime 設定
```

## ✏️ 擴充題庫

編輯 `game/questions.js`，在 `GAME_QUESTIONS[科目][難度]` 陣列加入：

```js
{ q: '題幹', options: ['A','B','C','D'], answer: 2, explain: '解說（答錯時顯示）' }
```

- 科目：`chinese` / `english` / `math` / `ict`
- 難度：`junior`（初中）/ `senior`（高中/DSE）
- `answer` 為正解在 `options` 中的索引（0–3）
- 每 5 題自動組成一個關卡（可改 `QUESTIONS_PER_STAGE`）

## 🔒 隱私與安全

- 只用匿名登入，不需真實姓名；暱稱/班級代碼由玩家自填。
- 前端只持有公開 anon key，所有寫入權限由 Supabase RLS 控制。
- 反作弊為教育級（分數上限、伺服器時間戳），非高強度防護。

## 🌏 瀏覽器支援

Chrome / Edge / Firefox / Safari 等支援 HTML5 Canvas 與 WebAudio 的現代瀏覽器；手機觸控完整支援。

---

祝學習愉快，衝上排行榜第一名！🏆
