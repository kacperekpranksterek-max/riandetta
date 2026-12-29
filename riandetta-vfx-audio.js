(() => {
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const rand = (min, max) => min + Math.random() * (max - min);

  // 12 postaci podanych wcześniej — zachowujemy ich dedykowane presety i wizuale
  const LOCKED_HEROES = new Set([
    'avogardo', 'azanellox', 'badshavir', 'barbra',
    'aae', 'adamant', 'aio', 'andyro', 'aragr', 'arnvald', 'asciril', 'atomus'
  ]);

  const AUDIO_ATTENUATION = 0.4;

  class RiandettaAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.reverbSend = null;
      this.limiter = null;
      this.noiseBuffer = null;
      this.impulseBuffer = null;
      this.lastPlayMap = new Map();
      this.muted = false;
      this.sources=new Set();

    }

    ensure(force=false) {
      if (document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive) || (this.muted && !force)) return null;
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          this.ctx = new AudioCtx();

          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -18;
          comp.knee.value = 22;
          comp.ratio.value = 7;
          comp.attack.value = 0.003;
          comp.release.value = 0.16;

          this.limiter = this.ctx.createWaveShaper();
          this.limiter.curve = this._softClipCurve(0.9);
          this.limiter.oversample = '2x';

          const airCut = this.ctx.createBiquadFilter();
          airCut.type = 'lowshelf';
          airCut.frequency.value = 3600;
          airCut.gain.value = -3.5;

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.312;

          this.impulseBuffer = this._createImpulse(1.5, 3.0);
          const convolver = this.ctx.createConvolver();
          convolver.buffer = this.impulseBuffer;

          const wetGain = this.ctx.createGain();
          wetGain.gain.value = 0.25;

          this.reverbSend = this.ctx.createGain();
          this.reverbSend.gain.value = 0.32;

          this.reverbSend.connect(convolver);
          convolver.connect(wetGain);
          wetGain.connect(comp);

          this.masterGain.connect(airCut);
          airCut.connect(comp);
          comp.connect(this.limiter);
          this.combat=this.ctx.createGain();
          this.output=this.ctx.createGain();
          this.ui=this.ctx.createGain();
          this.combat.connect(this.output);
          this.ui.connect(this.output);
          this.limiter.connect(this.combat);
          const ceiling=this.ctx.createDynamicsCompressor();
          ceiling.threshold.value=-5;ceiling.knee.value=3;ceiling.ratio.value=16;
          ceiling.attack.value=.002;ceiling.release.value=.15;
          this.output.connect(ceiling);ceiling.connect(this.ctx.destination);
          this.convolver=convolver;this.wetGain=wetGain;

          this.noiseBuffer = this._createNoiseBuffer(2.2);
        }
        if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
          this.ctx.resume().catch(e=>console.warn("Audio",e));
        }
        return this.ctx;
      } catch (error) { console.warn("Oprawa",error);
        return null;
      }
    }

    _softClipCurve(amount) {
      const n = 2048;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(x * (1 + amount * 2.5)) / Math.tanh(1 + amount * 2.5);
      }
      return curve;
    }

    _createNoiseBuffer(durationSec) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * durationSec);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
      }
      return buf;
    }

    _createImpulse(seconds, decay) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const t = i / len;
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
        }
      }
      return buf;
    }

    _canTrigger(key, minGapMs = 18) {
      const now = performance.now();
      const prev = this.lastPlayMap.get(key) || 0;
      if (now - prev < minGapMs) return false;
      this.lastPlayMap.set(key, now);
      if (this.lastPlayMap.size > 200) this.lastPlayMap.clear();
      return true;
    }

    get _voiceCount(){return this.sources.size;}
    _start(src,...args){
      if(this.sources.size>=48){src.start();src.stop();return;}
      this.sources.add(src);
      src.onended=()=>{this.sources.delete(src);src.disconnect();};
      src.start(...args);
    }
    cancel(){
      for(const src of this.sources){src.stop();src.disconnect();}
      this.sources.clear();
      if(this.convolver){
        this.reverbSend.disconnect();this.convolver.disconnect();
        this.convolver=this.ctx.createConvolver();this.convolver.buffer=this.impulseBuffer;
        this.reverbSend.connect(this.convolver);this.convolver.connect(this.wetGain);
      }
    }

    whoosh({ startFreq = 1100, endFreq = 210, dur = 0.18, gain = 0.36, q = 3.2, delay = 0 }) {
      const ctx = this.ensure();
      if (!ctx || this._voiceCount >= 48 || !this._canTrigger('whoosh_' + Math.round(delay * 1000), 12)) return;
      try {
        const t0 = ctx.currentTime + Math.max(0, delay);
        const safeDur = Math.min(1.6, Math.max(0.03, dur));
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.playbackRate.value = rand(0.92, 1.12);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = q;
        filter.frequency.setValueAtTime(Math.max(60, startFreq * rand(0.94, 1.06)), t0);
        filter.frequency.exponentialRampToValueAtTime(Math.max(70, endFreq), t0 + safeDur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(Math.max(0.001, gain * AUDIO_ATTENUATION), t0 + safeDur * 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

        src.connect(filter); filter.connect(g); g.connect(this.masterGain); g.connect(this.reverbSend);
        const maxOffset = Math.max(0.05, this.noiseBuffer.duration - safeDur - 0.08);
        this._start(src,t0, rand(0, maxOffset), safeDur + 0.04);

      } catch (error) { console.warn("Oprawa",error); }
    }

    steelRing({ baseFreq = 1250, dur = 0.24, gain = 0.14, delay = 0 }) {
      const ctx = this.ensure();
      if (!ctx || this._voiceCount >= 48) return;
      try {
        const t0 = ctx.currentTime + Math.max(0, delay);
        const safeDur = Math.min(1.8, Math.max(0.04, dur));
        const ratios = [1, 1.38, 2.09];

        ratios.forEach((r, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          const f = Math.max(80, baseFreq * r * rand(0.97, 1.03));
          osc.frequency.setValueAtTime(f, t0);
          osc.frequency.exponentialRampToValueAtTime(Math.max(60, f * 0.92), t0 + safeDur);

          const g = ctx.createGain();
          const peak = Math.max(0.0008, (gain / (i + 1.3)) * rand(0.8, 1.15) * AUDIO_ATTENUATION);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(peak, t0 + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur * (1 - i * 0.16));

          osc.connect(g); g.connect(this.masterGain); g.connect(this.reverbSend);
          this._start(osc,t0); osc.stop(t0 + safeDur + 0.03);
        });

      } catch (error) { console.warn("Oprawa",error); }
    }

    thud({ pitch = 135, endPitch = 32, dur = 0.26, gain = 0.62, delay = 0 }) {
      const ctx = this.ensure();
      if (!ctx || this._voiceCount >= 48) return;
      try {
        const t0 = ctx.currentTime + Math.max(0, delay);
        const safeDur = Math.min(1.5, Math.max(0.04, dur));
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(Math.max(30, pitch * rand(0.94, 1.06)), t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(22, endPitch), t0 + safeDur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(Math.max(0.001, gain * AUDIO_ATTENUATION), t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

        osc.connect(g); g.connect(this.masterGain);
        this._start(osc,t0); osc.stop(t0 + safeDur + 0.03);

      } catch (error) { console.warn("Oprawa",error); }
    }

    thunder({ dur = 0.72, gain = 0.58, delay = 0 }) {
      const ctx = this.ensure();
      if (!ctx || this._voiceCount >= 48) return;
      try {
        const t0 = ctx.currentTime + Math.max(0, delay);
        const safeDur = Math.min(1.7, Math.max(0.08, dur));
        this.whoosh({ startFreq: 3800, endFreq: 340, dur: 0.16, gain: gain * 0.9, q: 1.4, delay });
        this.thud({ pitch: 185, endPitch: 28, dur: Math.min(0.9, safeDur * 0.7), gain: gain * 0.92, delay });

        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(840, t0);
        lp.frequency.exponentialRampToValueAtTime(100, t0 + safeDur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(Math.max(0.001, gain * 0.76 * AUDIO_ATTENUATION), t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

        src.connect(lp); lp.connect(g); g.connect(this.masterGain); g.connect(this.reverbSend);
        const maxOffset = Math.max(0.05, this.noiseBuffer.duration - safeDur - 0.08);
        this._start(src,t0, rand(0, maxOffset), safeDur + 0.04);

      } catch (error) { console.warn("Oprawa",error); }
    }

    voidDrone({ freq = 68, dur = 0.85, gain = 0.32, delay = 0 }) {
      const ctx = this.ensure();
      if (!ctx || this._voiceCount >= 48) return;
      try {
        const t0 = ctx.currentTime + Math.max(0, delay);
        const safeDur = Math.min(1.9, Math.max(0.08, dur));
        [-9, 0, 8].forEach((cents) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(Math.max(30, freq * Math.pow(2, cents / 1200)), t0);

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.Q.value = 6.5;
          filter.frequency.setValueAtTime(140, t0);
          filter.frequency.linearRampToValueAtTime(520, t0 + safeDur * 0.35);
          filter.frequency.exponentialRampToValueAtTime(80, t0 + safeDur);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(Math.max(0.001, gain * 0.35 * AUDIO_ATTENUATION), t0 + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

          osc.connect(filter); filter.connect(g); g.connect(this.masterGain); g.connect(this.reverbSend);
          this._start(osc,t0); osc.stop(t0 + safeDur + 0.04);
        });

      } catch (error) { console.warn("Oprawa",error); }
    }

    ogreRoar({ dur = 1.05, gain = 0.54, delay = 0 }) {
      const ctx = this.ensure();
      if (!ctx || this._voiceCount >= 48) return;
      try {
        const t0 = ctx.currentTime + Math.max(0, delay);
        const safeDur = Math.min(1.8, Math.max(0.1, dur));
        const formant = ctx.createBiquadFilter();
        formant.type = 'bandpass';
        formant.Q.value = 4.2;
        formant.frequency.setValueAtTime(135, t0);
        formant.frequency.linearRampToValueAtTime(275, t0 + safeDur * 0.24);
        formant.frequency.exponentialRampToValueAtTime(75, t0 + safeDur);

        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const growl = ctx.createOscillator();
        growl.type = 'sawtooth';
        growl.frequency.setValueAtTime(74, t0);
        growl.frequency.linearRampToValueAtTime(104, t0 + safeDur * 0.2);
        growl.frequency.exponentialRampToValueAtTime(38, t0 + safeDur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(Math.max(0.001, gain * AUDIO_ATTENUATION), t0 + 0.1);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + safeDur);

        src.connect(formant); growl.connect(formant); formant.connect(g);
        g.connect(this.masterGain); g.connect(this.reverbSend);

        const maxOffset = Math.max(0.05, this.noiseBuffer.duration - safeDur - 0.08);
        this._start(src,t0, rand(0, maxOffset), safeDur + 0.04);
        this._start(growl,t0); growl.stop(t0 + safeDur + 0.04);

      } catch (error) { console.warn("Oprawa",error); }
    }

    chime({ baseFreq = 587, dur = 0.65, gain = 0.22, delay = 0 }) {
      [0, 0.11, 0.22].forEach((d, i) => {
        this.steelRing({ baseFreq: baseFreq * (1 + i * 0.25), dur: dur * 0.7, gain: gain * (1 - i * 0.2), delay: delay + d });
      });
    }

    shieldHum({ freq = 190, dur = 0.55, gain = 0.26, delay = 0 }) {
      this.thud({ pitch: freq, endPitch: freq * 0.55, dur, gain, delay });
      this.steelRing({ baseFreq: freq * 4.5, dur: dur * 0.6, gain: gain * 0.45, delay: delay + 0.04 });
    }

    hectorSignature(skill) {
      const s = (skill || 'b').toLowerCase();
      if (s === 'b') {
        this.chime({ baseFreq: 659.25, dur: 0.45, gain: 0.18 });
        this.whoosh({ startFreq: 2100, endFreq: 320, dur: 0.28, gain: 0.36, q: 3.4, delay: 0.03 });
        this.steelRing({ baseFreq: 1318.5, dur: 0.38, gain: 0.14, delay: 0.08 });
      } else if (s === 's') {
        this.shieldHum({ freq: 196, dur: 1.25, gain: 0.38 });
        this.chime({ baseFreq: 523.25, dur: 1.15, gain: 0.26, delay: 0.06 });
        this.steelRing({ baseFreq: 1046.5, dur: 0.95, gain: 0.16, delay: 0.18 });
      } else {
        // Konwergencja Pentamagii Hectora — wielowarstwowa symfonia 5 żywiołów
        [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          this.steelRing({ baseFreq: f, dur: 1.45, gain: 0.16, delay: i * 0.065 });
        });
        [0.08, 0.28, 0.48, 0.68, 0.90].forEach((d, idx) => {
          this.whoosh({ startFreq: 1200 + idx * 580, endFreq: 180, dur: 0.34, gain: 0.42, q: 2.1, delay: d });
          this.thunder({ dur: 0.78, gain: 0.60, delay: d + 0.14 });
        });
        this.voidDrone({ freq: 73.42, dur: 1.5, gain: 0.24, delay: 0.25 });
        this.thud({ pitch: 155, endPitch: 22, dur: 1.05, gain: 0.92, delay: 1.08 });
      }
    }

    scorpioSignature(skill) {
      const s = (skill || 'b').toLowerCase();
      if (s === 'b') {
        this.voidDrone({ freq: 73.42, dur: 0.65, gain: 0.36 });
        this.steelRing({ baseFreq: 311.13, dur: 0.52, gain: 0.14, delay: 0.06 });
      } else if (s === 's') {
        this.voidDrone({ freq: 55, dur: 1.45, gain: 0.48 });
        this.whoosh({ startFreq: 740, endFreq: 110, dur: 0.75, gain: 0.38, q: 4.8, delay: 0.12 });
      } else {
        this.voidDrone({ freq: 41.2, dur: 2.35, gain: 0.68 });
        this.voidDrone({ freq: 58.27, dur: 1.95, gain: 0.42, delay: 0.14 });
        this.steelRing({ baseFreq: 277.18, dur: 1.65, gain: 0.18, delay: 0.22 });
        this.thunder({ dur: 1.4, gain: 0.90, delay: 0.30 });
        this.thud({ pitch: 96, endPitch: 18, dur: 1.15, gain: 0.95, delay: 0.72 });
      }
    }
  }

  const elements = {
  "joshua": [
    "bleed",
    "bleed",
    null
  ],
  "mortis": [
    "fire",
    "fire",
    null
  ],
  "naziya": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "asciril": [
    "slash",
    "bleed",
    "slash"
  ],
  "andyro": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "lazaro": [
    "slash",
    "bleed",
    "slash"
  ],
  "venomus": [
    "poison",
    "poison",
    "poison"
  ],
  "katharina": [
    "slash",
    "bleed",
    "bleed"
  ],
  "gapison": [
    "bleed",
    "bleed",
    "slash"
  ],
  "dkabba": [
    "void",
    "void",
    null
  ],
  "dush": [
    "void",
    "void",
    null
  ],
  "badshavir": [
    "void",
    "void",
    "void"
  ],
  "rusticus": [
    "void",
    "void",
    "heavy"
  ],
  "wuzurro": [
    "void",
    "shield",
    "void"
  ],
  "ulric garli": [
    "void",
    "holy",
    "void"
  ],
  "reredrum": [
    "void",
    "void",
    "void"
  ],
  "pervemal": [
    "void",
    "void",
    "void"
  ],
  "terra": [
    "slash",
    "shield",
    null
  ],
  "aio": [
    "slash",
    "slash",
    null
  ],
  "holcus": [
    "slash",
    "holy",
    "slash"
  ],
  "vulcana": [
    "fire",
    "fire",
    "fire"
  ],
  "oceanos ii": [
    "void",
    "fire",
    "void"
  ],
  "inferno": [
    "fire",
    "fire",
    "fire"
  ],
  "oxygen": [
    "slash",
    "slash",
    "fire"
  ],
  "adamant": [
    "shield",
    "shield",
    "shield"
  ],
  "hector": [
    "fire",
    "holy",
    "fire"
  ],
  "scorpio": [
    "fire",
    "fire",
    "fire"
  ],
  "catalyst": [
    "shield",
    "holy",
    null
  ],
  "hastan": [
    "slash",
    "shield",
    "holy"
  ],
  "lee baskar": [
    "slash",
    "slash",
    "shield"
  ],
  "trhorgius": [
    "slash",
    "shield",
    "heavy"
  ],
  "lewis": [
    "shield",
    "shield",
    "holy"
  ],
  "getro iii": [
    "slash",
    "slash",
    "shield"
  ],
  "penwreth": [
    "slash",
    "slash",
    "shield"
  ],
  "sentinelus": [
    "shield",
    "shield",
    "holy"
  ],
  "tiffany": [
    "arrow",
    "arrow",
    null
  ],
  "gorathiel": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "nymrael": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "xox": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "eriaelis": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "layla": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "diana": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "spectrum": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "dollut": [
    "slash",
    "slash",
    null
  ],
  "barbra": [
    "slash",
    "bleed",
    "slash"
  ],
  "xavier": [
    "slash",
    "slash",
    "heavy"
  ],
  "ignotus": [
    "slash",
    "slash",
    "slash"
  ],
  "stignex": [
    "slash",
    "arrow",
    "slash"
  ],
  "sceptile": [
    "slash",
    "slash",
    "slash"
  ],
  "garneksil": [
    "slash",
    "slash",
    "slash"
  ],
  "syrius": [
    "slash",
    "slash",
    "slash"
  ],
  "aae": [
    "void",
    "holy",
    null
  ],
  "gubal": [
    "heavy",
    "heavy",
    "heavy"
  ],
  "ra wurix": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "vax nembro": [
    "void",
    "slash",
    "void"
  ],
  "ra duq": [
    "slash",
    "slash",
    "shield"
  ],
  "ra riwa": [
    "slash",
    "shield",
    "slash"
  ],
  "gigon": [
    "slash",
    "shield",
    "heavy"
  ],
  "vax rurr": [
    "void",
    "void",
    "void"
  ],
  "ra garro": [
    "bleed",
    "bleed",
    "slash"
  ],
  "bon": [
    "blade",
    "blade",
    null
  ],
  "azanellox": [
    "blade",
    "blade",
    "blade"
  ],
  "luthien": [
    "blade",
    "blade",
    "blade"
  ],
  "celira": [
    "blade",
    "arrow",
    "blade"
  ],
  "lavelay": [
    "blade",
    "void",
    "blade"
  ],
  "everell": [
    "blade",
    "blade",
    "shield"
  ],
  "matayas": [
    "blade",
    "blade",
    "blade"
  ],
  "avogardo": [
    "blade",
    "blade",
    "blade"
  ],
  "hravik": [
    "bleed",
    "bleed",
    null
  ],
  "ryffon": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "grimuald": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "aragr": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "görnir": [
    "bleed",
    "holy",
    "bleed"
  ],
  "arnvald": [
    "bleed",
    "bleed",
    "slash"
  ],
  "garmagorn": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "olaf": [
    "bleed",
    "bleed",
    "bleed"
  ],
  "nethsion": [
    "crown",
    "crown",
    null
  ],
  "elchanon": [
    "crown",
    "holy",
    "crown"
  ],
  "dives v": [
    "crown",
    "crown",
    "crown"
  ],
  "harlingan": [
    "shield",
    "shield",
    "crown"
  ],
  "atomus": [
    "crown",
    "crown",
    "shield"
  ],
  "quebor": [
    "bleed",
    "shield",
    "holy"
  ],
  "gonzales": [
    "crown",
    "holy",
    "crown"
  ],
  "kaladir": [
    "arrow",
    "arrow",
    "arrow"
  ],
  "christopher": [
    "holy",
    "shield",
    null
  ],
  "benitor iv": [
    "heavy",
    "heavy",
    "heavy"
  ],
  "dorian": [
    "slash",
    "slash",
    "holy"
  ],
  "fineomir": [
    "shield",
    "slash",
    "fire"
  ],
  "throrg": [
    "heavy",
    "slash",
    "holy"
  ],
  "gladiolus": [
    "shield",
    "shield",
    "shield"
  ],
  "goszel": [
    "heavy",
    "holy",
    "heavy"
  ],
  "celestin": [
    "holy",
    "holy",
    "holy"
  ]
};

  class RiandettaVFX {
    hasSignature(hero){return LOCKED_HEROES.has(hero.toLowerCase())||hero==='Hector'||hero==='Scorpio';}
    constructor() {
      this.effects = [];
      this.particles = [];
      this.shakeMag = 0;
      this.shakeDir = { x: 0, y: 0 };
      this.hitStopMs = 0;
      this.flashCards = new Map();
      this.audio = new RiandettaAudio();
    }

    triggerImpact(dirX, dirY, mag = 10, hitStop = 45, cardId = null, flashColor = '#ffffff') {
      const len = Math.hypot(dirX, dirY) || 1;
      this.shakeDir = { x: dirX / len, y: dirY / len };
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.hitStopMs = Math.max(this.hitStopMs, hitStop);
      if (cardId) this.flashCards.set(cardId, { alpha: 0.9, color: flashColor });
    }

    spawnSparks(x, y, count, color, speedMin = 80, speedMax = 400, dirAngle = null, spread = Math.PI * 2) {
      const cap=this.particleCap||220;
      count=Math.min(cap-this.particles.length,Math.ceil(count*cap/220));
      for (let i = 0; i < count; i++) {
        const angle = dirAngle !== null ? dirAngle + rand(-spread / 2, spread / 2) : rand(0, Math.PI * 2);
        const sp = rand(speedMin, speedMax);
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * sp,
          vy: Math.sin(angle) * sp,
          life: rand(0.24, 0.72),
          maxLife: 0.72,
          size: rand(2.0, 5.6),
          color,
          drag: rand(0.9, 0.96),
          gravity: rand(70, 310)
        });
      }
    }

    play(hero, skill, opts = {}) {
      try {
      const h = (hero || '').toLowerCase();
      const s = (skill || 'b').toLowerCase();
      const sx = opts.fromX ?? 200;
      const sy = opts.fromY ?? 300;
      const tx = opts.toX ?? 500;
      const ty = opts.toY ?? 300;
      const targetId = opts.targetId || null;

      // 12 postaci zablokowanych: nie zmieniamy ich efektów/dźwięków (poza -50% głośności)
      if (LOCKED_HEROES.has(h)) {
        const voice={avogardo:760,azanellox:580,badshavir:98,barbra:315,aae:110,adamant:89,aio:470,andyro:880,aragr:340,arnvald:260,asciril:660,atomus:525}[h];
        if(voice<120)this.audio.voidDrone({freq:voice});
        else this.audio.steelRing({baseFreq:voice,gain:.14,dur:s==='b' ? .24:.56});
        this.audio.whoosh({startFreq:voice*2,endFreq:160,dur:.23});
        if(s!=='b')this.audio.thud({pitch:134,endPitch:38,gain:.42});
        if(s==='u')this.audio.thunder({dur:.6,gain:.32});
        if (h === 'avogardo') {
          if (s === 'b') { this.effects.push({ type: 'arc_slash', x: tx, y: ty, r: 88, start: -2.0, sweep: 3.6, t: 0, dur: 0.74, color: '#e0f2fe', targetId }); this.spawnSparks(tx, ty, 28, '#e0f2fe', 140, 400); }
          else if (s === 's') { this.effects.push({ type: 'blindfold_strike', sx, sy, tx, ty, t: 0, dur: 1.27, targetId }); }
          else { this.effects.push({ type: 'sword_storm', x: tx, y: ty, t: 0, dur: 1.78, targetId }); }
          return;
        }
        if (h === 'azanellox') {
          if (s === 'b') { this.effects.push({ type: 'arc_slash', x: tx, y: ty, r: 92, start: -1.35, sweep: 1.9, t: 0, dur: 0.62, color: '#fdba74', targetId }); this.spawnSparks(tx, ty, 22, '#fed7aa', 120, 360); }
          else if (s === 's') { this.effects.push({ type: 'sabre_dance_2', x: tx, y: ty, t: 0, dur: 1.36, targetId }); }
          else { this.effects.push({ type: 'machete_lightning', x: tx, y: ty, t: 0, dur: 1.4, targetId }); }
          return;
        }
        if (h === 'badshavir') {
          if (s === 'b') { this.effects.push({ type: 'orb', sx, sy, tx, ty, t: 0, dur: 0.81, color: '#c084fc', targetId }); }
          else if (s === 's') { this.effects.push({ type: 'plague_swirl', x: tx, y: ty, t: 0, dur: 1.63, color: '#c026d3', targetId }); }
          else { this.effects.push({ type: 'plague_swirl', x: tx, y: ty, t: 0, dur: 2.29, color: '#a855f7', targetId }); }
          return;
        }
        if (h === 'barbra') {
          if (s === 'b') { this.effects.push({ type: 'spear', sx, sy, tx, ty, t: 0, dur: 0.74, targetId }); }
          else if (s === 's') { this.effects.push({ type: 'snare', x: tx, y: ty, t: 0, dur: 1.36, targetId }); }
          else { this.effects.push({ type: 'thrust', sx, sy, tx, ty, t: 0, dur: 1.74, targetId }); }
          return;
        }
        if (h === 'atomus') {
          if (s === 'b') { this.effects.push({ type: 'arc_slash', x: tx, y: ty, r: 78, start: -1.1, sweep: 2.2, t: 0, dur: 0.74, color: '#facc15', targetId }); this.spawnSparks(tx, ty, 24, '#fde047', 120, 360); }
          else if (s === 's') { this.effects.push({ type: 'crown_aura', x: sx, y: sy, t: 0, dur: 1.78, color: '#facc15' }); this.spawnSparks(sx, sy - 70, 32, '#facc15', 70, 260); }
          else { this.effects.push({ type: 'hammer', x: tx, y: ty, t: 0, dur: 1.47, color: '#eab308', targetId }); }
          return;
        }
        if (h === 'adamant') {
          if (s === 'b') { this.effects.push({ type: 'orb', sx, sy, tx, ty, t: 0, dur: 0.78, color: '#d6d3d1', targetId }); }
          else if (s === 's') { this.effects.push({ type: 'boulder', x: sx, y: sy, t: 0, dur: 1.83, color: '#f59e0b' }); }
          else { this.effects.push({ type: 'quake', x: tx, y: ty, t: 0, dur: 1.94, color: '#fbbf24', targetId }); }
          return;
        }
        const [color,kind]={
          aae:['#c084fc','plague_swirl'],aio:['#9defff','lightning'],andyro:['#fb7185','sabre_dance_2'],
          aragr:['#ffaf70','quake'],arnvald:['#fdba74','hammer'],asciril:['#fb7185','blindfold_strike']
        }[h];
        this.effects.push({type:s==='b'?'arc_slash':kind,sx,sy,tx,ty,x:tx,y:ty,r:80,start:-1.2,sweep:2.2,t:0,dur:s==='b' ? .65:1.2,color,targetId});
        if(s==='u')this.spawnSparks(tx,ty,46,color);
        return;
      }

      const prof=HERO_BY_NAME[hero]||TROLL_RADI;
      const rule=prof[{b:'basic',s:'special',u:'ult'}[s]]||prof.basic;
      const weapon={syrius:'spear',gapison:'dart',sentinelus:'shield',dollut:'crossbow',stignex:'crossbow',oxygen:'wind',
        'oceanos ii':'water',holcus:'water',pervemal:'void'}[h];
      const sk={...rule,elem:weapon||(rule.burn?'fire':rule.poison?'poison':elements[h]?.['bsu'.indexOf(s)]||'heavy'),
        dot:rule.bleed||rule.poison||rule.burn, multi:rule.hits>1||rule.targets||rule.splash,
        is_ult:s==='u',is_spec:s==='s',ult_block:rule.ultBlock};
      const tier = prof.trait==='Pentamag' ? 'pentamag' : (prof.cost >= 6 ? 'high' : 'base');

      if(tier!=='pentamag')this._playSkillAudio(sk,tier,s);
      if(prof===TROLL_RADI&&s==='u')this.audio.ogreRoar({});

      // Koszt 9 (Pentamagi: Hector, Scorpio) — najbardziej epickie efekty
      if (tier === 'pentamag') {
        if (h === 'scorpio') { this.audio.scorpioSignature(s); }
        if (h === 'hector') { this.audio.hectorSignature(s);
          if (s === 'u') {
            this.effects.push({ type: 'hector_elemental_fireworks', x: tx, y: ty, sx, sy, t: 0, dur: 3.33, color: '#f4d284', targetId });
            const elemColors = ['#fb923c', '#38bdf8', '#4ade80', '#facc15', '#c084fc'];
            elemColors.forEach((col, i) => {
              const ang = (i / 5) * Math.PI * 2;
              this.spawnSparks(tx + Math.cos(ang) * 145, ty - 55 + Math.sin(ang) * 85, 34, col, 140, 560);
            });
            this.effects.push({ type: 'crown_aura', x: sx, y: sy, t: 0, dur: 1.86, color: '#f4d284' });
            this.spawnSparks(tx, ty, 78, '#f4d284', 150, 620);
          } else if (s === 's') {
            this.effects.push({ type: 'pentamag_aegis', x: sx, y: sy, t: 0, dur: 1.94, color: '#60a5fa' });
            this.spawnSparks(sx, sy, 48, '#fde047', 90, 360);
          } else {
            this.effects.push({ type: 'arc_slash', x: tx, y: ty, r: 112, start: -1.6, sweep: 3.2, t: 0, dur: 0.96, color: '#f4d284', targetId });
            this.spawnSparks(tx, ty, 36, '#fde047', 130, 460);
          }
        } else {
          if (s === 'u') {
            this.effects.push({ type: 'scorpio_pentagram_eclipse', x: tx, y: ty, sx, sy, t: 0, dur: 3.26, color: '#c084fc', targetId });
            this.effects.push({type:'identity_motion',style:'dragon',x:tx,y:ty,sx,sy,t:0,dur:1.55,color:'#ff693e'});
            this.spawnSparks(tx, ty, 96, '#d8b4fe', 120, 540);
            this.effects.push({ type: 'plague_swirl', x: tx, y: ty, t: 0, dur: 2.17, color: '#a855f7', targetId });
            this.spawnSparks(tx, ty, 84, '#e9d5ff', 170, 640);
          } else if (s === 's') {
            this.effects.push({ type: 'eclipse_wave', x: tx, y: ty, t: 0, dur: 2.09, color: '#a855f7', targetId });
            this.spawnSparks(tx, ty, 52, '#c084fc', 130, 500);
          } else {
            this.effects.push({ type: 'orb', sx, sy, tx, ty, t: 0, dur: 0.96, color: '#b47cff', targetId });
            this.spawnSparks(tx, ty, 34, '#c084fc', 120, 440);
          }
        }
        return;
      }

      // Koszt 6–7: wyraźnie bogatsze efekty niż koszt 2–5
      const scale = tier === 'high' ? 1.48 : 1.0;
      const durBase = tier === 'high' ? 1.28 : 1.0;
      const color = this._elemColor(sk.elem, tier);
      if(weapon){
        this.effects.push({type:'identity_motion',style:weapon,x:tx,y:ty,sx,sy,t:0,dur:s==='b'?.43:s==='s'?.72:1.32,
          color:({spear:'#f4d284',dart:'#95e5c4',shield:'#a3cbea',crossbow:'#d7b797',wind:'#b9e8ff',water:'#549ce0',void:'#bc90e2'})[weapon]});
      }

      if (sk.heal && !sk.aoe) {
        this.effects.push({ type: 'heal_ring', x: sx, y: sy, r: 80 * scale, t: 0, dur: 1.47 * durBase, color: '#4ade80' });
        this.spawnSparks(sx, sy, tier === 'high' ? 38 : 16, '#86efac', 70, 260);
      }
      if (sk.shield) {
        this.effects.push({ type: 'shield_aura', x: sx, y: sy, r: 78 * scale, t: 0, dur: 1.52 * durBase, color: '#60a5fa' });
        if (tier === 'high') this.effects.push({ type: 'crown_aura', x: sx, y: sy, t: 0, dur: 1.71, color: '#fde047' });
      }
      if(!sk.mult&&(sk.heal||sk.shield))return;
      if (sk.aoe) {
        this.effects.push({ type: 'aoe_wave', x: tx, y: ty, r: 185 * scale, t: 0, dur: 1.86 * durBase, color, targetId });
        if (tier === 'high') this.effects.push({ type: 'lightning', sx, sy, tx, ty, t: 0, dur: 1.47, color: '#fef08a', targetId });
        this.spawnSparks(tx, ty, tier === 'high' ? 62 : 26, color, 140, 520);
      } else if (['arrow','spear','dart','crossbow'].includes(sk.elem)) {
        this.effects.push({ type: 'spear', sx, sy, tx, ty, t: 0, dur: 0.74 * durBase, color, targetId });
        if (sk.multi || tier === 'high') this.effects.push({ type: 'spear', sx: sx - 20, sy: sy + 14, tx, ty, t: 0, dur: 1.05 * durBase, color: '#fef08a', targetId });
      } else if (sk.elem === 'void' || sk.elem === 'poison') {
        this.effects.push({ type: 'orb', sx, sy, tx, ty, t: 0, dur: 0.84 * durBase, color, targetId });
        if (sk.curse || sk.dot || tier === 'high') this.effects.push({ type: 'plague_swirl', x: tx, y: ty, t: 0, dur: 1.63 * durBase, color, targetId });
      } else if (sk.elem === 'heavy') {
        this.effects.push({ type: 'hammer', x: tx, y: ty, t: 0, dur: 1.27 * durBase, color, targetId });
        if (tier === 'high') this.effects.push({ type: 'quake', x: tx, y: ty, t: 0, dur: 1.78 * durBase, color: '#fbbf24', targetId });
      } else {
        this.effects.push({ type: 'arc_slash', x: tx, y: ty, r: 88 * scale, start: -1.3, sweep: 2.4, t: 0, dur: 0.78 * durBase, color, targetId });
        if (sk.multi || tier === 'high') {
          this.effects.push({ type: 'arc_slash', x: tx + 18, y: ty - 14, r: 108 * scale, start: 0.2, sweep: 2.4, t: 0, dur: 1.12 * durBase, color: '#fef08a', targetId });
        }
      }

      if (sk.is_ult) {
        this.effects.push({ type: 'lightning', sx, sy, tx, ty, t: 0, dur: 1.4 * durBase, color, targetId });
        if (tier === 'high') this.effects.push({ type: 'aoe_wave', x: tx, y: ty, r: 150, t: 0, dur: 1.71, color: '#f4d284', targetId });
      }
      if (opts.blocked) this.effects.push({ type: 'seal_ring', x: tx, y: ty, t: 0, dur: 1.47, color: '#c084fc' });
      } catch (error) { console.warn("Oprawa",error); }
    }

    _elemColor(elem, tier) {
      if (tier === 'high') {
        const map = { fire: '#fb923c', poison: '#4ade80', bleed: '#fb7185', arrow: '#34d399', heavy: '#fbbf24', void: '#c084fc', holy: '#fde047', shield: '#7dd3fc', crown: '#facc15', blade: '#38bdf8', slash: '#f4d284' };
        return map[elem] || '#f4d284';
      }
      const map = { fire: '#f97316', poison: '#22c55e', bleed: '#ef4444', arrow: '#10b981', heavy: '#d97706', void: '#a855f7', holy: '#facc15', shield: '#38bdf8', crown: '#eab308', blade: '#0ea5e9', slash: '#f87171' };
      return map[elem] || '#e2e8f0';
    }

    _playSkillAudio(sk, tier, s) {
      const a = this.audio;
      const mult = tier === 'pentamag' ? 1.35 : (tier === 'high' ? 1.15 : 0.95);
      if (sk.heal) a.chime({ baseFreq: 587, dur: 1.01, gain: 0.2 * mult });
      if (sk.shield) a.shieldHum({ freq: 185, dur: 0.93, gain: 0.28 * mult });
      if (sk.elem === 'fire' || sk.aoe) a.thunder({ dur: (s === 'u' ? 0.78 : 0.45), gain: 0.48 * mult, delay: 0.06 });
      if (sk.elem === 'void' || sk.curse) a.voidDrone({ freq: tier === 'pentamag' ? 62 : 96, dur: 1.32, gain: 0.32 * mult });
      if (sk.elem === 'heavy' || sk.stun) a.thud({ pitch: 135, endPitch: 30, dur: 0.56, gain: 0.58 * mult });
      if (sk.elem === 'arrow') a.whoosh({ startFreq: 2500, endFreq: 480, dur: 0.25, gain: 0.36 * mult, q: 4.8 });
      if (sk.elem === 'blade' || sk.elem === 'slash' || sk.elem === 'bleed') {
        a.whoosh({ startFreq: 1700, endFreq: 300, dur: 0.26, gain: 0.35 * mult });
        a.steelRing({ baseFreq: 1480, dur: 0.31, gain: 0.12 * mult, delay: 0.05 });
      }
      if (sk.is_ult) a.steelRing({ baseFreq: 1760, dur: 0.7, gain: 0.16 * mult, delay: 0.12 });
    }

    update(dt) {
      if (this.hitStopMs > 0) {
        this.hitStopMs = Math.max(0, this.hitStopMs - dt * 1000);
        return;
      }
      this.shakeMag *= Math.pow(0.02, dt);
      if (this.shakeMag < 0.25) this.shakeMag = 0;

      for (const [id, fl] of this.flashCards.entries()) {
        fl.alpha -= dt * 3.5;
        if (fl.alpha <= 0) this.flashCards.delete(id);
      }

      if (this.particles.length > 500) this.particles.splice(0, this.particles.length - 500);
      if (this.effects.length > 140) this.effects.splice(0, this.effects.length - 140);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        const step=dt*(p.tempo??1);
        p.life -= step;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
        p.vx *= Math.pow(p.drag,step*60);
        p.vy = p.vy * Math.pow(p.drag,step*60) + p.gravity * step;
        p.x += p.vx * step;
        p.y += p.vy * step;
      }

      for (let i = this.effects.length - 1; i >= 0; i--) {
        const e = this.effects[i];
        const prevT = e.t;
        e.t += dt;
        const hitAt = (ts) => prevT < ts && e.t >= ts;
        if (hitAt(0.35 * e.dur) && e.primary) {
          const heavy = /pentamag|eclipse|quake|sword_storm|machete_lightning/.test(e.type);
          this.triggerImpact(1, -0.2, heavy ? 5 : 2, 0, e.targetId, e.color || '#ffffff');
          this.spawnSparks(e.tx ?? e.x, e.ty ?? e.y, heavy ? 42 : 18, e.color || '#fde047', 120, 480);
        }
        if (e.t >= e.dur) this.effects.splice(i, 1);
      }
    }

    draw(ctx) {
      ctx.save();
      // Impacts are localized on the victim, keeping the camera stable.
      ctx.globalCompositeOperation = 'lighter';

      for (const e of this.effects) {
        const p = clamp(e.t / e.dur, 0, 1);
        const alpha = 1 - Math.pow(p, 2.0);
        const color = e.color || '#fde047';

        if(e.type==='combat_cue'){
          drawCombatCue(ctx,e,p);
        } else if(e.type==='identity_motion'){
          drawIdentityEffect(ctx,e,p);
        } else if (e.type === 'arc_slash') {
          this._drawArcSlash(ctx, e.x, e.y, e.r || 80, (e.start || -1.2) + p * 0.4, e.sweep || 2.2, alpha, color);
        } else if (e.type === 'orb') {
          const x = e.sx + (e.tx - e.sx) * p;
          const y = e.sy + (e.ty - e.sy) * p - Math.sin(p * Math.PI) * 34;
          const grad = ctx.createRadialGradient(x, y, 2, x, y, 32);
          grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.5, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad; ctx.globalAlpha = alpha;
          ctx.beginPath(); ctx.arc(x, y, 32, 0, Math.PI * 2); ctx.fill();
        } else if (e.type === 'spear' || e.type === 'thrust') {
          const x = e.sx + (e.tx - e.sx) * p;
          const y = e.sy + (e.ty - e.sy) * p;
          const ang = Math.atan2(e.ty - e.sy, e.tx - e.sx);
          ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
          ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = e.type === 'thrust' ? 9 : 5;
          ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(36, 0); ctx.stroke(); ctx.restore();
        } else if (e.type === 'hammer') {
          const y = (e.y - 190) + Math.min(1, p * 1.45) * 190;
          ctx.fillStyle = color; ctx.globalAlpha = alpha;
          ctx.fillRect(e.x - 42, y - 24, 84, 36);
          ctx.fillRect(e.x - 9, y + 12, 18, 54);
        } else if (e.type === 'crown_aura') {
          const cy = e.y - 92;
          ctx.strokeStyle = color; ctx.fillStyle = color; ctx.globalAlpha = alpha * 0.85; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(e.x - 46, cy + 20); ctx.lineTo(e.x - 54, cy - 20); ctx.lineTo(e.x - 20, cy);
          ctx.lineTo(e.x, cy - 34); ctx.lineTo(e.x + 20, cy); ctx.lineTo(e.x + 54, cy - 20); ctx.lineTo(e.x + 46, cy + 20);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (e.type === 'boulder' || e.type === 'quake') {
          const r = 54 + Math.sin(p * Math.PI) * 24;
          ctx.fillStyle = 'rgba(120,113,108,0.85)'; ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(e.x, e.y - (e.type === 'quake' ? 0 : 75), r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (e.type === 'heal_ring' || e.type === 'shield_aura' || e.type === 'seal_ring') {
          ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(e.x, e.y, (e.r || 70) * (0.4 + p * 0.8), 0, Math.PI * 2); ctx.stroke();
        } else if (e.type === 'aoe_wave' || e.type === 'eclipse_wave') {
          const grad = ctx.createRadialGradient(e.x, e.y, 10, e.x, e.y, 40 + p * 185);
          grad.addColorStop(0, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad; ctx.globalAlpha = alpha * 0.68;
          ctx.beginPath(); ctx.arc(e.x, e.y, 40 + p * 185, 0, Math.PI * 2); ctx.fill();
        } else if (e.type === 'scorpio_pentagram_eclipse') {
          const outer = Math.min(154,innerWidth*.39);
          const darkGrad = ctx.createRadialGradient(e.x, e.y, 12, e.x, e.y, outer);
          darkGrad.addColorStop(0, `rgba(9, 5, 18, ${alpha * 0.92})`);
          darkGrad.addColorStop(0.55, `rgba(59, 7, 100, ${alpha * 0.62})`);
          darkGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = darkGrad;
          ctx.beginPath(); ctx.arc(e.x, e.y, outer, 0, Math.PI * 2); ctx.fill();

          const r = Math.min(innerWidth*.26,55 + Math.min(1, p * 1.35) * 110);
          this._drawPentagram(ctx, e.x, e.y, r, p * 1.85, alpha * 0.96, '#d8b4fe', true);
          this._drawPentagram(ctx, e.x, e.y, r * 0.56, -p * 2.6, alpha * 0.78, '#a855f7', false);
          for (let k = 0; k < 3; k++) {
            const ang = -Math.PI / 2 + (k * Math.PI * 2) / 5 + p * 1.85;
            this._drawLightningBolt(ctx, e.x + Math.cos(ang) * (r * 0.88), e.y + Math.sin(ang) * (r * 0.88), e.x, e.y - outer*.62, alpha * 0.7, '#c084fc');
          }
        } else if (e.type === 'hector_elemental_fireworks') {
          const elements = [
            { col: '#fb923c', dx: -155, dy: -85,  start: 0.04 },
            { col: '#38bdf8', dx: 155,  dy: -80,  start: 0.16 },
            { col: '#facc15', dx: -115, dy: 55,   start: 0.28 },
            { col: '#4ade80', dx: 120,  dy: 50,   start: 0.40 },
            { col: '#c084fc', dx: 0,    dy: -125, start: 0.52 }
          ];
          elements.forEach((el) => {
            const lp = clamp((p - el.start) / 0.46, 0, 1);
            if (lp > 0 && lp < 1) {
              const bx = e.x + el.dx * Math.min(1,innerWidth/700);
              const by = e.y + el.dy;
              if (lp < 0.35) {
                const t = lp / 0.35;
                ctx.strokeStyle = el.col; ctx.globalAlpha = 1 - t * 0.4; ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(e.sx, e.sy);
                ctx.lineTo(e.sx + (bx - e.sx) * t, e.sy + (by - e.sy) * t);
                ctx.stroke();
              } else {
                const bp = (lp - 0.35) / 0.65;
                this._drawFireworkBurst(ctx, bx, by, 138, bp, 1 - Math.pow(bp, 1.8), el.col, 22);
              }
            }
          });
          if (p > 0.48) {
            const fp = (p - 0.48) / 0.52;
            this._drawFireworkBurst(ctx, e.x, e.y - 25, 235, fp, 1 - Math.pow(fp, 1.5), '#fef08a', 34);
            this._drawFireworkBurst(ctx, e.x, e.y - 25, 155, clamp(fp * 1.2, 0, 1), (1 - fp) * 0.9, '#38bdf8', 20);
          }
        } else if (e.type === 'pentamag_convergence' || e.type === 'eclipse_cataclysm') {
          const rad = 45 + p * 240;
          const grad = ctx.createRadialGradient(e.x, e.y, 10, e.x, e.y, rad);
          grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad; ctx.globalAlpha = alpha * 0.82;
          ctx.beginPath(); ctx.arc(e.x, e.y, rad, 0, Math.PI * 2); ctx.fill();
          for (let k = 0; k < 5; k++) {
            const ang = (k / 5) * Math.PI * 2 + p * 2.4;
            this._drawLightningBolt(ctx, e.x + Math.cos(ang) * 230, e.y + Math.sin(ang) * 230, e.x, e.y, alpha, color);
          }
        } else if (e.type === 'pentamag_aegis') {
          for (let k = 0; k < 3; k++) {
            ctx.strokeStyle = k === 0 ? '#f4d284' : '#60a5fa';
            ctx.globalAlpha = alpha * 0.88; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.arc(e.x, e.y, 50 + k * 26 + Math.sin(p * Math.PI) * 14, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (e.type === 'blindfold_strike') {
          ctx.fillStyle = `rgba(9,9,11,${alpha * 0.9})`;
          ctx.fillRect(e.tx - 125, e.ty - 20, 250, 40);
          this._drawArcSlash(ctx, e.tx, e.ty, 114, -0.6, 2.5, alpha, '#d8b4fe');
        } else if (e.type === 'sword_storm') {
          for (let i = 0; i < 8; i++) {
            const lp = clamp((p - i * 0.09) / 0.3, 0, 1);
            if (lp > 0 && lp < 1) this._drawArcSlash(ctx, e.x + rand(-28, 28), e.y + rand(-28, 28), 112, i * 0.8, 1.9, 1 - lp, i === 7 ? '#fde047' : '#f8fafc');
          }
        } else if (e.type === 'sabre_dance_2') {
          this._drawArcSlash(ctx, e.x - 20, e.y - 12, 90, -2.3, 2.0, alpha, '#fde047');
          this._drawArcSlash(ctx, e.x + 20, e.y + 14, 108, 0.3, 2.4, alpha, '#fb923c');
        } else if (e.type === 'machete_lightning' || e.type === 'lightning') {
          this._drawLightningBolt(ctx, e.sx ?? e.x, (e.ty ?? e.y) - 320, e.tx ?? e.x, e.ty ?? e.y, alpha, color);
        } else if (e.type === 'plague_swirl') {
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2 + p * 5.5;
            const r = 32 + Math.sin(p * Math.PI * 2.5 + i) * 56;
            ctx.fillStyle = color; ctx.globalAlpha = alpha * 0.82;
            ctx.beginPath(); ctx.arc(e.x + Math.cos(ang) * r, e.y + Math.sin(ang) * r * 0.72, 12, 0, Math.PI * 2); ctx.fill();
          }
        } else if (e.type === 'snare') {
          const r = 84 * (1 - Math.min(0.68, p * 0.9));
          ctx.strokeStyle = '#e5e7eb'; ctx.globalAlpha = alpha; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * 0.46, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (e.type === 'stun_stars') {
          for (let i = 0; i < 4; i++) {
            const ang = p * Math.PI * 3 + i * Math.PI * 0.5;
            ctx.fillStyle = color; ctx.globalAlpha = alpha;
            ctx.beginPath(); ctx.arc(e.x + Math.cos(ang) * 44, e.y - 48 + Math.sin(ang) * 14, 6, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      for (const pt of this.particles) {
        ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    _drawPentagram(ctx,x,y,r,angle,alpha,color,outer){
      ctx.save();
      ctx.translate(x,y);ctx.rotate(angle-Math.PI/2);
      ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=outer?2.4:1.6;
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(r,0);
      for(let i=1;i<=5;i++)ctx.lineTo(r*Math.cos(i*4*Math.PI/5),r*Math.sin(i*4*Math.PI/5));
      ctx.stroke();
      for(let i=0;i<5;i++){
        ctx.rotate(Math.PI*2/5);
        ctx.beginPath();ctx.moveTo(r-4,0);ctx.lineTo(r+7,0);ctx.stroke();
      }
      ctx.restore();
    }

    _drawFireworkBurst(ctx,x,y,r,p,alpha,color,count){
      ctx.save();ctx.translate(x,y);ctx.strokeStyle=color;ctx.lineCap='round';
      ctx.globalAlpha=alpha*.85;ctx.lineWidth=2.2*(1-p)+.7;
      const progress=1-(1-p)**2;
      ctx.beginPath();
      for(let i=0;i<count;i++){
        const angle=i*2*Math.PI/count,dist=progress*r*(.78+.22*Math.sin(13*i));
        const dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist;
        ctx.moveTo(dx*.65,dy*.65+16*p*p);ctx.lineTo(dx,dy+32*p*p);
      }
      ctx.stroke();ctx.restore();
    }

    _drawArcSlash(ctx, x, y, r, startAngle, sweep, alpha, color) {
      if (alpha <= 0) return;
      ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color;
      ctx.lineWidth = 10 * alpha + 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, r, startAngle, startAngle + sweep); ctx.stroke(); ctx.restore();
    }

    _drawLightningBolt(ctx, x1, y1, x2, y2, alpha, color) {
      if (alpha <= 0) return;
      ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color;
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      const steps = 8;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        ctx.lineTo(x1 + (x2 - x1) * t + rand(-32, 32), y1 + (y2 - y1) * t);
      }
      ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    }
  }

  window.RiandettaVFX = new RiandettaVFX();
})();
