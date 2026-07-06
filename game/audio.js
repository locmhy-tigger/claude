/**
 * 輕量音效 (SFX) — 以 WebAudio 即時合成，不需外部音檔。
 * 全域靜音開關；首次使用者互動後才 resume（符合瀏覽器自動播放政策）。
 */
const SFX = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', vol = 0.18, when = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    setMuted(v) { muted = !!v; },
    isMuted() { return muted; },
    unlock() { ensure(); },
    correct() { tone(660, 0.12, 'triangle'); tone(990, 0.18, 'triangle', 0.16, 0.1); },
    wrong() { tone(200, 0.25, 'sawtooth', 0.14); },
    click() { tone(440, 0.06, 'square', 0.1); },
    coin() { tone(880, 0.08, 'square', 0.12); tone(1320, 0.1, 'square', 0.1, 0.06); },
    levelup() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.16, i * 0.09)); },
    evolve() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'sine', 0.17, i * 0.1)); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.16, i * 0.1)); },
    lose() { [440, 349, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.14, i * 0.14)); },
  };
})();
