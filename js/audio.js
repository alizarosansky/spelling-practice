/* =========================================================
   SpellSpark Audio & Local Text-to-Speech Module
   (100% Web Audio API & Web Speech API — zero external calls)
   ========================================================= */
(function (global) {
  'use strict';

  let audioCtx = null;
  let soundEnabled = true;
  let ttsEnabled = true;
  let cachedVoice = null;
  let currentUtterance = null;
  let pendingSpeakTimer = null;

  function pickBestEnglishVoice() {
    if (!('speechSynthesis' in global)) return null;
    try {
      const voices = global.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;

      // Prefer local en-US voice (works reliably offline and on iOS/Chrome/Safari)
      const localEnUS = voices.find((v) => v.localService && /^en[-_]US/i.test(v.lang));
      if (localEnUS) return localEnUS;

      const localEn = voices.find((v) => v.localService && /^en/i.test(v.lang));
      if (localEn) return localEn;

      const anyEnUS = voices.find((v) => /^en[-_]US/i.test(v.lang));
      if (anyEnUS) return anyEnUS;

      const anyEn = voices.find((v) => /^en/i.test(v.lang));
      if (anyEn) return anyEn;

      return voices[0];
    } catch (_) {
      return null;
    }
  }

  function refreshVoices() {
    cachedVoice = pickBestEnglishVoice();
  }

  if ('speechSynthesis' in global) {
    refreshVoices();
    try {
      if (typeof global.speechSynthesis.addEventListener === 'function') {
        global.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      } else {
        global.speechSynthesis.onvoiceschanged = refreshVoices;
      }
    } catch (_) {}
  }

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
    const opts = options || {};
    const userInitiated = Boolean(opts.userInitiated);

    // If teacher disabled TTS, do not speak.
    // If student explicitly clicked "Hear Word", speak even if sound effects were muted.
    if (!ttsEnabled) return false;
    if (!soundEnabled && !userInitiated) return false;
    if (!('speechSynthesis' in global)) return false;

    const cleanText = String(text || '').trim();
    if (!cleanText) return false;

    try {
      const synth = global.speechSynthesis;
      if (pendingSpeakTimer) {
        clearTimeout(pendingSpeakTimer);
        pendingSpeakTimer = null;
      }

      if (!cachedVoice) {
        cachedVoice = pickBestEnglishVoice();
      }

      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = (cachedVoice && cachedVoice.lang) || 'en-US';
      if (cachedVoice) {
        utter.voice = cachedVoice;
      }
      utter.volume = 1;
      utter.rate = opts.slow ? 0.62 : 0.9;
      utter.pitch = 1.0;

      // Keep strong reference to prevent Chrome GC bug
      currentUtterance = utter;

      utter.onstart = () => {
        if (typeof opts.onStart === 'function') opts.onStart();
      };
      utter.onend = () => {
        if (currentUtterance === utter) currentUtterance = null;
        if (typeof opts.onEnd === 'function') opts.onEnd();
      };
      utter.onerror = () => {
        if (currentUtterance === utter) currentUtterance = null;
        if (typeof opts.onEnd === 'function') opts.onEnd();
      };

      const doSpeak = () => {
        try {
          if (synth.paused) synth.resume();
          synth.speak(utter);
        } catch (_) {
          if (typeof opts.onEnd === 'function') opts.onEnd();
        }
      };

      // Avoid Chrome/Safari race where cancel() kills a synchronous speak()
      if (synth.speaking || synth.pending) {
        synth.cancel();
        pendingSpeakTimer = setTimeout(() => {
          pendingSpeakTimer = null;
          doSpeak();
        }, 60);
      } else {
        doSpeak();
      }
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
