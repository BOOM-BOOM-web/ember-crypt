// Zero-dependency 16-bit WebAudio chiptune & SFX synthesizer
export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  #tone({ freq = 220, endFreq = null, duration = 0.1, type = "square", gain = 0.08, delay = 0 }) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playStep() {
    this.#tone({ freq: 110, endFreq: 75, duration: 0.045, type: "triangle", gain: 0.04 });
  }

  playHit() {
    this.#tone({ freq: 210, endFreq: 68, duration: 0.11, type: "sawtooth", gain: 0.09 });
  }

  playHurt() {
    this.#tone({ freq: 155, endFreq: 52, duration: 0.16, type: "square", gain: 0.1 });
  }

  playKill() {
    this.#tone({ freq: 260, endFreq: 390, duration: 0.08, type: "square", gain: 0.07 });
    this.#tone({ freq: 390, endFreq: 520, duration: 0.11, type: "square", gain: 0.07, delay: 0.06 });
  }

  playPickup() {
    this.#tone({ freq: 440, endFreq: 587, duration: 0.07, type: "triangle", gain: 0.08 });
    this.#tone({ freq: 587, endFreq: 880, duration: 0.12, type: "triangle", gain: 0.08, delay: 0.06 });
  }

  playHeal() {
    this.#tone({ freq: 330, endFreq: 495, duration: 0.09, type: "sine", gain: 0.09 });
    this.#tone({ freq: 495, endFreq: 660, duration: 0.14, type: "sine", gain: 0.09, delay: 0.08 });
  }

  playDescend() {
    this.#tone({ freq: 294, endFreq: 220, duration: 0.11, type: "triangle", gain: 0.08 });
    this.#tone({ freq: 220, endFreq: 147, duration: 0.18, type: "triangle", gain: 0.08, delay: 0.1 });
  }

  playVictory() {
    const notes = [330, 392, 494, 659];
    notes.forEach((n, idx) => {
      this.#tone({ freq: n, duration: 0.14, type: "square", gain: 0.07, delay: idx * 0.09 });
    });
  }
}
