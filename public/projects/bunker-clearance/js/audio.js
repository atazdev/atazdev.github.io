(function (root) {
  'use strict';

  // =========================================================================
  // WEB AUDIO API ATMOSPHERIC SYNTHESIZER (Zero external audio assets)
  // =========================================================================
  let audioCtx = null;
  let audioEnabled = false;
  let ambientNodes = [];
  let ambientInterval = null;

  function ensureContext() {
    if (!audioCtx) {
      const AudioContextCtor = root.AudioContext || root.webkitAudioContext;
      if (!AudioContextCtor) return null;
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function isEnabled() {
    return audioEnabled;
  }

  function stopAmbientSoundscape() {
    ambientNodes.forEach(node => {
      try { if (node.stop) node.stop(); } catch (_) {}
      try { if (node.disconnect) node.disconnect(); } catch (_) {}
    });
    ambientNodes = [];
    if (ambientInterval) {
      clearInterval(ambientInterval);
      ambientInterval = null;
    }
  }

  function playUiClick(freq = 480, dur = 0.05, type = 'sine') {
    if (!audioEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function playIntercomChirp() {
    playUiClick(920, 0.05, 'square');
    setTimeout(() => playUiClick(640, 0.07, 'triangle'), 65);
  }

  function playSuccessChime() {
    playUiClick(660, 0.08, 'sine');
    setTimeout(() => playUiClick(990, 0.14, 'sine'), 85);
  }

  function playErrorBuzz() {
    playUiClick(195, 0.2, 'sawtooth');
  }

  function updateAmbientSoundscape(state) {
    stopAmbientSoundscape();
    if (!audioEnabled || !audioCtx || !state) return;

    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = audioCtx.createBiquadFilter();
    const masterGain = audioCtx.createGain();

    if (state.rung === 1) {
      // Eerie freezing wind + turret radar ping
      filter.type = 'bandpass';
      filter.frequency.value = 380;
      filter.Q.value = 2.5;
      masterGain.gain.value = 0.06;
      whiteNoise.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      whiteNoise.start();
      ambientNodes.push(whiteNoise, filter, masterGain);

      ambientInterval = setInterval(() => {
        if (audioEnabled && state.rung === 1) playUiClick(980, 0.14, 'sine');
      }, 2600);

    } else if (state.rung === 2) {
      // Hissing steam manifold + Morse code wrench taps ("C-L-E-A-R")
      filter.type = 'highpass';
      filter.frequency.value = 1500;
      masterGain.gain.value = state.r2ValveSolved ? 0.012 : 0.045;
      whiteNoise.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      whiteNoise.start();
      ambientNodes.push(whiteNoise, filter, masterGain);

      const morsePattern = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0];
      let idx = 0;
      ambientInterval = setInterval(() => {
        if (!audioEnabled || state.rung !== 2) return;
        if (morsePattern[idx % morsePattern.length] === 1) {
          playUiClick(740, 0.04, 'triangle');
        }
        idx++;
      }, 420);

    } else if (state.rung === 3 || state.rung === 4) {
      // Deep geothermal sub-bass industrial thrum
      const subOsc = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      subOsc.type = 'sawtooth';
      subOsc.frequency.value = 55;
      filter.type = 'lowpass';
      filter.frequency.value = 140;
      subGain.gain.value = 0.06;
      subOsc.connect(filter);
      filter.connect(subGain);
      subGain.connect(audioCtx.destination);
      subOsc.start();
      ambientNodes.push(subOsc, filter, subGain);

      if (state.rung === 4 && state.r4AlarmActive) {
        ambientInterval = setInterval(() => {
          if (audioEnabled && state.rung === 4 && state.r4AlarmActive) {
            playUiClick(620, 0.18, 'sawtooth');
          }
        }, 1400);
      }

    } else if (state.rung === 5 && state.endingType === 'sanctuary') {
      // Warm Star Trek TNG Enterprise-D ambient chord + soft air hum
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      masterGain.gain.value = 0.04;
      whiteNoise.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      whiteNoise.start();
      ambientNodes.push(whiteNoise, filter, masterGain);

      // Warm Major-9th gentle pad chord (D2, A2, E3, F#3)
      [73.42, 110.0, 164.81, 185.0].forEach(freq => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.value = 0.022;
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start();
        ambientNodes.push(osc, g);
      });

    } else if (state.rung === 5 && state.endingType === 'lockout') {
      // Cold, hollow holding-bay ventilation drone
      const lockOsc = audioCtx.createOscillator();
      const lockGain = audioCtx.createGain();
      lockOsc.type = 'triangle';
      lockOsc.frequency.value = 46;
      lockGain.gain.value = 0.045;
      lockOsc.connect(lockGain);
      lockGain.connect(audioCtx.destination);
      lockOsc.start();
      ambientNodes.push(lockOsc, lockGain);
    }
  }

  function toggleAudio(state) {
    const ctx = ensureContext();
    if (!ctx) return false;

    audioEnabled = !audioEnabled;
    if (audioEnabled) {
      playUiClick(520, 0.06);
      updateAmbientSoundscape(state);
    } else {
      stopAmbientSoundscape();
    }
    return audioEnabled;
  }

  root.BunkerAudio = {
    isEnabled,
    toggleAudio,
    stopAmbientSoundscape,
    updateAmbientSoundscape,
    playUiClick,
    playIntercomChirp,
    playSuccessChime,
    playErrorBuzz
  };
})(window);
