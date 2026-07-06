/**
 * Canvas 渲染層 (PetRenderer)
 * 依寵物階段/心情程序化繪製造型 + 待機/開心/進化動畫 + 粒子特效。
 * 純程序繪圖，無外部圖片依賴。
 */

class PetRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    this.t = 0; // 時間 (秒)
    this.stageKey = 'egg';
    this.palette = ['#ffe8a3', '#f6c453'];
    this.mood = 80;
    this.particles = [];
    this.mode = 'idle'; // idle | happy | evolve | hatch
    this.modeUntil = 0;
    this._raf = null;
    this._last = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width || 300;
    const h = rect.height || 300;
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.w = w;
    this.h = h;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setPet(stageKey, palette, mood) {
    this.stageKey = stageKey;
    if (palette) this.palette = palette;
    if (typeof mood === 'number') this.mood = mood;
  }

  /** 暫時切換到特定演出動畫 */
  playMode(mode, seconds = 1.2) {
    this.mode = mode;
    this.modeUntil = this.t + seconds;
    if (mode === 'happy' || mode === 'evolve' || mode === 'hatch') {
      this.burst(mode === 'evolve' ? 60 : 24);
    }
  }

  /** 產生粒子爆發 */
  burst(n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 140;
      this.particles.push({
        x: this.w / 2,
        y: this.h / 2,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        life: 0.6 + Math.random() * 0.8,
        age: 0,
        color: this.palette[Math.random() < 0.5 ? 0 : 1],
        size: 3 + Math.random() * 5,
        shape: Math.random() < 0.4 ? 'star' : 'dot',
      });
    }
  }

  start() {
    if (this._raf) return;
    this._last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this._last) / 1000);
      this._last = now;
      this.update(dt);
      this.draw();
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  stop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  update(dt) {
    this.t += dt;
    if (this.mode !== 'idle' && this.t > this.modeUntil) this.mode = 'idle';
    // 若不尊重動畫（reduced motion）仍需最基本更新
    for (const p of this.particles) {
      p.age += dt;
      p.vy += 200 * dt; // 重力
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
  }

  draw() {
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);

    // 背景光暈
    const grd = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) / 1.4);
    grd.addColorStop(0, hexA(this.palette[0], 0.35));
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);

    // 影子
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.82, w * 0.22, h * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 主體
    const bob = Math.sin(this.t * 2) * 6 * (this.mode === 'idle' ? 1 : 0);
    let scale = 1;
    if (this.mode === 'happy') scale = 1 + Math.abs(Math.sin(this.t * 12)) * 0.08;
    if (this.mode === 'evolve') scale = 1 + Math.sin(this.t * 20) * 0.15;
    if (this.mode === 'hatch') scale = 1 + Math.sin(this.t * 24) * 0.1;

    ctx.save();
    ctx.translate(w / 2, h / 2 + bob);
    ctx.scale(scale, scale);
    if (this.mode === 'evolve') {
      ctx.globalAlpha = 0.75 + Math.sin(this.t * 30) * 0.25;
    }
    this.drawCreature();
    ctx.restore();

    // 粒子
    for (const p of this.particles) {
      const a = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = p.color;
      if (p.shape === 'star') this.star(p.x, p.y, p.size, p.size / 2, 5);
      else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /** 依階段畫不同造型；共用一個圓潤 body + 眼睛 + 表情 */
  drawCreature() {
    const ctx = this.ctx;
    const base = Math.min(this.w, this.h);
    const r = base * 0.16;
    const [c1, c2] = this.palette;

    // 依階段畫附加部件
    const stage = this.stageKey;

    // 身體漸層
    const bodyGrd = ctx.createLinearGradient(0, -r, 0, r);
    bodyGrd.addColorStop(0, c1);
    bodyGrd.addColorStop(1, c2);

    if (stage === 'egg') {
      // 蛋形
      ctx.fillStyle = bodyGrd;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.82, r * 1.05, 0, 0, Math.PI * 2);
      ctx.fill();
      // 斑點
      ctx.fillStyle = hexA(c2, 0.5);
      for (const [dx, dy, rr] of [[-0.3, 0.2, 0.14], [0.35, -0.1, 0.1], [0.05, 0.5, 0.12]]) {
        ctx.beginPath();
        ctx.arc(dx * r, dy * r, rr * r, 0, Math.PI * 2);
        ctx.fill();
      }
      this.drawFace(0, -r * 0.1, r * 0.7, true);
      return;
    }

    // 耳朵/角（成熟度越高越多裝飾）
    if (stage === 'teen' || stage === 'adult') {
      ctx.fillStyle = c2;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.5, -r * 0.7);
        ctx.lineTo(s * r * 0.85, -r * 1.35);
        ctx.lineTo(s * r * 0.15, -r * 0.9);
        ctx.closePath();
        ctx.fill();
      }
    }
    if (stage === 'adult') {
      // 光環
      ctx.strokeStyle = hexA(c1, 0.9);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -r * 1.5, r * 0.5, r * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 身體
    ctx.fillStyle = bodyGrd;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();

    // 肚皮
    ctx.fillStyle = hexA('#ffffff', 0.55);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.28, r * 0.5, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // 手（child 以上）
    if (stage !== 'baby') {
      ctx.fillStyle = c2;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * r * 0.95, r * 0.1, r * 0.18, r * 0.28, s * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    this.drawFace(0, -r * 0.12, r * 0.72, false);
  }

  drawFace(cx, cy, spread, sleepy) {
    const ctx = this.ctx;
    const eyeY = cy;
    const eyeDX = spread * 0.32;
    const blink = (Math.sin(this.t * 1.3) > 0.96) ? 0.12 : 1;
    const happy = this.mood >= 60 || this.mode === 'happy';

    // 眼睛
    ctx.fillStyle = '#3b2a1a';
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + s * eyeDX, eyeY);
      ctx.beginPath();
      ctx.ellipse(0, 0, spread * 0.09, spread * 0.11 * (sleepy ? 0.6 : 1) * blink, 0, 0, Math.PI * 2);
      ctx.fill();
      // 高光
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(spread * 0.03, -spread * 0.03, spread * 0.025, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3b2a1a';
      ctx.restore();
    }

    // 腮紅
    ctx.fillStyle = 'rgba(255,120,120,0.35)';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + s * eyeDX * 1.5, eyeY + spread * 0.12, spread * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }

    // 嘴
    ctx.strokeStyle = '#3b2a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (happy) {
      ctx.arc(cx, eyeY + spread * 0.16, spread * 0.12, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      ctx.moveTo(cx - spread * 0.08, eyeY + spread * 0.22);
      ctx.lineTo(cx + spread * 0.08, eyeY + spread * 0.22);
    }
    ctx.stroke();
  }

  star(cx, cy, outer, inner, points) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const rad = i % 2 === 0 ? outer : inner;
      const a = (Math.PI / points) * i - Math.PI / 2;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function hexA(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
