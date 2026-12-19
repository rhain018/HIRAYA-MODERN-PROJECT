/* HIRAYA v6 — Studio Ghibli Title Waltz + 5 Filipino Zone Soundscapes + Combat & Merienda SFX */
(function () {
  "use strict";
  var ctx = null;
  var enabled = true;
  var currentMode = "title"; // "title" | "play" | "off"
  var currentZone = "bedroom";
  var currentTimePhase = "dusk";
  var masterGain = null;
  var reverbSend = null;
  var noiseGain = null;
  var noiseFilter = null;

  var ghibliTimer = null;
  var ghibliStep = 0;
  var zoneTimer = null;
  var ambTimer = null;
  var zoneStepIdx = 0;

  function m2f(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  var GHIBLI_BARS = [
    { bass: 53, chord: [60, 64, 69], mel: [72, null, 74, 72, 69, null], bell: 84 },
    { bass: 52, chord: [60, 64, 67], mel: [67, null, null, 69, 72, null], bell: null },
    { bass: 50, chord: [57, 60, 65], mel: [74, null, 76, 74, 72, null], bell: 81 },
    { bass: 45, chord: [57, 60, 64], mel: [69, null, null, 67, 65, null], bell: null },
    { bass: 46, chord: [58, 62, 65], mel: [69, null, 72, 74, 72, null], bell: 86 },
    { bass: 45, chord: [57, 60, 65], mel: [69, null, null, 65, 67, null], bell: null },
    { bass: 43, chord: [58, 62, 65], mel: [67, null, 69, 70, 69, null], bell: 79 },
    { bass: 48, chord: [58, 60, 67], mel: [67, null, null, null, 65, 67], bell: null },
    { bass: 46, chord: [58, 62, 69], mel: [74, null, 77, 76, 74, null], bell: 86 },
    { bass: 48, chord: [60, 64, 67], mel: [72, null, null, 74, 76, null], bell: null },
    { bass: 45, chord: [57, 60, 64], mel: [76, null, 79, 76, 74, null], bell: 88 },
    { bass: 50, chord: [57, 62, 65], mel: [72, null, null, 69, 72, null], bell: null },
    { bass: 43, chord: [58, 62, 65], mel: [74, null, 72, 70, 69, null], bell: 82 },
    { bass: 48, chord: [60, 64, 70], mel: [67, null, 72, 70, 69, null], bell: null },
    { bass: 53, chord: [60, 64, 69], mel: [69, null, null, 65, 69, 72], bell: 84 },
    { bass: 53, chord: [60, 65, 69], mel: [72, null, null, null, null, null], bell: 89 }
  ];

  var ZONE_SCALES = {
    bedroom:        [329.63, 392.00, 440.00, 523.25, 659.25, 523.25, 440.00, 392.00],
    dapithapon:     [293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 440.00, 392.00],
    shop:           [349.23, 440.00, 523.25, 587.33, 659.25, 587.33, 523.25, 440.00],
    balete:         [246.94, 293.66, 369.99, 440.00, 493.88, 587.33, 440.00, 369.99],
    diwata_station: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63]
  };

  function ensure() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(function () {});
      }
      if (ctx && !masterGain) {
        initAudioGraph();
      }
    } catch (e) { return null; }
    return ctx;
  }

  function initAudioGraph() {
    try {
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.92;
      masterGain.connect(ctx.destination);

      reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.42;

      var d1 = ctx.createDelay(1.0);
      d1.delayTime.value = 0.27;
      var d2 = ctx.createDelay(1.0);
      d2.delayTime.value = 0.41;

      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1850;

      var fb = ctx.createGain();
      fb.gain.value = 0.34;

      reverbSend.connect(d1);
      d1.connect(lp);
      lp.connect(d2);
      d2.connect(fb);
      fb.connect(d1);
      lp.connect(masterGain);
      d2.connect(masterGain);

      var bufSize = ctx.sampleRate * 2;
      var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.32;
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "lowpass";
      noiseFilter.frequency.value = 180;

      noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.0001;

      src.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);
      src.start();
    } catch (e) {}
  }

  function updateAmbientBed() {
    if (!ctx || !noiseGain || !noiseFilter) return;
    try {
      var now = ctx.currentTime;
      if (!enabled || currentMode !== "play") {
        if (enabled && currentMode === "title") {
          noiseFilter.type = "bandpass";
          noiseFilter.frequency.setTargetAtTime(520, now, 0.4);
          noiseGain.gain.setTargetAtTime(0.0055, now, 0.45);
        } else {
          noiseGain.gain.setTargetAtTime(0.0001, now, 0.25);
        }
        return;
      }
      if (currentZone === "bedroom" || currentZone === "shop") {
        noiseFilter.type = "lowpass";
        noiseFilter.frequency.setTargetAtTime(160, now, 0.3);
        noiseGain.gain.setTargetAtTime(0.012, now, 0.35);
      } else if (currentZone === "dapithapon") {
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.setTargetAtTime(340, now, 0.3);
        noiseGain.gain.setTargetAtTime(0.009, now, 0.35);
      } else if (currentZone === "diwata_station") {
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.setTargetAtTime(480, now, 0.3);
        noiseGain.gain.setTargetAtTime(0.016, now, 0.35);
      } else {
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.setTargetAtTime(680, now, 0.3);
        noiseGain.gain.setTargetAtTime(0.017, now, 0.35);
      }
    } catch (e) {}
  }

  function playFeltPiano(midi, dur, vol) {
    if (!ctx || !masterGain) return;
    try {
      var now = ctx.currentTime;
      var freq = m2f(midi);
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = "triangle"; o2.type = "sine";
      o1.frequency.setValueAtTime(freq, now);
      o2.frequency.setValueAtTime(freq * 2, now);
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(Math.min(2800, freq * 4.5), now);
      lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), now + dur);
      var g1 = ctx.createGain(), g2 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, now);
      g1.gain.linearRampToValueAtTime(vol, now + 0.018);
      g1.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(vol * 0.22, now + 0.012);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.55);
      o1.connect(g1); o2.connect(g2);
      g1.connect(lp); g2.connect(lp);
      lp.connect(masterGain);
      if (reverbSend) lp.connect(reverbSend);
      o1.start(now); o2.start(now);
      o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
    } catch (e) {}
  }

  function playGhibliFlute(midi, dur, vol) {
    if (!ctx || !masterGain) return;
    try {
      var now = ctx.currentTime;
      var freq = m2f(midi);
      var osc = ctx.createOscillator(), breath = ctx.createOscillator();
      osc.type = "sine"; breath.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      breath.frequency.setValueAtTime(freq, now);
      var lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
      lfo.frequency.value = 5.1;
      lfoGain.gain.setValueAtTime(0.0, now);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.0055, now + Math.min(0.32, dur * 0.5));
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfoGain.connect(breath.frequency);
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 2100;
      var g = ctx.createGain(), gb = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.09);
      g.gain.setValueAtTime(vol * 0.88, now + Math.max(0.11, dur * 0.7));
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      gb.gain.setValueAtTime(0.0001, now);
      gb.gain.linearRampToValueAtTime(vol * 0.16, now + 0.08);
      gb.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g); breath.connect(gb);
      g.connect(lp); gb.connect(lp);
      lp.connect(masterGain);
      if (reverbSend) lp.connect(reverbSend);
      osc.start(now); breath.start(now); lfo.start(now);
      osc.stop(now + dur + 0.05); breath.stop(now + dur + 0.05); lfo.stop(now + dur + 0.05);
    } catch (e) {}
  }

  function playWarmStrings(midis, dur, vol) {
    if (!ctx || !masterGain) return;
    try {
      var now = ctx.currentTime;
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 880;
      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol, now + dur * 0.35);
      env.gain.linearRampToValueAtTime(vol * 0.78, now + dur * 0.75);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      lp.connect(env);
      env.connect(masterGain);
      if (reverbSend) env.connect(reverbSend);
      for (var i = 0; i < midis.length; i++) {
        var f = m2f(midis[i]);
        var s1 = ctx.createOscillator(), s2 = ctx.createOscillator();
        s1.type = "sawtooth"; s2.type = "triangle";
        s1.frequency.setValueAtTime(f * 0.9985, now);
        s2.frequency.setValueAtTime(f * 1.0018, now);
        var mix = ctx.createGain();
        mix.gain.value = 0.28 / midis.length;
        s1.connect(mix); s2.connect(mix);
        mix.connect(lp);
        s1.start(now); s2.start(now);
        s1.stop(now + dur + 0.06); s2.stop(now + dur + 0.06);
      }
    } catch (e) {}
  }

  function playCelesta(midi, dur, vol) {
    if (!ctx || !masterGain) return;
    try {
      var now = ctx.currentTime;
      var o = ctx.createOscillator();
      o.type = "sine"; o.frequency.setValueAtTime(m2f(midi), now);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g); g.connect(masterGain);
      if (reverbSend) g.connect(reverbSend);
      o.start(now); o.stop(now + dur + 0.05);
    } catch (e) {}
  }

  function startGhibliLoop() {
    if (ghibliTimer) return;
    ghibliTimer = setInterval(function () {
      if (!enabled || document.hidden || currentMode !== "title") return;
      if (!ctx || ctx.state !== "running") return;
      var barIdx = Math.floor(ghibliStep / 6) % GHIBLI_BARS.length;
      var slot = ghibliStep % 6;
      var bar = GHIBLI_BARS[barIdx];
      ghibliStep++;

      if (slot === 0) {
        playFeltPiano(bar.bass, 1.55, 0.062);
        playWarmStrings([bar.bass + 12, bar.chord[0], bar.chord[2]], 1.85, 0.042);
      } else if (slot === 1) {
        playFeltPiano(bar.chord[0], 0.95, 0.036);
      } else if (slot === 2) {
        playFeltPiano(bar.chord[1], 0.95, 0.040);
      } else if (slot === 3) {
        playFeltPiano(bar.chord[2], 0.9, 0.036);
      } else if (slot === 4) {
        playFeltPiano(bar.chord[1], 0.85, 0.032);
      } else if (slot === 5) {
        playFeltPiano(bar.chord[0] + 12, 0.75, 0.026);
      }

      var mNote = bar.mel[slot];
      if (mNote !== null && typeof mNote === "number") {
        var hold = 1;
        for (var k = slot + 1; k < 6; k++) {
          if (bar.mel[k] === null) hold++;
          else break;
        }
        playGhibliFlute(mNote, hold * 0.31 + 0.14, 0.046);
      }
      if (slot === 0 && bar.bell) {
        playCelesta(bar.bell, 1.4, 0.016);
      }
    }, 295);
  }

  function startZoneLoop() {
    if (zoneTimer) return;
    zoneTimer = setInterval(function () {
      if (!enabled || document.hidden || currentMode !== "play") return;
      if (!ctx || ctx.state !== "running") return;
      var scale = ZONE_SCALES[currentZone] || ZONE_SCALES.dapithapon;
      var f = scale[zoneStepIdx % scale.length];
      zoneStepIdx++;
      if (currentZone === "bedroom") {
        if (Math.random() < 0.72) {
          tone(f, 0.52, "triangle", 0.018);
          if (zoneStepIdx % 4 === 0) tone(f * 0.5, 0.75, "sine", 0.015);
        }
      } else if (currentZone === "shop") {
        // Warm cozy sari-sari plucked guitar/marimba motif
        tone(f, 0.36, "triangle", 0.02);
        if (zoneStepIdx % 2 === 0) tone(f * 0.5, 0.5, "sine", 0.016);
      } else if (currentZone === "dapithapon") {
        if (Math.random() < 0.75) {
          tone(f, 0.76, "sine", 0.018);
          if (zoneStepIdx % 4 === 0) tone(f * 0.5, 0.95, "triangle", 0.015);
        }
      } else if (currentZone === "diwata_station") {
        // Chapter 2 mysterious rhythmic spirit pulse + crystalline arpeggio
        tone(f * 0.5, 0.65, "triangle", 0.022);
        if (zoneStepIdx % 2 === 0) tone(f * 2, 0.55, "sine", 0.015);
        if (zoneStepIdx % 4 === 1) tone(f * 1.5, 0.45, "sine", 0.014);
      } else {
        if (Math.random() < 0.68) {
          tone(f * 2, 0.88, "sine", 0.012);
          if (zoneStepIdx % 3 === 0) tone(f, 1.1, "triangle", 0.014);
        }
      }
    }, 820);

    ambTimer = setInterval(function () {
      if (!enabled || document.hidden || currentMode !== "play") return;
      if (!ctx || ctx.state !== "running") return;
      if ((currentZone === "dapithapon" || currentTimePhase === "night" || currentTimePhase === "midnight") && currentZone !== "bedroom" && currentZone !== "shop" && Math.random() < 0.52) {
        tone(3850, 0.045, "sine", 0.007, 4020);
        setTimeout(function () { tone(3850, 0.045, "sine", 0.006, 4000); }, 75);
      } else if ((currentZone === "balete" || currentZone === "diwata_station") && Math.random() < 0.42) {
        tone(1174.6, 0.55, "sine", 0.008, 987.7);
      }
    }, 2800);
  }

  function tone(freq, dur, type, vol, slideTo) {
    var c = ensure();
    if (!c) return;
    try {
      var now = c.currentTime;
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol || 0.05, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(masterGain || c.destination);
      if (reverbSend && dur > 0.35) gain.connect(reverbSend);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  }

  window.HirayaAudio = {
    isEnabled: function () { return enabled; },
    isRunning: function () { return !!(ctx && ctx.state === "running" && enabled); },
    setEnabled: function (val) {
      enabled = !!val;
      if (enabled) ensure();
      updateAmbientBed();
    },
    ensure: ensure,
    setMode: function (mode) {
      currentMode = mode;
      updateAmbientBed();
      if (mode === "title") startGhibliLoop();
      if (mode === "play") startZoneLoop();
    },
    setZone: function (zoneId) {
      currentZone = zoneId || "bedroom";
      updateAmbientBed();
    },
    setPlaying: function (flag) {
      currentMode = flag ? "play" : "title";
      updateAmbientBed();
      if (currentMode === "title") startGhibliLoop();
      if (currentMode === "play") startZoneLoop();
    },
    startTitleTheme: function () {
      currentMode = "title";
      ensure();
      updateAmbientBed();
      startGhibliLoop();
    },
    startMusic: function () {
      currentMode = "play";
      ensure();
      updateAmbientBed();
      startZoneLoop();
    },
    sfxStep: function (surface, running) {
      var base = surface === "wood" ? 138 : surface === "dirt" ? 104 : surface === "stone" ? 185 : 168;
      var vol = running ? 0.032 : 0.022;
      tone(base + Math.random() * 24, 0.042, "triangle", vol, base * 0.65);
    },
    sfxBlip: function (pitch) {
      tone((pitch || 480) + (Math.random() - 0.5) * 45, 0.042, "triangle", 0.024);
    },
    sfxUi: function () { tone(587.3, 0.065, "triangle", 0.036, 783.99); },
    sfxHover: function () { tone(740, 0.038, "sine", 0.016, 880); },
    sfxCoin: function () {
      tone(987.77, 0.08, "sine", 0.048);
      setTimeout(function () { tone(1318.5, 0.18, "sine", 0.052); }, 65);
    },
    sfxBuy: function () {
      tone(523.25, 0.09, "triangle", 0.045);
      setTimeout(function () { tone(659.25, 0.09, "triangle", 0.045); }, 70);
      setTimeout(function () { tone(783.99, 0.18, "sine", 0.05); }, 140);
    },
    sfxItem: function () {
      tone(523.25, 0.14, "triangle", 0.05);
      setTimeout(function () { tone(659.25, 0.16, "triangle", 0.05); }, 85);
      setTimeout(function () { tone(1046.5, 0.28, "sine", 0.055); }, 175);
    },
    sfxBark: function () {
      tone(420, 0.08, "sawtooth", 0.032, 620);
      setTimeout(function () { tone(460, 0.09, "sawtooth", 0.03, 680); }, 120);
    },
    sfxAttack: function (isTala) {
      if (isTala) tone(680, 0.13, "sine", 0.052, 1120);
      else tone(290, 0.12, "triangle", 0.058, 125);
    },
    sfxEnemyHit: function (crit) {
      tone(crit ? 620 : 340, 0.11, "sawtooth", crit ? 0.06 : 0.045, crit ? 920 : 180);
    },
    sfxEnemyStun: function () {
      tone(880, 0.18, "sine", 0.05, 587.3);
      setTimeout(function () { tone(1046.5, 0.22, "triangle", 0.045, 783.99); }, 80);
    },
    sfxEnemyPurify: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.32, "sine", 0.045); }, i * 60);
      });
    },
    sfxPlayerHurt: function () {
      tone(180, 0.22, "sawtooth", 0.06, 85);
    },
    sfxLever: function () {
      tone(190, 0.12, "square", 0.04, 130);
      setTimeout(function () { tone(440, 0.35, "triangle", 0.055, 659.25); }, 120);
    },
    sfxKislap: function () {
      tone(587.3, 0.26, "sine", 0.07, 880);
      setTimeout(function () { tone(880, 0.34, "triangle", 0.058, 1174.6); }, 70);
      setTimeout(function () { tone(1318.5, 0.44, "sine", 0.045); }, 140);
    },
    sfxStoneWrong: function () { tone(190, 0.18, "triangle", 0.05, 130); },
    sfxStoneAwake: function (stepNum) {
      var root = stepNum === 0 ? 440 : stepNum === 1 ? 493.88 : 587.33;
      [root, root * 1.25, root * 1.5, root * 2].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.52, "triangle", 0.06); }, i * 90);
      });
    },
    setTimePhase: function (phase) {
      currentTimePhase = phase || "dusk";
    },
    sfxAttackCombo: function (comboStep, isTala) {
      if (comboStep === 3) {
        // Extended Wave Finisher swoosh + harmonic ring
        tone(isTala ? 784 : 330, 0.22, "sawtooth", 0.055, isTala ? 1318 : 140);
        setTimeout(function () { tone(isTala ? 1174.6 : 587.3, 0.28, "sine", 0.048, isTala ? 1568 : 880); }, 55);
      } else if (comboStep === 2) {
        tone(isTala ? 740 : 340, 0.14, "triangle", 0.056, isTala ? 1180 : 165);
      } else {
        tone(isTala ? 660 : 280, 0.12, "triangle", 0.052, isTala ? 1046 : 130);
      }
    },
    sfxKislapCharge: function () {
      tone(392, 0.16, "sine", 0.04, 784);
    },
    sfxKislapBurst: function (powered) {
      tone(587.3, 0.34, "sine", 0.075, 1174.6);
      setTimeout(function () { tone(880, 0.42, "triangle", 0.062, 1318.5); }, 55);
      setTimeout(function () { tone(1318.5, 0.55, "sine", 0.052, powered ? 1760 : 1568); }, 115);
      if (powered) {
        setTimeout(function () { tone(1760, 0.6, "sine", 0.036); }, 175);
      }
    },
    sfxLevelUp: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.45, "triangle", 0.058); }, i * 85);
      });
    },
    sfxSleep: function () {
      [523.25, 493.88, 440.00, 392.00, 329.63].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.72, "sine", 0.04); }, i * 190);
      });
    },
    sfxWake: function () {
      [392.00, 493.88, 587.33, 783.99].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.48, "triangle", 0.044); }, i * 110);
      });
    },
    sfxPortalFinale: function () {
      var chord = [293.66, 369.99, 440.00, 587.33, 739.99, 880.00];
      chord.forEach(function (f, i) {
        setTimeout(function () { tone(f, 1.4, "sine", 0.048); }, i * 130);
      });
    }
  };
})();
