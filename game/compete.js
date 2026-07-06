/**
 * 離線競技模組 (offline compete)
 *  - LocalLeaderboard：本地排行榜 (localStorage)
 *  - AiOpponent：幽靈/AI 對手行為模擬
 *  - ChallengeCode：挑戰碼 Base64 編解碼（非同步比分）
 * 當線上 (online.js) 不可用時由此接手，確保任何情況都能對戰。
 */

const LB_KEY = 'petquiz_leaderboard_v1';

const LocalLeaderboard = {
  all() {
    try {
      return JSON.parse(localStorage.getItem(LB_KEY)) || [];
    } catch (e) {
      return [];
    }
  },
  add(record) {
    // record: { nick, subject, score, combo, mode, at }
    const list = this.all();
    list.push({ ...record, at: record.at || Date.now() });
    list.sort((a, b) => b.score - a.score);
    const trimmed = list.slice(0, 50);
    localStorage.setItem(LB_KEY, JSON.stringify(trimmed));
    return trimmed;
  },
  top(scope = 'all', n = 20) {
    let list = this.all();
    if (scope && scope !== 'all') list = list.filter((r) => r.subject === scope);
    return list.sort((a, b) => b.score - a.score).slice(0, n);
  },
};

/**
 * AI 對手：依難度模擬「每題花多少秒作答」與「是否答對」。
 * difficulty: 0.4(易) ~ 0.9(難)  代表答對機率；速度亦隨之。
 */
class AiOpponent {
  constructor(difficulty = 0.65, nick = '幽靈對手') {
    this.difficulty = difficulty;
    this.nick = nick;
    this.score = 0;
    this.index = 0;
    this.combo = 0;
  }

  /** 為第 index 題排定作答（回傳 {delayMs, correct}） */
  planAnswer() {
    // 速度：難度高 → 平均較快 (2.2s ~ 5s) 加隨機
    const base = 5.2 - this.difficulty * 3;
    const delayMs = Math.max(900, (base + (Math.random() * 2 - 1)) * 1000);
    const correct = Math.random() < this.difficulty;
    return { delayMs, correct };
  }

  /** 記錄一次作答結果並累加分數（與玩家相同計分規則） */
  commit(correct, elapsedMs) {
    this.index++;
    if (correct) {
      this.combo++;
      this.score += scoreForAnswer(true, elapsedMs, this.combo);
    } else {
      this.combo = 0;
    }
    return this.score;
  }
}

/** 統一計分規則（玩家與 AI 共用）：答對基礎 100，越快加成，combo 加成 */
function scoreForAnswer(correct, elapsedMs, combo) {
  if (!correct) return 0;
  const speedBonus = Math.max(0, 60 - Math.floor(elapsedMs / 200)); // 越快越高，上限 60
  const comboBonus = Math.min(100, (combo - 1) * 15);
  return 100 + speedBonus + comboBonus;
}

/** 挑戰碼：把一局設定與成績編碼成可分享字串 */
const ChallengeCode = {
  encode({ subject, seed, n, score, nick }) {
    const payload = { s: subject, e: seed, n, sc: score, k: nick, v: 1 };
    return b64encode(JSON.stringify(payload));
  },
  decode(code) {
    try {
      const p = JSON.parse(b64decode(code.trim()));
      if (!p || p.v !== 1) return null;
      return { subject: p.s, seed: p.e, n: p.n, score: p.sc, nick: p.k };
    } catch (e) {
      return null;
    }
  },
};

function b64encode(str) {
  return btoa(unescape(encodeURIComponent(str)));
}
function b64decode(b64) {
  return decodeURIComponent(escape(atob(b64)));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LocalLeaderboard, AiOpponent, ChallengeCode, scoreForAnswer };
}
