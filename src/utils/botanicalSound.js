/**
 * 100% offline, zero-asset botanical ambient synthesizer using Web Audio API.
 * Generates soft rain, flowing forest stream, or night cricket hush cleanly
 * without bundling any MP3 files into the APK.
 */

class BotanicalAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.cleanupNodes = [];
    this.pulseTimer = null;
    this.activeScene = 'off';
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  createNoiseBuffer(ctx, kind = 'pink', seconds = 3) {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (kind === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        output[i] = lastOut * 2.8;
      }
      return buffer;
    }

    // Paul Kellet's smooth pink noise filter
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  stop(immediate = false) {
    if (this.pulseTimer) {
      clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }

    const oldNodes = this.cleanupNodes;
    const oldGain = this.masterGain;
    this.cleanupNodes = [];
    this.masterGain = null;
    this.activeScene = 'off';

    if (!this.ctx || !oldGain) {
      oldNodes.forEach((n) => {
        try {
          n.stop?.();
          n.disconnect?.();
        } catch {
          // Ignore already stopped
        }
      });
      return;
    }

    const now = this.ctx.currentTime;
    try {
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(oldGain.gain.value, now);
      oldGain.gain.linearRampToValueAtTime(0.0001, now + (immediate ? 0.05 : 0.65));
    } catch {
      // Ignore audio node errors
    }

    setTimeout(() => {
      oldNodes.forEach((n) => {
        try {
          n.stop?.();
          n.disconnect?.();
        } catch {
          // Ignore cleanup errors
        }
      });
    }, immediate ? 80 : 720);
  }

  start(scene) {
    if (!scene || scene === 'off') {
      this.stop();
      return;
    }
    if (this.activeScene === scene && this.masterGain) return;

    this.stop(true);
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.activeScene = scene;
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.22, now + 0.9);
    master.connect(ctx.destination);
    this.masterGain = master;

    if (scene === 'rain') {
      // Soft steady rain on canopy leaves
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink', 3);
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 240;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1450;

      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.52;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(bedGain);
      bedGain.connect(master);
      src.start();
      this.cleanupNodes.push(src, hp, lp, bedGain, master);

      // Gentle occasional raindrop plink on leaves
      this.pulseTimer = setInterval(() => {
        if (!this.ctx || this.activeScene !== 'rain' || !this.masterGain) return;
        if (Math.random() > 0.55) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const dropGain = this.ctx.createGain();
        const baseFreq = 680 + Math.random() * 520;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t + 0.06);
        dropGain.gain.setValueAtTime(0.001, t);
        dropGain.gain.linearRampToValueAtTime(0.045, t + 0.015);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(dropGain);
        dropGain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.16);
      }, 420);
    } else if (scene === 'stream') {
      // Flowing woodland stream with slow gentle wave filter
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 4);
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 480;
      bp.Q.value = 0.7;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.16;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);

      const streamGain = ctx.createGain();
      streamGain.gain.value = 0.72;

      src.connect(bp);
      bp.connect(streamGain);
      streamGain.connect(master);
      src.start();
      lfo.start();
      this.cleanupNodes.push(src, lfo, lfoGain, bp, streamGain, master);
    } else if (scene === 'night') {
      // Warm night air hush + gentle distant evening crickets
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 3);
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;

      const airGain = ctx.createGain();
      airGain.gain.value = 0.42;

      src.connect(lp);
      lp.connect(airGain);
      airGain.connect(master);
      src.start();
      this.cleanupNodes.push(src, lp, airGain, master);

      this.pulseTimer = setInterval(() => {
        if (!this.ctx || this.activeScene !== 'night' || !this.masterGain) return;
        const base = this.ctx.currentTime;
        const chirps = 3;
        for (let c = 0; c < chirps; c += 1) {
          const t = base + c * 0.085;
          const osc = this.ctx.createOscillator();
          const cg = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(3650 + (c % 2) * 90, t);
          cg.gain.setValueAtTime(0.0001, t);
          cg.gain.linearRampToValueAtTime(0.022, t + 0.018);
          cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
          osc.connect(cg);
          cg.connect(this.masterGain);
          osc.start(t);
          osc.stop(t + 0.07);
        }
      }, 2200);
    }
  }
}

export const botanicalAudio = new BotanicalAudioEngine();

export const SOUND_SCENES = [
  { id: 'off', label: 'Quiet' },
  { id: 'rain', label: 'Rain' },
  { id: 'stream', label: 'Stream' },
  { id: 'night', label: 'Night' },
];
