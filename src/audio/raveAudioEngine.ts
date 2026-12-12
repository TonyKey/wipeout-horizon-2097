import { AUDIO_TRACKS } from '../data/gameData';

// Procedural 90s Big-Beat Acid Rave x Heavy Metal Web Audio Synthesizer (Prodigy Homage)
class RaveAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private distortionCurve: Float32Array<ArrayBuffer> | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private currentTrackIdx = 0;
  private step = 0;
  private timerId: number | null = null;
  private volume = 0.55;
  private listeners: Set<() => void> = new Set();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.distortionCurve = this.makeDistortionCurve(90);
      this.noiseBuffer = this.makeNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  private makeNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 0.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      trackIndex: this.currentTrackIdx,
      track: AUDIO_TRACKS[this.currentTrackIdx],
      volume: this.volume,
    };
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
    this.notify();
  }

  playTrack(index: number) {
    const idx = ((index % AUDIO_TRACKS.length) + AUDIO_TRACKS.length) % AUDIO_TRACKS.length;
    this.currentTrackIdx = idx;
    this.ensureContext();
    this.stopLoop();
    this.isPlaying = true;
    this.step = 0;
    const bpm = AUDIO_TRACKS[idx].bpm;
    const stepMs = (60 / bpm / 4) * 1000; // 16th-note step
    this.tick();
    this.timerId = window.setInterval(() => this.tick(), stepMs);
    this.notify();
  }

  togglePlay() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.playTrack(this.currentTrackIdx);
    }
  }

  stop() {
    this.stopLoop();
    this.isPlaying = false;
    this.notify();
  }

  private stopLoop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  getAnalyserData(out: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) return false;
    this.analyser.getByteFrequencyData(out);
    return true;
  }

  // Trigger a 16th-note step tailored to each of the 4 tracks
  private tick() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const s = this.step % 16;
    const bar = Math.floor(this.step / 16) % 4;
    const track = this.currentTrackIdx;

    // 1. Kick drum (heavy 90s breakbeat / industrial punch)
    const kickPattern =
      track === 2
        ? [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1] // Industrial double-kick
        : [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0]; // Classic Amen breakbeat
    if (kickPattern[s]) {
      this.triggerKick(now, track === 2 ? 1.0 : 0.8);
    }

    // 2. Snare / Breakbeat clap
    const snarePattern =
      track === 2
        ? [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1]
        : [0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0];
    if (snarePattern[s]) {
      this.triggerSnare(now, s === 4 || s === 12 ? 0.6 : 0.25);
    }

    // 3. Crisp 16th hi-hats
    if (s % 2 === 0 || (track === 1 && s % 4 === 3)) {
      this.triggerHat(now, s % 4 === 2 ? 0.22 : 0.1);
    }

    // 4. TB-303 Acid Bassline / Heavy Metal Power Chord Chugs
    const acidNotes = [55, 55, 65.41, 55, 73.42, 55, 82.41, 61.74]; // A1 minor/phrygian rave notes
    if (track === 0 || track === 1) {
      const accent = s === 0 || s === 6 || s === 10;
      if (s % 2 === 0 || accent) {
        const freq = acidNotes[(s + bar * 2) % acidNotes.length];
        this.triggerAcidBass(now, freq, accent ? 2200 : 850, accent ? 0.28 : 0.18);
      }
    }

    // 5. Distorted Drop-D Heavy Metal Guitar Power-Chord Stabs (Tracks 1 & 2)
    if ((track === 1 || track === 2) && (s === 0 || s === 3 || s === 6 || s === 12)) {
      const rootFreq = bar === 3 ? 61.74 : bar === 2 ? 65.41 : 55.0; // A1 -> C2 -> B1
      this.triggerMetalChord(now, rootFreq, track === 2 ? 0.32 : 0.2);
    }

    // 6. Track 2 Hellspace Siren / Track 3 Cathedral Organ Pad
    if (track === 2 && s === 0 && bar % 2 === 0) {
      this.triggerSiren(now);
    }
    if (track === 3 && s === 0) {
      const chord = bar % 2 === 0 ? [110, 130.81, 164.81] : [98, 123.47, 146.83];
      this.triggerOrganPad(now, chord);
    }

    this.step++;
  }

  private triggerKick(time: number, gainAmt: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);
    g.gain.setValueAtTime(gainAmt, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  private triggerSnare(time: number, gainAmt: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainAmt, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.13);
  }

  private triggerHat(time: number, gainAmt: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainAmt, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.05);
  }

  private triggerAcidBass(time: number, freq: number, cutoff: number, gainAmt: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 11;
    filter.frequency.setValueAtTime(cutoff, time);
    filter.frequency.exponentialRampToValueAtTime(160, time + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainAmt, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.16);
  }

  private triggerMetalChord(time: number, rootFreq: number, gainAmt: number) {
    if (!this.ctx || !this.masterGain || !this.distortionCurve) return;
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.distortionCurve;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainAmt, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    [rootFreq, rootFreq * 1.498, rootFreq * 2].forEach((f) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);
      osc.connect(shaper);
      osc.start(time);
      osc.stop(time + 0.23);
    });
    shaper.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
  }

  private triggerSiren(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, time);
    osc.frequency.linearRampToValueAtTime(840, time + 0.4);
    osc.frequency.linearRampToValueAtTime(480, time + 0.85);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.88);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.9);
  }

  private triggerOrganPad(time: number, freqs: number[]) {
    if (!this.ctx || !this.masterGain) return;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, time);
    g.gain.linearRampToValueAtTime(0.11, time + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, time + 1.5);
    freqs.forEach((f) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, time);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      osc.connect(lp);
      lp.connect(g);
      osc.start(time);
      osc.stop(time + 1.55);
    });
    g.connect(this.masterGain);
  }

  // One-shot UI / Game SFX
  playCartridgeSnap() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
    g.gain.setValueAtTime(0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playDimensionBreach() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.65);
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  playBoostPad() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = this.ctx!.createOscillator();
    const g = this.ctx!.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.18);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }
}

export const raveAudio = new RaveAudioEngine();
