/**
 * toolsConfig.js
 * ======================================================================
 * 學校 AI 入口網站 — 工具與部門 JSON 配置檔
 * School AI Portal — Tools & Departments JSON Configuration
 * ======================================================================
 *
 * 【給開發者的可擴展性說明 / Scalability Note】
 * -----------------------------------------------
 * 整個入口網站的側邊欄選單與工具卡片均由此檔案驅動。
 * 若日後需要新增第 5 個部門（例如「課外活動組」），只須：
 *   1. 在 DEPARTMENTS 陣列中新增一個物件（id, label, icon, color）。
 *   2. 在 TOOLS 陣列中新增屬於該部門的工具條目。
 *   3. 無須修改任何 HTML 或 CSS。
 *
 * 同理，若將來改用後端資料庫，只需以 API 回傳相同結構的 JSON
 * 即可無縫切換，前端邏輯完全不受影響。
 */

const DEPARTMENTS = [
  {
    id: 'all',
    label: '全部工具',
    labelEn: 'All Tools',
    icon: 'grid_view',
    color: '#4A5568'
  },
  {
    id: 'admin',
    label: '行政組',
    labelEn: 'Administration',
    icon: 'admin_panel_settings',
    color: '#2563EB'        // Trustworthy Blue
  },
  {
    id: 'academic',
    label: '教務組',
    labelEn: 'Academic Affairs',
    icon: 'school',
    color: '#16A34A'        // Growth Green
  },
  {
    id: 'student',
    label: '訓育組',
    labelEn: 'Student Affairs',
    icon: 'diversity_3',
    color: '#EA580C'        // Warm Orange
  },
  {
    id: 'ict',
    label: '資訊科技組',
    labelEn: 'Information Technology',
    icon: 'terminal',
    color: '#7C3AED'        // Tech Purple
  }
];

const TOOLS = [
  // ── 行政組 Administration ────────────────────────────────────────
  {
    id: 'admin-notice',
    department: 'admin',
    title: '通告草稿生成器',
    titleEn: 'Notice Draft Generator',
    description: '根據關鍵資訊自動生成校內通告草稿，支援中英雙語格式。',
    icon: 'draft',
    tags: ['通告', '草稿', 'notice']
  },
  {
    id: 'admin-minutes',
    department: 'admin',
    title: '會議紀錄摘要',
    titleEn: 'Meeting Minutes Summarizer',
    description: '將冗長的會議錄音或筆記自動整理為結構化紀錄，列出決議事項與跟進工作。',
    icon: 'summarize',
    tags: ['會議', '紀錄', 'minutes']
  },
  {
    id: 'admin-format',
    department: 'admin',
    title: '公文格式檢查',
    titleEn: 'Document Format Checker',
    description: '自動檢查公文格式是否符合教育局及校方規範，標示需修正位置。',
    icon: 'fact_check',
    tags: ['公文', '格式', 'format']
  },
  {
    id: 'admin-translate',
    department: 'admin',
    title: '中英文翻譯助手',
    titleEn: 'Translation Assistant',
    description: '專為學校行政文件設計的翻譯工具，熟悉教育用語與本地慣用語。',
    icon: 'translate',
    tags: ['翻譯', 'translate']
  },
  {
    id: 'admin-email',
    department: 'admin',
    title: '電郵範本產生器',
    titleEn: 'Email Template Generator',
    description: '快速生成家長通知、校外聯絡等常用電郵範本。',
    icon: 'mail',
    tags: ['電郵', 'email', '範本']
  },

  // ── 教務組 Academic Affairs ──────────────────────────────────────
  {
    id: 'academic-lesson',
    department: 'academic',
    title: '教案生成器',
    titleEn: 'Lesson Plan Generator',
    description: '根據課題、年級及學習目標自動生成詳細教案，包含教學活動與時間分配。',
    icon: 'auto_stories',
    tags: ['教案', '課堂', 'lesson plan']
  },
  {
    id: 'academic-rubric',
    department: 'academic',
    title: '評分量表建立器',
    titleEn: 'Rubric Builder',
    description: '根據評估準則快速建立標準化評分量表，支援匯出為表格格式。',
    icon: 'grading',
    tags: ['評分', '量表', 'rubric']
  },
  {
    id: 'academic-comment',
    department: 'academic',
    title: '成績表評語生成器',
    titleEn: 'Report Card Comment Generator',
    description: '根據學生表現數據自動產生個人化評語，可選擇不同風格與語言。',
    icon: 'rate_review',
    tags: ['評語', '成績表', 'comment']
  },
  {
    id: 'academic-quiz',
    department: 'academic',
    title: '測驗題目產生器',
    titleEn: 'Quiz Generator',
    description: '根據教材內容自動生成多選題、填充題及問答題，支援不同難度等級。',
    icon: 'quiz',
    tags: ['測驗', '題目', 'quiz']
  },
  {
    id: 'academic-curriculum',
    department: 'academic',
    title: '課程對照工具',
    titleEn: 'Curriculum Mapping Tool',
    description: '將教學內容與課程綱要自動對照，確保涵蓋所有學習重點。',
    icon: 'account_tree',
    tags: ['課程', '綱要', 'curriculum']
  },
  {
    id: 'academic-differentiate',
    department: 'academic',
    title: '分層教學建議',
    titleEn: 'Differentiation Advisor',
    description: '根據學生能力差異提供分層教學策略建議及調適教材方案。',
    icon: 'tune',
    tags: ['分層', '調適', 'differentiation']
  },

  // ── 訓育組 Student Affairs / Discipline ──────────────────────────
  {
    id: 'student-incident',
    department: 'student',
    title: '事件報告撰寫助手',
    titleEn: 'Incident Report Writer',
    description: '協助將事件經過整理為標準格式報告，確保記錄完整且用詞客觀。',
    icon: 'report',
    tags: ['事件', '報告', 'incident']
  },
  {
    id: 'student-parent',
    department: 'student',
    title: '家長溝通範本',
    titleEn: 'Parent Communication Template',
    description: '生成各類家長溝通信函範本，包括表揚、跟進及約見通知。',
    icon: 'family_restroom',
    tags: ['家長', '溝通', 'parent']
  },
  {
    id: 'student-counseling',
    department: 'student',
    title: '輔導紀錄整理',
    titleEn: 'Counseling Notes Organizer',
    description: '將輔導面談筆記整理為結構化紀錄，自動追蹤跟進事項與進度。',
    icon: 'psychology',
    tags: ['輔導', '紀錄', 'counseling']
  },
  {
    id: 'student-award',
    department: 'student',
    title: '獎懲紀錄分析',
    titleEn: 'Award & Discipline Analytics',
    description: '分析學生獎懲數據趨勢，產生可視化報表及建議。',
    icon: 'analytics',
    tags: ['獎懲', '分析', 'analytics']
  },
  {
    id: 'student-activity',
    department: 'student',
    title: '活動計劃書生成',
    titleEn: 'Activity Proposal Generator',
    description: '根據活動類型與規模自動生成計劃書大綱，包含風險評估及預算模板。',
    icon: 'event',
    tags: ['活動', '計劃', 'activity']
  },

  // ── 資訊科技組 Information Technology ────────────────────────────
  {
    id: 'ict-troubleshoot',
    department: 'ict',
    title: 'IT 故障排除助手',
    titleEn: 'IT Troubleshooting Assistant',
    description: '描述電腦或網路問題，AI 即時提供診斷步驟及解決方案。',
    icon: 'build',
    tags: ['故障', '排除', 'troubleshoot']
  },
  {
    id: 'ict-code',
    department: 'ict',
    title: '程式碼生成器',
    titleEn: 'Code Generator',
    description: '協助教師生成 Excel VBA、Google Apps Script 等常用自動化腳本。',
    icon: 'code',
    tags: ['程式', '代碼', 'code']
  },
  {
    id: 'ict-booking',
    department: 'ict',
    title: '設備預約系統',
    titleEn: 'Equipment Booking System',
    description: '查詢及預約 IT 設備（投影機、平板車等）的可用時段。',
    icon: 'devices',
    tags: ['設備', '預約', 'booking']
  },
  {
    id: 'ict-security',
    department: 'ict',
    title: '資訊安全提示',
    titleEn: 'Cybersecurity Tips',
    description: '定期推送學校資訊安全建議，包括密碼管理、釣魚郵件識別等。',
    icon: 'security',
    tags: ['安全', '資安', 'security']
  },
  {
    id: 'ict-guide',
    department: 'ict',
    title: '軟件使用教學',
    titleEn: 'Software Tutorial Generator',
    description: '根據指定軟件生成步驟式圖文教學指引，適合不同程度的教職員。',
    icon: 'menu_book',
    tags: ['教學', '軟件', 'tutorial']
  }
];
