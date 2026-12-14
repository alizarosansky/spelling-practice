/* =========================================================
   SpellSpark Safety & Privacy Module (Zero-PII, Kid-Safe)
   ========================================================= */
(function (global) {
  'use strict';

  const STORAGE_PREFIX = 'spellspark_v1_';

  // Kid-safe blocked word list (exact-word/token matching to avoid Scunthorpe false positives)
  const BLOCKED_WORDS = new Set([
    'damn', 'hell', 'crap', 'butt', 'suck', 'stupid', 'idiot', 'moron',
    'dumb', 'jerk', 'loser', 'hate', 'kill', 'murder', 'blood', 'weapon',
    'gun', 'knife', 'bomb', 'drug', 'drugs', 'beer', 'wine', 'drunk',
    'smoke', 'vape', 'sexy', 'nude', 'naked', 'porn', 'xxx',
    'ass', 'arse', 'bitch', 'bastard', 'shit', 'fuck', 'dick', 'cock',
    'pussy', 'cunt', 'whore', 'slut', 'piss', 'boob', 'boobs', 'penis', 'vagina'
  ]);

  const SAFE_AVATARS = ['🦊', '🐼', '🦁', '🐸', '🦉', '🐙', '🦄', '🐨', '🐯', '🐢', '🐬', '🦋'];
  const SAFE_ADJECTIVES = [
    'Cosmic', 'Sunny', 'Bouncy', 'Sparkly', 'Clever', 'Brave',
    'Happy', 'Speedy', 'Mighty', 'Curious', 'Jolly', 'Starry'
  ];
  const SAFE_ANIMALS = [
    'Fox', 'Panda', 'Otter', 'Owl', 'Dolphin', 'Koala',
    'Turtle', 'Tiger', 'Penguin', 'Bunny', 'Firefly', 'Dragon'
  ];

  // Lightweight deterministic hash for local Teacher PIN (non-network, local gate)
  function hashPin(pin) {
    const str = 'ss_pin_salt_' + String(pin).trim();
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function storageGet(key, fallback) {
    try {
      const raw = global.localStorage.getItem(STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      global.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function isValidPinFormat(pin) {
    return /^[0-9]{4}$/.test(String(pin || '').trim());
  }

  function getStoredPinHash() {
    return storageGet('teacher_pin_hash', hashPin('1234'));
  }

  function isDefaultPin() {
    return getStoredPinHash() === hashPin('1234');
  }

  function verifyPin(pin) {
    if (!isValidPinFormat(pin)) return false;
    return hashPin(pin) === getStoredPinHash();
  }

  function setPin(newPin) {
    if (!isValidPinFormat(newPin)) return false;
    return storageSet('teacher_pin_hash', hashPin(newPin));
  }

  function resetPinToDefault() {
    return storageSet('teacher_pin_hash', hashPin('1234'));
  }

  // Generate an adult-level multiplication check for PIN reset
  function createAdultCheck() {
    const a = 12 + Math.floor(Math.random() * 8); // 12..19
    const b = 6 + Math.floor(Math.random() * 4);  // 6..9
    return {
      question: `${a} × ${b} = ?`,
      answer: a * b
    };
  }

  // Sanitize a spelling word: plain letters, hyphen, apostrophe, single space; 2..28 chars
  function sanitizeWord(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw
      .replace(/<[^>]*>/g, '')
      .replace(/[^a-zA-Z'\- ]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    if (cleaned.length < 2 || cleaned.length > 28) return '';
    return cleaned;
  }

  // Sanitize an optional hint sentence
  function sanitizeHint(raw) {
    if (typeof raw !== 'string') return '';
    return raw
      .replace(/<[^>]*>/g, '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
  }

  function containsBlockedWord(text) {
    if (!text) return false;
    const tokens = String(text)
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    return tokens.some((token) => BLOCKED_WORDS.has(token));
  }

  // Parse bulk text or CSV into sanitized word objects { word, hint }
  function parseWordInput(rawText, enableFilter) {
    const lines = String(rawText || '').split(/\r?\n/);
    const accepted = [];
    const blocked = [];
    const seen = new Set();

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Support "word | hint" or CSV "word,hint" or comma-separated plain word lists
      let entries = [];
      if (trimmed.includes('|')) {
        const parts = trimmed.split('|');
        entries.push({ word: parts[0], hint: parts.slice(1).join(' ') });
      } else if (trimmed.includes(',')) {
        const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
        // Heuristic: if second part has spaces, it's "word, hint sentence" (CSV); otherwise it's a comma-separated word list
        if (parts.length === 2 && parts[1].includes(' ')) {
          entries.push({ word: parts[0], hint: parts[1] });
        } else {
          parts.forEach((p) => entries.push({ word: p, hint: '' }));
        }
      } else {
        entries.push({ word: trimmed, hint: '' });
      }

      entries.forEach((entry) => {
        // Skip common CSV header row
        if (entry.word.toLowerCase() === 'word' && entry.hint.toLowerCase().includes('hint')) {
          return;
        }
        const word = sanitizeWord(entry.word);
        const hint = sanitizeHint(entry.hint);
        if (!word) return;
        if (seen.has(word)) return;

        if (enableFilter && (containsBlockedWord(word) || containsBlockedWord(hint))) {
          blocked.push(word);
          return;
        }

        seen.add(word);
        accepted.push({ word, hint });
      });
    });

    return { accepted, blocked };
  }

  function randomSafeNickname() {
    const adj = SAFE_ADJECTIVES[Math.floor(Math.random() * SAFE_ADJECTIVES.length)];
    const animal = SAFE_ANIMALS[Math.floor(Math.random() * SAFE_ANIMALS.length)];
    return `${adj} ${animal}`;
  }

  function nextAvatar(current) {
    const idx = SAFE_AVATARS.indexOf(current);
    return SAFE_AVATARS[(idx + 1) % SAFE_AVATARS.length];
  }

  // Encode weekly title + word list into a compact, URL-safe base64 hash (zero server / zero PII)
  function encodeShareList(weekTitle, words) {
    try {
      const compact = {
        t: sanitizeHint(weekTitle || '').slice(0, 60),
        w: (Array.isArray(words) ? words : []).slice(0, 60).map((item) => {
          const w = sanitizeWord(item && item.word ? item.word : '');
          const h = sanitizeHint(item && item.hint ? item.hint : '');
          return h ? [w, h] : w;
        }).filter((entry) => (Array.isArray(entry) ? entry[0] : entry))
      };
      const json = JSON.stringify(compact);
      const bytes = new TextEncoder().encode(json);
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (_) {
      return '';
    }
  }

  // Decode & sanitize a shared #list=... hash payload
  function decodeShareList(encoded, enableFilter) {
    try {
      if (!encoded || encoded.length > 12000) return null;
      let b64 = String(encoded).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const json = new TextDecoder().decode(bytes);
      const data = JSON.parse(json);
      if (!data || !Array.isArray(data.w)) return null;

      const title = sanitizeHint(typeof data.t === 'string' ? data.t : '').slice(0, 60) || 'Weekly Spelling Words';
      const seen = new Set();
      const words = [];

      data.w.slice(0, 60).forEach((entry) => {
        const rawWord = Array.isArray(entry) ? entry[0] : entry;
        const rawHint = Array.isArray(entry) ? entry[1] : '';
        const word = sanitizeWord(rawWord);
        const hint = sanitizeHint(rawHint);
        if (!word || seen.has(word)) return;
        if (enableFilter && (containsBlockedWord(word) || containsBlockedWord(hint))) return;
        seen.add(word);
        words.push({ word, hint });
      });

      if (words.length === 0) return null;
      return { title, words };
    } catch (_) {
      return null;
    }
  }

  function strictEncode(str) {
    return encodeURIComponent(str).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  }

  // Compact, short URL hash format: #w=<title>~word1,word2,... (optional |hint)
  function encodeCompactShare(weekTitle, words, includeHints) {
    const cleanTitle = sanitizeHint(weekTitle || '').slice(0, 60);
    const list = (Array.isArray(words) ? words : []).slice(0, 60).map((item) => {
      const w = sanitizeWord(item && item.word ? item.word : '');
      if (!w) return '';
      if (includeHints) {
        const h = sanitizeHint(item && item.hint ? item.hint : '');
        if (h) return `${strictEncode(w)}|${strictEncode(h)}`;
      }
      return strictEncode(w);
    }).filter(Boolean);

    if (list.length === 0) return '';
    const encodedTitle = strictEncode(cleanTitle).replace(/%20/g, '+');
    return `${encodedTitle}~${list.join(',')}`;
  }

  function decodeCompactShare(rawPayload, enableFilter) {
    try {
      if (!rawPayload || rawPayload.length > 12000) return null;
      const tildeIdx = rawPayload.indexOf('~');
      const titlePart = tildeIdx >= 0 ? rawPayload.slice(0, tildeIdx) : '';
      const wordsPart = tildeIdx >= 0 ? rawPayload.slice(tildeIdx + 1) : rawPayload;

      const title = sanitizeHint(decodeURIComponent(titlePart.replace(/\+/g, ' '))).slice(0, 60) || 'Weekly Spelling Words';
      const seen = new Set();
      const words = [];

      wordsPart.split(',').slice(0, 60).forEach((chunk) => {
        if (!chunk) return;
        const pipeIdx = chunk.indexOf('|');
        const rawW = pipeIdx >= 0 ? chunk.slice(0, pipeIdx) : chunk;
        const rawH = pipeIdx >= 0 ? chunk.slice(pipeIdx + 1) : '';
        const word = sanitizeWord(decodeURIComponent(rawW.replace(/\+/g, ' ')));
        const hint = sanitizeHint(decodeURIComponent(rawH.replace(/\+/g, ' ')));
        if (!word || seen.has(word)) return;
        if (enableFilter && (containsBlockedWord(word) || containsBlockedWord(hint))) return;
        seen.add(word);
        words.push({ word, hint });
      });

      if (words.length === 0) return null;
      return { title, words };
    } catch (_) {
      return null;
    }
  }

  global.SpellSafety = {
    SAFE_AVATARS,
    storageGet,
    storageSet,
    isValidPinFormat,
    isDefaultPin,
    verifyPin,
    setPin,
    resetPinToDefault,
    createAdultCheck,
    sanitizeWord,
    sanitizeHint,
    containsBlockedWord,
    parseWordInput,
    randomSafeNickname,
    nextAvatar,
    encodeShareList,
    decodeShareList,
    encodeCompactShare,
    decodeCompactShare
  };
})(window);
