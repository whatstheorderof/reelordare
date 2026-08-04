import type { AudioSettings } from "@/types/game";

/**
 * Procedural audio engine.
 *
 * Every sound is synthesised with the Web Audio API rather than loaded from a
 * file: nothing to license, nothing to download, and it works offline. The
 * context is only created after a user gesture, so nothing ever autoplays.
 */

export type SoundName =
  | "lever-clunk"
  | "lever-return"
  | "button-press"
  | "reel-spin"
  | "reel-stop"
  | "bottle-spin"
  | "bottle-wobble"
  | "result-reveal"
  | "timer-tick"
  | "timer-end"
  | "confetti"
  | "menu-move"
  | "menu-select"
  | "error";

type Loop = { stop: () => void };

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private effectsGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private settings: AudioSettings = {
    master: 0.8,
    music: 0.35,
    effects: 0.9,
    muted: false,
    reducedIntensity: false,
  };
  private loops = new Map<string, Loop>();
  private unlocked = false;

  /** Must be called from inside a user gesture handler. */
  unlock(): boolean {
    if (typeof window === "undefined") return false;
    try {
      if (!this.ctx) {
        const Ctor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!Ctor) return false;
        this.ctx = new Ctor();

        this.masterGain = this.ctx.createGain();
        this.effectsGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();

        this.effectsGain.connect(this.masterGain);
        this.musicGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.applyGains();
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
      this.unlocked = true;
      return true;
    } catch {
      return false;
    }
  }

  isUnlocked(): boolean {
    return this.unlocked && this.ctx !== null;
  }

  setSettings(settings: AudioSettings): void {
    this.settings = settings;
    this.applyGains();
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.effectsGain || !this.musicGain)
      return;
    const now = this.ctx.currentTime;
    const master = this.settings.muted ? 0 : this.settings.master;
    this.masterGain.gain.setTargetAtTime(master, now, 0.02);
    this.effectsGain.gain.setTargetAtTime(this.settings.effects, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.settings.music, now, 0.02);
  }

  private get intensity(): number {
    return this.settings.reducedIntensity ? 0.45 : 1;
  }

  private env(
    node: AudioNode,
    attack: number,
    decay: number,
    peak: number,
  ): GainNode {
    const ctx = this.ctx!;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const level = peak * this.intensity;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, level), now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
    node.connect(gain);
    gain.connect(this.effectsGain!);
    return gain;
  }

  private tone(
    freq: number,
    type: OscillatorType,
    attack: number,
    decay: number,
    peak: number,
    slideTo?: number,
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, slideTo),
        now + attack + decay,
      );
    }
    this.env(osc, attack, decay, peak);
    osc.start(now);
    osc.stop(now + attack + decay + 0.05);
  }

  private noise(
    duration: number,
    peak: number,
    filterFreq: number,
    filterType: BiquadFilterType = "bandpass",
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const frames = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, Math.max(1, frames), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.1;
    src.connect(filter);
    this.env(filter, 0.005, duration, peak);
    src.start();
  }

  play(name: SoundName): void {
    if (!this.isUnlocked() || this.settings.muted) return;
    try {
      switch (name) {
        case "lever-clunk":
          this.noise(0.12, 0.5, 220, "lowpass");
          this.tone(90, "square", 0.005, 0.14, 0.32, 55);
          break;
        case "lever-return":
          this.tone(320, "triangle", 0.005, 0.12, 0.16, 520);
          break;
        case "button-press":
          this.tone(520, "square", 0.004, 0.07, 0.18, 300);
          this.noise(0.05, 0.18, 1800);
          break;
        case "reel-stop":
          this.tone(180, "square", 0.003, 0.09, 0.26, 120);
          this.noise(0.06, 0.22, 900, "lowpass");
          break;
        case "result-reveal":
          [523.25, 659.25, 783.99].forEach((f, i) =>
            window.setTimeout(
              () => this.tone(f, "triangle", 0.01, 0.42, 0.2),
              i * 90,
            ),
          );
          break;
        case "timer-tick":
          this.tone(1200, "sine", 0.002, 0.04, 0.07);
          break;
        case "timer-end":
          this.tone(440, "triangle", 0.01, 0.5, 0.18, 220);
          break;
        case "confetti":
          for (let i = 0; i < 6; i++) {
            window.setTimeout(
              () => this.tone(600 + Math.random() * 900, "sine", 0.005, 0.22, 0.1),
              i * 55,
            );
          }
          break;
        case "menu-move":
          this.tone(660, "sine", 0.003, 0.05, 0.07);
          break;
        case "menu-select":
          this.tone(880, "triangle", 0.004, 0.12, 0.12, 1320);
          break;
        case "bottle-wobble":
          this.tone(240, "sine", 0.01, 0.3, 0.1, 180);
          break;
        case "error":
          this.tone(180, "sawtooth", 0.005, 0.22, 0.14, 120);
          break;
        default:
          break;
      }
    } catch {
      /* audio failures must never break gameplay */
    }
  }

  /** Looping reel-spin whirr. Returns a stop function. */
  startReelLoop(): () => void {
    if (!this.isUnlocked() || this.settings.muted) return () => {};
    const existing = this.loops.get("reel");
    if (existing) return () => existing.stop();

    try {
      const ctx = this.ctx!;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sawtooth";
      osc.frequency.value = 68;
      lfo.type = "square";
      lfo.frequency.value = 22;
      lfoGain.gain.value = 26;
      filter.type = "lowpass";
      filter.frequency.value = 900;

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.effectsGain!);

      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09 * this.intensity, now + 0.15);

      osc.start();
      lfo.start();

      const stop = () => {
        try {
          const t = ctx.currentTime;
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
          osc.stop(t + 0.22);
          lfo.stop(t + 0.22);
        } catch {
          /* already stopped */
        }
        this.loops.delete("reel");
      };

      this.loops.set("reel", { stop });
      return stop;
    } catch {
      return () => {};
    }
  }

  /** Bottle whoosh that slows over the given duration. */
  startBottleSpin(durationMs: number): () => void {
    if (!this.isUnlocked() || this.settings.muted) return () => {};
    try {
      const ctx = this.ctx!;
      const src = ctx.createBufferSource();
      const frames = Math.floor(ctx.sampleRate * 2);
      const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 6;

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const end = now + durationMs / 1000;

      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(240, end);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11 * this.intensity, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.effectsGain!);
      src.start();
      src.stop(end + 0.1);

      return () => {
        try {
          src.stop();
        } catch {
          /* already stopped */
        }
      };
    } catch {
      return () => {};
    }
  }

  stopAll(): void {
    this.loops.forEach((loop) => loop.stop());
    this.loops.clear();
  }
}

export const audioEngine = new AudioEngine();

/** Short haptic pulse where supported. Silently ignored elsewhere. */
export function vibrate(pattern: number | number[], enabled: boolean): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    /* unsupported */
  }
}
