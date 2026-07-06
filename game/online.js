/**
 * 線上層 (Online) — 封裝 Supabase Auth / Realtime / Postgres。
 *
 * 設計原則：
 *   - 所有線上呼叫集中於此模組；未設定或載入失敗 → available=false，由 game.js 退回離線 (compete.js)。
 *   - Supabase JS client 以 ESM 動態載入，避免離線遊玩時被外部資源阻斷。
 *
 * 需要 window.GAME_CONFIG（來自 config.js）。
 */
const Online = (() => {
  let client = null;
  let available = false;
  let user = null;
  let profile = null;

  const CDN = 'https://esm.sh/@supabase/supabase-js@2';

  function configured() {
    const c = window.GAME_CONFIG;
    return !!(
      c &&
      c.SUPABASE_URL &&
      c.SUPABASE_ANON_KEY &&
      !/YOUR-/.test(c.SUPABASE_URL) &&
      !/YOUR-/.test(c.SUPABASE_ANON_KEY)
    );
  }

  async function init() {
    if (!configured()) {
      available = false;
      return { available: false, reason: 'not-configured' };
    }
    try {
      const mod = await import(/* @vite-ignore */ CDN);
      const createClient = mod.createClient;
      client = createClient(window.GAME_CONFIG.SUPABASE_URL, window.GAME_CONFIG.SUPABASE_ANON_KEY, {
        realtime: { params: { eventsPerSecond: 10 } },
      });
      available = true;
      return { available: true };
    } catch (e) {
      console.warn('[Online] Supabase 載入失敗，改用離線模式：', e);
      available = false;
      return { available: false, reason: 'load-failed', error: e };
    }
  }

  function isAvailable() {
    return available;
  }

  /** 匿名登入 + 建立/更新個人檔案 */
  async function signIn(nick, classCode) {
    if (!available) throw new Error('online-unavailable');
    const { data: sess } = await client.auth.getSession();
    if (!sess.session) {
      const { data, error } = await client.auth.signInAnonymously();
      if (error) throw error;
      user = data.user;
    } else {
      user = sess.session.user;
    }
    profile = { id: user.id, nick: nick || '玩家', class_code: classCode || null };
    // upsert profile（若表存在）
    try {
      await client.from('profiles').upsert({
        id: user.id,
        nick: profile.nick,
        class_code: profile.class_code,
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      /* 表尚未建立時不阻斷 */
    }
    return profile;
  }

  function currentProfile() {
    return profile;
  }

  /** 寫入成績 */
  async function submitScore(record) {
    if (!available || !user) return { ok: false };
    try {
      const { error } = await client.from('scores').insert({
        user_id: user.id,
        nick: profile ? profile.nick : '玩家',
        class_code: profile ? profile.class_code : null,
        subject: record.subject,
        score: record.score,
        combo: record.combo || 0,
        mode: record.mode || 'stage',
      });
      if (error) throw error;
      return { ok: true };
    } catch (e) {
      console.warn('[Online] submitScore 失敗', e);
      return { ok: false, error: e };
    }
  }

  /** 讀取排行榜 scope: 'all' | subject key ; classCode 可選 */
  async function fetchLeaderboard(scope = 'all', classCode = null, limit = 20) {
    if (!available) return [];
    try {
      let q = client.from('scores').select('nick,class_code,subject,score,combo,mode,created_at')
        .order('score', { ascending: false })
        .limit(limit);
      if (scope && scope !== 'all') q = q.eq('subject', scope);
      if (classCode) q = q.eq('class_code', classCode);
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.warn('[Online] fetchLeaderboard 失敗', e);
      return [];
    }
  }

  /**
   * 快速配對：加入 matchmaking 佇列，找對手則建立 match。
   * 回傳 Promise<Match>。timeoutMs 內找不到對手則 reject('timeout')。
   */
  async function quickMatch(subject, { timeoutMs = 12000 } = {}) {
    if (!available || !user) throw new Error('online-unavailable');
    // 找一個等待中的對手
    const { data: waiting } = await client
      .from('matchmaking')
      .select('*')
      .eq('subject', subject)
      .eq('status', 'waiting')
      .neq('user_id', user.id)
      .limit(1);

    if (waiting && waiting.length) {
      const opp = waiting[0];
      const seed = opp.seed;
      // 認領對手
      const { data: claimed } = await client
        .from('matchmaking')
        .update({ status: 'matched', opponent_id: user.id })
        .eq('id', opp.id)
        .eq('status', 'waiting')
        .select();
      if (claimed && claimed.length) {
        return openMatch(`match-${opp.id}`, subject, seed, opp.nick || '對手');
      }
    }

    // 沒有等待對手 → 自己排隊
    const seed = Math.floor(Math.random() * 1e9);
    const { data: mine, error } = await client
      .from('matchmaking')
      .insert({ user_id: user.id, nick: profile ? profile.nick : '玩家', subject, seed, status: 'waiting' })
      .select();
    if (error) throw error;
    const rowId = mine[0].id;

    return new Promise((resolve, reject) => {
      let done = false;
      const channel = client
        .channel(`mm-${rowId}`)
        .on('postgres_changes', {
          event: 'UPDATE', schema: 'public', table: 'matchmaking', filter: `id=eq.${rowId}`,
        }, (payload) => {
          if (done) return;
          if (payload.new.status === 'matched') {
            done = true;
            channel.unsubscribe();
            resolve(openMatch(`match-${rowId}`, subject, seed, '對手'));
          }
        })
        .subscribe();

      setTimeout(async () => {
        if (done) return;
        done = true;
        channel.unsubscribe();
        // 清理佇列
        try { await client.from('matchmaking').delete().eq('id', rowId).eq('status', 'waiting'); } catch (e) {}
        reject('timeout');
      }, timeoutMs);
    });
  }

  /** 建立/加入房間（房號邀請同學）。回傳 Match。 */
  async function joinRoom(code, subject) {
    if (!available || !user) throw new Error('online-unavailable');
    const seed = hashSeed(code);
    return openMatch(`room-${code}`, subject, seed, '同學');
  }

  /**
   * 開啟一場對戰：以 Realtime channel 做 broadcast + presence。
   * Match 介面：
   *   match.seed, match.subject
   *   match.onOpponent(cb)  對手進度事件 {index, score, correct, done}
   *   match.sendProgress(payload)
   *   match.onPresence(cb)  對手在線/離線
   *   match.leave()
   */
  function openMatch(channelName, subject, seed, oppNick) {
    const channel = client.channel(channelName, {
      config: { broadcast: { self: false }, presence: { key: user.id } },
    });
    const listeners = { progress: [], presence: [] };

    channel
      .on('broadcast', { event: 'progress' }, ({ payload }) => {
        listeners.progress.forEach((cb) => cb(payload));
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const others = Object.keys(state).filter((k) => k !== user.id);
        listeners.presence.forEach((cb) => cb({ online: others.length > 0 }));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ nick: profile ? profile.nick : '玩家', at: Date.now() });
        }
      });

    return {
      seed,
      subject,
      oppNick,
      onOpponent(cb) { listeners.progress.push(cb); },
      onPresence(cb) { listeners.presence.push(cb); },
      sendProgress(payload) {
        channel.send({ type: 'broadcast', event: 'progress', payload });
      },
      leave() {
        try { channel.unsubscribe(); } catch (e) {}
      },
    };
  }

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  return {
    init,
    isAvailable,
    signIn,
    currentProfile,
    submitScore,
    fetchLeaderboard,
    quickMatch,
    joinRoom,
  };
})();
