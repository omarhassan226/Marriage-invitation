/**
 * ============================================================================
 *  مشغل الموسيقى الهادئة لدعوة الزفاف
 *  يدعم تشغيل ملف MP3 خاص من مجلد assets/audio/wedding-music.mp3
 *  مع معزوفة رومانسية هادئة مدمجة بالـ Web Audio API تعمل تلقائياً كبديل فاخر!
 * ============================================================================
 */

(function () {
  const config = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.music) || {
    customAudioPath: "assets/audio/wedding-music.mp3",
    volume: 0.45,
    autoPlayOnOpen: true
  };

  class WeddingMusicPlayer {
    constructor() {
      this.isPlaying = false;
      this.usingCustomAudio = false;
      this.customAudio = null;
      this.audioCtx = null;
      this.masterGain = null;
      this.schedulerTimer = null;
      this.stepIndex = 0;
      this.listeners = [];

      // نغمات رومانسية هادئة بسلم Fa Major (Fmaj7 - C/E - Dm7 - Bbmaj7 - F - C - Gm7 - Csus4)
      this.chords = [
        [174.61, 220.0, 261.63, 329.63, 349.23], // Fmaj7
        [164.81, 196.0, 261.63, 329.63, 392.0],  // C/E
        [146.83, 220.0, 261.63, 293.66, 349.23], // Dm7
        [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
        [174.61, 220.0, 261.63, 349.23, 440.0],  // F
        [130.81, 196.0, 261.63, 329.63, 392.0],  // C
        [196.0, 233.08, 293.66, 349.23, 392.0],  // Gm7
        [130.81, 174.61, 196.0, 261.63, 329.63]  // Csus4 -> C
      ];

      this.melodyNotes = [
        523.25, 440.0, 392.0, 440.0,
        523.25, 587.33, 523.25, 440.0,
        392.0, 349.23, 392.0, 440.0,
        349.23, 329.63, 293.66, 329.63
      ];

      this._preloadCustomAudio();
    }

    _preloadCustomAudio() {
      if (!config.customAudioPath) return;
      const audio = new Audio();
      audio.src = config.customAudioPath;
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;

      this.customAudio = audio;
      this.usingCustomAudio = true;

      audio.addEventListener("error", () => {
        this.usingCustomAudio = false;
        this.customAudio = null;
      }, { once: true });
    }

    _fadeAudioTo(targetVol, durationMs = 1100) {
      if (!this.customAudio) return;
      clearInterval(this._fadeTimer);
      const steps = 24;
      const stepTime = Math.max(20, Math.floor(durationMs / steps));
      const startVol = this.customAudio.volume;
      const diff = targetVol - startVol;
      let i = 0;
      this._fadeTimer = setInterval(() => {
        i += 1;
        if (!this.customAudio) {
          clearInterval(this._fadeTimer);
          return;
        }
        const next = Math.max(0, Math.min(1, startVol + (diff * i) / steps));
        this.customAudio.volume = next;
        if (i >= steps) clearInterval(this._fadeTimer);
      }, stepTime);
    }

    _ensureContext() {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.audioCtx = new AudioCtx();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.audioCtx.destination);
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }
      return this.audioCtx;
    }

    /** صوت رنين ذهبي لطيف لحظة كسر الختم الشمعي */
    playOpenChime() {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.09 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 1.6);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 1.65);
      });
    }

    _playSoftNote(freq, startTime, duration, volume, type = "triangle") {
      if (!this.audioCtx || !this.masterGain) return;
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, startTime);
      filter.frequency.exponentialRampToValueAtTime(520, startTime + duration);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }

    _scheduleStep() {
      if (!this.isPlaying || !this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const chordIdx = Math.floor(this.stepIndex / 4) % this.chords.length;
      const beatInBar = this.stepIndex % 4;
      const chord = this.chords[chordIdx];

      // في بداية كل مازورة: عزف خلفية دافئة ناعمة (Warm Pad)
      if (beatInBar === 0) {
        this._playSoftNote(chord[0], now, 3.8, 0.14, "sine");
        this._playSoftNote(chord[2], now + 0.05, 3.6, 0.09, "sine");
      }

      // أربيجيو قيثارة/بيانو هادئ
      const harpNote = chord[beatInBar + 1] || chord[1];
      this._playSoftNote(harpNote, now, 2.2, 0.11, "triangle");

      // نغمة ميلودي علوية ناعمة كل نبضتين
      if (beatInBar === 0 || beatInBar === 2) {
        const melodyFreq = this.melodyNotes[Math.floor(this.stepIndex / 2) % this.melodyNotes.length];
        this._playSoftNote(melodyFreq, now + 0.04, 2.6, 0.075, "sine");
      }

      this.stepIndex += 1;
    }

    start() {
      if (this.isPlaying) return;
      this.isPlaying = true;

      if (this.usingCustomAudio && this.customAudio) {
        const targetVolume = typeof config.volume === "number" ? config.volume : 0.6;
        this.customAudio.volume = 0.02;
        const playPromise = this.customAudio.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => this._fadeAudioTo(targetVolume, 1200))
            .catch(() => {
              this.usingCustomAudio = false;
              this._startSynth();
            });
        } else {
          this._fadeAudioTo(targetVolume, 1200);
        }
      } else {
        this._startSynth();
      }

      this._notify();
    }

    _startSynth() {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime((config.volume || 0.45) * 0.85, now + 1.4);

      this._scheduleStep();
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = setInterval(() => this._scheduleStep(), 920);
    }

    pause() {
      if (!this.isPlaying) return;
      this.isPlaying = false;

      clearInterval(this._fadeTimer);
      if (this.customAudio) {
        this.customAudio.pause();
      }
      clearInterval(this.schedulerTimer);
      if (this.audioCtx && this.masterGain) {
        const now = this.audioCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
      }
      this._notify();
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.start();
      }
    }

    onChange(fn) {
      this.listeners.push(fn);
    }

    _notify() {
      this.listeners.forEach((fn) => fn(this.isPlaying));
    }
  }

  window.WeddingMusic = new WeddingMusicPlayer();
})();
