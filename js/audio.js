/* =========================================================
   SpellSpark Audio & Local Text-to-Speech Module
   (100% Web Audio API & Web Speech API — zero external calls)
   ========================================================= */
(function (global) {
  'use strict';

  let audioCtx = null;
  let soundEnabled = true;
  let ttsEnabled = true;

  function getContext() {
    if (!audioCtx) {
      const AudioContextClass = global.AudioContext || global.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, startOffset, volume) {
    if (!soundEnabled) return;
    const ctx = getContext();
    if (!ctx) return;

    const now = ctx.currentTime + (startOffset || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPop() {
    playTone(520, 0.09, 'triangle', 0, 0.14);
    playTone(760, 0.07, 'sine', 0.04, 0.1);
  }

  function playSuccess() {
    playTone(523.25, 0.12, 'triangle', 0, 0.15);     // C5
    playTone(659.25, 0.12, 'triangle', 0.09, 0.15);  // E5
    playTone(783.99, 0.22, 'triangle', 0.18, 0.16);  // G5
  }

  function playTryAgain() {
    playTone(310, 0.14, 'sine', 0, 0.11);
    playTone(255, 0.18, 'sine', 0.11, 0.1);
  }

  function playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      playTone(n, i === 3 ? 0.36 : 0.13, 'triangle', i * 0.1, 0.16);
    });
  }

  function speakWord(text, options) {
    if (!ttsEnabled || !soundEnabled) return false;
    if (!('speechSynthesis' in global)) return false;

    try {
      global.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ''));
      utter.lang = 'en-US';
      utter.rate = options && options.slow ? 0.62 : 0.92;
      utter.pitch = 1.05;
      global.speechSynthesis.speak(utter);
      return true;
    } catch (_) {
      return false;
    }
  }

  function setSoundEnabled(val) {
    soundEnabled = Boolean(val);
    if (!soundEnabled && 'speechSynthesis' in global) {
      try { global.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function setTTSEnabled(val) {
    ttsEnabled = Boolean(val);
  }

  function isSoundEnabled() {
    return soundEnabled;
  }

  function isTTSEnabled() {
    return ttsEnabled;
  }

  global.SpellAudio = {
    playPop,
    playSuccess,
    playTryAgain,
    playFanfare,
    speakWord,
    setSoundEnabled,
    setTTSEnabled,
    isSoundEnabled,
    isTTSEnabled
  };
})(window);
