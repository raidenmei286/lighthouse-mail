// The Last Lighthouse Mail — generated WebAudio sounds. No audio files:
// every effect is synthesised here so the game plays offline from its files.
window.LLM = window.LLM || {};

LLM.audio = (function () {
  let ctx = null;
  let master = null;
  let muted = false;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.45;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, delay, dur, type, vol, slideTo) {
    const c = ac();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(delay, dur, filterFreq, vol, type) {
    const c = ac();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = type || 'lowpass';
    f.frequency.value = filterFreq;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0);
  }

  return {
    unlock: function () { ac(); },
    click: function () { tone(660, 0, 0.06, 'triangle', 0.12); },
    step: function () { noise(0, 0.05, 500, 0.05); },
    cry: function () { // Post the gull: two descending squawks
      tone(1250, 0, 0.22, 'sawtooth', 0.10, 640);
      tone(1180, 0.26, 0.28, 'sawtooth', 0.09, 520);
    },
    bell: function () { // the fog bell: struck metal partials
      tone(392, 0, 1.4, 'sine', 0.30);
      tone(587, 0, 1.0, 'sine', 0.16);
      tone(988, 0, 0.6, 'sine', 0.08);
      tone(392, 0.02, 1.2, 'triangle', 0.10);
    },
    splash: function () {
      noise(0, 0.35, 900, 0.22);
      tone(300, 0.02, 0.18, 'sine', 0.08, 90);
    },
    chime: function () { // something found / a lock turning
      tone(880, 0, 0.35, 'sine', 0.16);
      tone(1318, 0.09, 0.5, 'sine', 0.14);
    },
    thunk: function () { tone(140, 0, 0.16, 'sine', 0.30, 70); noise(0, 0.08, 300, 0.15); },
    pour: function () {
      for (let i = 0; i < 6; i++) tone(220 + Math.random() * 160, i * 0.13, 0.11, 'sine', 0.10, 160);
      noise(0, 0.8, 700, 0.05);
    },
    matchStrike: function () {
      noise(0, 0.14, 2600, 0.25, 'highpass');
      tone(196, 0.16, 0.5, 'sine', 0.10);
      tone(784, 0.18, 0.7, 'sine', 0.07);
    },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; }
  };
})();
