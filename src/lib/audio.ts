/**
 * Procedural sound design powered by the Web Audio API.
 * No audio files and no autoplay: the engine is only created after an explicit
 * user gesture (the sound toggle), and every sound can be muted completely.
 */

export type AudioScene = "intro" | "room" | "tunnel";

type OneShot =
  | "click"
  | "select"
  | "shirt"
  | "locker"
  | "door"
  | "whoosh"
  | "success"
  | "error"
  | "flash";

class AmbienceEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private bedGain: GainNode | null = null;
  private humGain: GainNode | null = null;
  private bedFilter: BiquadFilterNode | null = null;
  private airFilter: BiquadFilterNode | null = null;
  private airGain: GainNode | null = null;
  private enabled = false;
  private scene: AudioScene = "room";
  private suspendTimer: number | null = null;

  get isEnabled(): boolean {
    return this.enabled;
  }

  async setEnabled(next: boolean): Promise<boolean> {
    if (next) {
      await this.enable();
    } else {
      this.disable();
    }
    return this.enabled;
  }

  private async enable(): Promise<void> {
    if (typeof window === "undefined") return;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;

    if (!this.ctx) {
      this.ctx = new AudioCtor();
      this.buildGraph(this.ctx);
    }
    if (this.suspendTimer) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    try {
      await this.ctx.resume();
    } catch {
      return;
    }
    const now = this.ctx.currentTime;
    this.master?.gain.cancelScheduledValues(now);
    this.master?.gain.setTargetAtTime(0.9, now, 0.25);
    this.applyScene(now);
    this.enabled = true;
  }

  private disable(): void {
    this.enabled = false;
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0, now, 0.08);
    const ctx = this.ctx;
    this.suspendTimer = window.setTimeout(() => {
      if (!this.enabled) void ctx.suspend().catch(() => undefined);
    }, 450);
  }

  private buildGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;

    // Shared looping noise source
    const seconds = 3;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      // Brown-ish noise: smooth and rumble-like
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }

    const airBuffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const airData = airBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < airData.length; i += 1) {
      const white = Math.random() * 2 - 1;
      // Cheap pink noise filter
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      airData[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }

    // 1) Stadium / room bed
    const bedSource = ctx.createBufferSource();
    bedSource.buffer = buffer;
    bedSource.loop = true;
    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = "lowpass";
    bedFilter.frequency.value = 420;
    bedFilter.Q.value = 0.6;
    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.75;
    bedSource.connect(bedFilter).connect(bedGain).connect(master);
    bedSource.start();
    this.bedFilter = bedFilter;
    this.bedGain = bedGain;

    // 2) Airy crowd / tunnel wind layer
    const airSource = ctx.createBufferSource();
    airSource.buffer = airBuffer;
    airSource.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = "bandpass";
    airFilter.frequency.value = 720;
    airFilter.Q.value = 0.55;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.22;
    airSource.connect(airFilter).connect(airGain).connect(master);
    airSource.start();
    // Slow LFO breathing for the crowd layer
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.08;
    lfo.connect(lfoGain).connect(airGain.gain);
    lfo.start();
    this.airFilter = airFilter;
    this.airGain = airGain;

    // 3) Low electrical hum
    const hum = ctx.createOscillator();
    hum.type = "sine";
    hum.frequency.value = 54;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.035;
    hum.connect(humGain).connect(master);
    hum.start();
    this.humGain = humGain;

    // 4) Master ambience wrapper
    const ambience = ctx.createGain();
    ambience.gain.value = 1;
    this.ambienceGain = ambience;
  }

  setScene(scene: AudioScene): void {
    this.scene = scene;
    if (!this.ctx || !this.enabled) return;
    this.applyScene(this.ctx.currentTime);
  }

  private applyScene(now: number): void {
    if (!this.ctx) return;
    const presets: Record<
      AudioScene,
      { bed: number; bedFreq: number; air: number; airFreq: number; hum: number }
    > = {
      intro: { bed: 0.35, bedFreq: 300, air: 0.5, airFreq: 560, hum: 0.015 },
      room: { bed: 0.95, bedFreq: 380, air: 0.32, airFreq: 760, hum: 0.035 },
      tunnel: { bed: 0.7, bedFreq: 240, air: 0.9, airFreq: 340, hum: 0.06 },
    };
    const p = presets[this.scene];
    const smooth = 0.8;
    this.bedGain?.gain.setTargetAtTime(p.bed, now, smooth);
    this.bedFilter?.frequency.setTargetAtTime(p.bedFreq, now, smooth);
    this.airGain?.gain.setTargetAtTime(p.air, now, smooth);
    this.airFilter?.frequency.setTargetAtTime(p.airFreq, now, smooth);
    this.humGain?.gain.setTargetAtTime(p.hum, now, smooth);
  }

  play(name: OneShot): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this.enabled || ctx.state !== "running") return;
    const now = ctx.currentTime;

    const tone = (
      type: OscillatorType,
      freqStart: number,
      freqEnd: number,
      duration: number,
      gainValue: number,
      attack = 0.01,
      delay = 0,
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + duration);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), now + delay + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(g).connect(master);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.05);
    };

    const noiseBurst = (
      duration: number,
      gainValue: number,
      filterType: BiquadFilterType,
      freqStart: number,
      freqEnd: number,
      q = 0.9,
      delay = 0,
    ) => {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        const fade = 1 - i / length;
        ch[i] = (Math.random() * 2 - 1) * fade;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(freqStart, now + delay);
      filter.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + delay + duration);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), now + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      src.connect(filter).connect(g).connect(master);
      src.start(now + delay);
    };

    switch (name) {
      case "click":
        tone("triangle", 760, 560, 0.07, 0.05);
        break;
      case "select":
        tone("sine", 520, 780, 0.09, 0.045);
        noiseBurst(0.12, 0.035, "bandpass", 900, 1500, 1.4);
        break;
      case "shirt":
        noiseBurst(0.32, 0.085, "bandpass", 700, 1900, 0.8);
        tone("sine", 420, 630, 0.18, 0.03);
        break;
      case "locker":
        tone("sine", 120, 54, 0.22, 0.14);
        noiseBurst(0.06, 0.07, "highpass", 2200, 1400, 0.7);
        break;
      case "door":
        tone("sine", 88, 42, 1.1, 0.2, 0.03);
        noiseBurst(1.25, 0.09, "lowpass", 380, 110, 0.5);
        tone("sine", 180, 120, 0.12, 0.06, 0.005, 1.1);
        break;
      case "whoosh":
        noiseBurst(0.9, 0.1, "bandpass", 240, 1500, 0.8);
        noiseBurst(0.7, 0.07, "bandpass", 1400, 300, 0.8, 0.45);
        break;
      case "success":
        tone("sine", 523.25, 523.25, 0.3, 0.06, 0.01);
        tone("sine", 783.99, 783.99, 0.45, 0.055, 0.01, 0.12);
        tone("triangle", 1046.5, 1046.5, 0.5, 0.025, 0.02, 0.22);
        break;
      case "error":
        tone("sawtooth", 170, 132, 0.2, 0.045);
        tone("sawtooth", 150, 118, 0.22, 0.035, 0.01, 0.11);
        break;
      case "flash":
        noiseBurst(1.3, 0.13, "lowpass", 180, 2400, 0.5);
        tone("sine", 60, 36, 1.4, 0.16, 0.05);
        break;
      default:
        break;
    }
  }

  /** Stop loops and release resources (used on unmount in dev / tests). */
  dispose(): void {
    this.enabled = false;
    if (this.suspendTimer) window.clearTimeout(this.suspendTimer);
    this.suspendTimer = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.master = null;
    this.ambienceGain = null;
    this.bedGain = null;
    this.humGain = null;
    this.bedFilter = null;
    this.airFilter = null;
    this.airGain = null;
  }
}

export const audioEngine = new AmbienceEngine();
