// ── NullTrust Sound Engine ──
// Uses the Web Audio API to play distinct audio cues for security events.
// No external dependencies. All sounds are synthesized procedurally.

type SoundType = 'block' | 'flag' | 'quarantine' | 'scene_alarm' | 'contained';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return this.ctx;
  }

  play(type: SoundType) {
    if (this.muted || typeof window === 'undefined') return;
    try {
      switch (type) {
        case 'block':         return this.playBlock();
        case 'flag':          return this.playFlag();
        case 'quarantine':    return this.playQuarantine();
        case 'scene_alarm':   return this.playSceneAlarm();
        case 'contained':     return this.playContained();
      }
    } catch {
      // Silently fail if AudioContext is blocked by browser policy
    }
  }

  /** Sharp, low descending thunk — a hard stop */
  private playBlock() {
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.28, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  }

  /** Subtle two-tone warning chime */
  private playFlag() {
    const ctx = this.getCtx();
    [660, 550].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.22);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.25);
    });
  }

  /** Longer dramatic flatline-style alarm for quarantine */
  private playQuarantine() {
    const ctx = this.getCtx();
    // Pulsing alarm: 3 rapid beeps then silence
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime + i * 0.18);
      gain.gain.setValueAtTime(0.22, ctx.currentTime + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.14);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.16);
    }
  }

  /** Theatrical scene alarm — dramatic two-note descending alert */
  private playSceneAlarm() {
    const ctx = this.getCtx();
    const notes = [
      { freq: 523.25, start: 0,    dur: 0.3 },   // C5
      { freq: 392.00, start: 0.35, dur: 0.3 },   // G4
      { freq: 349.23, start: 0.70, dur: 0.5 },   // F4 — resolve downward
    ];
    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.3, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    });
  }

  /** Satisfying upward resolution chime — "contained" */
  private playContained() {
    const ctx = this.getCtx();
    [392, 523, 659].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + i * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.35);
    });
  }
}

// Singleton — only one AudioContext per page
export const soundEngine = typeof window !== 'undefined' ? new SoundEngine() : null;

export function playSound(type: SoundType) {
  soundEngine?.play(type);
}
