// Shared scaffold for the v3 one-finger street levels (body / ram / shelter).
// Two photos rendered from the 3D city (blackout + lit) cross-fade with progress.
// No score, no timer, no failure. Local only.
import { SoundEngine } from './sfx.js';

export function makeLevel({ bgOff, bgOn, doneKey, draw, onDown, onMove, onUp, update, reset }) {
  const sfx = new SoundEngine();
  const canvas = document.getElementById('view');
  const ctx = canvas.getContext('2d');
  const guide = document.getElementById('guide');
  const dotsEl = document.getElementById('dots');
  const overlay = document.getElementById('winOverlay');
  const muteBtn = document.getElementById('muteBtn');
  const replayBtn = document.getElementById('replayBtn');
  const imgOff = new Image();
  const imgOn = new Image();
  imgOff.src = bgOff;
  imgOn.src = bgOn;

  const S = { w: 0, h: 0, dpr: 1, t: 0, progress: 0, shown: 0, done: false, pointer: null };

  function resize() {
    const r = canvas.getBoundingClientRect();
    S.dpr = Math.min(2, window.devicePixelRatio || 1);
    S.w = r.width;
    S.h = r.height;
    canvas.width = Math.round(r.width * S.dpr);
    canvas.height = Math.round(r.height * S.dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  function cover(img, alpha) {
    if (!img.complete || !img.naturalWidth || alpha <= 0) return;
    const s = Math.max(S.w / img.naturalWidth, S.h / img.naturalHeight);
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (S.w - dw) / 2, (S.h - dh) / 2, dw, dh);
    ctx.globalAlpha = 1;
  }

  /** Map a point given in background-image fractions to screen px (respects the cover crop). */
  S.at = (u, v) => {
    const img = imgOff;
    const iw = img.naturalWidth || 1080;
    const ih = img.naturalHeight || 2338;
    const s = Math.max(S.w / iw, S.h / ih);
    return { x: (S.w - iw * s) / 2 + u * iw * s, y: (S.h - ih * s) / 2 + v * ih * s };
  };

  S.setGuide = (text) => { if (guide.textContent !== text) guide.textContent = text; };
  S.setDots = (n, total) => {
    if (!dotsEl) return;
    if (dotsEl.children.length !== total) dotsEl.innerHTML = '<i></i>'.repeat(total);
    [...dotsEl.children].forEach((d, i) => d.classList.toggle('on', i < n));
  };
  S.sfx = sfx;
  S.ctx = ctx;
  S.finish = () => {
    if (S.done) return;
    S.done = true;
    try { localStorage.setItem(doneKey, '1'); } catch (_) {}
    sfx.playVictoryChord();
    setTimeout(() => overlay.classList.add('show'), 1400);
  };

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    sfx.unlock();
    canvas.setPointerCapture?.(e.pointerId);
    S.pointer = pos(e);
    onDown && onDown(S, S.pointer);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pos(e);
    if (S.pointer) { onMove && onMove(S, p, S.pointer); S.pointer = p; }
  });
  const up = () => { if (!S.pointer) return; S.pointer = null; onUp && onUp(S); };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  muteBtn.addEventListener('click', () => {
    const m = sfx.toggleMute();
    muteBtn.textContent = m ? '音效：關' : '音效：開';
  });
  replayBtn.addEventListener('click', () => {
    overlay.classList.remove('show');
    S.done = false;
    S.progress = 0;
    reset && reset(S);
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    S.t += dt;
    update && update(S, dt);
    S.shown += (S.progress - S.shown) * Math.min(1, dt * 2.2);
    ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    ctx.clearRect(0, 0, S.w, S.h);
    cover(imgOff, 1);
    cover(imgOn, Math.pow(Math.max(0, Math.min(1, S.shown)), 1.1));
    draw && draw(S, dt);
    requestAnimationFrame(frame);
  }
  reset && reset(S);
  requestAnimationFrame(frame);
  return S;
}

export function glow(ctx, x, y, r, rgba0, rgba1 = 'rgba(255,200,120,0)') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba0);
  g.addColorStop(1, rgba1);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
