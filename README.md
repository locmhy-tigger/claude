# 學校 AI 工具入口網站 | School AI Portal

一個為學校教師及職員設計的 AI 工具入口網站，提供簡潔、專業且響應式的操作介面。

## 功能特點

- **側邊欄導覽 (Sidebar Navigation)**：左側垂直選單，方便日後擴展新分類
- **卡片式排列 (Card Grid System)**：以卡片形式展示 AI 工具，清晰直觀
- **四大分類**：行政組、教務組、訓育組、資訊科技組
- **搜尋功能**：快速搜尋工具名稱、描述或標籤（支援鍵盤快捷鍵 `/`）
- **收藏功能**：將常用工具加入「我的收藏」，方便快速存取
- **深色/淺色模式**：一鍵切換，保護眼睛
- **響應式設計**：支援桌面電腦、平板電腦 (iPad) 及手機

## 部門色彩系統

| 部門 | 英文 | 色彩 | 色碼 |
|------|------|------|------|
| 行政組 | Administration | 信賴藍 | `#2563EB` |
| 教務組 | Academic Affairs | 成長綠 | `#16A34A` |
| 訓育組 | Student Affairs | 溫暖橙 | `#EA580C` |
| 資訊科技組 | Information Technology | 科技紫 | `#7C3AED` |

## 檔案結構

```
.
├── index.html          # 主頁面 (Sidebar + Main Content)
├── styles.css          # 樣式表 (CSS Custom Properties + Dark Mode)
├── toolsConfig.js      # 部門與工具 JSON 配置檔
├── app.js              # 主應用程式邏輯 (SchoolAIPortal class)
└── README.md           # 說明文件
```

## 使用方法

1. 下載所有檔案到同一目錄
2. 用瀏覽器直接開啟 `index.html`
3. 透過側邊欄選擇部門分類，或使用搜尋欄查找工具

## 技術可擴展性

整個入口網站的選單與工具卡片均由 `toolsConfig.js` 驅動。若需新增部門或工具：

1. 在 `DEPARTMENTS` 陣列中新增一個物件（`id`, `label`, `icon`, `color`）
2. 在 `TOOLS` 陣列中新增屬於該部門的工具條目
3. 在 `styles.css` 中為新部門新增對應的 CSS Custom Property 及色彩規則
4. 無須修改 `index.html` 或 `app.js`

若日後改用後端資料庫，只需以 API 回傳相同結構的 JSON 即可無縫切換。

## 技術棧

- **HTML5**：語義化標記、ARIA 無障礙屬性
- **CSS3**：Custom Properties、Flexbox、Grid、Dark Mode、響應式設計
- **Vanilla JavaScript**：ES6 Class、事件委派、LocalStorage
- **Google Material Symbols**：圖示系統
- **Inter + Noto Sans TC**：中英文字型

## 瀏覽器支援

- Chrome（推薦）
- Firefox
- Safari
- Edge
