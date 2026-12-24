// Zero-API Web Audio synthesizer for 《待機城》 Playable v2 (8 interactive Hong Kong night experiences)
// Unlocks cleanly on first iPhone Safari touch.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.radioNodes = null;
    this.radioLoopTimer = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && this.radioNodes?.master) {
      this.radioNodes.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    } else if (!this.muted && this.radioNodes?.master) {
      this.radioNodes.master.gain.setTargetAtTime(0.85, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  // Heavy physical electrical breaker lever "啪!" + warm power surge hum
  playSwitchSnap(level = 1) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const bufLen = Math.floor(this.ctx.sampleRate * 0.065);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.22));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620 + level * 140;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.45, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    noise.connect(filter).connect(nGain).connect(this.ctx.destination);
    noise.start(now);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175 + level * 22, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    const notes = [261.63, 329.63, 392.0, 523.25];
    const base = notes[Math.min(level - 1, notes.length - 1)];
    [base, base * 1.5].forEach((freq, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + 0.04);
      o.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.55);
      g.gain.setValueAtTime(0.001, now + 0.03);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.09, now + 0.1);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      o.connect(g).connect(this.ctx.destination);
      o.start(now + 0.03);
      o.stop(now + 0.68);
    });
  }

  playMissBuzz() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(98, now + 0.14);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(lp).connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playVictoryChord() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25];
    chord.forEach((freq, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      const t = now + i * 0.065;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + 1.4);
    });
  }

  playLanternChime(combo = 1) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[(combo - 1) % scale.length];
    [freq, freq * 2].forEach((f, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = idx === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.15 : 0.045, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      o.connect(g).connect(this.ctx.destination);
      o.start(now);
      o.stop(now + 0.65);
    });
  }

  // Deep resonant Tianqing Ferry harbour fog horn
  playFerryHorn(duration = 1.45) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [110.0, 138.59, 164.81, 220.0].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      o.frequency.linearRampToValueAtTime(f * 0.985, now + duration);
      lp.type = 'lowpass';
      lp.frequency.value = 360 + i * 40;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.095 : 0.04, now + 0.22);
      g.gain.setValueAtTime(i === 0 ? 0.085 : 0.035, now + duration * 0.72);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration);
      o.connect(lp).connect(g).connect(this.ctx.destination);
      o.start(now);
      o.stop(now + duration + 0.05);
    });
  }

  // Delicate celesta music-box note for Ferris Wheel cabins
  playMusicBoxNote(step = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const melody = [
      523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 659.25,
      523.25, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99, 659.25,
    ];
    const f = melody[step % melody.length];
    [f, f * 3].forEach((freq, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.025, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, now + (idx === 0 ? 0.85 : 0.25));
      o.connect(g).connect(this.ctx.destination);
      o.start(now);
      o.stop(now + 0.9);
    });
  }

  // Playful Hong Kong rooftop cat meow (happy or startled)
  playCatMeow(happy = true) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    bp.type = 'bandpass';
    bp.Q.value = 3.2;
    if (happy) {
      o.frequency.setValueAtTime(560, now);
      o.frequency.exponentialRampToValueAtTime(840, now + 0.14);
      o.frequency.exponentialRampToValueAtTime(620, now + 0.34);
      bp.frequency.setValueAtTime(1100, now);
      bp.frequency.linearRampToValueAtTime(1650, now + 0.16);
    } else {
      o.frequency.setValueAtTime(920, now);
      o.frequency.exponentialRampToValueAtTime(480, now + 0.18);
      bp.frequency.setValueAtTime(1500, now);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + (happy ? 0.36 : 0.2));
    o.connect(bp).connect(g).connect(this.ctx.destination);
    o.start(now);
    o.stop(now + 0.4);
  }

  // Water puddle splash when flashlight touches puddle
  playSplash() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.16);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.15);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp).connect(g).connect(this.ctx.destination);
    src.start(now);
  }

  // Firework launch subtle whistle + realistic distant harbour boom & golden crackle
  playFireworkLaunch() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, now);
    o.frequency.exponentialRampToValueAtTime(1280, now + 0.35);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.38);
    o.connect(g).connect(this.ctx.destination);
    o.start(now);
    o.stop(now + 0.4);
  }

  playFireworkBurst(grand = false) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Deep harbour boom
    const boom = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(grand ? 115 : 135, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.34);
    bg.gain.setValueAtTime(grand ? 0.38 : 0.28, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    boom.connect(bg).connect(this.ctx.destination);
    boom.start(now);
    boom.stop(now + 0.4);

    // Shimmering starburst crackle tail
    const len = Math.floor(this.ctx.sampleRate * (grand ? 0.95 : 0.65));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.exp(-i / (len * 0.28));
      const sparkle = Math.random() < 0.14 ? 1.0 : 0.25;
      d[i] = (Math.random() * 2 - 1) * env * sparkle;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2100;
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(grand ? 0.32 : 0.22, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + (grand ? 0.95 : 0.65));
    src.connect(hp).connect(cg).connect(this.ctx.destination);
    src.start(now);
  }

  // Hong Kong Tram "Ding-Ding!" double bell
  playDingDing() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.17].forEach((offset) => {
      [1318.5, 2637.0].forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now + offset);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.12 : 0.04, now + offset + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0005, now + offset + 0.42);
        o.connect(g).connect(this.ctx.destination);
        o.start(now + offset);
        o.stop(now + offset + 0.45);
      });
    });
  }

  // Live analog radio tuner engine for Telescope E (static + 3 authentic HK soundscapes)
  startRadio() {
    this.unlock();
    if (!this.ctx || this.radioNodes) return;
    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.85;
    master.connect(this.ctx.destination);

    // 2s looped white noise buffer for radio static + sea/rain ambience
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * 2, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // 1) Crisp static noise bed
    const staticSrc = this.ctx.createBufferSource();
    staticSrc.buffer = buf;
    staticSrc.loop = true;
    const staticBp = this.ctx.createBiquadFilter();
    staticBp.type = 'bandpass';
    staticBp.frequency.value = 1850;
    staticBp.Q.value = 0.7;
    const staticGain = this.ctx.createGain();
    staticGain.gain.value = 0.07;
    staticSrc.connect(staticBp).connect(staticGain).connect(master);
    staticSrc.start(now);

    // 2) Channel 1 (88.1): Warm harbour sea breeze lowpass noise
    const seaSrc = this.ctx.createBufferSource();
    seaSrc.buffer = buf;
    seaSrc.loop = true;
    const seaLp = this.ctx.createBiquadFilter();
    seaLp.type = 'lowpass';
    seaLp.frequency.value = 340;
    const seaGain = this.ctx.createGain();
    seaGain.gain.value = 0;
    seaSrc.connect(seaLp).connect(seaGain).connect(master);
    seaSrc.start(now);

    // 3) Channel 3 (99.7): Gentle night rain hiss
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rainBp = this.ctx.createBiquadFilter();
    rainBp.type = 'bandpass';
    rainBp.frequency.value = 2800;
    rainBp.Q.value = 0.45;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainBp).connect(rainGain).connect(master);
    rainSrc.start(now);

    // 4) Channel 2 (90.3): Warm late-night jazz pad gain
    const jazzGain = this.ctx.createGain();
    jazzGain.gain.value = 0;
    jazzGain.connect(master);

    this.radioNodes = {
      master,
      staticGain,
      seaGain,
      jazzGain,
      rainGain,
      sources: [staticSrc, seaSrc, rainSrc],
      chWeights: [0, 0, 0],
    };

    // Soft rhythmic triggers for each station (jazz chords, occasional ferry horn, tram ding-ding)
    let tick = 0;
    const jazzChords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G7
    ];
    this.radioLoopTimer = setInterval(() => {
      if (!this.ctx || !this.radioNodes || this.muted) return;
      const t = this.ctx.currentTime;
      const [wSea, wJazz, wRain] = this.radioNodes.chWeights;

      // 90.3 Jazz warm Rhodes chord every 2.2s
      if (wJazz > 0.15) {
        const ch = jazzChords[tick % jazzChords.length];
        ch.forEach((f, idx) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f, t + idx * 0.05);
          g.gain.setValueAtTime(0.0005, t + idx * 0.05);
          g.gain.linearRampToValueAtTime(0.055 * wJazz, t + idx * 0.05 + 0.12);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 2.05);
          o.connect(g).connect(this.radioNodes.jazzGain);
          o.start(t + idx * 0.05);
          o.stop(t + 2.1);
        });
      }
      // 88.1 Occasional distant ferry horn
      if (wSea > 0.5 && tick % 2 === 0) {
        this.playFerryHorn(1.1);
      }
      // 99.7 Occasional HK Ding-Ding bell in the rain
      if (wRain > 0.5 && tick % 2 === 1) {
        this.playDingDing();
      }
      tick++;
    }, 2200);
  }

  updateRadioMix(staticAmt, seaAmt, jazzAmt, rainAmt) {
    if (!this.radioNodes || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.radioNodes.staticGain.gain.setTargetAtTime(staticAmt * 0.09, t, 0.06);
    this.radioNodes.seaGain.gain.setTargetAtTime(seaAmt * 0.22, t, 0.08);
    this.radioNodes.jazzGain.gain.setTargetAtTime(jazzAmt * 1.0, t, 0.08);
    this.radioNodes.rainGain.gain.setTargetAtTime(rainAmt * 0.095, t, 0.08);
    this.radioNodes.chWeights = [seaAmt, jazzAmt, rainAmt];
  }

  stopRadio() {
    if (this.radioLoopTimer) {
      clearInterval(this.radioLoopTimer);
      this.radioLoopTimer = null;
    }
    if (this.radioNodes) {
      this.radioNodes.sources.forEach((s) => { try { s.stop(); } catch (_) {} });
      this.radioNodes = null;
    }
  }

  playShutter() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.07].forEach((offset, idx) => {
      const bufLen = Math.floor(this.ctx.sampleRate * 0.025);
      const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.28));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.value = idx === 0 ? 1600 : 1200;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.025);
      src.connect(bp).connect(g).connect(this.ctx.destination);
      src.start(now + offset);
    });
  }

  playQuietFlowerNote(count = 1) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const calmNotes = [293.66, 329.63, 392.0, 440.0, 523.25];
    const base = calmNotes[(count - 1) % calmNotes.length];
    [base, base * 1.5].forEach((freq, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.095 : 0.035, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 2.4);
      o.connect(g).connect(this.ctx.destination);
      o.start(now);
      o.stop(now + 2.45);
    });
  }
}
