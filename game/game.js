/**
 * 主控 (game.js)
 * 畫面狀態機、育成/衝關/對戰流程、批改與計分、HUD、localStorage 存讀。
 * 依 Online 是否可用，將競技流程分派到線上 (online.js) 或離線 (compete.js)。
 */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = 'petquiz_save_v1';
  const QUIZ_TIME_MS = 20000;
  const VERSUS_TIME_MS = 15000;
  const VERSUS_N = 6;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- 狀態 ----------
  let save = loadSave();
  let petRenderer = null;
  let hatchRenderer = null;
  let evolveRenderer = null;
  let currentScreen = 'auth';

  // ---------- 存檔 ----------
  function defaultSave() {
    return {
      version: 1,
      nick: '',
      classCode: '',
      pet: Pet.create(),
      clearedStages: {}, // stageId -> stars
      settings: { muted: false },
      stats: { answered: 0, correct: 0 },
      hatched: false,
      lastSeen: Date.now(),
    };
  }
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (raw && raw.version === 1) return Object.assign(defaultSave(), raw);
    } catch (e) {}
    return defaultSave();
  }
  function persist() {
    save.lastSeen = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  }

  // ---------- 畫面切換 ----------
  function show(screen) {
    currentScreen = screen;
    document.querySelectorAll('.screen').forEach((el) => {
      el.hidden = el.dataset.screen !== screen;
    });
    const hudScreens = ['home', 'map', 'quiz'];
    $('hud').hidden = !hudScreens.includes(screen);
    $('hudBack').style.visibility = screen === 'home' ? 'hidden' : 'visible';
    updateHud();
    // 寵物待機動畫只在 home 跑，省效能
    if (petRenderer) (screen === 'home' ? petRenderer.start() : petRenderer.stop());
  }

  function toast(msg, ms = 1800) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => { t.classList.remove('show'); setTimeout(() => (t.hidden = true), 250); }, ms);
  }

  // ---------- HUD ----------
  function updateHud() {
    const pet = save.pet;
    const stage = Pet.stageOf(pet.exp);
    $('hudStage').textContent = stage.name;
    $('hudLevel').textContent = 'Lv.' + Pet.levelOf(pet.exp);
    $('hudExpFill').style.width = Math.round(Pet.levelProgress(pet.exp) * 100) + '%';
    $('hudCoins').textContent = pet.coins;
    $('hudMute').textContent = save.settings.muted ? '🔇' : '🔊';
    const online = Online.isAvailable();
    $('hudNet').innerHTML = online ? '🟢 線上' : '⚪ 離線';
  }

  // ---------- 育成主畫面 ----------
  function enterHome() {
    // 依離開時間衰減心情/飽足（每 6 分鐘 1 tick，上限 5）
    const mins = (Date.now() - (save.lastSeen || Date.now())) / 60000;
    const ticks = Math.min(5, Math.floor(mins / 6));
    if (ticks > 0) save.pet = Pet.decay(save.pet, ticks);

    if (!petRenderer) petRenderer = new PetRenderer($('petCanvas'));
    syncPetRenderer();
    renderHomeMeters();
    show('home');
    persist();
  }

  function syncPetRenderer() {
    if (!petRenderer) return;
    const stage = Pet.stageOf(save.pet.exp);
    petRenderer.setPet(stage.key, stage.palette, save.pet.mood);
  }

  function renderHomeMeters() {
    const pet = save.pet;
    $('moodFill').style.width = pet.mood + '%';
    $('hungerFill').style.width = pet.hunger + '%';
    $('moodLabel').textContent = Pet.moodLabel(pet);
    const toNext = Pet.expToNextStage(pet.exp);
    const next = Pet.nextStage(pet.exp);
    $('evoHint').textContent = next ? `${toNext} EXP → ${next.name}` : '已完全進化 🎉';
  }

  // ---------- 孵蛋 ----------
  let hatchTaps = 0;
  function enterHatch() {
    hatchTaps = 0;
    if (!hatchRenderer) hatchRenderer = new PetRenderer($('hatchCanvas'));
    hatchRenderer.setPet('egg', PET_STAGES[0].palette, 90);
    hatchRenderer.start();
    $('hatchText').textContent = '輕觸蛋蛋，幫牠破殼而出！';
    show('hatch');
  }
  function doHatchTap() {
    SFX.click();
    hatchTaps++;
    hatchRenderer.playMode('hatch', 0.5);
    if (hatchTaps >= 3) {
      SFX.evolve();
      hatchRenderer.playMode('happy', 1.2);
      save.hatched = true;
      // 幼體：給予足夠 exp 進入 baby
      if (save.pet.exp < PET_STAGES[1].minExp) save.pet.exp = PET_STAGES[1].minExp;
      persist();
      $('hatchText').textContent = '🎉 你的精靈誕生了！';
      setTimeout(() => { hatchRenderer.stop(); enterHome(); }, 1400);
    } else {
      $('hatchText').textContent = `再敲 ${3 - hatchTaps} 下…`;
    }
  }

  // ---------- 關卡地圖 ----------
  function enterMap() {
    const grid = $('subjectGrid');
    grid.innerHTML = '';
    $('stageList').hidden = true;
    grid.hidden = false;
    for (const key of Object.keys(SUBJECT_META)) {
      const m = SUBJECT_META[key];
      const stages = GAME_STAGES[key];
      const cleared = stages.filter((s) => save.clearedStages[s.id] != null).length;
      const btn = document.createElement('button');
      btn.className = 'subject-card';
      btn.style.setProperty('--sc', m.color);
      btn.innerHTML = `<span class="subject-icon">${m.icon}</span>
        <span class="subject-name">${m.name}</span>
        <span class="subject-prog">${cleared}/${stages.length} 關</span>`;
      btn.onclick = () => { SFX.click(); showStageList(key); };
      grid.appendChild(btn);
    }
    show('map');
  }

  function showStageList(subject) {
    const list = $('stageList');
    const grid = $('subjectGrid');
    const m = SUBJECT_META[subject];
    list.innerHTML = `<div class="stage-list-head">
        <button class="btn-link" id="stageBackBtn">‹ 科目</button>
        <h3>${m.icon} ${m.name}</h3></div>`;
    const stages = GAME_STAGES[subject];
    let prevCleared = true;
    stages.forEach((st) => {
      const stars = save.clearedStages[st.id];
      const unlocked = prevCleared; // 前一關過了才解鎖
      const row = document.createElement('button');
      row.className = 'stage-row' + (unlocked ? '' : ' locked');
      row.disabled = !unlocked;
      row.innerHTML = `<span class="stage-badge ${st.level}">${LEVEL_META[st.level].badge}</span>
        <span class="stage-title">${st.title}</span>
        <span class="stage-stars">${unlocked ? starStr(stars) : '🔒'}</span>`;
      row.onclick = () => { SFX.click(); startQuiz(st); };
      list.appendChild(row);
      prevCleared = stars != null;
    });
    grid.hidden = true;
    list.hidden = false;
    $('stageBackBtn').onclick = () => { SFX.click(); enterMap(); };
  }

  function starStr(stars) {
    if (stars == null) return '▷ 挑戰';
    return '★★★☆☆☆'.slice(3 - stars, 6 - stars);
  }

  // ---------- 衝關 Quiz ----------
  let quiz = null;
  function startQuiz(stage) {
    quiz = {
      stage,
      qs: stage.questions,
      i: 0,
      score: 0,
      correct: 0,
      combo: 0,
      startedAt: 0,
      timer: null,
      answered: false,
    };
    show('quiz');
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const q = quiz.qs[quiz.i];
    $('quizProgress').textContent = `第 ${quiz.i + 1} / ${quiz.qs.length} 題`;
    $('quizScore').textContent = quiz.score + ' 分';
    $('quizCombo').textContent = quiz.combo >= 2 ? `🔥 ${quiz.combo} 連擊` : '';
    $('questionText').textContent = q.q;
    buildOptions($('options'), q, (idx, btn) => onQuizAnswer(idx, btn));
    startTimer($('timerFill'), QUIZ_TIME_MS, () => onQuizAnswer(-1, null));
    quiz.startedAt = performance.now();
    quiz.answered = false;
  }

  function onQuizAnswer(idx, btn) {
    if (quiz.answered) return;
    quiz.answered = true;
    stopTimer();
    const q = quiz.qs[quiz.i];
    const elapsed = performance.now() - quiz.startedAt;
    const correct = idx === q.answer;
    revealOptions($('options'), q, idx);
    save.stats.answered++;
    if (correct) {
      save.stats.correct++;
      quiz.correct++;
      quiz.combo++;
      const pts = scoreForAnswer(true, elapsed, quiz.combo);
      quiz.score += pts;
      SFX.correct();
    } else {
      quiz.combo = 0;
      SFX.wrong();
    }
    showExplain(correct, q, () => {
      quiz.i++;
      if (quiz.i >= quiz.qs.length) finishQuiz();
      else renderQuizQuestion();
    });
  }

  function finishQuiz() {
    const total = quiz.qs.length;
    const ratio = quiz.correct / total;
    const stars = ratio >= 0.99 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.4 ? 1 : 0;
    const passed = stars >= 1;

    // EXP/金幣獎勵
    const expGain = quiz.correct * 20 + stars * 15;
    const coinGain = quiz.correct * 5 + stars * 10;
    const res = Pet.gain(save.pet, { exp: expGain, coins: coinGain, mood: passed ? 8 : -4 });
    save.pet = res.pet;

    // 記錄星等（取較佳）
    if (passed) {
      const prev = save.clearedStages[quiz.stage.id];
      if (prev == null || stars > prev) save.clearedStages[quiz.stage.id] = stars;
    }
    persist();

    // 上傳成績（線上）或寫本地榜
    submitScore({ subject: quiz.stage.subject, score: quiz.score, combo: quiz.correct, mode: 'stage' });

    // 結算畫面
    $('resultStars').textContent = stars > 0 ? '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) : '☆☆☆';
    $('resultTitle').textContent = passed ? '過關！🎉' : '再接再厲！';
    $('resultLines').innerHTML =
      `<div>答對 <b>${quiz.correct}/${total}</b></div>` +
      `<div>得分 <b>${quiz.score}</b></div>` +
      `<div>EXP +${expGain}　🪙 +${coinGain}</div>`;
    if (passed) SFX.win(); else SFX.lose();
    show('result');

    const nextBtn = $('resultNextBtn');
    nextBtn.textContent = passed ? '回到育成' : '回到育成';
    nextBtn.onclick = () => { SFX.click(); handlePostQuizEvolve(res); };
    $('resultRetryBtn').onclick = () => { SFX.click(); startQuiz(quiz.stage); };
  }

  // 結算後若觸發進化 → 播進化，再回主畫面
  function handlePostQuizEvolve(gainResult) {
    if (gainResult && gainResult.evolvedTo) {
      playEvolve(gainResult.evolvedTo, () => enterHome());
    } else {
      if (gainResult && gainResult.leveledUp) SFX.levelup();
      enterHome();
    }
  }

  // ---------- 進化演出 ----------
  function playEvolve(stageKey, done) {
    const stage = PET_STAGES.find((s) => s.key === stageKey) || PET_STAGES[0];
    if (!evolveRenderer) evolveRenderer = new PetRenderer($('evolveCanvas'));
    evolveRenderer.setPet(stageKey, stage.palette, 100);
    evolveRenderer.start();
    evolveRenderer.playMode('evolve', reducedMotion ? 0.3 : 1.6);
    $('evolveSub').textContent = `你的精靈進化成「${stage.name}」！`;
    $('evolveOverlay').hidden = false;
    SFX.evolve();
    $('evolveNext').onclick = () => {
      SFX.click();
      evolveRenderer.stop();
      $('evolveOverlay').hidden = true;
      syncPetRenderer();
      done && done();
    };
  }

  // ---------- 解說彈窗 ----------
  function showExplain(correct, q, next) {
    $('explainMark').textContent = correct ? '✅' : '❌';
    $('explainCard').className = 'explain-card ' + (correct ? 'ok' : 'no');
    $('explainTitle').textContent = correct ? '答對了！' : '答錯了';
    const ans = q.options[q.answer];
    $('explainBody').innerHTML =
      (correct ? '' : `<div class="correct-ans">正解：${escapeHtml(ans)}</div>`) +
      `<div>${escapeHtml(q.explain)}</div>`;
    $('explainOverlay').hidden = false;
    const btn = $('explainNext');
    btn.onclick = () => { SFX.click(); $('explainOverlay').hidden = true; next(); };
  }

  // ---------- 共用：選項/計時 ----------
  function buildOptions(container, q, onPick) {
    container.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const b = document.createElement('button');
      b.className = 'option';
      b.innerHTML = `<span class="opt-key">${'ABCD'[idx]}</span><span class="opt-text">${escapeHtml(opt)}</span>`;
      b.onclick = () => onPick(idx, b);
      container.appendChild(b);
    });
  }
  function revealOptions(container, q, picked) {
    [...container.children].forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.answer) b.classList.add('correct');
      else if (idx === picked) b.classList.add('wrong');
    });
  }

  let timerRAF = null;
  function startTimer(fillEl, ms, onTimeout) {
    stopTimer();
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / ms);
      fillEl.style.width = (100 - p * 100) + '%';
      fillEl.classList.toggle('low', p > 0.7);
      if (p >= 1) { timerRAF = null; onTimeout(); return; }
      timerRAF = requestAnimationFrame(tick);
    };
    timerRAF = requestAnimationFrame(tick);
  }
  function stopTimer() {
    if (timerRAF) cancelAnimationFrame(timerRAF);
    timerRAF = null;
  }

  // ---------- 競技對戰 ----------
  let versus = null;

  function enterLobby() {
    const sel = $('versusSubject');
    sel.innerHTML = Object.keys(SUBJECT_META)
      .map((k) => `<option value="${k}">${SUBJECT_META[k].icon} ${SUBJECT_META[k].name}</option>`)
      .join('');
    const online = Online.isAvailable();
    $('lobbyNet').textContent = online
      ? '🟢 線上模式：可與真實學生即時對戰'
      : '⚪ 離線模式：與 AI 對手練習、或用挑戰碼跟朋友非同步比分（設定 Supabase 後可開啟真人對戰）';
    $('quickMatchBtn').disabled = !online;
    $('roomJoinBtn').disabled = !online;
    $('lobbyStatus').textContent = '';
    show('lobby');
  }

  async function doQuickMatch() {
    const subject = $('versusSubject').value;
    $('lobbyStatus').textContent = '⌛ 配對中…（最多等 12 秒）';
    try {
      const match = await Online.quickMatch(subject);
      startVersus(subject, { match });
    } catch (e) {
      if (e === 'timeout') {
        $('lobbyStatus').textContent = '暫時沒有對手，改與 AI 對戰！';
        setTimeout(() => startVersus(subject, { ai: true }), 700);
      } else {
        $('lobbyStatus').textContent = '配對失敗，改用 AI 對手。';
        setTimeout(() => startVersus(subject, { ai: true }), 700);
      }
    }
  }

  async function doJoinRoom() {
    const code = ($('roomCodeInput').value || '').trim();
    if (!code) { toast('請先輸入房號'); return; }
    const subject = $('versusSubject').value;
    $('lobbyStatus').textContent = `已進入房間 ${code}，等對手加入…`;
    try {
      const match = await Online.joinRoom(code, subject);
      startVersus(subject, { match });
    } catch (e) {
      $('lobbyStatus').textContent = '加入房間失敗。';
    }
  }

  function doAiMatch() {
    startVersus($('versusSubject').value, { ai: true });
  }

  function doChallengeAccept() {
    const code = ($('challengeInput').value || '').trim();
    const c = ChallengeCode.decode(code);
    if (!c) { toast('挑戰碼無效'); return; }
    startVersus(c.subject, { challenge: c });
  }

  /**
   * 開始一局對戰。opts:
   *   { match }      線上真人（Online match）
   *   { ai:true }    AI 對手
   *   { challenge }  挑戰碼（對手為固定成績的幽靈）
   */
  function startVersus(subject, opts) {
    const seed = opts.match ? opts.match.seed
      : opts.challenge ? opts.challenge.seed
      : Math.floor(Math.random() * 1e9);
    const qs = pickRandomQuestions(subject, VERSUS_N, seed);

    versus = {
      subject, qs, i: 0, me: 0, combo: 0, correct: 0,
      opp: 0, oppDone: false, oppNick: '對手',
      mode: opts.match ? 'online' : opts.ai ? 'ai' : 'challenge',
      match: opts.match || null,
      ai: null,
      challenge: opts.challenge || null,
      startedAt: 0, answered: false, finished: false,
    };

    if (versus.mode === 'ai') {
      versus.ai = new AiOpponent(0.55 + Math.random() * 0.25);
      versus.oppNick = versus.ai.nick;
    } else if (versus.mode === 'challenge') {
      versus.oppNick = opts.challenge.nick || '挑戰者';
      versus.oppTarget = opts.challenge.score; // 目標分數，逐題平均顯示
    } else if (versus.mode === 'online') {
      versus.oppNick = opts.match.oppNick || '對手';
      opts.match.onOpponent((p) => onOnlineOpponent(p));
      opts.match.onPresence((s) => { if (!s.online && !versus.finished) toast('對手離線'); });
    }

    $('vsMeName').textContent = save.nick || '你';
    $('vsOppName').textContent = versus.oppNick;
    show('versus');
    renderVersusQuestion();
  }

  function renderVersusQuestion() {
    const q = versus.qs[versus.i];
    $('vsProgress').textContent = `第 ${versus.i + 1} / ${versus.qs.length} 題`;
    $('vsCombo').textContent = versus.combo >= 2 ? `🔥 ${versus.combo}` : '';
    $('vsQuestionText').textContent = q.q;
    buildOptions($('vsOptions'), q, (idx) => onVersusAnswer(idx));
    updateVersusBars();
    startTimer($('vsTimerFill'), VERSUS_TIME_MS, () => onVersusAnswer(-1));
    versus.startedAt = performance.now();
    versus.answered = false;

    // AI：為這題排定作答
    if (versus.mode === 'ai') scheduleAiAnswer();
    if (versus.mode === 'challenge') scheduleChallengeGhost();
  }

  function onVersusAnswer(idx) {
    if (versus.answered) return;
    versus.answered = true;
    stopTimer();
    const q = versus.qs[versus.i];
    const elapsed = performance.now() - versus.startedAt;
    const correct = idx === q.answer;
    revealOptions($('vsOptions'), q, idx);
    if (correct) {
      versus.correct++;
      versus.combo++;
      versus.me += scoreForAnswer(true, elapsed, versus.combo);
      SFX.correct();
    } else {
      versus.combo = 0;
      SFX.wrong();
    }
    updateVersusBars();
    // 廣播我的進度給線上對手
    if (versus.mode === 'online' && versus.match) {
      versus.match.sendProgress({ index: versus.i + 1, score: versus.me, done: versus.i + 1 >= versus.qs.length });
    }
    setTimeout(() => {
      versus.i++;
      if (versus.i >= versus.qs.length) finishVersus();
      else renderVersusQuestion();
    }, 850);
  }

  function scheduleAiAnswer() {
    const plan = versus.ai.planAnswer();
    versus._aiTimer = setTimeout(() => {
      if (versus.finished) return;
      versus.ai.commit(plan.correct, plan.delayMs);
      versus.opp = versus.ai.score;
      updateVersusBars();
    }, Math.min(plan.delayMs, VERSUS_TIME_MS - 300));
  }

  // 挑戰碼：把對手總分平均分配到每題，逐題增加，模擬幽靈
  function scheduleChallengeGhost() {
    const perQ = (versus.oppTarget || 0) / versus.qs.length;
    const delay = 1500 + Math.random() * 3000;
    versus._aiTimer = setTimeout(() => {
      if (versus.finished) return;
      versus.opp = Math.round(perQ * (versus.i + 1));
      updateVersusBars();
    }, Math.min(delay, VERSUS_TIME_MS - 300));
  }

  function onOnlineOpponent(p) {
    if (typeof p.score === 'number') versus.opp = p.score;
    if (p.done) versus.oppDone = true;
    updateVersusBars();
  }

  function updateVersusBars() {
    const max = Math.max(versus.me, versus.opp, 1);
    $('vsMeFill').style.width = (versus.me / max * 100) + '%';
    $('vsOppFill').style.width = (versus.opp / max * 100) + '%';
    $('vsMeScore').textContent = versus.me;
    $('vsOppScore').textContent = versus.opp;
  }

  function finishVersus() {
    if (versus.finished) return;
    versus.finished = true;
    clearTimeout(versus._aiTimer);
    // AI/挑戰：讓對手把剩餘題目補完（簡化：直接用最終值）
    const win = versus.me >= versus.opp;

    // 對戰也給獎勵（贏較多）
    const expGain = versus.correct * 15 + (win ? 40 : 10);
    const coinGain = versus.correct * 4 + (win ? 20 : 5);
    const res = Pet.gain(save.pet, { exp: expGain, coins: coinGain, mood: win ? 10 : -3 });
    save.pet = res.pet;
    persist();

    submitScore({ subject: versus.subject, score: versus.me, combo: versus.correct, mode: 'versus' });

    // 產生我方挑戰碼供分享
    const myCode = ChallengeCode.encode({
      subject: versus.subject, seed: seedForShare(), n: VERSUS_N, score: versus.me, nick: save.nick || '玩家',
    });

    if (versus.match) versus.match.leave();

    $('resultStars').textContent = win ? '🏆' : '💪';
    $('resultTitle').textContent = win ? '你贏了！' : '惜敗，再來一局！';
    $('resultLines').innerHTML =
      `<div>你 <b>${versus.me}</b>　對手 <b>${versus.opp}</b></div>` +
      `<div>答對 <b>${versus.correct}/${versus.qs.length}</b>　EXP +${expGain}　🪙 +${coinGain}</div>` +
      `<div class="share-code"><small>你的挑戰碼（分享給同學比分）</small>
         <input readonly value="${myCode}" onclick="this.select()"></div>`;
    if (win) SFX.win(); else SFX.lose();
    show('result');
    $('resultNextBtn').textContent = '回到育成';
    $('resultNextBtn').onclick = () => { SFX.click(); handlePostQuizEvolve(res); };
    $('resultRetryBtn').onclick = () => { SFX.click(); enterLobby(); };
    $('resultRetryBtn').textContent = '再對戰';
  }

  function seedForShare() {
    // 用同一題組 seed 讓對方拿到同題
    return versus._shareSeed != null ? versus._shareSeed : (versus._shareSeed = Math.floor(Math.random() * 1e9));
  }

  // ---------- 成績提交（線上優先，退回本地） ----------
  function submitScore(record) {
    const full = { ...record, nick: save.nick || '玩家' };
    if (Online.isAvailable()) {
      Online.submitScore(full).then((r) => { if (!r.ok) LocalLeaderboard.add(full); });
    } else {
      LocalLeaderboard.add(full);
    }
  }

  // ---------- 排行榜 ----------
  let lbScope = 'all';
  async function enterLeaderboard() {
    show('leaderboard');
    renderLeaderboard();
  }
  async function renderLeaderboard() {
    const listEl = $('lbList');
    listEl.innerHTML = '<li class="lb-empty">載入中…</li>';
    const classOnly = $('lbClassOnly').checked;
    let rows;
    if (Online.isAvailable()) {
      rows = await Online.fetchLeaderboard(lbScope, classOnly ? (save.classCode || '__none__') : null, 20);
      $('lbSource').textContent = '🟢 線上真實成績';
    } else {
      rows = LocalLeaderboard.top(lbScope, 20);
      $('lbSource').textContent = '⚪ 本地成績（設定 Supabase 後顯示真人排名）';
    }
    if (!rows || !rows.length) {
      listEl.innerHTML = '<li class="lb-empty">還沒有紀錄，快去對戰刷分！</li>';
      return;
    }
    listEl.innerHTML = rows.map((r, i) => {
      const medal = ['🥇', '🥈', '🥉'][i] || (i + 1);
      const sub = SUBJECT_META[r.subject] ? SUBJECT_META[r.subject].name : '綜合';
      const cls = r.class_code || r.classCode ? `<span class="lb-class">${escapeHtml(r.class_code || r.classCode)}</span>` : '';
      return `<li><span class="lb-rank">${medal}</span>
        <span class="lb-nick">${escapeHtml(r.nick || '玩家')}${cls}</span>
        <span class="lb-sub">${sub}</span>
        <span class="lb-score">${r.score}</span></li>`;
    }).join('');
  }

  // ---------- 工具 ----------
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------- 事件綁定 ----------
  function bindEvents() {
    // auth
    $('startBtn').onclick = onStart;
    $('nickInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') onStart(); });

    // title
    $('toHomeBtn').onclick = () => { SFX.click(); save.hatched ? enterHome() : enterHatch(); };
    $('toMapBtn').onclick = () => { SFX.click(); ensureHatched(enterMap); };
    $('toVersusBtn').onclick = () => { SFX.click(); ensureHatched(enterLobby); };
    $('toBoardBtn').onclick = () => { SFX.click(); enterLeaderboard(); };
    $('resetBtn').onclick = () => {
      if (confirm('確定重置所有存檔？寵物與進度會消失。')) {
        localStorage.removeItem(SAVE_KEY);
        save = defaultSave();
        toast('已重置');
        show('auth');
        $('nickInput').value = '';
      }
    };

    // hatch
    $('hatchBtn').onclick = doHatchTap;
    $('hatchCanvas').onclick = doHatchTap;

    // home
    $('playQuizBtn').onclick = () => { SFX.click(); enterMap(); };
    $('feedBtn').onclick = () => {
      const r = Pet.feed(save.pet, 20);
      if (!r.ok) { toast(r.reason); return; }
      save.pet = r.pet; SFX.coin(); persist(); renderHomeMeters(); updateHud();
      if (petRenderer) petRenderer.playMode('happy', 0.9);
    };
    $('petPlayBtn').onclick = () => {
      const r = Pet.play(save.pet);
      save.pet = r.pet; persist(); renderHomeMeters();
      if (petRenderer) petRenderer.playMode('happy', 0.9);
      SFX.click();
    };

    // lobby
    $('quickMatchBtn').onclick = () => { SFX.click(); doQuickMatch(); };
    $('roomJoinBtn').onclick = () => { SFX.click(); doJoinRoom(); };
    $('aiMatchBtn').onclick = () => { SFX.click(); doAiMatch(); };
    $('challengeAcceptBtn').onclick = () => { SFX.click(); doChallengeAccept(); };

    // leaderboard
    $('lbTabs').querySelectorAll('.tab').forEach((t) => {
      t.onclick = () => {
        $('lbTabs').querySelectorAll('.tab').forEach((x) => x.classList.remove('active'));
        t.classList.add('active');
        lbScope = t.dataset.scope;
        renderLeaderboard();
      };
    });
    $('lbClassOnly').onchange = renderLeaderboard;
    $('lbBackBtn').onclick = () => { SFX.click(); show('title'); };

    // HUD
    $('hudBack').onclick = () => {
      SFX.click();
      stopTimer();
      if (currentScreen === 'quiz') enterMap();
      else if (currentScreen === 'map') show('title');
      else show('title');
    };
    $('hudMute').onclick = () => {
      save.settings.muted = !save.settings.muted;
      SFX.setMuted(save.settings.muted);
      persist(); updateHud();
    };
  }

  function ensureHatched(next) {
    if (save.hatched) next();
    else enterHatch();
  }

  async function onStart() {
    SFX.unlock();
    const nick = ($('nickInput').value || '').trim() || '玩家';
    save.nick = nick;
    save.classCode = ($('classInput').value || '').trim();
    persist();
    if (Online.isAvailable()) {
      try {
        await Online.signIn(nick, save.classCode);
        toast('已上線，可與真人對戰！');
      } catch (e) {
        console.warn('登入失敗，離線遊玩', e);
      }
    }
    $('titleGreet').textContent = `歡迎，${nick}！`;
    show('title');
  }

  // ---------- 啟動 ----------
  async function boot() {
    SFX.setMuted(!!save.settings.muted);
    bindEvents();
    show('auth');
    if (save.nick) $('nickInput').value = save.nick;
    if (save.classCode) $('classInput').value = save.classCode;

    // 等 config 載入後判斷線上/離線
    try { await (window.__configReady || Promise.resolve()); } catch (e) {}
    const res = await Online.init();
    updateHud();
    $('authNetHint').textContent = res.available
      ? '🟢 線上可用：登入後能與真實學生對戰'
      : '⚪ 目前為離線模式（可正常遊玩；設定 Supabase 後開啟真人對戰）';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
