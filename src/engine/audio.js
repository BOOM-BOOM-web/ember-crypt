// Zero-dependency 16-bit WebAudio SFX + looping dungeon music sequencer
export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.musicMode = "MENU"; // MENU | CRYPT | BOSS

    // Warm Dorian/Phrygian 16-bit motifs (frequencies in Hz)
    this.patterns = {
      MENU: [
        { lead: 293.66, bass: 146.83 },
        { lead: 349.23, bass: 146.83 },
        { lead: 440.0, bass: 130.81 },
        { lead: 392.0, bass: 130.81 },
        { lead: 329.63, bass: 110.0 },
        { lead: 293.66, bass: 110.0 },
        { lead: 261.63, bass: 98.0 },
        { lead: 293.66, bass: 146.83 }
      ],
      CRYPT: [
        { lead: 220.0, bass: 110.0 },
        { lead: 0, bass: 110.0 },
        { lead: 261.63, bass: 110.0 },
        { lead: 293.66, bass: 123.47 },
        { lead: 246.94, bass: 98.0 },
        { lead: 0, bass: 98.0 },
        { lead: 196.0, bass: 82.41 },
        { lead: 220.0, bass: 110.0 }
      ],
      BOSS: [
        { lead: 146.83, bass: 73.42 },
        { lead: 155.56, bass: 73.42 },
        { lead: 220.0, bass: 73.42 },
        { lead: 207.65, bass: 69.3 },
        { lead: 146.83, bass: 65.41 },
        { lead: 196.0, bass: 65.41 },
        { lead: 220.0, bass: 73.42 },
        { lead: 293.66, bass: 73.42 }
      ]
    };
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
    this.startMusicLoop();
  }

  setMusicMode(mode) {
    if (this.musicMode !== mode) {
      this.musicMode = mode;
      this.stepIndex = 0;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.unlock();
    }
    return this.musicEnabled;
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    const tempoMs = 340;
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.musicEnabled || !this.ctx || this.ctx.state !== "running") {
        return;
      }
      const seq = this.patterns[this.musicMode] || this.patterns.CRYPT;
      const note = seq[this.stepIndex % seq.length];
      this.stepIndex += 1;

      if (note.bass > 0) {
        this.#tone({
          freq: note.bass,
          duration: 0.26,
          type: "triangle",
          gain: 0.032
        });
      }
      if (note.lead > 0) {
        this.#tone({
          freq: note.lead,
          duration: 0.19,
          type: "square",
          gain: 0.016,
          delay: 0.02
        });
      }
    }, tempoMs);
  }

  #tone({ freq = 220, endFreq = null, duration = 0.1, type = "square", gain = 0.08, delay = 0 }) {
    if (this.muted || !this.ctx) return;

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

  playRelic() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.#tone({ freq: n, duration: 0.13, type: "triangle", gain: 0.08, delay: idx * 0.075 });
    });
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
    const notes = [330, 392, 494, 659, 783.99];
    notes.forEach((n, idx) => {
      this.#tone({ freq: n, duration: 0.16, type: "square", gain: 0.07, delay: idx * 0.09 });
    });
  }
}
