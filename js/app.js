/* =========================================================
   SpellSpark Main App Controller
   Connects Student Arcade, Teacher Portal, and Safety Layer
   ========================================================= */
(function (global) {
  'use strict';

  const STARTER_PACKS = {
    grade1: {
      title: 'Week 1: Friendly Everyday Words (Grades 1–2)',
      words: [
        { word: 'happy', hint: 'Smiling because you feel joyful.' },
        { word: 'cloud', hint: 'Fluffy white shape floating in the sky.' },
        { word: 'friend', hint: 'Someone you love to play with.' },
        { word: 'apple', hint: 'A crunchy red or green fruit.' },
        { word: 'green', hint: 'The color of grass and leaves.' },
        { word: 'smile', hint: 'What your face does when you are glad.' },
        { word: 'train', hint: 'It rides along metal tracks.' },
        { word: 'water', hint: 'Clear drink that helps plants grow.' },
        { word: 'puppy', hint: 'A playful baby dog.' },
        { word: 'plant', hint: 'A living thing with roots and leaves.' }
      ]
    },
    grade3: {
      title: 'Week 1: Space & Adventure (Grades 3–4)',
      words: [
        { word: 'planet', hint: 'Earth is a blue one orbiting the sun.' },
        { word: 'rocket', hint: 'A spacecraft that blasts off into space.' },
        { word: 'galaxy', hint: 'A giant swirling group of billions of stars.' },
        { word: 'bright', hint: 'Shining with lots of light.' },
        { word: 'castle', hint: 'A huge stone building with towers.' },
        { word: 'island', hint: 'Land completely surrounded by water.' },
        { word: 'bridge', hint: 'Helps you cross over a river.' },
        { word: 'forest', hint: 'A large area filled with tall trees.' },
        { word: 'compass', hint: 'Tool that points north to help you navigate.' },
        { word: 'explore', hint: 'To travel and discover new places.' }
      ]
    },
    grade5: {
      title: 'Week 1: Science & Discovery (Grades 5–6)',
      words: [
        { word: 'gravity', hint: 'The force that pulls objects toward Earth.' },
        { word: 'eclipse', hint: 'When the moon or Earth blocks sunlight.' },
        { word: 'habitat', hint: 'The natural home of an animal or plant.' },
        { word: 'volcano', hint: 'A mountain that can erupt with lava.' },
        { word: 'measure', hint: 'To find the size, length, or amount of something.' },
        { word: 'weather', hint: 'Rain, sun, wind, or snow outside.' },
        { word: 'energy', hint: 'Power that makes things move or work.' },
        { word: 'oxygen', hint: 'The gas in air that we breathe.' },
        { word: 'glacier', hint: 'A slow-moving river of thick ice.' },
        { word: 'circuit', hint: 'A closed path that electricity flows through.' }
      ]
    }
  };

  const LEVELS = [
    { min: 0, max: 5, label: '🌱 Level 1: Word Sprout' },
    { min: 5, max: 15, label: '🧭 Level 2: Letter Explorer' },
    { min: 15, max: 30, label: '🚀 Level 3: Spelling Rocket' },
    { min: 30, max: 50, label: '⚡ Level 4: Super Speller' },
    { min: 50, max: 50, label: '👑 Level 5: Word Wizard' }
  ];

  const STICKERS = [
    { emoji: '🌟', title: 'First Star (Earn 1 star)', need: 1 },
    { emoji: '🔥', title: 'Rising Star (Earn 6 stars)', need: 6 },
    { emoji: '🎈', title: 'Balloon Hero (Earn 12 stars)', need: 12 },
    { emoji: '🚀', title: 'Space Explorer (Earn 20 stars)', need: 20 },
    { emoji: '🦄', title: 'Rainbow Speller (Earn 35 stars)', need: 35 },
    { emoji: '👑', title: 'Spelling Champ (Earn 50 stars)', need: 50 }
  ];

  const SHOP_ITEMS = {
    hats: [
      { id: 'hat-none', name: 'No Hat', icon: '✨', value: '', cost: 0 },
      { id: 'hat-bow', name: 'Pink Bow', icon: '🎀', value: '🎀', cost: 4 },
      { id: 'hat-shades', name: 'Cool Shades', icon: '🕶️', value: '🕶️', cost: 4 },
      { id: 'hat-cowboy', name: 'Cowboy Hat', icon: '🤠', value: '🤠', cost: 5 },
      { id: 'hat-crown', name: 'Gold Crown', icon: '👑', value: '👑', cost: 6 },
      { id: 'hat-tophat', name: 'Magic Hat', icon: '🎩', value: '🎩', cost: 6 },
      { id: 'hat-grad', name: 'Smart Cap', icon: '🎓', value: '🎓', cost: 8 },
      { id: 'hat-cap', name: 'Baseball Cap', icon: '🧢', value: '🧢', cost: 12 },
      { id: 'hat-headphones', name: 'DJ Headphones', icon: '🎧', value: '🎧', cost: 15 },
      { id: 'hat-flower', name: 'Flower Crown', icon: '🌸', value: '🌸', cost: 18 },
      { id: 'hat-party', name: 'Party Hat', icon: '🥳', value: '🥳', cost: 20 },
      { id: 'hat-butterfly', name: 'Butterfly Clip', icon: '🦋', value: '🦋', cost: 25 },
      { id: 'hat-diamond', name: 'Diamond Gem', icon: '💎', value: '💎', cost: 35, tier: 'mega' },
      { id: 'hat-flame', name: 'Flame Crown', icon: '🔥', value: '🔥', cost: 50, tier: 'mega' },
      { id: 'hat-lightning', name: 'Lightning Crown', icon: '⚡', value: '⚡', cost: 60, tier: 'mega' },
      { id: 'hat-rainbow', name: 'Rainbow Halo', icon: '🌈', value: '🌈', cost: 85, tier: 'mega' },
      { id: 'hat-trophy', name: 'Grand Trophy', icon: '🏆', value: '🏆', cost: 100, tier: 'mega' },
      { id: 'hat-ufo', name: 'Mini UFO', icon: '🛸', value: '🛸', cost: 150, tier: 'mega' },
      { id: 'hat-galaxy', name: 'Galaxy Crown', icon: '🌟', value: '🌟', cost: 250, tier: 'ultra' }
    ],
    buddies: [
      { id: 'buddy-trex', name: 'T-Rex', icon: '🦖', value: '🦖', cost: 6 },
      { id: 'buddy-dragon', name: 'Dragon', icon: '🐉', value: '🐉', cost: 8 },
      { id: 'buddy-robot', name: 'Robot', icon: '🤖', value: '🤖', cost: 8 },
      { id: 'buddy-mermaid', name: 'Mermaid', icon: '🧜‍♀️', value: '🧜‍♀️', cost: 10 },
      { id: 'buddy-alien', name: 'Space Alien', icon: '👾', value: '👾', cost: 10 },
      { id: 'buddy-hero', name: 'Superhero', icon: '🦸', value: '🦸', cost: 12 },
      { id: 'buddy-shark', name: 'Shark', icon: '🦈', value: '🦈', cost: 15 },
      { id: 'buddy-flamingo', name: 'Flamingo', icon: '🦩', value: '🦩', cost: 18 },
      { id: 'buddy-sloth', name: 'Chill Sloth', icon: '🦥', value: '🦥', cost: 20 },
      { id: 'buddy-bronto', name: 'Brontosaurus', icon: '🦕', value: '🦕', cost: 25 },
      { id: 'buddy-raccoon', name: 'Raccoon', icon: '🦝', value: '🦝', cost: 30 },
      { id: 'buddy-unicorn', name: 'Mythic Unicorn', icon: '🦄', value: '🦄', cost: 40, tier: 'mega' },
      { id: 'buddy-ninja', name: 'Word Ninja', icon: '🥷', value: '🥷', cost: 55, tier: 'mega' },
      { id: 'buddy-fairy', name: 'Star Fairy', icon: '🧚', value: '🧚', cost: 65, tier: 'mega' },
      { id: 'buddy-wizard', name: 'Word Wizard', icon: '🧙', value: '🧙', cost: 75, tier: 'mega' },
      { id: 'buddy-whale', name: 'Blue Whale', icon: '🐋', value: '🐋', cost: 90, tier: 'mega' },
      { id: 'buddy-genie', name: 'Spelling Genie', icon: '🧞', value: '🧞', cost: 100, tier: 'mega' },
      { id: 'buddy-legend', name: 'Star Legend', icon: '🌠', value: '🌠', cost: 150, tier: 'mega' },
      { id: 'buddy-phoenix', name: 'Fire Phoenix', icon: '🦅', value: '🦅', cost: 220, tier: 'ultra' },
      { id: 'buddy-planet', name: 'Planet Buddy', icon: '🪐', value: '🪐', cost: 300, tier: 'ultra' },
      { id: 'buddy-diamond', name: 'Diamond Buddy', icon: '💠', value: '💠', cost: 400, tier: 'ultra' }
    ],
    pets: [
      { id: 'pet-none', name: 'No Pet', icon: '✨', value: '', cost: 0 },
      { id: 'pet-chick', name: 'Baby Chick', icon: '🐣', value: '🐣', cost: 10 },
      { id: 'pet-puppy', name: 'Tiny Puppy', icon: '🐶', value: '🐶', cost: 15 },
      { id: 'pet-kitten', name: 'Little Kitten', icon: '🐱', value: '🐱', cost: 15 },
      { id: 'pet-bunny', name: 'Fluffy Bunny', icon: '🐰', value: '🐰', cost: 20 },
      { id: 'pet-bee', name: 'Spelling Bee', icon: '🐝', value: '🐝', cost: 25 },
      { id: 'pet-frog', name: 'Lucky Frog', icon: '🐸', value: '🐸', cost: 30 },
      { id: 'pet-butterfly', name: 'Magic Butterfly', icon: '🦋', value: '🦋', cost: 45, tier: 'mega' },
      { id: 'pet-duck', name: 'Golden Duck', icon: '🐥', value: '🐥', cost: 70, tier: 'mega' },
      { id: 'pet-dragon', name: 'Baby Dragon', icon: '🐉', value: '🐉', cost: 120, tier: 'mega' },
      { id: 'pet-pegasus', name: 'Mini Unicorn', icon: '🦄', value: '🦄', cost: 200, tier: 'ultra' },
      { id: 'pet-cyber', name: 'Cyber Pet', icon: '👾', value: '👾', cost: 300, tier: 'ultra' }
    ],
    themes: [
      { id: 'theme-default', name: 'Rainbow Sky', icon: '🌈', value: '', cost: 0 },
      { id: 'theme-ocean', name: 'Ocean Splash', icon: '🌊', value: 'theme-ocean', cost: 8 },
      { id: 'theme-candy', name: 'Candy Land', icon: '🍬', value: 'theme-candy', cost: 8 },
      { id: 'theme-jungle', name: 'Dino Jungle', icon: '🌲', value: 'theme-jungle', cost: 10 },
      { id: 'theme-space', name: 'Outer Space', icon: '🚀', value: 'theme-space', cost: 10 },
      { id: 'theme-sunset', name: 'Sunset Beach', icon: '🌅', value: 'theme-sunset', cost: 15 },
      { id: 'theme-winter', name: 'Snowy Winter', icon: '❄️', value: 'theme-winter', cost: 20 },
      { id: 'theme-cherry', name: 'Cherry Blossom', icon: '🌸', value: 'theme-cherry', cost: 25 },
      { id: 'theme-volcano', name: 'Lava Volcano', icon: '🌋', value: 'theme-volcano', cost: 45, tier: 'mega' },
      { id: 'theme-aurora', name: 'Northern Lights', icon: '🌙', value: 'theme-aurora', cost: 60, tier: 'mega' },
      { id: 'theme-gold', name: 'Golden Palace', icon: '✨', value: 'theme-gold', cost: 80, tier: 'mega' },
      { id: 'theme-neon', name: 'Neon Arcade', icon: '🕹️', value: 'theme-neon', cost: 100, tier: 'mega' },
      { id: 'theme-supernova', name: 'Supernova', icon: '🌌', value: 'theme-supernova', cost: 120, tier: 'mega' },
      { id: 'theme-crystal', name: 'Crystal Kingdom', icon: '💎', value: 'theme-crystal', cost: 220, tier: 'ultra' },
      { id: 'theme-rainbow-galaxy', name: 'Rainbow Galaxy', icon: '🌟', value: 'theme-rainbow-galaxy', cost: 350, tier: 'ultra' }
    ],
    confetti: [
      { id: 'conf-classic', name: 'Classic Confetti', icon: '🎊', value: null, cost: 0 },
      { id: 'conf-stars', name: 'Gold Stars', icon: '⭐', value: ['⭐', '🌟', '✨'], cost: 15 },
      { id: 'conf-balloons', name: 'Party Balloons', icon: '🎈', value: ['🎈', '🎉', '🎊'], cost: 20 },
      { id: 'conf-hearts', name: 'Floating Hearts', icon: '💖', value: ['💖', '💜', '💙', '💛'], cost: 25 },
      { id: 'conf-pizza', name: 'Pizza Party', icon: '🍕', value: ['🍕', '🍩', '🧁'], cost: 35 },
      { id: 'conf-dinos', name: 'Dino Stampede', icon: '🦖', value: ['🦖', '🦕', '🌋'], cost: 50, tier: 'mega' },
      { id: 'conf-rockets', name: 'Rocket Blast', icon: '🚀', value: ['🚀', '🪐', '⭐'], cost: 80, tier: 'mega' },
      { id: 'conf-rainbow', name: 'Rainbow Magic', icon: '🌈', value: ['🌈', '🦄', '✨'], cost: 150, tier: 'mega' },
      { id: 'conf-diamonds', name: 'Diamond Shower', icon: '💎', value: ['💎', '👑', '✨'], cost: 250, tier: 'ultra' },
      { id: 'conf-champion', name: 'Champion Rain', icon: '🏆', value: ['🏆', '🥇', '👑', '🌟'], cost: 500, tier: 'ultra' }
    ]
  };

  // ==================== STATE ====================
  const state = {
    mode: 'student', // 'student' | 'teacher'
    teacherUnlocked: false,
    adultCheck: null,
    activeShopTab: 'hats',
    weekTitle: '',
    words: [],
    settings: {
      profanityFilter: true,
      ttsEnabled: true,
      allowHints: true,
      soundEnabled: true,
      easyRead: false
    },
    student: {
      avatar: '🦊',
      nickname: 'Cosmic Fox',
      stars: 0,
      totalStars: 0,
      streak: 0,
      hat: '',
      pet: '',
      theme: '',
      confetti: 'conf-classic',
      owned: ['hat-none', 'pet-none', 'theme-default', 'conf-classic']
    },
    // Anonymous word-level stats only (zero PII)
    wordStats: {} // { [word]: { right: number, attempts: number } }
  };

  function loadState() {
    const S = global.SpellSafety;
    const savedWords = S.storageGet('words', null);
    if (Array.isArray(savedWords)) {
      state.words = savedWords;
      state.weekTitle = S.storageGet('week_title', 'This Week\'s Spelling Words');
    } else {
      // First-time launch: load Grades 3-4 starter pack so kids can play immediately
      state.weekTitle = STARTER_PACKS.grade3.title;
      state.words = STARTER_PACKS.grade3.words.slice();
      S.storageSet('week_title', state.weekTitle);
      S.storageSet('words', state.words);
    }

    state.settings = Object.assign(state.settings, S.storageGet('settings', {}));
    state.student = Object.assign(state.student, S.storageGet('student_local', {
      avatar: S.SAFE_AVATARS[0],
      nickname: S.randomSafeNickname(),
      stars: 0,
      totalStars: 0,
      streak: 0,
      hat: '',
      pet: '',
      theme: '',
      confetti: 'conf-classic',
      owned: ['hat-none', 'pet-none', 'theme-default', 'conf-classic']
    }));
    if (typeof state.student.totalStars !== 'number' || state.student.totalStars < state.student.stars) {
      state.student.totalStars = state.student.stars || 0;
    }
    if (!Array.isArray(state.student.owned)) {
      state.student.owned = ['hat-none', 'pet-none', 'theme-default', 'conf-classic'];
    }
    state.wordStats = S.storageGet('word_stats', {});

    // Apply audio & display settings
    global.SpellAudio.setSoundEnabled(state.settings.soundEnabled);
    global.SpellAudio.setTTSEnabled(state.settings.ttsEnabled);
    document.body.classList.toggle('easy-read', Boolean(state.settings.easyRead));
    applyStudentTheme();
    applyStudentConfetti();
  }

  function saveWords() {
    global.SpellSafety.storageSet('week_title', state.weekTitle);
    global.SpellSafety.storageSet('words', state.words);
    updateShareLinkUI();
  }

  const PUBLIC_SITE_URL = 'https://alizarosansky.github.io/spelling-practice/';

  function buildShareUrl() {
    const isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(global.location.hostname) || global.location.protocol === 'file:';
    const base = isLocal ? PUBLIC_SITE_URL : global.location.href.split('#')[0].split('?')[0];
    if (!state.words || state.words.length === 0) return base;
    const includeHints = Boolean($('toggleShareHints') && $('toggleShareHints').checked);
    const compact = global.SpellSafety.encodeCompactShare(state.weekTitle, state.words, includeHints);
    return compact ? `${base}#w=${compact}` : base;
  }

  function updateShareLinkUI() {
    const input = $('shareLinkInput');
    const emailBtn = $('btnEmailParents');
    if (!input || !emailBtn) return;

    const url = buildShareUrl();
    input.value = url;

    const title = state.weekTitle || 'This Week\'s Spelling Words';
    const subject = `Spelling Practice Games: ${title}`;
    const body = [
      'Hi families,',
      '',
      `Here is our spelling practice link for ${title} (${state.words.length} words)!`,
      'Click the link below and this week\'s spelling words will load automatically for the games:',
      '',
      url,
      '',
      'No account or sign-in is needed. Have fun practicing!'
    ].join('\n');

    emailBtn.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function loadSharedListFromHash() {
    const combined = String(global.location.hash || '') + '&' + String(global.location.search || '').replace(/^\?/, '');
    let decoded = null;

    const compactMatch = combined.match(/(?:^|[#&])w=([^&#]+)/);
    if (compactMatch) {
      decoded = global.SpellSafety.decodeCompactShare(compactMatch[1], state.settings.profanityFilter);
    } else {
      const legacyMatch = combined.match(/(?:^|[#&])list=([A-Za-z0-9\-_]+)/);
      if (legacyMatch) {
        decoded = global.SpellSafety.decodeShareList(legacyMatch[1], state.settings.profanityFilter);
      }
    }

    if (!decoded) return false;

    state.weekTitle = decoded.title;
    state.words = decoded.words;
    global.SpellSafety.storageSet('week_title', state.weekTitle);
    global.SpellSafety.storageSet('words', state.words);

    const notice = $('sharedListNotice');
    const noticeText = $('sharedListNoticeText');
    if (notice && noticeText) {
      noticeText.textContent = `📚 Ready to play! Loaded "${decoded.title}" (${decoded.words.length} spelling words).`;
      notice.classList.remove('hidden');
    }
    return true;
  }

  function saveSettings() {
    global.SpellSafety.storageSet('settings', state.settings);
  }

  function saveStudent() {
    global.SpellSafety.storageSet('student_local', state.student);
  }

  function saveStats() {
    global.SpellSafety.storageSet('word_stats', state.wordStats);
  }

  // ==================== DOM HELPERS ====================
  const $ = (id) => document.getElementById(id);

  function showTeacherFeedback(message, isWarn) {
    const banner = $('teacherFeedback');
    banner.textContent = message;
    banner.className = 'feedback-banner ' + (isWarn ? 'warn' : 'ok');
    banner.classList.remove('hidden');
  }

  // ==================== VIEW SWITCHING ====================
  function switchMode(newMode) {
    state.mode = newMode;
    const isStudent = newMode === 'student';

    // Always auto-lock Teacher portal when returning to Student side!
    if (isStudent) {
      state.teacherUnlocked = false;
      $('pinInput').value = '';
      $('pinError').classList.add('hidden');
      $('adultResetBox').classList.add('hidden');
    }

    $('studentView').classList.toggle('hidden', !isStudent);
    $('teacherView').classList.toggle('hidden', isStudent);

    $('btnStudentMode').classList.toggle('active', isStudent);
    $('btnStudentMode').setAttribute('aria-pressed', String(isStudent));
    $('btnTeacherMode').classList.toggle('active', !isStudent);
    $('btnTeacherMode').setAttribute('aria-pressed', String(!isStudent));

    if (isStudent) {
      exitGameToHub();
      renderStudentView();
    } else {
      renderTeacherView();
    }
  }

  function showStarPopup(amount) {
    const pop = document.createElement('div');
    pop.className = 'star-pop';
    pop.textContent = `+${amount} ⭐`;
    pop.style.left = `${46 + Math.random() * 8}%`;
    pop.style.top = '42%';
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1100);
  }

  function applyStudentTheme() {
    document.body.classList.remove(
      'theme-space', 'theme-ocean', 'theme-candy', 'theme-jungle',
      'theme-volcano', 'theme-gold', 'theme-supernova',
      'theme-sunset', 'theme-winter', 'theme-cherry',
      'theme-aurora', 'theme-neon', 'theme-crystal', 'theme-rainbow-galaxy'
    );
    if (state.student.theme) {
      document.body.classList.add(state.student.theme);
    }
  }

  function applyStudentConfetti() {
    if (!global.SpellGames || typeof global.SpellGames.setConfettiStyle !== 'function') return;
    const match = SHOP_ITEMS.confetti.find((c) => c.id === state.student.confetti);
    global.SpellGames.setConfettiStyle(match ? match.value : null);
  }

  function renderAdventureBar() {
    const stars = Math.max(state.student.totalStars || 0, state.student.stars || 0);
    let level = LEVELS[0];
    for (let i = 0; i < LEVELS.length; i++) {
      if (stars >= LEVELS[i].min) level = LEVELS[i];
    }

    const badgeEl = $('studentLevelBadge');
    const nextEl = $('studentLevelNext');
    const fillEl = $('studentLevelFill');
    const rowEl = $('stickerRow');

    if (badgeEl) badgeEl.textContent = level.label;
    if (nextEl && fillEl) {
      if (stars >= 50) {
        nextEl.textContent = 'Max Level! 🎉';
        fillEl.style.width = '100%';
      } else {
        const remaining = level.max - stars;
        const pct = Math.max(8, Math.round(((stars - level.min) / (level.max - level.min)) * 100));
        nextEl.textContent = `${remaining} ⭐ to next level`;
        fillEl.style.width = `${pct}%`;
      }
    }

    if (rowEl) {
      rowEl.innerHTML = '';
      STICKERS.forEach((s) => {
        const unlocked = stars >= s.need;
        const badge = document.createElement('span');
        badge.className = 'sticker-badge ' + (unlocked ? 'unlocked' : 'locked');
        badge.textContent = s.emoji;
        badge.title = unlocked ? `Unlocked! ${s.title}` : `Locked — ${s.title}`;
        badge.setAttribute('aria-label', badge.title);
        rowEl.appendChild(badge);
      });
    }
  }

  // ==================== STUDENT RENDERING ====================
  function renderStudentView() {
    $('studentAvatar').textContent = state.student.avatar;
    const hatEl = $('studentHat');
    if (hatEl) {
      hatEl.textContent = state.student.hat || '';
      hatEl.classList.toggle('hidden', !state.student.hat);
    }
    const petEl = $('studentPet');
    if (petEl) {
      petEl.textContent = state.student.pet || '';
      petEl.classList.toggle('hidden', !state.student.pet);
    }
    $('studentNickname').textContent = state.student.nickname;
    $('studentWeekTitle').textContent = state.weekTitle || 'Weekly Spelling Words';
    $('studentWordCount').textContent = `${state.words.length} ${state.words.length === 1 ? 'word' : 'words'}`;
    $('starCount').textContent = String(state.student.stars);
    $('streakCount').textContent = String(state.student.streak);
    renderAdventureBar();

    const hasWords = state.words.length > 0;
    $('emptyWordsNotice').classList.toggle('hidden', hasWords);
    $('gameGrid').classList.toggle('hidden', !hasWords);
  }

  // ==================== STAR SHOP ====================
  function isShopItemEquipped(category, item) {
    if (category === 'hats') return (state.student.hat || '') === item.value;
    if (category === 'buddies') return state.student.avatar === item.value;
    if (category === 'pets') return (state.student.pet || '') === item.value;
    if (category === 'themes') return (state.student.theme || '') === item.value;
    if (category === 'confetti') return (state.student.confetti || 'conf-classic') === item.id;
    return false;
  }

  function equipShopItem(category, item) {
    if (category === 'hats') state.student.hat = item.value;
    if (category === 'buddies') state.student.avatar = item.value;
    if (category === 'pets') state.student.pet = item.value;
    if (category === 'themes') {
      state.student.theme = item.value;
      applyStudentTheme();
    }
    if (category === 'confetti') {
      state.student.confetti = item.id;
      applyStudentConfetti();
      global.SpellGames.launchConfetti();
    }
    saveStudent();
    renderStudentView();
  }

  function renderStarShop(feedbackMsg) {
    const balEl = $('shopStarBalance');
    const msgEl = $('shopMessage');
    const grid = $('shopGrid');
    if (!grid) return;

    if (balEl) balEl.textContent = `${state.student.stars} ⭐`;
    if (msgEl && feedbackMsg !== undefined) msgEl.textContent = feedbackMsg;

    const category = state.activeShopTab || 'hats';
    const items = SHOP_ITEMS[category] || [];
    grid.innerHTML = '';

    items.forEach((item) => {
      const owned = item.cost === 0 || state.student.owned.includes(item.id);
      const equipped = isShopItemEquipped(category, item);

      const card = document.createElement('div');
      const tierClass = !equipped
        ? (item.tier === 'ultra' ? ' ultra' : item.tier === 'mega' ? ' legendary' : '')
        : '';
      card.className = 'shop-item' + (equipped ? ' equipped' : '') + tierClass;

      if (item.tier === 'ultra' || item.tier === 'mega') {
        const tag = document.createElement('span');
        tag.className = 'shop-tier-tag';
        tag.textContent = item.tier === 'ultra' ? '💎 Ultra Legend' : '★ Mega Goal';
        card.appendChild(tag);
      }

      const icon = document.createElement('div');
      icon.className = 'shop-item-icon';
      icon.textContent = item.icon;

      const name = document.createElement('div');
      name.className = 'shop-item-name';
      name.textContent = item.name;

      const btn = document.createElement('button');
      btn.type = 'button';

      if (equipped) {
        btn.className = 'shop-item-btn equipped';
        btn.textContent = 'Equipped ✓';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'shop-item-btn equip';
        btn.textContent = 'Equip';
        btn.addEventListener('click', () => {
          global.SpellAudio.playPop();
          equipShopItem(category, item);
          renderStarShop(`Equipped ${item.name}!`);
        });
      } else {
        btn.className = 'shop-item-btn buy';
        btn.textContent = `Buy • ${item.cost} ⭐`;
        btn.disabled = state.student.stars < item.cost;
        btn.addEventListener('click', () => {
          if (state.student.stars < item.cost) return;
          state.student.stars -= item.cost;
          if (!state.student.owned.includes(item.id)) {
            state.student.owned.push(item.id);
          }
          equipShopItem(category, item);
          global.SpellAudio.playFanfare();
          global.SpellGames.launchConfetti();
          renderStarShop(`🎉 Unlocked ${item.name}!`);
        });
      }

      card.appendChild(icon);
      card.appendChild(name);
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function openStarShop() {
    global.SpellAudio.playPop();
    renderStarShop('');
    $('starShopModal').classList.remove('hidden');
  }

  function launchGame(gameId) {
    if (state.words.length === 0) return;
    $('studentHub').classList.add('hidden');
    $('gameStage').classList.remove('hidden');

    global.SpellGames.startGame(gameId, state.words, state.settings, {
      onResult: (word, firstTryRight) => {
        // Update anonymous word-level stats
        const key = word.toLowerCase();
        if (!state.wordStats[key]) {
          state.wordStats[key] = { right: 0, attempts: 0 };
        }
        state.wordStats[key].attempts += 1;
        if (firstTryRight) {
          state.wordStats[key].right += 1;
          state.student.stars += 2;
          state.student.totalStars = (state.student.totalStars || 0) + 2;
          state.student.streak += 1;
          showStarPopup(2);
        } else {
          state.student.stars += 1; // Still earn a star for finishing!
          state.student.totalStars = (state.student.totalStars || 0) + 1;
          state.student.streak = 0;
          showStarPopup(1);
        }
        saveStats();
        saveStudent();
        $('starCount').textContent = String(state.student.stars);
        $('streakCount').textContent = String(state.student.streak);
        renderAdventureBar();
      },
      onExit: () => {
        exitGameToHub();
      }
    });
  }

  function exitGameToHub() {
    $('gameStage').classList.add('hidden');
    $('studentHub').classList.remove('hidden');
    if ('speechSynthesis' in global) {
      try { global.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  // ==================== TEACHER RENDERING ====================
  function renderTeacherView() {
    $('teacherGate').classList.toggle('hidden', state.teacherUnlocked);
    $('teacherDashboard').classList.toggle('hidden', !state.teacherUnlocked);
    $('adultResetBox').classList.add('hidden');

    if (!state.teacherUnlocked) {
      $('pinHint').classList.toggle('hidden', !global.SpellSafety.isDefaultPin());
      setTimeout(() => $('pinInput').focus(), 80);
      return;
    }

    $('weekTitleInput').value = state.weekTitle;
    $('toggleProfanityFilter').checked = state.settings.profanityFilter;
    $('toggleTTS').checked = state.settings.ttsEnabled;
    $('toggleHints').checked = state.settings.allowHints;

    renderTeacherWordList();
    renderInsights();
    updateShareLinkUI();
  }

  function renderTeacherWordList() {
    const list = $('teacherWordList');
    list.innerHTML = '';
    $('teacherWordCount').textContent = String(state.words.length);

    if (state.words.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'small-muted';
      empty.textContent = 'No words yet. Type, upload a file, or pick a Starter Pack above!';
      list.appendChild(empty);
      return;
    }

    state.words.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'word-item';

      const main = document.createElement('div');
      main.className = 'word-item-main';

      const wordSpan = document.createElement('span');
      wordSpan.className = 'word-item-word';
      wordSpan.textContent = item.word;
      main.appendChild(wordSpan);

      if (item.hint) {
        const hintSpan = document.createElement('span');
        hintSpan.className = 'word-item-hint';
        hintSpan.textContent = item.hint;
        main.appendChild(hintSpan);
      }

      const actions = document.createElement('div');
      actions.className = 'word-item-actions';

      const btnHear = document.createElement('button');
      btnHear.type = 'button';
      btnHear.className = 'mini-icon-btn';
      btnHear.title = 'Test pronunciation';
      btnHear.textContent = '🔊';
      btnHear.addEventListener('click', () => global.SpellAudio.speakWord(item.word));

      const btnEditHint = document.createElement('button');
      btnEditHint.type = 'button';
      btnEditHint.className = 'mini-icon-btn';
      btnEditHint.title = 'Add or edit hint';
      btnEditHint.textContent = '💡';
      btnEditHint.addEventListener('click', () => {
        const nextHint = global.prompt(`Optional hint sentence for "${item.word}":`, item.hint || '');
        if (nextHint !== null) {
          const clean = global.SpellSafety.sanitizeHint(nextHint);
          if (state.settings.profanityFilter && global.SpellSafety.containsBlockedWord(clean)) {
            showTeacherFeedback('That hint contained a blocked word and was not saved.', true);
            return;
          }
          state.words[idx].hint = clean;
          saveWords();
          renderTeacherWordList();
        }
      });

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'mini-icon-btn del';
      btnDel.title = 'Remove word';
      btnDel.textContent = '🗑️';
      btnDel.addEventListener('click', () => {
        state.words.splice(idx, 1);
        saveWords();
        renderTeacherWordList();
      });

      actions.appendChild(btnHear);
      actions.appendChild(btnEditHint);
      actions.appendChild(btnDel);

      li.appendChild(main);
      li.appendChild(actions);
      list.appendChild(li);
    });
  }

  function renderInsights() {
    const box = $('insightsContent');
    box.innerHTML = '';

    const entries = Object.entries(state.wordStats).filter(([, v]) => v.attempts > 0);
    if (entries.length === 0) {
      const p = document.createElement('p');
      p.className = 'small-muted';
      p.textContent = 'No games played yet on this device. Once students play, tricky words will appear here.';
      box.appendChild(p);
      return;
    }

    // Sort by lowest accuracy first so teachers see which words need extra review
    entries.sort((a, b) => (a[1].right / a[1].attempts) - (b[1].right / b[1].attempts));

    entries.slice(0, 6).forEach(([word, stat]) => {
      const pct = Math.round((stat.right / stat.attempts) * 100);
      const row = document.createElement('div');
      row.className = 'insight-row';

      const left = document.createElement('span');
      left.textContent = word;

      const right = document.createElement('span');
      right.textContent = `${pct}% (${stat.right}/${stat.attempts})`;
      right.style.color = pct >= 80 ? '#059669' : '#ea580c';

      row.appendChild(left);
      row.appendChild(right);
      box.appendChild(row);
    });
  }

  function applyImportedWords(rawText, replaceAll) {
    const { accepted, blocked } = global.SpellSafety.parseWordInput(
      rawText,
      state.settings.profanityFilter
    );

    if (accepted.length === 0 && blocked.length === 0) {
      showTeacherFeedback('No valid words found. Please enter words with 2–28 letters.', true);
      return;
    }

    if (replaceAll) {
      state.words = accepted;
    } else {
      const existing = new Set(state.words.map((w) => w.word.toLowerCase()));
      accepted.forEach((item) => {
        if (!existing.has(item.word.toLowerCase())) {
          state.words.push(item);
          existing.add(item.word.toLowerCase());
        }
      });
    }

    saveWords();
    renderTeacherWordList();

    const wordLabel = accepted.length === 1 ? 'word' : 'words';
    if (blocked.length > 0) {
      showTeacherFeedback(
        `Saved ${accepted.length} ${wordLabel}. Kid-safe filter skipped ${blocked.length} inappropriate ${blocked.length === 1 ? 'word' : 'words'}.`,
        true
      );
    } else {
      showTeacherFeedback(`Saved ${accepted.length} spelling ${wordLabel}! Ready for students to play.`, false);
    }
  }

  function handleFileUpload(file) {
    if (!file) return;
    if (file.size > 200 * 1024) {
      showTeacherFeedback('File is too large. Please upload a .txt or .csv file under 200 KB.', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      applyImportedWords(String(e.target.result || ''), true);
    };
    reader.readAsText(file);
  }

  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function openSpellingListModal() {
    const subtitle = $('spellingListModalSubtitle');
    const listEl = $('spellingListModalItems');
    if (!listEl) return;

    const count = state.words.length;
    subtitle.textContent = `${state.weekTitle || 'Weekly Spelling Words'} • ${count} ${count === 1 ? 'word' : 'words'}`;
    listEl.innerHTML = '';

    if (count === 0) {
      const li = document.createElement('li');
      li.className = 'small-muted';
      li.textContent = 'No spelling words have been added yet.';
      listEl.appendChild(li);
    } else {
      state.words.forEach((item, idx) => {
        const li = document.createElement('li');
        li.className = 'public-word-item';

        const left = document.createElement('div');
        left.className = 'public-word-left';

        const num = document.createElement('span');
        num.className = 'public-word-num';
        num.textContent = `${idx + 1}.`;
        left.appendChild(num);

        const word = document.createElement('span');
        word.className = 'public-word-text';
        word.textContent = item.word;
        left.appendChild(word);

        if (item.hint) {
          const hint = document.createElement('span');
          hint.className = 'public-word-hint';
          hint.textContent = `— ${item.hint}`;
          left.appendChild(hint);
        }

        const btnHear = document.createElement('button');
        btnHear.type = 'button';
        btnHear.className = 'mini-icon-btn';
        btnHear.title = `Hear "${item.word}"`;
        btnHear.setAttribute('aria-label', `Hear ${item.word}`);
        btnHear.textContent = '🔊';
        btnHear.addEventListener('click', () => global.SpellAudio.speakWord(item.word, { userInitiated: true }));

        li.appendChild(left);
        li.appendChild(btnHear);
        listEl.appendChild(li);
      });
    }

    $('spellingListModal').classList.remove('hidden');
  }

  // ==================== EVENT WIRING ====================
  function bindEvents() {
    // Top Nav: Student & Teacher buttons
    $('btnStudentMode').addEventListener('click', () => switchMode('student'));
    $('btnTeacherMode').addEventListener('click', () => switchMode('teacher'));
    $('brandHome').addEventListener('click', () => switchMode('student'));
    $('brandHome').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchMode('student');
      }
    });

    // Utility controls
    $('btnSoundToggle').addEventListener('click', () => {
      state.settings.soundEnabled = !state.settings.soundEnabled;
      global.SpellAudio.setSoundEnabled(state.settings.soundEnabled);
      $('soundIcon').textContent = state.settings.soundEnabled ? '🔊' : '🔇';
      $('btnSoundToggle').setAttribute('aria-pressed', String(state.settings.soundEnabled));
      saveSettings();
    });

    $('btnDyslexiaToggle').addEventListener('click', () => {
      state.settings.easyRead = !state.settings.easyRead;
      document.body.classList.toggle('easy-read', state.settings.easyRead);
      $('btnDyslexiaToggle').setAttribute('aria-pressed', String(state.settings.easyRead));
      saveSettings();
    });

    // Star Shop Modal
    const closeShopModal = () => $('starShopModal').classList.add('hidden');
    if ($('btnOpenShop')) $('btnOpenShop').addEventListener('click', openStarShop);
    if ($('btnCloseShopModal')) $('btnCloseShopModal').addEventListener('click', closeShopModal);
    if ($('btnCloseShopModalOk')) $('btnCloseShopModalOk').addEventListener('click', closeShopModal);
    if ($('starShopModal')) {
      $('starShopModal').addEventListener('click', (e) => {
        if (e.target === $('starShopModal')) closeShopModal();
      });
    }
    document.querySelectorAll('.shop-tab[data-shop-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeShopTab = btn.dataset.shopTab;
        document.querySelectorAll('.shop-tab').forEach((b) => {
          const active = b.dataset.shopTab === state.activeShopTab;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderStarShop('');
      });
    });

    // Spelling List Modal
    const closeListModal = () => $('spellingListModal').classList.add('hidden');
    $('btnSpellingList').addEventListener('click', openSpellingListModal);
    $('btnCloseListModal').addEventListener('click', closeListModal);
    $('btnCloseListModalOk').addEventListener('click', closeListModal);
    $('spellingListModal').addEventListener('click', (e) => {
      if (e.target === $('spellingListModal')) closeListModal();
    });

    // Privacy & Safety modal
    const closeModal = () => $('safetyModal').classList.add('hidden');
    $('btnSafetyInfo').addEventListener('click', () => $('safetyModal').classList.remove('hidden'));
    $('btnCloseSafetyModal').addEventListener('click', closeModal);
    $('btnCloseSafetyModalOk').addEventListener('click', closeModal);
    $('safetyModal').addEventListener('click', (e) => {
      if (e.target === $('safetyModal')) closeModal();
    });

    // Student Avatar & Safe Nickname
    $('btnChangeAvatar').addEventListener('click', () => {
      state.student.avatar = global.SpellSafety.nextAvatar(state.student.avatar);
      saveStudent();
      $('studentAvatar').textContent = state.student.avatar;
      global.SpellAudio.playPop();
    });

    $('btnNewNickname').addEventListener('click', () => {
      state.student.nickname = global.SpellSafety.randomSafeNickname();
      saveStudent();
      $('studentNickname').textContent = state.student.nickname;
      global.SpellAudio.playPop();
    });

    // Game Cards
    document.querySelectorAll('.game-card[data-game]').forEach((card) => {
      card.addEventListener('click', () => {
        global.SpellAudio.playPop();
        launchGame(card.dataset.game);
      });
    });

    $('btnBackToGames').addEventListener('click', exitGameToHub);

    // Teacher PIN Gate
    $('pinForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = $('pinInput').value.trim();
      if (global.SpellSafety.verifyPin(entered)) {
        state.teacherUnlocked = true;
        $('pinError').classList.add('hidden');
        $('pinInput').value = '';
        renderTeacherView();
      } else {
        $('pinError').textContent = 'Incorrect PIN. Please try again.';
        $('pinError').classList.remove('hidden');
        $('pinInput').select();
      }
    });

    $('btnGateBackStudent').addEventListener('click', () => switchMode('student'));

    // Adult Math Check PIN Reset
    $('btnForgotPin').addEventListener('click', () => {
      state.adultCheck = global.SpellSafety.createAdultCheck();
      $('adultMathQuestion').textContent = state.adultCheck.question;
      $('adultMathInput').value = '';
      $('adultMathError').classList.add('hidden');
      $('teacherGate').classList.add('hidden');
      $('adultResetBox').classList.remove('hidden');
      setTimeout(() => $('adultMathInput').focus(), 80);
    });

    $('btnCancelReset').addEventListener('click', () => {
      $('adultResetBox').classList.add('hidden');
      $('teacherGate').classList.remove('hidden');
    });

    $('adultMathForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = parseInt($('adultMathInput').value, 10);
      if (state.adultCheck && val === state.adultCheck.answer) {
        global.SpellSafety.resetPinToDefault();
        state.teacherUnlocked = true;
        renderTeacherView();
        showTeacherFeedback('Teacher PIN has been reset to 1234. You can set a new PIN on the right.', false);
      } else {
        $('adultMathError').textContent = 'That answer wasn\'t right. Please try again.';
        $('adultMathError').classList.remove('hidden');
      }
    });

    // Lock & Go to Student
    $('btnLockAndPlay').addEventListener('click', () => switchMode('student'));

    // Week Title
    $('weekTitleInput').addEventListener('input', (e) => {
      state.weekTitle = global.SpellSafety.sanitizeHint(e.target.value).slice(0, 60);
      saveWords();
    });

    // Upload Tabs
    document.querySelectorAll('.tab-btn[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => {
          const active = b.dataset.tab === target;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.tab-panel').forEach((panel) => {
          panel.classList.toggle('hidden', panel.id !== 'tab-' + target);
        });
      });
    });

    // Add / Replace Words
    $('btnAddWords').addEventListener('click', () => {
      applyImportedWords($('bulkWordsInput').value, false);
      $('bulkWordsInput').value = '';
    });

    $('btnReplaceWords').addEventListener('click', () => {
      applyImportedWords($('bulkWordsInput').value, true);
      $('bulkWordsInput').value = '';
    });

    // File Upload & Drag/Drop
    $('wordFileInput').addEventListener('change', (e) => {
      handleFileUpload(e.target.files[0]);
      e.target.value = '';
    });

    const dropzone = $('fileDropzone');
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileUpload(e.dataTransfer.files[0]);
      }
    });

    $('btnDownloadTemplate').addEventListener('click', () => {
      const sample = [
        'word,hint',
        'planet,Earth is a blue planet orbiting the sun.',
        'rocket,The rocket zoomed into outer space.',
        'bright,The stars look bright tonight.',
        'garden,Flowers and vegetables grow in the garden.'
      ].join('\n');
      downloadTextFile('spelling-words-sample.csv', sample);
    });

    $('btnExportList').addEventListener('click', () => {
      const rows = ['word,hint'].concat(
        state.words.map((w) => `${w.word},${(w.hint || '').replace(/,/g, ';')}`)
      );
      downloadTextFile('weekly-spelling-words.csv', rows.join('\n'));
    });

    // Starter Packs
    document.querySelectorAll('.preset-btn[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pack = STARTER_PACKS[btn.dataset.preset];
        if (!pack) return;
        state.weekTitle = pack.title;
        state.words = pack.words.slice();
        saveWords();
        $('weekTitleInput').value = state.weekTitle;
        renderTeacherWordList();
        showTeacherFeedback(`Loaded "${pack.title}" (${pack.words.length} words)!`, false);
      });
    });

    // Clear All Words
    $('btnClearAllWords').addEventListener('click', () => {
      if (state.words.length === 0) return;
      if (global.confirm('Clear all spelling words from this week\'s list?')) {
        state.words = [];
        saveWords();
        renderTeacherWordList();
        showTeacherFeedback('Word list cleared.', false);
      }
    });

    // Safety & Classroom Toggles
    $('toggleProfanityFilter').addEventListener('change', (e) => {
      state.settings.profanityFilter = e.target.checked;
      saveSettings();
    });

    $('toggleTTS').addEventListener('change', (e) => {
      state.settings.ttsEnabled = e.target.checked;
      global.SpellAudio.setTTSEnabled(e.target.checked);
      saveSettings();
    });

    $('toggleHints').addEventListener('change', (e) => {
      state.settings.allowHints = e.target.checked;
      saveSettings();
    });

    // Update Teacher PIN
    $('btnSavePin').addEventListener('click', () => {
      const newPin = $('newPinInput').value.trim();
      if (!global.SpellSafety.isValidPinFormat(newPin)) {
        $('pinUpdateMsg').textContent = 'Please enter exactly 4 digits (0–9).';
        $('pinUpdateMsg').style.color = '#ef4444';
        return;
      }
      global.SpellSafety.setPin(newPin);
      $('newPinInput').value = '';
      $('pinUpdateMsg').textContent = '✅ Teacher PIN updated!';
      $('pinUpdateMsg').style.color = '#059669';
    });

    // Shareable Parent Link controls
    $('toggleShareHints').addEventListener('change', updateShareLinkUI);

    function fallbackCopyRichHtml(html) {
      try {
        const container = document.createElement('div');
        container.innerHTML = html;
        container.style.position = 'fixed';
        container.style.left = '-9999px';
        container.style.top = '0';
        container.setAttribute('contenteditable', 'true');
        document.body.appendChild(container);
        const range = document.createRange();
        range.selectNodeContents(container);
        const sel = global.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        const ok = document.execCommand('copy');
        sel.removeAllRanges();
        container.remove();
        return ok;
      } catch (_) {
        return false;
      }
    }

    function fallbackCopyPlainText(text) {
      try {
        const input = $('shareLinkInput');
        if (input && input.value === text) {
          input.focus();
          input.select();
          input.setSelectionRange(0, text.length);
          return document.execCommand('copy');
        }
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch (_) {
        return false;
      }
    }

    $('btnCopyHyperlink').addEventListener('click', () => {
      const url = buildShareUrl();
      const title = state.weekTitle || 'This Week\'s Spelling Words';
      const linkText = `✨ Click here to practice ${title} Spelling Games!`;
      const safeHref = url.replace(/"/g, '&quot;');
      const safeText = linkText.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const html = `<a href="${safeHref}">${safeText}</a>`;
      const plain = `${linkText} ${url}`;
      const msg = $('shareCopyMsg');

      const showCopied = () => {
        msg.textContent = '✅ Clean hyperlink copied! Paste into Gmail, Apple Mail, or Outlook.';
        msg.style.color = '#047857';
      };

      const runFallback = () => {
        if (fallbackCopyRichHtml(html) || fallbackCopyPlainText(plain)) {
          showCopied();
        } else {
          msg.textContent = 'Select the link box above and press Cmd+C / Ctrl+C to copy.';
          msg.style.color = '#b45309';
          $('shareLinkInput').select();
        }
      };

      if (navigator.clipboard && navigator.clipboard.write && typeof global.ClipboardItem === 'function') {
        const item = new global.ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' })
        });
        navigator.clipboard.write([item]).then(showCopied).catch(runFallback);
      } else {
        runFallback();
      }
    });

    $('btnCopyShareLink').addEventListener('click', () => {
      const url = buildShareUrl();
      const msg = $('shareCopyMsg');
      const showCopied = () => {
        msg.textContent = '✅ Short URL copied!';
        msg.style.color = '#047857';
      };

      const runFallback = () => {
        if (fallbackCopyPlainText(url)) {
          showCopied();
        } else {
          msg.textContent = 'Select the link box above and press Cmd+C / Ctrl+C to copy.';
          msg.style.color = '#b45309';
          $('shareLinkInput').select();
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(showCopied).catch(runFallback);
      } else {
        runFallback();
      }
    });

    $('btnDismissSharedNotice').addEventListener('click', () => {
      $('sharedListNotice').classList.add('hidden');
    });

    global.addEventListener('hashchange', () => {
      if (loadSharedListFromHash()) {
        switchMode('student');
      }
    });

    // Reset Device Practice Stats
    $('btnResetStats').addEventListener('click', () => {
      state.wordStats = {};
      state.student.stars = 0;
      state.student.totalStars = 0;
      state.student.streak = 0;
      state.student.hat = '';
      state.student.pet = '';
      state.student.theme = '';
      state.student.confetti = 'conf-classic';
      state.student.owned = ['hat-none', 'pet-none', 'theme-default', 'conf-classic'];
      applyStudentTheme();
      applyStudentConfetti();
      saveStats();
      saveStudent();
      renderInsights();
      showTeacherFeedback('Device practice stats reset.', false);
    });
  }

  // ==================== INIT ====================
  function init() {
    loadState();
    loadSharedListFromHash();
    $('soundIcon').textContent = state.settings.soundEnabled ? '🔊' : '🔇';
    $('btnSoundToggle').setAttribute('aria-pressed', String(state.settings.soundEnabled));
    $('btnDyslexiaToggle').setAttribute('aria-pressed', String(state.settings.easyRead));

    bindEvents();
    switchMode('student');
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
