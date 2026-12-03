/* ============================================================
   Audio procedural — Web Audio API
   Toda la música y los efectos se generan en el navegador.
   No se descarga ningún archivo de sonido.
   ============================================================ */

(function (window) {
  'use strict';

  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var master = null;
  var musicBus = null;
  var sfxBus = null;
  var muted = false;
  var musicTimer = null;
  var musicIndex = 0;
  var resumeMusic = false;
  var beat = 0;
  var noiseBuffer = null;

  var MUSIC = [
    {
      name: 'Atrio / observación',
      root: 196.00, tempo: 560, scale: [0, 3, 5, 7, 10, 12],
      melody: [0, 2, 4, 2, 3, 1, 4, 2], bass: [0, 3, 4, 2],
      wave: 'triangle', bassWave: 'sine', vol: 0.026, bassVol: 0.03, accentEvery: 8
    },
    {
      name: 'Archivo de imaginación',
      root: 174.61, tempo: 640, scale: [0, 2, 3, 7, 8, 12],
      melody: [0, 3, 1, 4, 2, 5, 3, 1], bass: [0, 2, 3, 1],
      wave: 'sine', bassWave: 'sine', vol: 0.03, bassVol: 0.028, accentEvery: 8
    },
    {
      name: 'Cuaderno de Leonardo',
      root: 220.00, tempo: 500, scale: [0, 2, 4, 5, 7, 9, 12],
      melody: [0, 1, 3, 5, 4, 2, 3, 1], bass: [0, 4, 2, 3],
      wave: 'triangle', bassWave: 'triangle', vol: 0.024, bassVol: 0.026, accentEvery: 4
    },
    {
      name: 'Casa Wright',
      root: 246.94, tempo: 530, scale: [0, 2, 4, 7, 9, 12],
      melody: [0, 2, 3, 5, 4, 3, 1, 2], bass: [0, 3, 1, 4],
      wave: 'triangle', bassWave: 'sine', vol: 0.024, bassVol: 0.03, accentEvery: 8
    },
    {
      name: 'Vida diaria / mapas',
      root: 261.63, tempo: 430, scale: [0, 2, 4, 7, 9, 11, 12],
      melody: [0, 4, 2, 5, 1, 3, 2, 0], bass: [0, 2, 4, 3],
      wave: 'triangle', bassWave: 'triangle', vol: 0.023, bassVol: 0.026, accentEvery: 4
    },
    {
      name: 'El Guardián de los Mitos',
      root: 146.83, tempo: 660, scale: [0, 1, 3, 5, 7, 8, 11],
      melody: [0, 2, 1, 4, 3, 5, 2, 1], bass: [0, 1, 0, 5],
      wave: 'sine', bassWave: 'triangle', vol: 0.03, bassVol: 0.036, accentEvery: 8
    },
    {
      name: 'Vestíbulo del museo',
      root: 164.81, tempo: 680, scale: [0, 3, 5, 7, 10, 12],
      melody: [0, 2, 4, 1, 3, 2, 5, 3], bass: [0, 3, 2, 4],
      wave: 'sine', bassWave: 'sine', vol: 0.026, bassVol: 0.03, accentEvery: 8
    }
  ];

  function makeNoise() {
    if (!ctx || noiseBuffer) return;
    var length = Math.floor(ctx.sampleRate * 0.45);
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = noiseBuffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
  }

  function init() {
    if (ctx) return true;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.75;
      master.connect(ctx.destination);

      musicBus = ctx.createGain();
      musicBus.gain.value = 0.5;
      musicBus.connect(master);

      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.85;
      sfxBus.connect(master);

      makeNoise();
      return true;
    } catch (err) {
      ctx = null;
      return false;
    }
  }

  function ensure() {
    if (!init()) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx.state !== 'closed';
  }

  function tone(opts) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (opts.delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var dest = opts.bus === 'music' ? musicBus : sfxBus;

    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(30, opts.freq), t0);
    if (opts.to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.to), t0 + opts.dur);
    }

    var vol = opts.vol == null ? 0.12 : opts.vol;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t0 + opts.dur + 0.03);
  }

  function noise(opts) {
    if (!ctx || muted) return;
    makeNoise();
    if (!noiseBuffer) return;
    var t0 = ctx.currentTime + (opts.delay || 0);
    var src = ctx.createBufferSource();
    var gain = ctx.createGain();
    var filter = ctx.createBiquadFilter();

    src.buffer = noiseBuffer;
    filter.type = opts.filter || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 1200, t0);
    if (opts.to) filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.to), t0 + opts.dur);
    filter.Q.value = opts.q || 0.8;

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.vol == null ? 0.12 : opts.vol), t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    src.start(t0);
    src.stop(t0 + opts.dur + 0.03);
  }

  function scheduleMusic() {
    if (!ctx || muted) return;
    var cfg = MUSIC[musicIndex % MUSIC.length];
    var seq = cfg.melody;
    var note = seq[beat % seq.length];
    var octave = (beat % 16 >= 12) ? 12 : 0;
    var freq = cfg.root * Math.pow(2, (cfg.scale[note] + octave) / 12);
    var beatSeconds = cfg.tempo / 1000;

    tone({
      freq: freq,
      dur: beatSeconds * (cfg.wave === 'sine' ? 2.1 : 1.55),
      type: cfg.wave,
      vol: cfg.vol,
      bus: 'music'
    });

    if (beat % 4 === 0) {
      var bassNote = cfg.bass[(beat / 4) % cfg.bass.length];
      tone({
        freq: cfg.root / 2 * Math.pow(2, cfg.scale[bassNote] / 12),
        dur: beatSeconds * 3.1,
        type: cfg.bassWave,
        vol: cfg.bassVol,
        bus: 'music'
      });
    }

    if (beat % cfg.accentEvery === cfg.accentEvery - 2) {
      var high = cfg.root * 2 * Math.pow(2, cfg.scale[Math.min(4, cfg.scale.length - 1)] / 12);
      tone({ freq: high, dur: 0.5, type: 'sine', vol: 0.013, bus: 'music', delay: 0.1 });
    }

    // Pulso de sala: un tick apenas audible cada cuatro tiempos.
    if (beat % 4 === 2) {
      tone({ freq: cfg.root * 0.5, dur: 0.06, type: 'sine', vol: 0.008, bus: 'music' });
    }

    beat++;
  }

  function startMusic(index) {
    if (!ensure()) return;
    musicIndex = Number.isFinite(index) ? index : 0;
    beat = 0;
    if (musicTimer) window.clearInterval(musicTimer);
    if (muted) return;
    scheduleMusic();
    musicTimer = window.setInterval(scheduleMusic, MUSIC[musicIndex % MUSIC.length].tempo);
  }

  function stopMusic() {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  var MuseoAudio = {
    ensure: ensure,

    setMuted: function (value) {
      muted = !!value;
      if (!ctx) return;
      var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.linearRampToValueAtTime(muted ? 0.0001 : 0.75, t + 0.18);
      if (muted) stopMusic();
    },

    isMuted: function () { return muted; },

    startMusic: startMusic,
    stopMusic: stopMusic,

    suspend: function () {
      resumeMusic = !!musicTimer;
      stopMusic();
      if (ctx && ctx.state === 'running') ctx.suspend().catch(function () {});
    },

    resume: function () {
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      if (resumeMusic) startMusic(musicIndex);
      resumeMusic = false;
    },

    click: function () {
      if (!ensure()) return;
      tone({ freq: 620, to: 440, dur: 0.07, type: 'square', vol: 0.045 });
    },

    collect: function () {
      if (!ensure()) return;
      tone({ freq: 740, dur: 0.12, type: 'sine', vol: 0.11 });
      tone({ freq: 988, dur: 0.14, type: 'sine', vol: 0.09, delay: 0.07 });
      tone({ freq: 1318, dur: 0.18, type: 'triangle', vol: 0.06, delay: 0.13 });
    },

    golden: function () {
      if (!ensure()) return;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone({ freq: f, dur: 0.28, type: 'triangle', vol: 0.1, delay: i * 0.075 });
      });
      noise({ freq: 3200, to: 7000, dur: 0.3, vol: 0.025, filter: 'highpass' });
    },

    hurt: function () {
      if (!ensure()) return;
      tone({ freq: 220, to: 55, dur: 0.42, type: 'sawtooth', vol: 0.13 });
      tone({ freq: 160, to: 50, dur: 0.5, type: 'square', vol: 0.07, delay: 0.04 });
      noise({ freq: 500, to: 120, dur: 0.35, vol: 0.12, filter: 'lowpass' });
    },

    door: function () {
      if (!ensure()) return;
      noise({ freq: 240, to: 900, dur: 0.7, vol: 0.07, filter: 'bandpass', q: 2.5 });
      tone({ freq: 196, to: 294, dur: 0.55, type: 'triangle', vol: 0.07 });
      tone({ freq: 587.33, dur: 0.5, type: 'sine', vol: 0.055, delay: 0.34 });
      tone({ freq: 880, dur: 0.6, type: 'sine', vol: 0.045, delay: 0.43 });
    },

    stamp: function () {
      if (!ensure()) return;
      noise({ freq: 260, to: 90, dur: 0.16, vol: 0.2, filter: 'lowpass' });
      tone({ freq: 110, to: 70, dur: 0.18, type: 'sine', vol: 0.12 });
      tone({ freq: 660, dur: 0.22, type: 'triangle', vol: 0.05, delay: 0.16 });
    },

    bossHit: function () {
      if (!ensure()) return;
      tone({ freq: 90, to: 38, dur: 0.65, type: 'sawtooth', vol: 0.16 });
      noise({ freq: 700, to: 100, dur: 0.5, vol: 0.18, filter: 'lowpass' });
      tone({ freq: 1046.5, dur: 0.35, type: 'triangle', vol: 0.07, delay: 0.1 });
      tone({ freq: 1318.5, dur: 0.4, type: 'sine', vol: 0.05, delay: 0.22 });
    },

    power: function () {
      if (!ensure()) return;
      [392, 523.25, 659.25, 880].forEach(function (f, i) {
        tone({ freq: f, dur: 0.32, type: 'triangle', vol: 0.085, delay: i * 0.055 });
      });
      noise({ freq: 2600, to: 6800, dur: 0.35, vol: 0.03, filter: 'highpass' });
    },

    shield: function () {
      if (!ensure()) return;
      tone({ freq: 880, to: 440, dur: 0.3, type: 'sine', vol: 0.08 });
      tone({ freq: 1320, dur: 0.25, type: 'triangle', vol: 0.05, delay: 0.05 });
      noise({ freq: 1800, to: 600, dur: 0.3, vol: 0.06, filter: 'bandpass' });
    },

    ascii: function () {
      if (!ensure()) return;
      for (var i = 0; i < 8; i++) {
        tone({ freq: 900 + i * 140, dur: 0.045, type: 'square', vol: 0.018, delay: i * 0.035 });
      }
      noise({ freq: 1400, to: 4200, dur: 0.4, vol: 0.035, filter: 'bandpass', q: 3 });
    },

    quizFail: function () {
      if (!ensure()) return;
      tone({ freq: 330, to: 220, dur: 0.22, type: 'triangle', vol: 0.06 });
      tone({ freq: 220, to: 165, dur: 0.3, type: 'sine', vol: 0.05, delay: 0.12 });
    },

    victory: function () {
      if (!ensure()) return;
      var notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach(function (f, i) {
        tone({ freq: f, dur: i === notes.length - 1 ? 1.2 : 0.34, type: 'triangle', vol: 0.11, delay: i * 0.16 });
      });
      [261.63, 329.63, 392].forEach(function (f, i) {
        tone({ freq: f, dur: 1.4, type: 'sine', vol: 0.06, delay: 0.95 + i * 0.02 });
      });
      noise({ freq: 5000, to: 9000, dur: 0.8, vol: 0.03, filter: 'highpass', delay: 1.1 });
    },

    gameover: function () {
      if (!ensure()) return;
      [392, 349.23, 311.13, 261.63].forEach(function (f, i) {
        tone({ freq: f, dur: 0.45, type: 'triangle', vol: 0.08, delay: i * 0.17 });
      });
    },

    step: function () {
      if (!ensure()) return;
      tone({ freq: 120, dur: 0.035, type: 'sine', vol: 0.025 });
    }
  };

  window.MuseoAudio = MuseoAudio;
})(window);
