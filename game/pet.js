/**
 * 寵物成長模型 (Pet model)
 * 純資料 + 純函式，方便測試與被 render.js 讀取。
 *
 * 進化階段門檻以「累積 EXP」界定。
 */

const PET_STAGES = [
  { key: 'egg', name: '寵物蛋', minExp: 0, palette: ['#ffe8a3', '#f6c453'] },
  { key: 'baby', name: '幼體', minExp: 60, palette: ['#a5d8ff', '#4dabf7'] },
  { key: 'child', name: '成長體', minExp: 200, palette: ['#b2f2bb', '#51cf66'] },
  { key: 'teen', name: '成熟體', minExp: 480, palette: ['#d0bfff', '#845ef7'] },
  { key: 'adult', name: '完全體', minExp: 1000, palette: ['#ffc9c9', '#ff6b6b'] },
];

/** 每級所需 EXP（等級純為顯示，用 100 EXP / 級的簡單規則） */
const EXP_PER_LEVEL = 100;

const Pet = {
  /** 建立初始寵物狀態 */
  create() {
    return {
      exp: 0,
      coins: 0,
      mood: 80, // 0-100 心情
      hunger: 70, // 0-100 飽足
      name: '小精靈',
    };
  },

  /** 由 exp 推算目前階段物件 */
  stageOf(exp) {
    let cur = PET_STAGES[0];
    for (const s of PET_STAGES) {
      if (exp >= s.minExp) cur = s;
    }
    return cur;
  },

  /** 下一階段（若已滿級回傳 null） */
  nextStage(exp) {
    const idx = PET_STAGES.indexOf(this.stageOf(exp));
    return PET_STAGES[idx + 1] || null;
  },

  /** 等級（1 起跳） */
  levelOf(exp) {
    return Math.floor(exp / EXP_PER_LEVEL) + 1;
  },

  /** 目前等級內的進度 0-1，供進度條使用 */
  levelProgress(exp) {
    return (exp % EXP_PER_LEVEL) / EXP_PER_LEVEL;
  },

  /** 到下一次「進化」還差多少 exp（供 HUD 提示），滿級回傳 0 */
  expToNextStage(exp) {
    const next = this.nextStage(exp);
    return next ? Math.max(0, next.minExp - exp) : 0;
  },

  /**
   * 增加 exp/coins，回傳 { pet, evolvedTo|null, leveledUp }
   * evolvedTo 為新階段 key（若本次觸發進化）。
   */
  gain(pet, { exp = 0, coins = 0, mood = 0 } = {}) {
    const beforeStage = this.stageOf(pet.exp).key;
    const beforeLevel = this.levelOf(pet.exp);
    const next = { ...pet };
    next.exp = Math.max(0, pet.exp + exp);
    next.coins = Math.max(0, pet.coins + coins);
    next.mood = clamp(pet.mood + mood, 0, 100);
    const afterStage = this.stageOf(next.exp).key;
    const afterLevel = this.levelOf(next.exp);
    return {
      pet: next,
      evolvedTo: afterStage !== beforeStage ? afterStage : null,
      leveledUp: afterLevel > beforeLevel,
    };
  },

  /**
   * 餵食：花費金幣提升飽足與心情。
   * 回傳 { pet, ok, reason }
   */
  feed(pet, cost = 20) {
    if (pet.coins < cost) return { pet, ok: false, reason: '金幣不足' };
    const next = { ...pet };
    next.coins -= cost;
    next.hunger = clamp(pet.hunger + 25, 0, 100);
    next.mood = clamp(pet.mood + 10, 0, 100);
    return { pet: next, ok: true };
  },

  /** 玩耍：免費但效果較小，提升心情、略降飽足 */
  play(pet) {
    const next = { ...pet };
    next.mood = clamp(pet.mood + 12, 0, 100);
    next.hunger = clamp(pet.hunger - 5, 0, 100);
    return { pet: next, ok: true };
  },

  /** 隨時間衰減（每次進主畫面呼叫一次即可，避免頻繁扣） */
  decay(pet, ticks = 1) {
    const next = { ...pet };
    next.hunger = clamp(pet.hunger - 4 * ticks, 0, 100);
    // 太餓會影響心情
    const moodDrop = next.hunger < 20 ? 6 : 3;
    next.mood = clamp(pet.mood - moodDrop * ticks, 0, 100);
    return next;
  },

  /** 心情等級文字 */
  moodLabel(pet) {
    if (pet.mood >= 75) return '😄 開心';
    if (pet.mood >= 45) return '🙂 普通';
    if (pet.mood >= 20) return '😐 悶悶';
    return '😢 難過';
  },
};

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Pet, PET_STAGES, EXP_PER_LEVEL };
}
