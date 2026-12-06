// audio.js — every sound in the game is a tiny synthesized blip made with the
// Web Audio API. No audio files, no network: the game ships silent files and
// builds its sounds at run time. The context is created on the first click or
// key press, so browsers never autoplay anything.

export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  // Lazily create the context inside a user gesture.
  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One short oscillator note with a quick fade, the building block of all cues.
  blip(freq, seconds, type, volume, slideTo) {
    if (this.muted || !this.ensure()) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  // A soft filtered noise burst, used for the match strike.
  hiss(seconds, volume) {
    if (this.muted || !this.ensure()) return;
    const now = this.context.currentTime;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3200;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume || 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    source.connect(filter).connect(gain).connect(this.context.destination);
    source.start(now);
  }

  click() {
    this.blip(660, 0.07, 'triangle', 0.08);
  }

  step() {
    this.blip(190, 0.05, 'sine', 0.04);
  }

  pickup() {
    this.blip(520, 0.09, 'sine', 0.12);
    setTimeout(() => this.blip(780, 0.12, 'sine', 0.12), 70);
  }

  unlock() {
    this.blip(180, 0.12, 'square', 0.07, 120);
    setTimeout(() => this.blip(420, 0.1, 'triangle', 0.1), 110);
  }

  denied() {
    this.blip(220, 0.16, 'sawtooth', 0.05, 160);
  }

  strikeMatch() {
    this.hiss(0.25, 0.18);
    setTimeout(() => this.blip(880, 0.2, 'sine', 0.08, 1320), 120);
  }

  lampLit() {
    this.blip(392, 0.25, 'sine', 0.12);
    setTimeout(() => this.blip(523, 0.25, 'sine', 0.12), 140);
    setTimeout(() => this.blip(659, 0.4, 'sine', 0.12), 280);
  }

  meow() {
    this.blip(620, 0.18, 'sine', 0.09, 880);
    setTimeout(() => this.blip(880, 0.22, 'sine', 0.07, 540), 150);
  }

  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.blip(freq, 0.35, 'triangle', 0.12), i * 160);
    });
  }
}
