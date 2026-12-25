#!/usr/bin/env node
/**
 * SpellSpark Automated Unit Tests (Zero Dependencies)
 * Loads real js/safety.js and js/audio.js in a lightweight VM sandbox
 * and verifies PIN security, profanity filter, parent link encoding/decoding,
 * and Hear Word speech synthesis behavior.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function createMockWindow() {
  const store = new Map();
  const spoken = [];
  let cancelCount = 0;

  const mockSpeechSynthesis = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices() {
      return [
        { name: 'Google US English', lang: 'en-US', localService: false },
        { name: 'Samantha', lang: 'en-US', localService: true }
      ];
    },
    addEventListener() {},
    resume() { this.paused = false; },
    cancel() { cancelCount++; this.speaking = false; this.pending = false; },
    speak(utter) {
      spoken.push(utter);
      if (typeof utter.onstart === 'function') utter.onstart();
      if (typeof utter.onend === 'function') utter.onend();
    }
  };

  function MockUtterance(text) {
    this.text = text;
    this.lang = '';
    this.voice = null;
    this.volume = 1;
    this.rate = 1;
    this.pitch = 1;
  }

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    TextEncoder,
    TextDecoder,
    btoa: (str) => Buffer.from(str, 'binary').toString('base64'),
    atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
    SpeechSynthesisUtterance: MockUtterance,
    speechSynthesis: mockSpeechSynthesis,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    _spoken: spoken,
    _getCancelCount: () => cancelCount
  };
  sandbox.window = sandbox;
  return sandbox;
}

const win = createMockWindow();
vm.createContext(win);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/safety.js'), 'utf8'), win);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/audio.js'), 'utf8'), win);

const S = win.SpellSafety;
const A = win.SpellAudio;

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}\n  ${err.message}`);
    process.exitCode = 1;
  }
}

// 1. PIN Security Tests
test('Default Teacher PIN is 1234 and rejects wrong PINs', () => {
  assert.strictEqual(S.isDefaultPin(), true);
  assert.strictEqual(S.verifyPin('1234'), true);
  assert.strictEqual(S.verifyPin('0000'), false);
  assert.strictEqual(S.verifyPin('abcd'), false);
});

test('Teacher PIN can be updated and reset via adult check', () => {
  assert.strictEqual(S.setPin('5678'), true);
  assert.strictEqual(S.verifyPin('5678'), true);
  assert.strictEqual(S.verifyPin('1234'), false);
  assert.strictEqual(S.setPin('12'), false);
  S.resetPinToDefault();
  assert.strictEqual(S.verifyPin('1234'), true);
});

// 2. Sanitization & Kid-Safe Filter Tests
test('Sanitizer strips HTML/XSS and enforces valid word characters', () => {
  assert.strictEqual(S.sanitizeWord('<script>alert(1)</script>planet'), 'alertplanet');
  assert.strictEqual(S.sanitizeWord('  Chalk!  '), 'chalk');
  assert.strictEqual(S.sanitizeWord('a'), '');
});

test('Kid-safe filter blocks inappropriate words without false positives', () => {
  const input = 'class\ngrass\nchalk\nstupid\nseesaw\ndamn';
  const { accepted, blocked } = S.parseWordInput(input, true);
  assert.deepStrictEqual(
    accepted.map((x) => x.word),
    ['class', 'grass', 'chalk', 'seesaw']
  );
  assert.deepStrictEqual(blocked, ['stupid', 'damn']);
});

// 3. Parent Link Encoding & Decoding Tests
test('Compact #w= parent link encodes email-safely (no raw parentheses) and decodes Lesson 11', () => {
  const words = [
    'chalk', 'hawk', 'launch', 'fault', 'brought', 'fought',
    'caution', 'haunted', 'yawn', 'drawing', 'talked',
    'sidewalk', 'paw', 'thoughtless', 'seesaw'
  ].map((w) => ({ word: w, hint: '' }));

  const encoded = S.encodeCompactShare('Lesson 11: Sound Words (Grade 3)', words, false);
  assert.strictEqual(/[()']/.test(encoded), false, 'Encoded URL must not contain raw parentheses or quotes');

  const decoded = S.decodeCompactShare(encoded, true);
  assert.ok(decoded, 'Decoded payload should not be null');
  assert.strictEqual(decoded.title, 'Lesson 11: Sound Words (Grade 3)');
  assert.strictEqual(decoded.words.length, 15);
  assert.strictEqual(decoded.words[0].word, 'chalk');
  assert.strictEqual(decoded.words[14].word, 'seesaw');
});

test('Legacy #list= Base64 parent link decodes cleanly and filters unsafe words', () => {
  const encoded = S.encodeShareList('Week 5', [
    { word: 'rainbow', hint: 'Colorful arc in the sky' },
    { word: 'stupid', hint: 'Should be filtered' }
  ]);
  const decoded = S.decodeShareList(encoded, true);
  assert.strictEqual(decoded.title, 'Week 5');
  assert.strictEqual(decoded.words.length, 1);
  assert.strictEqual(decoded.words[0].word, 'rainbow');
});

// 4. Hear Word Audio & Speech Synthesis Tests
test('Hear Word selects local English voice and speaks on user click even when SFX muted', () => {
  A.setSoundEnabled(false);
  A.setTTSEnabled(true);

  // Auto-speak respects mute
  assert.strictEqual(A.speakWord('chalk', { slow: false }), false);

  // Explicit user click on "Hear Word" still speaks
  let ended = false;
  const ok = A.speakWord('chalk', {
    slow: false,
    userInitiated: true,
    onEnd: () => { ended = true; }
  });
  assert.strictEqual(ok, true);
  assert.strictEqual(ended, true);
  assert.strictEqual(win._spoken.length, 1);
  assert.strictEqual(win._spoken[0].text, 'chalk');
  assert.strictEqual(win._spoken[0].voice.localService, true);
});

test('Hear Word respects Teacher TTS disabled setting', () => {
  A.setTTSEnabled(false);
  assert.strictEqual(A.speakWord('hawk', { userInitiated: true }), false);
  A.setTTSEnabled(true);
});

console.log(`\n${passed} unit tests passed.`);
