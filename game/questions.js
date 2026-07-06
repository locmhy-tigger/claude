/**
 * 題庫 (Question Bank)
 * 四科：中文 (chinese)、英文 (english)、數學 (math)、資訊科技 (ict)
 * 每題 schema:
 *   { q: '題幹', options: ['A','B','C','D'], answer: 正解index(0-3), explain: '解說' }
 * 難度：junior (初中) / senior (高中/DSE)
 *
 * GAME_QUESTIONS[subject][level] = [ ...題目 ]
 * 關卡 (stages) 由 buildStages() 在載入時自動切割。
 */
const GAME_QUESTIONS = {
  chinese: {
    junior: [
      { q: '「亡羊補牢」的意思最接近下列哪一項？', options: ['未雨綢繆', '出事後及時補救', '徒勞無功', '因小失大'], answer: 1, explain: '亡羊補牢比喻出了問題後想辦法補救，為時未晚。' },
      { q: '下列哪一個詞語沒有錯別字？', options: ['再接再勵', '變本加利', '談笑風生', '走頭無路'], answer: 2, explain: '正確為「談笑風生」；其餘應作再接再厲、變本加厲、走投無路。' },
      { q: '「他的字寫得龍飛鳳舞」中「龍飛鳳舞」形容？', options: ['書法潦草或筆勢生動', '天氣變化', '心情愉快', '動作緩慢'], answer: 0, explain: '龍飛鳳舞形容書法筆勢有力生動，亦可指字跡潦草。' },
      { q: '「這件事千鈞一髮」的「千鈞一髮」比喻？', options: ['非常沉重', '情況極度危急', '時間充裕', '重量平均'], answer: 1, explain: '一根頭髮吊起千鈞重物，比喻極度危險緊急。' },
      { q: '下列句子哪一句沒有語病？', options: ['我幾乎全部都做完了功課', '大約十個人左右參加', '他基本上完成了任務', '為了避免不遲到'], answer: 2, explain: '「大約…左右」「避免…不」屬贅詞或雙重否定，「基本上完成」通順。' },
      { q: '「畫蛇添足」比喻？', options: ['錦上添花', '多此一舉、弄巧成拙', '精益求精', '按部就班'], answer: 1, explain: '蛇本無足，添上反而多餘，比喻多做無益甚至壞事的事。' },
      { q: '「春風化雨」通常用來形容？', options: ['天氣潮濕', '良好的教育或教誨', '農作物生長', '風景優美'], answer: 1, explain: '比喻良好的教育使人潛移默化地成長。' },
      { q: '下列哪組是近義詞？', options: ['寧靜／喧鬧', '謙虛／驕傲', '節儉／樸素', '光明／黑暗'], answer: 2, explain: '節儉與樸素意義相近，其餘皆為反義詞。' },
      { q: '「他做事一絲不苟」，「一絲不苟」意思是？', options: ['隨便馬虎', '認真細緻、毫不馬虎', '速度很快', '猶豫不決'], answer: 1, explain: '一絲不苟指做事認真、連一點也不馬虎。' },
      { q: '成語「守株待兔」告誡我們？', options: ['要有耐性', '不要心存僥倖、死守經驗', '要保護動物', '要勤於耕作'], answer: 1, explain: '農夫守樹等兔子撞死，比喻不知變通、妄想不勞而獲。' },
      { q: '「絡繹不絕」形容？', options: ['聲音很大', '人車往來連續不斷', '道路狹窄', '天色昏暗'], answer: 1, explain: '形容行人車馬來往頻繁、連續不斷。' },
      { q: '下列量詞使用正確的是？', options: ['一位樹', '一頭牛', '一條老師', '一隻書'], answer: 1, explain: '牛用「頭」；樹用棵、老師用位、書用本。' },
    ],
    senior: [
      { q: '《論語》「學而不思則罔，思而不學則殆」的「殆」意指？', options: ['懶惰', '疑惑而無所得（危殆）', '快樂', '勤奮'], answer: 1, explain: '殆解作疑惑、精神疲怠而無所得，強調學思並重。' },
      { q: '「青出於藍而勝於藍」原出自哪部典籍？', options: ['《荀子·勸學》', '《孟子》', '《莊子》', '《史記》'], answer: 0, explain: '出自《荀子·勸學》：「青，取之於藍，而青於藍。」' },
      { q: '下列句子運用了哪種修辭手法：「問君能有幾多愁？恰似一江春水向東流。」', options: ['擬人', '設問兼比喻', '誇張', '對偶'], answer: 1, explain: '先設問後以「一江春水」比喻愁之綿長，屬設問兼比喻。' },
      { q: '「醉翁之意不在酒」現多用來比喻？', options: ['喜歡飲酒', '本意不在此，別有用心或目的', '心情鬱悶', '風景秀麗'], answer: 1, explain: '出自歐陽修《醉翁亭記》，今比喻真正用意不在表面之事。' },
      { q: '文言句「吾誰與歸」的句式是？', options: ['判斷句', '賓語前置的疑問句', '被動句', '省略句'], answer: 1, explain: '正常語序為「吾與誰歸」，疑問代詞「誰」作賓語前置。' },
      { q: '下列哪一項屬於「借代」修辭？', options: ['她的笑像陽光', '烽火連三月', '朱門酒肉臭', '飛流直下三千尺'], answer: 2, explain: '「朱門」借代富貴人家，屬借代；「烽火」亦可爭議，但朱門最典型。' },
      { q: '「落霞與孤鶩齊飛，秋水共長天一色」出自？', options: ['《岳陽樓記》', '《滕王閣序》', '《赤壁賦》', '《桃花源記》'], answer: 1, explain: '出自王勃《滕王閣序》，為千古名句。' },
      { q: '「三人行，必有我師焉」體現的態度是？', options: ['自滿', '虛心向他人學習', '獨斷', '好勝'], answer: 1, explain: '強調謙虛好學、擇善而從。' },
      { q: '下列成語與「畫龍點睛」語義相反的是？', options: ['錦上添花', '畫蛇添足', '精雕細琢', '一鳴驚人'], answer: 1, explain: '點睛是關鍵一筆使之生動；添足則是多餘敗事，語義相對。' },
      { q: '「先天下之憂而憂，後天下之樂而樂」表達作者怎樣的情懷？', options: ['消極避世', '以天下為己任的憂國憂民', '追求享樂', '獨善其身'], answer: 1, explain: '范仲淹《岳陽樓記》，展現士人先憂後樂、心繫天下的抱負。' },
      { q: '「不以物喜，不以己悲」的處世態度是？', options: ['隨波逐流', '寵辱不驚、豁達超然', '悲觀厭世', '斤斤計較'], answer: 1, explain: '不因外物得失或個人際遇而大喜大悲，屬豁達曠達之境。' },
      { q: '下列對聯平仄與對仗最工整的一組是？', options: ['海闊憑魚躍／天高任鳥飛', '花開了／很美麗', '今天下雨／明天晴天', '你好嗎／我很好'], answer: 0, explain: '「海闊憑魚躍，天高任鳥飛」詞性相對、平仄相諧，對仗工整。' },
    ],
  },

  english: {
    junior: [
      { q: 'Choose the correct word: She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], answer: 1, explain: '第三人稱單數現在式加 -s/-es，故用 goes。' },
      { q: 'What is the opposite of "ancient"?', options: ['old', 'modern', 'antique', 'past'], answer: 1, explain: 'ancient（古代的）的反義詞是 modern（現代的）。' },
      { q: 'Pick the correct plural: one child, two ___.', options: ['childs', 'childes', 'children', 'child'], answer: 2, explain: 'child 的複數為不規則變化 children。' },
      { q: 'Fill in: I have lived here ___ 2010.', options: ['for', 'since', 'from', 'at'], answer: 1, explain: 'since 用於時間起點（2010）；for 用於時間長度。' },
      { q: 'Which sentence is correct?', options: ['He don\'t like tea.', 'He doesn\'t likes tea.', "He doesn't like tea.", 'He not like tea.'], answer: 2, explain: '否定用 doesn\'t + 原形動詞 like。' },
      { q: 'Choose the synonym of "happy".', options: ['sad', 'joyful', 'angry', 'tired'], answer: 1, explain: 'joyful 與 happy 同義，皆表快樂。' },
      { q: 'Fill in the article: I saw ___ elephant at the zoo.', options: ['a', 'an', 'the', '(no article)'], answer: 1, explain: 'elephant 以母音開頭，用 an。' },
      { q: 'Past tense of "buy" is:', options: ['buyed', 'bought', 'buyt', 'buying'], answer: 1, explain: 'buy 的過去式為不規則的 bought。' },
      { q: 'Which is a preposition?', options: ['quickly', 'under', 'happy', 'run'], answer: 1, explain: 'under 是介系詞；quickly 副詞，happy 形容詞，run 動詞。' },
      { q: 'Complete: If it rains, we ___ stay home.', options: ['will', 'would', 'were', 'are'], answer: 0, explain: '第一條件句：If + 現在式, will + 原形。' },
      { q: 'Choose correct spelling.', options: ['recieve', 'receive', 'receeve', 'receve'], answer: 1, explain: '規則 "i before e except after c"，故 receive。' },
      { q: '"They are playing football" is in which tense?', options: ['past simple', 'present continuous', 'future', 'present perfect'], answer: 1, explain: 'be + V-ing 為現在進行式 present continuous。' },
    ],
    senior: [
      { q: 'Choose the best word: The evidence was ___ , leaving no room for doubt.', options: ['ambiguous', 'conclusive', 'tentative', 'trivial'], answer: 1, explain: 'conclusive（決定性的）符合「毫無疑問」語境。' },
      { q: 'Identify the figure of speech: "The classroom was a zoo."', options: ['simile', 'metaphor', 'personification', 'hyperbole'], answer: 1, explain: '直接把教室說成 zoo，無 like/as，是暗喻 metaphor。' },
      { q: 'Choose the correct form: By next year, she ___ here for a decade.', options: ['will work', 'will have worked', 'has worked', 'worked'], answer: 1, explain: '未來完成式 will have + p.p. 表示到未來某時已完成的持續動作。' },
      { q: '"Notwithstanding the delay, they finished on time." "Notwithstanding" means:', options: ['because of', 'in spite of', 'in addition to', 'due to'], answer: 1, explain: 'notwithstanding = despite / in spite of（儘管）。' },
      { q: 'Which sentence uses the subjunctive correctly?', options: ['I wish I was taller.', 'I wish I were taller.', 'I wish I am taller.', 'I wish I will be taller.'], answer: 1, explain: '虛擬語氣中 wish 後 be 動詞一律用 were。' },
      { q: 'Choose the word closest in meaning to "meticulous".', options: ['careless', 'thorough and precise', 'lazy', 'generous'], answer: 1, explain: 'meticulous 指一絲不苟、細緻精確。' },
      { q: 'Select the correctly punctuated sentence.', options: ["Its a nice day, isn't it?", "It's a nice day, isn't it?", "Its a nice day, isnt it?", "It's a nice day isn't it?"], answer: 1, explain: "It's = it is；isn't 需撇號；附加問句前需逗號。" },
      { q: '"The report, which was submitted late, was rejected." The underlined clause is:', options: ['restrictive (defining)', 'non-restrictive (non-defining)', 'a noun clause', 'an adverbial clause'], answer: 1, explain: '有逗號的 which 子句為非限定關係子句，補充說明。' },
      { q: 'Choose the correct word: He was ___ by the beauty of the scenery.', options: ['awe-struck', 'aweful', 'awe-ful', 'awing'], answer: 0, explain: 'awe-struck（敬畏震撼的）為正確合成形容詞。' },
      { q: 'Which is an example of an oxymoron?', options: ['deafening silence', 'bright sun', 'cold ice', 'fast car'], answer: 0, explain: 'oxymoron 為矛盾修辭，"deafening silence"（震耳的寂靜）自相矛盾。' },
      { q: 'Pick the sentence in the passive voice.', options: ['The chef cooked the meal.', 'The meal was cooked by the chef.', 'The chef is cooking.', 'The chef will cook.'], answer: 1, explain: '主詞承受動作、be + p.p. + by，為被動語態。' },
      { q: '"Ubiquitous" most nearly means:', options: ['rare', 'present everywhere', 'ancient', 'hidden'], answer: 1, explain: 'ubiquitous 指無所不在、到處都有。' },
    ],
  },

  math: {
    junior: [
      { q: '12 × 8 = ?', options: ['86', '96', '108', '112'], answer: 1, explain: '12 × 8 = 96。' },
      { q: '一件衣服原價 $200，打八折後售價是？', options: ['$140', '$160', '$180', '$120'], answer: 1, explain: '八折 = ×0.8，200 × 0.8 = 160。' },
      { q: '解方程：2x + 5 = 17，x = ?', options: ['5', '6', '7', '11'], answer: 1, explain: '2x = 12，x = 6。' },
      { q: '一個三角形的內角和是？', options: ['90°', '180°', '270°', '360°'], answer: 1, explain: '任何三角形內角和皆為 180°。' },
      { q: '3/4 + 1/8 = ?', options: ['4/12', '7/8', '5/8', '1'], answer: 1, explain: '3/4 = 6/8，6/8 + 1/8 = 7/8。' },
      { q: '半徑為 5 的圓，其周長約為（π≈3.14）？', options: ['15.7', '31.4', '78.5', '25'], answer: 1, explain: '周長 = 2πr = 2 × 3.14 × 5 = 31.4。' },
      { q: '若 x = 3，則 x² + 2x = ?', options: ['12', '15', '11', '9'], answer: 1, explain: '9 + 6 = 15。' },
      { q: '一數的 25% 是 40，這個數是？', options: ['100', '160', '120', '200'], answer: 1, explain: '40 ÷ 0.25 = 160。' },
      { q: '5, 8, 11, 14, ... 下一個數是？', options: ['16', '17', '18', '15'], answer: 1, explain: '等差數列公差 3，14 + 3 = 17。' },
      { q: '一個正方形面積為 49，其邊長為？', options: ['6', '7', '8', '9'], answer: 1, explain: '邊長 = √49 = 7。' },
      { q: '把 0.6 化成分數（最簡）是？', options: ['6/10', '3/5', '2/3', '1/6'], answer: 1, explain: '0.6 = 6/10 = 3/5。' },
      { q: '(-3) × (-4) = ?', options: ['-12', '12', '-7', '7'], answer: 1, explain: '負負得正，3 × 4 = 12。' },
    ],
    senior: [
      { q: '求 x² - 5x + 6 = 0 的根。', options: ['x = 1 或 6', 'x = 2 或 3', 'x = -2 或 -3', 'x = 5 或 6'], answer: 1, explain: '因式分解 (x-2)(x-3)=0，故 x=2 或 3。' },
      { q: 'log₂ 8 = ?', options: ['2', '3', '4', '8'], answer: 1, explain: '2³ = 8，故 log₂ 8 = 3。' },
      { q: '求 f(x) = x² 在 x = 2 的導數 f\'(2)。', options: ['2', '4', '8', '1'], answer: 1, explain: 'f\'(x) = 2x，f\'(2) = 4。' },
      { q: 'sin 30° = ?', options: ['1/2', '√3/2', '√2/2', '1'], answer: 0, explain: 'sin 30° = 1/2。' },
      { q: '等比數列 2, 6, 18, ... 的第 5 項是？', options: ['54', '108', '162', '216'], answer: 2, explain: '公比 3：2,6,18,54,162，第5項 162。' },
      { q: '若 z = 3 + 4i，則 |z| = ?', options: ['5', '7', '25', '√7'], answer: 0, explain: '|z| = √(3²+4²) = √25 = 5。' },
      { q: '∫ 2x dx = ?', options: ['x² + C', '2 + C', 'x + C', '2x² + C'], answer: 0, explain: '2x 的不定積分為 x² + C。' },
      { q: '從 5 個不同物件中取 2 個的組合數 C(5,2) = ?', options: ['10', '20', '25', '15'], answer: 0, explain: 'C(5,2) = 5!/(2!3!) = 10。' },
      { q: '直線 y = 2x + 1 與 y = -x + 4 的交點 x 座標是？', options: ['1', '2', '3', '0'], answer: 0, explain: '2x+1 = -x+4 → 3x = 3 → x = 1。' },
      { q: '解不等式 3x - 2 > 7。', options: ['x > 3', 'x < 3', 'x > 5/3', 'x > 9'], answer: 0, explain: '3x > 9 → x > 3。' },
      { q: '一組數據 2, 4, 4, 6, 9 的中位數是？', options: ['4', '5', '6', '4.5'], answer: 0, explain: '排序後中間值為 4。' },
      { q: 'tan θ = sin θ / ? ', options: ['cos θ', 'cot θ', 'sec θ', 'csc θ'], answer: 0, explain: '基本恆等式 tan θ = sin θ / cos θ。' },
    ],
  },

  ict: {
    junior: [
      { q: 'CPU 是電腦的哪個部分？', options: ['儲存裝置', '中央處理器（運算核心）', '輸出裝置', '電源'], answer: 1, explain: 'CPU = Central Processing Unit，負責運算與控制。' },
      { q: '1 byte 等於多少 bits？', options: ['4', '8', '16', '32'], answer: 1, explain: '1 byte = 8 bits。' },
      { q: '下列哪一個是輸入裝置？', options: ['喇叭', '鍵盤', '螢幕', '印表機'], answer: 1, explain: '鍵盤是輸入裝置；喇叭、螢幕、印表機為輸出裝置。' },
      { q: 'HTML 主要用來？', options: ['做網頁的結構內容', '殺毒', '計算試算表', '剪接影片'], answer: 0, explain: 'HTML 是標記語言，用於建立網頁結構與內容。' },
      { q: '下列哪一項是防止病毒的好習慣？', options: ['亂點不明連結', '定期更新防毒軟件', '關閉所有更新', '共用密碼'], answer: 1, explain: '定期更新防毒與系統可降低受感染風險。' },
      { q: '二進位 1010 換成十進位是？', options: ['8', '10', '12', '5'], answer: 1, explain: '1×8 + 0×4 + 1×2 + 0×1 = 10。' },
      { q: 'RAM 的特性是？', options: ['斷電後資料保留', '斷電後資料消失（揮發性）', '容量最大', '只能讀不能寫'], answer: 1, explain: 'RAM 是揮發性記憶體，斷電後內容會消失。' },
      { q: '下列哪個是副檔名代表圖片？', options: ['.docx', '.jpg', '.mp3', '.exe'], answer: 1, explain: '.jpg 為常見影像格式；.docx 文件、.mp3 音訊、.exe 執行檔。' },
      { q: '在試算表中，SUM(A1:A3) 會？', options: ['把 A1 到 A3 相加', '刪除 A1 到 A3', '排序 A1 到 A3', '複製 A1'], answer: 0, explain: 'SUM 函數會加總指定範圍的數值。' },
      { q: '網址中 "https" 的 "s" 代表？', options: ['speed', 'secure（加密安全）', 'server', 'search'], answer: 1, explain: 's 表示 secure，資料經加密傳輸。' },
      { q: '下列哪個是演算法流程圖中表示「判斷」的符號形狀？', options: ['矩形', '菱形', '橢圓', '箭頭'], answer: 1, explain: '菱形代表判斷 (decision)；矩形為處理、橢圓為起訖。' },
      { q: '「複製別人作品當成自己的」屬於？', options: ['分享精神', '抄襲／侵犯版權', '開放原始碼', '雲端運算'], answer: 1, explain: '未經授權盜用他人作品屬抄襲及侵犯版權。' },
    ],
    senior: [
      { q: '下列哪個排序演算法平均時間複雜度為 O(n log n)？', options: ['氣泡排序 Bubble Sort', '合併排序 Merge Sort', '選擇排序 Selection Sort', '插入排序 Insertion Sort'], answer: 1, explain: 'Merge Sort 平均與最壞皆為 O(n log n)；其餘三者平均 O(n²)。' },
      { q: '關聯式資料庫中，用來唯一辨識每一列的欄位稱為？', options: ['外來鍵 Foreign Key', '主鍵 Primary Key', '索引 Index', '檢視 View'], answer: 1, explain: '主鍵 (Primary Key) 唯一辨識資料表中每一筆紀錄。' },
      { q: 'IPv4 位址由多少個 bits 組成？', options: ['16', '32', '64', '128'], answer: 1, explain: 'IPv4 為 32 位元（IPv6 為 128 位元）。' },
      { q: 'SQL 中取出資料使用哪個關鍵字？', options: ['INSERT', 'SELECT', 'UPDATE', 'DELETE'], answer: 1, explain: 'SELECT 用於查詢/取出資料。' },
      { q: '十六進位 FF 換成十進位是？', options: ['200', '255', '256', '128'], answer: 1, explain: 'F=15，15×16 + 15 = 255。' },
      { q: '下列哪一項屬於「對稱式加密」特性？', options: ['加解密用同一把金鑰', '公鑰加密私鑰解密', '不需金鑰', '只用於數位簽章'], answer: 0, explain: '對稱式加密加解密使用相同金鑰（如 AES）。' },
      { q: 'while 迴圈與 for 迴圈主要差別在於？', options: ['while 一定執行一次', 'for 通常用於已知次數，while 用於條件式重複', '兩者完全相同', 'while 不能有條件'], answer: 1, explain: 'for 適合已知迴圈次數，while 依條件真假重複。' },
      { q: 'OOP 中「封裝 (Encapsulation)」的目的是？', options: ['隱藏內部實作、保護資料', '加快網速', '壓縮檔案', '排序資料'], answer: 0, explain: '封裝將資料與方法包裝並隱藏內部細節，提高安全與維護性。' },
      { q: '邏輯運算 (True AND False) OR True 的結果是？', options: ['True', 'False', '無法判斷', 'Null'], answer: 0, explain: '(T AND F)=F，F OR T = True。' },
      { q: '下列何者是「編譯式語言 (compiled)」？', options: ['Python（直譯）', 'C++', 'JavaScript（直譯）', 'HTML（標記）'], answer: 1, explain: 'C++ 需編譯成機器碼再執行；Python/JS 多為直譯執行。' },
      { q: '陣列 (array) 存取任一元素的時間複雜度為？', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 0, explain: '陣列以索引直接定位，隨機存取為 O(1)。' },
      { q: '雲端運算的 "SaaS" 代表？', options: ['Software as a Service', 'Storage as a System', 'Security and Safety', 'Server and Support'], answer: 0, explain: 'SaaS = Software as a Service，軟體即服務。' },
    ],
  },
};

/** 科目中文顯示名稱與圖示 */
const SUBJECT_META = {
  chinese: { name: '中文', icon: '📖', color: '#e8590c' },
  english: { name: '英文', icon: '🔤', color: '#1c7ed6' },
  math: { name: '數學', icon: '➗', color: '#2f9e44' },
  ict: { name: 'ICT', icon: '💻', color: '#7048e8' },
};

const LEVEL_META = {
  junior: { name: '初中', badge: '初' },
  senior: { name: '高中 / DSE', badge: 'DSE' },
};

/**
 * 把每科每難度的題目切成關卡 (每關 QUESTIONS_PER_STAGE 題)。
 * 回傳 STAGES[subject] = [ {id, subject, level, index, questions:[...] }, ... ]
 */
const QUESTIONS_PER_STAGE = 5;

function buildStages() {
  const stages = {};
  for (const subject of Object.keys(GAME_QUESTIONS)) {
    stages[subject] = [];
    let order = 0;
    for (const level of ['junior', 'senior']) {
      const pool = GAME_QUESTIONS[subject][level] || [];
      for (let i = 0; i < pool.length; i += QUESTIONS_PER_STAGE) {
        const chunk = pool.slice(i, i + QUESTIONS_PER_STAGE);
        if (chunk.length === 0) continue;
        stages[subject].push({
          id: `${subject}-${level}-${Math.floor(i / QUESTIONS_PER_STAGE) + 1}`,
          subject,
          level,
          index: order++,
          title: `${LEVEL_META[level].name} 第 ${Math.floor(i / QUESTIONS_PER_STAGE) + 1} 關`,
          questions: chunk,
        });
      }
    }
  }
  return stages;
}

const GAME_STAGES = buildStages();

/** 隨機抽 n 題（跨全部難度）供對戰使用 */
function pickRandomQuestions(subject, n, seed) {
  const all = [
    ...(GAME_QUESTIONS[subject]?.junior || []),
    ...(GAME_QUESTIONS[subject]?.senior || []),
  ];
  // 簡單可重現的洗牌 (seed 可選，供挑戰碼同題)
  const rng = seededRng(seed == null ? Math.floor(Math.random() * 1e9) : seed);
  const arr = all.map((q, i) => ({ q, r: rng() })).sort((a, b) => a.r - b.r);
  return arr.slice(0, n).map((x) => x.q);
}

/** 以 seed 產生可重現亂數 (mulberry32) */
function seededRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 供 node 資料完整性測試使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GAME_QUESTIONS, GAME_STAGES, SUBJECT_META, LEVEL_META, pickRandomQuestions, seededRng };
}
