const PHRYGIAN_BELLS = [
  293.66, 0, 311.13, 0, 293.66, 0, 220.00, 0,
  233.08, 0, 220.00, 0, 174.61, 0, 155.56, 0,
  146.83, 0, 0, 220.00, 233.08, 0, 293.66, 0,
  261.63, 0, 233.08, 0, 220.00, 0, 146.83, 0
];
const CHOIR_CHORDS = [
  [146.83, 174.61, 220.00], // Dm
  [116.54, 146.83, 174.61], // Bb
  [130.81, 155.56, 196.00], // Cm (dark shift)
  [110.00, 138.59, 164.81]  // A (tension)
];

function playDeepWarDrum(now, accent) {
  const osc = musicVoice();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(accent ? 88 : 68, now);
  osc.frequency.exponentialRampToValueAtTime(26, now + 0.55);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(accent ? 0.19 : 0.11, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.65);
  osc.connect(gain); gain.connect(musicBus);
  osc.start(now); osc.stop(now + 0.7);
}

function playDarkChoirPad(now, freqs) {
  freqs.forEach(f => {
    [-3, 3].forEach(detune => {
      const osc = musicVoice();
      const filt = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime(detune, now);
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(240, now);
      filt.frequency.linearRampToValueAtTime(520, now + 2.2);
      filt.frequency.linearRampToValueAtTime(210, now + 4.8);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 1.4);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + 5.0);
      osc.connect(filt); filt.connect(gain); gain.connect(musicBus);
      osc.start(now); osc.stop(now + 5.1);
    });
  });
}

function playEchoBell(now, freq) {
  [0, 0.38, 0.76].forEach((delay, i) => {
    const osc = musicVoice();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + delay);
    const vol = 0.042 / (i + 1.2);
    gain.gain.setValueAtTime(0.0005, now + delay);
    gain.gain.linearRampToValueAtTime(vol, now + delay + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + delay + 1.8);
    osc.connect(gain); gain.connect(musicBus);
    osc.start(now + delay); osc.stop(now + delay + 1.9);
  });
}

let musicMode = "menu"; // "menu" | "battle"

// Złożona, wielowarstwowa i stonowana (cichsza) muzyka bitewna w kampaniach (64-krokowa, 5 warstw)
const BATTLE_CHORDS = [
  [146.83, 220.00, 261.63, 329.63], // Dm9
  [116.54, 174.61, 220.00, 293.66], // Bbmaj7
  [130.81, 196.00, 246.94, 293.66], // C9sus
  [110.00, 164.81, 220.00, 261.63], // Am7
  [146.83, 220.00, 293.66, 349.23], // Dm
  [98.00,  146.83, 196.00, 233.08], // Gm7
  [116.54, 174.61, 233.08, 293.66], // Bb
  [110.00, 164.81, 207.65, 246.94]  // A7b9 (mistyczne napięcie)
];
const BATTLE_MELODY = [
  587.33, 0, 523.25, 440.00, 0, 493.88, 523.25, 0,
  440.00, 0, 392.00, 349.23, 0, 392.00, 440.00, 0,
  523.25, 0, 587.33, 659.25, 0, 587.33, 523.25, 0,
  440.00, 0, 392.00, 329.63, 0, 0, 440.00, 0,
  587.33, 0, 659.25, 698.46, 0, 659.25, 587.33, 0,
  523.25, 0, 466.16, 440.00, 0, 392.00, 349.23, 0,
  440.00, 0, 466.16, 523.25, 0, 466.16, 440.00, 0,
  415.30, 0, 329.63, 392.00, 440.00, 0, 293.66, 0
];

function playSoftStrings(now, freqs) {
  freqs.forEach((f, idx) => {
    const osc = musicVoice();
    const filt = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = idx === 0 ? "triangle" : "sawtooth";
    osc.frequency.setValueAtTime(f, now);
    osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, now);
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(320, now);
    filt.frequency.linearRampToValueAtTime(680, now + 2.2);
    filt.frequency.linearRampToValueAtTime(280, now + 4.4);
    gain.gain.setValueAtTime(0.0003, now);
    gain.gain.linearRampToValueAtTime(0.0095 / (1 + idx * 0.2), now + 1.1);
    gain.gain.exponentialRampToValueAtTime(0.0003, now + 4.5);
    osc.connect(filt); filt.connect(gain); gain.connect(musicBus);
    osc.start(now); osc.stop(now + 4.6);
  });
}

function playHarpArp(now, chord) {
  // 4-nutowe, bardzo delikatne arpeggio harfy w obrębie jednego kroku
  const pattern = [chord[0] * 2, chord[1] * 2, chord[2] * 2, chord[3] * 2];
  pattern.forEach((f, i) => {
    const t = now + i * 0.25;
    const osc = musicVoice();
    const filt = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(f, t);
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(1400, t);
    gain.gain.setValueAtTime(0.0002, t);
    gain.gain.linearRampToValueAtTime(0.011, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0002, t + 0.95);
    osc.connect(filt); filt.connect(gain); gain.connect(musicBus);
    osc.start(t); osc.stop(t + 1.0);
  });
}

function playMysticFlute(now, freq) {
  [0, 0.42].forEach((delay, i) => {
    const osc = musicVoice();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + delay);
    const vol = i === 0 ? 0.014 : 0.005;
    gain.gain.setValueAtTime(0.0002, now + delay);
    gain.gain.linearRampToValueAtTime(vol, now + delay + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0002, now + delay + 1.6);
    osc.connect(gain); gain.connect(musicBus);
    osc.start(now + delay); osc.stop(now + delay + 1.7);
  });
}

function playSoftTimpani(now, heavy) {
  const osc = musicVoice();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(heavy ? 76 : 62, now);
  osc.frequency.exponentialRampToValueAtTime(34, now + 0.42);
  gain.gain.setValueAtTime(0.0004, now);
  gain.gain.linearRampToValueAtTime(heavy ? 0.045 : 0.024, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.48);
  osc.connect(gain); gain.connect(musicBus);
  osc.start(now); osc.stop(now + 0.5);
}

function tickMusic() {
  if (!musicEnabled || !audioCtx || document.hidden || !mix.master || !mix.music || audioCtx.state!=='running') return;
  const now = audioCtx.currentTime;

  if (musicMode === "battle"||musicMode==="featured") {
    const step64 = musicStep % 64;
    const chord = BATTLE_CHORDS[Math.floor(step64 / 8) % BATTLE_CHORDS.length];

    // 1. Miękkie smyczki + głęboki bas co 4 kroki
    if (step64 % 4 === 0) {
      playSoftStrings(now, chord);
      const sub = musicVoice();
      const sg = audioCtx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(chord[0] / 2, now);
      sg.gain.setValueAtTime(0.0003, now);
      sg.gain.linearRampToValueAtTime(0.028, now + 0.9);
      sg.gain.exponentialRampToValueAtTime(0.0003, now + 4.3);
      sub.connect(sg); sg.connect(musicBus);
      sub.start(now); sub.stop(now + 4.4);
    }

    // 2. Złożone arpeggio harfy w co drugim kroku
    if (step64 % 2 === 0) playHarpArp(now, chord);

    // 3. Subtelne kotły akcentujące frazę
    if (step64 % 8 === 0) playSoftTimpani(now, true);
    else if (step64 % 8 === 5) playSoftTimpani(now, false);

    // 4. Kontrapunktująca, cicha linia fletu/głosu
    const mel = BATTLE_MELODY[step64];
    if (mel > 0) playMysticFlute(now, mel);

    musicStep++;
    return;
  }

  const step = musicStep % 32;
  // 1. Slow dark choir & cello pad every 4 steps (~4.4s)
  if (step % 4 === 0) {
    const chord = CHOIR_CHORDS[Math.floor(step / 4) % CHOIR_CHORDS.length];
    playDarkChoirPad(now, chord);
    // Sub-bass cello drone
    const sub = musicVoice();
    const sg = audioCtx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(chord[0] / 2, now);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.085, now + 0.8);
    sg.gain.exponentialRampToValueAtTime(0.0008, now + 4.4);
    sub.connect(sg); sg.connect(musicBus);
    sub.start(now); sub.stop(now + 4.5);
  }

  // 2. Distant heavy war drums
  if (step % 4 === 0) playDeepWarDrum(now, true);
  else if (step % 4 === 2) playDeepWarDrum(now, false);

  // 3. Haunting echoing bell/harp notes
  const bell = PHRYGIAN_BELLS[step];
  if (bell > 0) playEchoBell(now, bell);

  musicStep++;
}
