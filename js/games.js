/* =========================================================
   SpellSpark Games Engine
   Games: Hear & Spell, Letter Scramble, Balloon Pop,
          Word Rocket, and Study Flashcards
   ========================================================= */
(function (global) {
  'use strict';

  const PRAISE = [
    'Awesome spelling! ⭐',
    'Superstar! 🌟',
    'You nailed it! 🎉',
    'Brilliant! ✨',
    'Way to go! 🚀',
    'Spelling wizard! 🪄'
  ];

  const BALLOON_COLORS = [
    '#ef4444', '#f97316', '#f59e0b', '#10b981',
    '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6'
  ];

  const GAME_META = {
    'hear-spell': { title: 'Hear & Spell', icon: '🐝' },
    'scramble': { title: 'Letter Scramble', icon: '🧩' },
    'balloons': { title: 'Balloon Pop', icon: '🎈' },
    'rocket': { title: 'Word Rocket', icon: '🚀' },
    'flashcards': { title: 'Study Flashcards', icon: '📖' }
  };

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function randomPraise() {
    return PRAISE[Math.floor(Math.random() * PRAISE.length)];
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // Generate 3 plausible kid-friendly misspellings for Word Rocket
  function generateMisspellings(word) {
    const w = word.toLowerCase();
    const variants = new Set();
    const vowels = ['a', 'e', 'i', 'o', 'u'];

    // 1. Swap adjacent letters
    for (let i = 1; i < w.length - 1; i++) {
      if (w[i] !== w[i + 1] && /[a-z]/.test(w[i]) && /[a-z]/.test(w[i + 1])) {
        const swapped = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2);
        if (swapped !== w) variants.add(swapped);
      }
    }

    // 2. Replace a vowel with another vowel
    for (let i = 0; i < w.length; i++) {
      if (vowels.includes(w[i])) {
        vowels.forEach((v) => {
          if (v !== w[i]) {
            variants.add(w.slice(0, i) + v + w.slice(i + 1));
          }
        });
      }
    }

    // 3. Double a consonant or drop a letter
    for (let i = 1; i < w.length - 1; i++) {
      if (/[a-z]/.test(w[i])) {
        variants.add(w.slice(0, i) + w[i] + w.slice(i));
        if (w.length > 3) {
          variants.add(w.slice(0, i) + w.slice(i + 1));
        }
      }
    }

    // 4. Fallback: tweak last letter
    const fallbackChars = ['e', 's', 'a', 'y', 't'];
    fallbackChars.forEach((ch) => {
      if (w[w.length - 1] !== ch) variants.add(w + ch);
    });

    const filtered = shuffle(Array.from(variants).filter((v) => v !== w));
    return filtered.slice(0, 3);
  }

  // Lightweight pure-canvas confetti celebration (supports custom emoji styles!)
  let activeConfettiEmojis = null;

  function setConfettiStyle(emojis) {
    activeConfettiEmojis = Array.isArray(emojis) && emojis.length > 0 ? emojis : null;
  }

  function launchConfetti(overrideEmojis) {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = global.innerWidth;
    canvas.height = global.innerHeight;

    const emojis = Array.isArray(overrideEmojis) && overrideEmojis.length > 0
      ? overrideEmojis
      : activeConfettiEmojis;

    const pieces = [];
    const colors = ['#3b82f6', '#f97316', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6'];
    const count = emojis ? 55 : 85;
    for (let i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 160,
        size: emojis ? 22 + Math.random() * 14 : 7 + Math.random() * 7,
        vx: (Math.random() - 0.5) * 4,
        vy: 3 + Math.random() * 5,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 10,
        color: colors[i % colors.length],
        emoji: emojis ? emojis[i % emojis.length] : null
      });
    }

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        if (p.emoji) {
          ctx.font = `${Math.round(p.size)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, 0, 0);
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        }
        ctx.restore();
      });
      if (frame < 115) {
        global.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    global.requestAnimationFrame(tick);
  }

  // Build shared audio + optional hint controls
  function buildAudioAndHintBar(item, settings) {
    const wrap = el('div', 'audio-controls');

    const btnSpeak = el('button', 'speak-btn', '🔊 Hear Word');
    btnSpeak.type = 'button';
    btnSpeak.addEventListener('click', () => {
      btnSpeak.textContent = '🔊 Speaking...';
      const ok = global.SpellAudio.speakWord(item.word, {
        slow: false,
        userInitiated: true,
        onEnd: () => { btnSpeak.textContent = '🔊 Hear Word'; }
      });
      if (!ok) {
        btnSpeak.textContent = '🔊 Hear Word';
      } else {
        setTimeout(() => {
          if (btnSpeak.textContent === '🔊 Speaking...') btnSpeak.textContent = '🔊 Hear Word';
        }, 2500);
      }
    });

    const btnSlow = el('button', 'slow-btn', '🐢 Slow');
    btnSlow.type = 'button';
    btnSlow.addEventListener('click', () => {
      btnSlow.textContent = '🐢 Speaking...';
      const ok = global.SpellAudio.speakWord(item.word, {
        slow: true,
        userInitiated: true,
        onEnd: () => { btnSlow.textContent = '🐢 Slow'; }
      });
      if (!ok) {
        btnSlow.textContent = '🐢 Slow';
      } else {
        setTimeout(() => {
          if (btnSlow.textContent === '🐢 Speaking...') btnSlow.textContent = '🐢 Slow';
        }, 3000);
      }
    });

    wrap.appendChild(btnSpeak);
    wrap.appendChild(btnSlow);

    let hintNode = null;
    if (settings.allowHints) {
      const hintText = item.hint
        ? `💡 Hint: ${item.hint}`
        : `💡 Hint: Starts with "${item.word[0].toUpperCase()}" and has ${item.word.length} letters.`;
      hintNode = el('div', 'hint-box hidden', hintText);

      const btnHint = el('button', 'slow-btn', '💡 Hint');
      btnHint.type = 'button';
      btnHint.addEventListener('click', () => {
        hintNode.classList.toggle('hidden');
        global.SpellAudio.playPop();
      });
      wrap.appendChild(btnHint);
    }

    return { wrap, hintNode };
  }

  // ==================== GAME CONTROLLER ====================
  function startGame(gameId, words, settings, callbacks) {
    const board = document.getElementById('gameBoard');
    const titleEl = document.getElementById('stageGameTitle');
    const iconEl = document.getElementById('stageGameIcon');
    const progressText = document.getElementById('stageProgressText');
    const progressFill = document.getElementById('stageProgressFill');

    const meta = GAME_META[gameId] || GAME_META['hear-spell'];
    titleEl.textContent = meta.title;
    iconEl.textContent = meta.icon;

    const queue = gameId === 'flashcards' ? words.slice() : shuffle(words);
    let index = 0;
    let roundCorrect = 0;

    function updateProgress() {
      const total = queue.length;
      const current = Math.min(index + 1, total);
      progressText.textContent = `Word ${current} of ${total}`;
      progressFill.style.width = `${Math.round((current / total) * 100)}%`;
    }

    function showComplete() {
      board.innerHTML = '';
      global.SpellAudio.playFanfare();
      launchConfetti();

      const card = el('div', 'celebration-card');
      card.appendChild(el('div', 'celebration-emoji', gameId === 'rocket' ? '🚀🌟' : '🏆✨'));
      card.appendChild(el('h2', '', gameId === 'flashcards' ? 'Great Studying!' : 'Round Complete!'));

      const summary = gameId === 'flashcards'
        ? `You reviewed all ${queue.length} spelling words!`
        : `You spelled ${roundCorrect} out of ${queue.length} words on the first try!`;
      card.appendChild(el('p', '', summary));

      const actions = el('div', 'action-row');
      actions.style.justifyContent = 'center';
      actions.style.marginTop = '18px';

      const btnAgain = el('button', 'btn btn-primary btn-large', 'Play Again 🔄');
      btnAgain.type = 'button';
      btnAgain.addEventListener('click', () => {
        startGame(gameId, words, settings, callbacks);
      });

      const btnBack = el('button', 'btn btn-secondary btn-large', 'Pick Another Game');
      btnBack.type = 'button';
      btnBack.addEventListener('click', () => {
        if (callbacks.onExit) callbacks.onExit();
      });

      actions.appendChild(btnAgain);
      actions.appendChild(btnBack);
      card.appendChild(actions);
      board.appendChild(card);
    }

    function nextWord() {
      index++;
      if (index >= queue.length) {
        showComplete();
      } else {
        renderCurrent();
      }
    }

    function renderCurrent() {
      board.innerHTML = '';
      updateProgress();
      const item = queue[index];

      if (gameId === 'hear-spell') {
        renderHearAndSpell(item);
      } else if (gameId === 'scramble') {
        renderScramble(item);
      } else if (gameId === 'balloons') {
        renderBalloonPop(item);
      } else if (gameId === 'rocket') {
        renderWordRocket(item);
      } else if (gameId === 'flashcards') {
        renderFlashcard(item);
      }
    }

    // ---------- 1. HEAR & SPELL ----------
    function renderHearAndSpell(item) {
      let hadMistake = false;
      const { wrap, hintNode } = buildAudioAndHintBar(item, settings);
      board.appendChild(wrap);
      if (hintNode) board.appendChild(hintNode);

      // Visual length clue
      const lengthClue = el('div', 'small-muted', `${item.word.length} letters`);
      board.appendChild(lengthClue);

      const form = el('form', 'spell-input-wrap');
      form.autocomplete = 'off';

      const input = el('input', 'spell-input');
      input.type = 'text';
      input.placeholder = 'Type word...';
      input.setAttribute('aria-label', 'Type the spelling word');
      input.autocapitalize = 'none';
      input.spellcheck = false;

      const btnCheck = el('button', 'btn btn-success btn-large', 'Check ✓');
      btnCheck.type = 'submit';

      form.appendChild(input);
      form.appendChild(btnCheck);
      board.appendChild(form);

      const diffBox = el('div', 'letter-diff');
      board.appendChild(diffBox);

      const feedback = el('div', 'game-feedback');
      board.appendChild(feedback);

      setTimeout(() => {
        global.SpellAudio.speakWord(item.word, { slow: false });
        input.focus();
      }, 160);

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const guess = input.value.trim().toLowerCase();
        if (!guess) return;

        if (guess === item.word.toLowerCase()) {
          global.SpellAudio.playSuccess();
          feedback.className = 'game-feedback good';
          feedback.textContent = randomPraise();
          diffBox.innerHTML = '';
          input.disabled = true;
          btnCheck.disabled = true;
          if (!hadMistake) roundCorrect++;
          if (callbacks.onResult) callbacks.onResult(item.word, !hadMistake);
          setTimeout(nextWord, 950);
        } else {
          hadMistake = true;
          global.SpellAudio.playTryAgain();
          feedback.className = 'game-feedback try-again';
          feedback.textContent = 'Almost! Check the letters below and try again.';

          // Show encouraging letter-by-letter comparison
          diffBox.innerHTML = '';
          const target = item.word.toLowerCase();
          for (let i = 0; i < target.length; i++) {
            const match = guess[i] === target[i];
            const ch = el('span', 'diff-char ' + (match ? 'ok' : 'miss'), match ? target[i] : '_');
            diffBox.appendChild(ch);
          }
          input.focus();
          input.select();
        }
      });
    }

    // ---------- 2. LETTER SCRAMBLE ----------
    function renderScramble(item) {
      let hadMistake = false;
      const letters = item.word.split('');
      let scrambled = shuffle(letters);
      if (scrambled.join('') === item.word && letters.length > 2) {
        scrambled = letters.slice().reverse();
      }

      const { wrap, hintNode } = buildAudioAndHintBar(item, settings);
      board.appendChild(wrap);
      if (hintNode) board.appendChild(hintNode);

      const slotsWrap = el('div', 'answer-slots');
      const bankWrap = el('div', 'tile-bank');
      const feedback = el('div', 'game-feedback');

      const chosen = []; // array of tile indices

      function renderSlotsAndTiles() {
        slotsWrap.innerHTML = '';
        bankWrap.innerHTML = '';

        for (let i = 0; i < letters.length; i++) {
          const tileIdx = chosen[i];
          const ch = tileIdx !== undefined ? scrambled[tileIdx] : '';
          const slot = el('button', 'slot-box' + (ch ? ' filled' : ''), ch);
          slot.type = 'button';
          slot.setAttribute('aria-label', ch ? `Remove letter ${ch}` : 'Empty letter slot');
          if (ch) {
            slot.addEventListener('click', () => {
              chosen.splice(i, 1);
              global.SpellAudio.playPop();
              feedback.textContent = '';
              renderSlotsAndTiles();
            });
          }
          slotsWrap.appendChild(slot);
        }

        scrambled.forEach((ch, idx) => {
          const tile = el('button', 'letter-tile', ch === ' ' ? '␣' : ch);
          tile.type = 'button';
          tile.disabled = chosen.includes(idx);
          tile.addEventListener('click', () => {
            if (chosen.includes(idx)) return;
            chosen.push(idx);
            global.SpellAudio.playPop();
            renderSlotsAndTiles();

            if (chosen.length === letters.length) {
              const built = chosen.map((ti) => scrambled[ti]).join('').toLowerCase();
              if (built === item.word.toLowerCase()) {
                global.SpellAudio.playSuccess();
                feedback.className = 'game-feedback good';
                feedback.textContent = randomPraise();
                Array.from(slotsWrap.children).forEach((s) => s.classList.add('correct'));
                if (!hadMistake) roundCorrect++;
                if (callbacks.onResult) callbacks.onResult(item.word, !hadMistake);
                setTimeout(nextWord, 950);
              } else {
                hadMistake = true;
                global.SpellAudio.playTryAgain();
                feedback.className = 'game-feedback try-again';
                feedback.textContent = 'Not quite! Tap any letter above to move it, or tap Clear.';
              }
            }
          });
          bankWrap.appendChild(tile);
        });
      }

      const controls = el('div', 'action-row');
      const btnClear = el('button', 'btn btn-secondary btn-sm', 'Clear Tiles');
      btnClear.type = 'button';
      btnClear.addEventListener('click', () => {
        chosen.length = 0;
        feedback.textContent = '';
        renderSlotsAndTiles();
      });
      controls.appendChild(btnClear);

      board.appendChild(slotsWrap);
      board.appendChild(bankWrap);
      board.appendChild(controls);
      board.appendChild(feedback);

      renderSlotsAndTiles();
      setTimeout(() => global.SpellAudio.speakWord(item.word, { slow: false }), 160);
    }

    // ---------- 3. BALLOON POP (MISSING LETTERS) ----------
    function renderBalloonPop(item) {
      let hadMistake = false;
      const chars = item.word.split('');
      // Pick 1 missing letter for short words, 2 for longer words
      const alphaIndices = chars
        .map((c, idx) => (/[a-z]/i.test(c) ? idx : -1))
        .filter((idx) => idx >= 0);

      const missingCount = alphaIndices.length >= 6 ? 2 : 1;
      const missingIndices = shuffle(alphaIndices).slice(0, missingCount).sort((a, b) => a - b);
      let currentMissingStep = 0;

      const { wrap, hintNode } = buildAudioAndHintBar(item, settings);
      board.appendChild(wrap);
      if (hintNode) board.appendChild(hintNode);

      const promptText = el('div', 'small-muted', 'Pop the balloon with the missing letter!');
      board.appendChild(promptText);

      const slotsWrap = el('div', 'answer-slots');
      const skyWrap = el('div', 'balloon-sky');
      const feedback = el('div', 'game-feedback');

      function renderWordDisplay() {
        slotsWrap.innerHTML = '';
        chars.forEach((ch, idx) => {
          const missingPos = missingIndices.indexOf(idx);
          const isStillMissing = missingPos >= currentMissingStep;
          const isCurrentTarget = missingPos === currentMissingStep;

          const box = el(
            'div',
            'slot-box ' + (isCurrentTarget ? 'missing-target' : isStillMissing ? '' : 'correct'),
            isStillMissing ? '?' : ch
          );
          slotsWrap.appendChild(box);
        });
      }

      function renderBalloons() {
        skyWrap.innerHTML = '';
        const targetIndex = missingIndices[currentMissingStep];
        const correctLetter = chars[targetIndex].toLowerCase();

        const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((l) => l !== correctLetter);
        const distractors = shuffle(alphabet).slice(0, 5);
        const balloonLetters = shuffle([correctLetter].concat(distractors));

        balloonLetters.forEach((letter, i) => {
          const btn = el('button', 'balloon-btn', letter);
          btn.type = 'button';
          btn.style.background = BALLOON_COLORS[i % BALLOON_COLORS.length];
          btn.style.animationDelay = `${(i * 0.25).toFixed(2)}s`;
          btn.setAttribute('aria-label', `Balloon letter ${letter}`);

          btn.addEventListener('click', () => {
            if (letter === correctLetter) {
              btn.classList.add('popped');
              global.SpellAudio.playPop();
              currentMissingStep++;
              renderWordDisplay();

              if (currentMissingStep >= missingIndices.length) {
                global.SpellAudio.playSuccess();
                feedback.className = 'game-feedback good';
                feedback.textContent = randomPraise();
                if (!hadMistake) roundCorrect++;
                if (callbacks.onResult) callbacks.onResult(item.word, !hadMistake);
                setTimeout(nextWord, 950);
              } else {
                feedback.className = 'game-feedback good';
                feedback.textContent = 'Pop! Now find the next missing letter!';
                setTimeout(renderBalloons, 380);
              }
            } else {
              hadMistake = true;
              global.SpellAudio.playTryAgain();
              btn.classList.add('shake');
              feedback.className = 'game-feedback try-again';
              feedback.textContent = `Oops! "${letter.toUpperCase()}" isn't the missing letter. Try another balloon!`;
              setTimeout(() => btn.classList.remove('shake'), 350);
            }
          });
          skyWrap.appendChild(btn);
        });
      }

      board.appendChild(slotsWrap);
      board.appendChild(skyWrap);
      board.appendChild(feedback);

      renderWordDisplay();
      renderBalloons();
      setTimeout(() => global.SpellAudio.speakWord(item.word, { slow: false }), 160);
    }

    // ---------- 4. WORD ROCKET (SPOT THE RIGHT SPELLING) ----------
    function renderWordRocket(item) {
      let hadMistake = false;

      // Rocket fuel meter
      const track = el('div', 'rocket-track');
      track.appendChild(el('span', '', '🚀 Fuel'));
      const meter = el('div', 'rocket-meter');
      const fill = el('div', 'rocket-meter-fill');
      fill.style.width = `${Math.round((index / queue.length) * 100)}%`;
      meter.appendChild(fill);
      track.appendChild(meter);
      track.appendChild(el('span', '', '🪐'));
      board.appendChild(track);

      const { wrap, hintNode } = buildAudioAndHintBar(item, settings);
      board.appendChild(wrap);
      if (hintNode) board.appendChild(hintNode);

      board.appendChild(el('div', 'small-muted', 'Pick the correctly spelled word to fuel the rocket!'));

      const choicesGrid = el('div', 'rocket-choices');
      const feedback = el('div', 'game-feedback');

      const options = shuffle([item.word].concat(generateMisspellings(item.word)));

      options.forEach((opt) => {
        const btn = el('button', 'rocket-choice', opt);
        btn.type = 'button';
        btn.addEventListener('click', () => {
          if (opt.toLowerCase() === item.word.toLowerCase()) {
            btn.classList.add('correct');
            Array.from(choicesGrid.children).forEach((b) => (b.disabled = true));
            fill.style.width = `${Math.round(((index + 1) / queue.length) * 100)}%`;
            global.SpellAudio.playSuccess();
            feedback.className = 'game-feedback good';
            feedback.textContent = 'Fuel added! ' + randomPraise();
            if (!hadMistake) roundCorrect++;
            if (callbacks.onResult) callbacks.onResult(item.word, !hadMistake);
            setTimeout(nextWord, 950);
          } else {
            hadMistake = true;
            btn.classList.add('wrong');
            btn.disabled = true;
            global.SpellAudio.playTryAgain();
            feedback.className = 'game-feedback try-again';
            feedback.textContent = 'Look closely at the letters and try another choice!';
          }
        });
        choicesGrid.appendChild(btn);
      });

      board.appendChild(choicesGrid);
      board.appendChild(feedback);

      setTimeout(() => global.SpellAudio.speakWord(item.word, { slow: false }), 160);
    }

    // ---------- 5. STUDY FLASHCARDS ----------
    function renderFlashcard(item) {
      const card = el('div', 'flashcard');
      card.appendChild(el('div', 'flashcard-word', item.word));

      const lettersRow = el('div', 'flashcard-letters');
      item.word.split('').forEach((ch) => {
        lettersRow.appendChild(el('span', 'fc-letter', ch === ' ' ? '␣' : ch));
      });
      card.appendChild(lettersRow);

      if (item.hint) {
        card.appendChild(el('div', 'hint-box', `💬 ${item.hint}`));
      }

      const audioRow = el('div', 'audio-controls');
      const btnHear = el('button', 'speak-btn', '🔊 Hear Word');
      btnHear.type = 'button';
      btnHear.addEventListener('click', () => global.SpellAudio.speakWord(item.word, { slow: false, userInitiated: true }));

      const btnSlow = el('button', 'slow-btn', '🐢 Hear Slowly');
      btnSlow.type = 'button';
      btnSlow.addEventListener('click', () => global.SpellAudio.speakWord(item.word, { slow: true, userInitiated: true }));

      audioRow.appendChild(btnHear);
      audioRow.appendChild(btnSlow);
      card.appendChild(audioRow);

      board.appendChild(card);

      const navRow = el('div', 'action-row');
      const btnPrev = el('button', 'btn btn-secondary', '← Previous');
      btnPrev.type = 'button';
      btnPrev.disabled = index === 0;
      btnPrev.addEventListener('click', () => {
        if (index > 0) {
          index--;
          renderCurrent();
        }
      });

      const btnNext = el(
        'button',
        'btn btn-primary',
        index === queue.length - 1 ? 'Finish Studying ✓' : 'Next Word →'
      );
      btnNext.type = 'button';
      btnNext.addEventListener('click', () => {
        global.SpellAudio.playPop();
        nextWord();
      });

      navRow.appendChild(btnPrev);
      navRow.appendChild(btnNext);
      board.appendChild(navRow);

      setTimeout(() => global.SpellAudio.speakWord(item.word, { slow: false }), 160);
    }

    renderCurrent();
  }

  global.SpellGames = {
    startGame,
    launchConfetti,
    setConfettiStyle
  };
})(window);
