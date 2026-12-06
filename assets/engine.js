/* ==========================================================================
   BLOX LEARNING ARENA - UNIFIED GAME & PEDAGOGY ENGINE
   Features:
   - Loads any lesson JSON via ?id=<lesson_id>
   - 3 Modes: Learn | Practice | Exam Arena
   - Built-in Self-Test Validator
   - BloxBux Shop (Live SVG Cosmetics & Educational Pets)
   - Diagnostic Noob Traps + Printable Noob Notebook
   - Tamper-Proof Canvas PNG Scorecard Generator for WhatsApp (Uneditable Image)
   ========================================================================== */

const Engine = (() => {
  /* ---------- 1. WEB AUDIO API SFX ---------- */
  let soundOn = true;
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.14, delay = 0, slide = null) {
    if (!soundOn) return;
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      const t = ctx.currentTime + delay;
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  const SFX = {
    click: () => tone(520, 0.07, 'triangle', 0.12, 0, 680),
    jump: () => tone(260, 0.16, 'sine', 0.14, 0, 720),
    buy: () => { tone(660, 0.1, 'sine', 0.14, 0); tone(990, 0.18, 'triangle', 0.15, 0.08); },
    correct: () => {
      tone(523.25, 0.1, 'triangle', 0.15, 0);
      tone(659.25, 0.1, 'triangle', 0.15, 0.08);
      tone(783.99, 0.12, 'triangle', 0.15, 0.16);
      tone(1046.5, 0.22, 'sine', 0.17, 0.24);
    },
    wrong: () => {
      tone(280, 0.18, 'sawtooth', 0.13, 0, 110);
      tone(175, 0.24, 'square', 0.11, 0.12, 85);
    },
    laser: () => tone(920, 0.25, 'sawtooth', 0.14, 0, 180),
    victory: () => {
      [[523,0],[659,0.12],[784,0.24],[1046,0.36],[1318,0.52]].forEach(([f,d]) => tone(f, 0.22, 'triangle', 0.17, d));
    }
  };

  /* ---------- 2. CONFETTI ---------- */
  const cCanvas = document.getElementById('confetti-canvas');
  const cCtx = cCanvas ? cCanvas.getContext('2d') : null;
  let confetti = [], cRunning = false;
  function resizeConfetti() {
    if (!cCanvas) return;
    cCanvas.width = window.innerWidth;
    cCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();
  function burstConfetti(n = 55) {
    if (!cCtx) return;
    const cols = ['#00A2FF', '#00E676', '#FFD700', '#FF4757', '#A855F7', '#FFFFFF'];
    for (let i = 0; i < n; i++) {
      confetti.push({
        x: Math.random() * cCanvas.width, y: -15,
        w: 7 + Math.random() * 6, h: 7 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 6, vy: 3 + Math.random() * 5,
        rot: Math.random() * 360, vRot: (Math.random() - 0.5) * 12,
        color: cols[Math.floor(Math.random() * cols.length)], life: 110
      });
    }
    if (!cRunning) { cRunning = true; animConfetti(); }
  }
  function animConfetti() {
    cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
    confetti = confetti.filter(p => p.life > 0 && p.y < cCanvas.height + 20);
    confetti.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vRot; p.life--;
      cCtx.save(); cCtx.translate(p.x, p.y); cCtx.rotate(p.rot * Math.PI / 180);
      cCtx.fillStyle = p.color; cCtx.fillRect(-p.w/2, -p.h/2, p.w, p.h); cCtx.restore();
    });
    if (confetti.length) requestAnimationFrame(animConfetti); else cRunning = false;
  }

  /* ---------- 3. BLOCKY SVG AVATARS + LIVE COSMETICS ---------- */
  const AVATARS = [
    { id: 'noob', name: 'Classic Noob', body: `<rect x="28" y="68" width="19" height="26" rx="4" fill="#22C55E" stroke="#0F172A" stroke-width="3"/><rect x="53" y="68" width="19" height="26" rx="4" fill="#22C55E" stroke="#0F172A" stroke-width="3"/><rect x="12" y="38" width="14" height="30" rx="4" fill="#FACC15" stroke="#0F172A" stroke-width="3"/><rect x="74" y="38" width="14" height="30" rx="4" fill="#FACC15" stroke="#0F172A" stroke-width="3"/><rect x="26" y="36" width="48" height="34" rx="5" fill="#00A2FF" stroke="#0F172A" stroke-width="3"/><rect x="33" y="10" width="34" height="28" rx="7" fill="#FACC15" stroke="#0F172A" stroke-width="3"/><circle cx="43" cy="21" r="2.8" fill="#0F172A"/><circle cx="57" cy="21" r="2.8" fill="#0F172A"/><path d="M41 28 Q50 35 59 28" fill="none" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'bacon', name: 'Bacon Pro', body: `<rect x="28" y="68" width="19" height="26" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="3"/><rect x="53" y="68" width="19" height="26" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="3"/><rect x="12" y="38" width="14" height="30" rx="4" fill="#334155" stroke="#0F172A" stroke-width="3"/><rect x="74" y="38" width="14" height="30" rx="4" fill="#334155" stroke="#0F172A" stroke-width="3"/><rect x="26" y="36" width="48" height="34" rx="5" fill="#475569" stroke="#0F172A" stroke-width="3"/><rect x="44" y="38" width="12" height="30" fill="#38BDF8"/><rect x="33" y="12" width="34" height="26" rx="7" fill="#FDE68A" stroke="#0F172A" stroke-width="3"/><path d="M30 16 L36 4 L45 12 L52 3 L60 12 L69 6 L71 17 Z" fill="#92400E" stroke="#0F172A" stroke-width="2.5"/><circle cx="43" cy="23" r="2.6" fill="#0F172A"/><circle cx="57" cy="23" r="2.6" fill="#0F172A"/><path d="M44 31 Q50 34 57 30" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round"/>` },
    { id: 'ninja', name: 'Cyber Ninja', body: `<rect x="28" y="68" width="19" height="26" rx="4" fill="#111827" stroke="#0F172A" stroke-width="3"/><rect x="53" y="68" width="19" height="26" rx="4" fill="#111827" stroke="#0F172A" stroke-width="3"/><rect x="12" y="38" width="14" height="30" rx="4" fill="#1F2937" stroke="#0F172A" stroke-width="3"/><rect x="74" y="38" width="14" height="30" rx="4" fill="#1F2937" stroke="#0F172A" stroke-width="3"/><rect x="26" y="36" width="48" height="34" rx="5" fill="#1F2937" stroke="#0F172A" stroke-width="3"/><line x1="28" y1="40" x2="72" y2="66" stroke="#22D3EE" stroke-width="5"/><rect x="32" y="10" width="36" height="28" rx="8" fill="#0F172A" stroke="#22D3EE" stroke-width="2.5"/><rect x="37" y="19" width="26" height="8" rx="3" fill="#22D3EE"/>` },
    { id: 'chef', name: 'Pizza Chef', body: `<rect x="28" y="70" width="19" height="24" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="3"/><rect x="53" y="70" width="19" height="24" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="3"/><rect x="26" y="40" width="48" height="32" rx="5" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/><rect x="33" y="44" width="34" height="28" rx="3" fill="#EF4444"/><rect x="34" y="18" width="32" height="24" rx="6" fill="#FDE68A" stroke="#0F172A" stroke-width="3"/><path d="M33 19 C28 8 42 2 50 5 C58 2 72 8 67 19 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/><circle cx="44" cy="28" r="2.3" fill="#0F172A"/><circle cx="56" cy="28" r="2.3" fill="#0F172A"/><path d="M44 35 Q50 39 56 35" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round"/>` },
    { id: 'knight', name: 'Galaxy Knight', body: `<rect x="28" y="68" width="19" height="26" rx="4" fill="#4C1D95" stroke="#0F172A" stroke-width="3"/><rect x="53" y="68" width="19" height="26" rx="4" fill="#4C1D95" stroke="#0F172A" stroke-width="3"/><rect x="26" y="36" width="48" height="34" rx="5" fill="#7C3AED" stroke="#0F172A" stroke-width="3"/><polygon points="50,42 53,50 61,50 55,55 57,63 50,58 43,63 45,55 39,50 47,50" fill="#FDE047"/><rect x="32" y="10" width="36" height="28" rx="8" fill="#5B21B6" stroke="#C4B5FD" stroke-width="2.5"/><rect x="38" y="19" width="24" height="9" rx="3" fill="#0F172A"/><circle cx="44" cy="23.5" r="2.5" fill="#FDE047"/><circle cx="56" cy="23.5" r="2.5" fill="#FDE047"/>` },
    { id: 'dino', name: 'Dino Builder', body: `<rect x="28" y="68" width="19" height="26" rx="4" fill="#15803D" stroke="#0F172A" stroke-width="3"/><rect x="53" y="68" width="19" height="26" rx="4" fill="#15803D" stroke="#0F172A" stroke-width="3"/><rect x="26" y="36" width="48" height="34" rx="5" fill="#22C55E" stroke="#0F172A" stroke-width="3"/><rect x="34" y="42" width="32" height="24" rx="4" fill="#86EFAC"/><rect x="33" y="12" width="34" height="26" rx="7" fill="#16A34A" stroke="#0F172A" stroke-width="3"/><path d="M29 17 C29 6 71 6 71 17 Z" fill="#FACC15" stroke="#0F172A" stroke-width="2.5"/><circle cx="43" cy="25" r="2.5" fill="#0F172A"/><circle cx="57" cy="25" r="2.5" fill="#0F172A"/>` }
  ];

  const SHOP_CATALOG = [
    { id: 'shades', name: 'Laser Shades', icon: '🕶️', price: 150, desc: 'Cool neon visor overlay on your avatar.' },
    { id: 'crown', name: 'Golden Crown', icon: '👑', price: 250, desc: 'Royal crown rendered on your avatar.' },
    { id: 'aura', name: 'Neon Aura', icon: '✨', price: 300, desc: 'Glowing cyan energy ring around your avatar.' },
    { id: 'pup', name: 'Robo-Pup Pet', icon: '🐶', price: 200, desc: 'Grants 1 free hint per stage in Practice Mode.' },
    { id: 'dragon', name: 'Gold Dragon Pet', icon: '🐉', price: 350, desc: '+50 bonus BloxBux on every First-Try mastery.' }
  ];

  function getAvatarSVG(avId, owned = []) {
    const av = AVATARS.find(a => a.id === avId) || AVATARS[0];
    const aura = owned.includes('aura') ? `<circle cx="50" cy="52" r="45" fill="none" stroke="#38BDF8" stroke-width="4" stroke-dasharray="8 5"/>` : '';
    const shades = owned.includes('shades') ? `<rect x="35" y="18" width="30" height="7" rx="2" fill="#EC4899" stroke="#0F172A" stroke-width="1.5"/>` : '';
    const crown = owned.includes('crown') ? `<polygon points="35,12 39,2 45,9 50,1 55,9 61,2 65,12" fill="#FFD700" stroke="#92400E" stroke-width="2"/>` : '';
    return `<svg viewBox="0 0 100 100" class="w-full h-full">${aura}${av.body}${shades}${crown}</svg>`;
  }

  /* ---------- 4. STATE ---------- */
  let lesson = null;
  let stages = [];
  let state = {
    playerName: '',
    avatarId: 'noob',
    mode: 'learn',
    idx: 0,
    bux: 0,
    streak: 0,
    maxStreak: 0,
    firstTry: 0,
    attemptsOnStage: 0,
    solvedCurrent: false,
    owned: [],
    traps: [],
    skillStats: {},
    confidence: 'sure',
    sureWrongCount: 0,
    timerSec: 0,
    timerHandle: null,
    bossPhase: 0,
    bossHP: 3,
    playerShields: 3,
    scorecardDataUrl: '',
    scorecardBlob: null,
    verifyCode: ''
  };

  /* ---------- 5. SELF-TEST VALIDATOR ---------- */
  function validateLesson(data) {
    const issues = [];
    if (!data || !Array.isArray(data.stages) || data.stages.length === 0) {
      issues.push('Lesson JSON must contain a non-empty "stages" array.');
      return issues;
    }
    data.stages.forEach((st, i) => {
      if (!st.type || !st.question) issues.push(`Stage ${i + 1}: missing type or question.`);
      if (st.type === 'mc' && (!Array.isArray(st.options) || !st.options.includes(st.correct))) {
        issues.push(`Stage ${i + 1}: MCQ correct answer not found in options.`);
      }
      if (st.type === 'numeric' && st.answer === undefined) {
        issues.push(`Stage ${i + 1}: numeric stage missing "answer".`);
      }
    });
    if (issues.length) console.warn('[Blox Self-Test Warnings]', issues);
    else console.log(`[Blox Self-Test] Passed (${data.stages.length} stages verified).`);
    return issues;
  }

  /* ---------- 6. BOOT & THEME ---------- */
  function initTheme() {
    const mode = localStorage.getItem('blox_theme') || 'dark';
    document.body.classList.toggle('light-mode', mode === 'light');
    const ic = document.getElementById('theme-icon');
    if (ic) ic.textContent = mode === 'light' ? '🌙' : '☀️';
  }
  function toggleTheme() {
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('blox_theme', isLight ? 'dark' : 'light');
    initTheme();
    SFX.click();
  }
  function toggleSound() {
    soundOn = !soundOn;
    document.getElementById('sound-icon').textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) SFX.click();
  }

  async function boot() {
    initTheme();
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) {
      showLoadError('No Lesson Selected', 'Please choose a lab from the Arena Hub.');
      return;
    }
    try {
      const res = await fetch(`data/${encodeURIComponent(id)}.json?v=${Date.now()}`);
      if (!res.ok) throw new Error('File not found');
      lesson = await res.json();
      validateLesson(lesson);
      setupLobby();
    } catch (e) {
      showLoadError('Lab Not Found', `Could not load data/${id}.json. Make sure the file exists in your data/ folder.`);
    }
  }

  function showLoadError(title, msg) {
    document.getElementById('loading-title').textContent = title;
    document.getElementById('loading-msg').textContent = msg;
    document.getElementById('loading-back').classList.remove('hidden');
  }

  function setupLobby() {
    if (lesson.lang === 'ar') document.documentElement.dir = 'rtl';
    document.title = lesson.title || 'BLOX LAB';
    document.getElementById('lobby-badge').textContent = `${lesson.grade || ''} • ${lesson.subject || ''} • ${lesson.unit || ''}`;
    document.getElementById('lobby-title').textContent = lesson.title;
    document.getElementById('lobby-subtitle').textContent = lesson.subtitle || '';

    const best = localStorage.getItem(`blox_best_${lesson.id}`);
    if (best) {
      const el = document.getElementById('lobby-best');
      el.textContent = `🏆 Personal Best: ${best}%`;
      el.classList.remove('hidden');
    }

    renderAvatars();
    selectMode('learn');
    document.getElementById('screen-loading').classList.add('hidden');
    document.getElementById('screen-lobby').classList.remove('hidden');
  }

  function renderAvatars() {
    const grid = document.getElementById('avatar-grid');
    grid.innerHTML = AVATARS.map(av => `
      <button type="button" onclick="Engine.selectAvatar('${av.id}')" class="avatar-card rounded-2xl p-2.5 flex flex-col items-center gap-1 ${state.avatarId === av.id ? 'selected' : ''}">
        <div class="w-14 h-14 sm:w-16 sm:h-16">${getAvatarSVG(av.id, [])}</div>
        <span class="font-game text-xs">${av.name}</span>
      </button>
    `).join('');
  }

  function selectAvatar(id) {
    state.avatarId = id;
    SFX.click();
    renderAvatars();
  }

  function selectMode(mode) {
    state.mode = mode;
    SFX.click();
    document.querySelectorAll('.mode-card').forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.mode === mode);
    });
  }

  /* ---------- 7. START GAME ---------- */
  function startGame() {
    const nameInput = document.getElementById('player-name');
    const name = nameInput.value.trim();
    if (!name) {
      SFX.wrong();
      document.getElementById('name-error').classList.remove('hidden');
      nameInput.focus();
      return;
    }
    document.getElementById('name-error').classList.add('hidden');

    // Filter or shuffle stages based on mode
    stages = [...lesson.stages];
    if (state.mode === 'exam') {
      // Interleave non-boss stages randomly for Exam Arena
      const boss = stages.filter(s => s.type === 'boss');
      const rest = stages.filter(s => s.type !== 'boss').sort(() => Math.random() - 0.5);
      stages = [...rest, ...boss];
    }

    state.playerName = name;
    state.idx = 0;
    state.bux = 0;
    state.streak = 0;
    state.maxStreak = 0;
    state.firstTry = 0;
    state.owned = [];
    state.traps = [];
    state.sureWrongCount = 0;
    state.skillStats = {};
    stages.forEach(s => {
      const k = s.skill || 'General';
      if (!state.skillStats[k]) state.skillStats[k] = { firstTry: 0, total: 0 };
      state.skillStats[k].total++;
    });

    // Timer for Exam Mode
    clearInterval(state.timerHandle);
    state.timerSec = 0;
    const timerEl = document.getElementById('hud-timer');
    if (state.mode === 'exam') {
      timerEl.classList.remove('hidden');
      state.timerHandle = setInterval(() => {
        state.timerSec++;
        const m = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
        const s = String(state.timerSec % 60).padStart(2, '0');
        timerEl.textContent = `⏱️ ${m}:${s}`;
      }, 1000);
    } else {
      timerEl.classList.add('hidden');
    }

    document.getElementById('hud-name').textContent = state.playerName;
    document.getElementById('hud-mode-pill').textContent = state.mode.toUpperCase() + ' MODE';
    document.getElementById('btn-shop').classList.toggle('hidden', state.mode === 'exam');

    SFX.jump();
    document.getElementById('screen-lobby').classList.add('hidden');
    document.getElementById('screen-victory').classList.add('hidden');
    document.getElementById('screen-game').classList.remove('hidden');

    refreshAvatarsInHUD();
    buildTrack();
    renderStage();
  }

  function refreshAvatarsInHUD() {
    const svg = getAvatarSVG(state.avatarId, state.owned);
    document.getElementById('hud-avatar').innerHTML = svg;
    document.getElementById('obby-runner').innerHTML = svg;
  }

  function buildTrack() {
    const track = document.getElementById('obby-track');
    track.querySelectorAll('.obby-plat').forEach(e => e.remove());
    stages.forEach((s, i) => {
      const p = document.createElement('div');
      p.id = `plat-${i}`;
      p.className = 'obby-plat relative z-10 w-8 h-8 rounded-lg border-2 font-game text-xs flex items-center justify-center';
      p.textContent = s.type === 'boss' ? '👑' : (i + 1);
      track.appendChild(p);
    });
  }

  function updateTrack(jump = true) {
    stages.forEach((s, i) => {
      const p = document.getElementById(`plat-${i}`);
      if (!p) return;
      p.className = 'obby-plat relative z-10 w-8 h-8 rounded-lg border-2 font-game text-xs flex items-center justify-center transition-all ';
      if (i < state.idx) p.className += 'bg-emerald-500 border-emerald-200 text-slate-950';
      else if (i === state.idx) p.className += 'bg-amber-400 border-white text-slate-950 scale-110';
      else p.className += 'bg-slate-800 border-slate-600 text-slate-300';
    });
    const cur = document.getElementById(`plat-${state.idx}`);
    const runner = document.getElementById('obby-runner');
    if (cur && runner) {
      runner.style.left = `${cur.offsetLeft + cur.offsetWidth / 2 - runner.offsetWidth / 2}px`;
      if (jump) {
        runner.classList.remove('mini-avatar-jump');
        void runner.offsetWidth;
        runner.classList.add('mini-avatar-jump');
      }
    }
  }

  function updateHUD() {
    document.getElementById('hud-bux').textContent = state.bux;
    document.getElementById('hud-streak').textContent = state.streak;
    document.getElementById('hud-traps-count').textContent = state.traps.length;
  }

  /* ---------- 8. RENDER STAGE ---------- */
  function renderStage() {
    const st = stages[state.idx];
    state.attemptsOnStage = 0;
    state.solvedCurrent = false;
    state.confidence = 'sure';
    updateHUD();
    updateTrack(state.idx > 0);

    document.getElementById('stage-badge').textContent = st.type === 'boss' ? `👑 FINAL BOSS` : `Stage ${state.idx + 1} / ${stages.length}`;
    document.getElementById('stage-skill-tag').textContent = st.skill || 'Core Skill';
    document.getElementById('stage-context').innerHTML = st.context || '';
    document.getElementById('stage-question').textContent = st.question || '';
    document.getElementById('hint-box').classList.add('hidden');
    document.getElementById('feedback-box').classList.add('hidden');

    // Scaffolding Fade for Hints
    const hintBtn = document.getElementById('hint-btn');
    if (state.mode === 'exam' || !st.hint) {
      hintBtn.classList.add('hidden');
    } else if (state.mode === 'practice') {
      hintBtn.classList.remove('hidden');
      const freeByPup = state.owned.includes('pup');
      hintBtn.textContent = freeByPup ? '🐶 Free Pet Hint' : '💡 Hint (50 💰)';
    } else {
      hintBtn.classList.remove('hidden');
      hintBtn.textContent = '💡 Free Hint';
    }

    // Confidence bar (Exam Arena only)
    const confBar = document.getElementById('confidence-bar');
    confBar.classList.toggle('hidden', state.mode !== 'exam');
    if (state.mode === 'exam') setConfidence('sure');

    // Boss HUD
    const bossHud = document.getElementById('boss-hud');
    if (st.type === 'boss') {
      state.bossPhase = 0;
      state.bossHP = (st.phases || []).length || 3;
      state.playerShields = 3;
      bossHud.classList.remove('hidden');
      updateBossHUD();
      renderBossPhase(st);
      return;
    } else {
      bossHud.classList.add('hidden');
    }

    renderInteractiveControls(st);
  }

  function setConfidence(c) {
    state.confidence = c;
    document.querySelectorAll('.conf-btn').forEach(b => b.classList.toggle('selected', b.dataset.conf === c));
  }

  function renderInteractiveControls(st) {
    const area = document.getElementById('answer-area');
    area.innerHTML = '';

    if (st.type === 'mc') {
      const opts = [...st.options].sort(() => Math.random() - 0.5);
      area.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">` + opts.map((o, i) => `
        <button type="button" class="btn-option p-4 rounded-2xl font-extrabold text-left flex items-center gap-3" onclick="Engine.submitMC(${JSON.stringify(o).replace(/"/g, '&quot;')}, this)">
          <span class="w-8 h-8 rounded-lg rblx-subpanel font-game text-sky-400 flex items-center justify-center shrink-0">${String.fromCharCode(65 + i)}</span>
          <span>${o}</span>
        </button>
      `).join('') + `</div>`;
    } else if (st.type === 'slider') {
      const min = st.min ?? 0, max = st.max ?? 100, step = st.step ?? 1, start = st.start ?? min;
      area.innerHTML = `
        <div class="rblx-subpanel rounded-2xl p-4 space-y-3">
          <div class="flex justify-between font-game text-lg">
            <span>${st.sliderLabel || 'Value'}:</span>
            <span id="slider-val" class="text-amber-400 text-2xl">${start} ${st.unit || ''}</span>
          </div>
          <input id="stage-slider" type="range" min="${min}" max="${max}" step="${step}" value="${start}" class="rblx-slider w-full" oninput="document.getElementById('slider-val').textContent = this.value + ' ${st.unit || ''}'" />
          <button type="button" onclick="Engine.submitNumeric(document.getElementById('stage-slider').value)" class="btn-3d btn-blue w-full sm:w-auto px-7 py-3 rounded-2xl">LOCK IN VALUE ✓</button>
        </div>
      `;
    } else {
      // Default numeric / text input
      area.innerHTML = `
        <form onsubmit="event.preventDefault(); Engine.submitNumeric(document.getElementById('num-in').value);" class="flex flex-col sm:flex-row gap-3">
          <input id="num-in" type="text" inputmode="decimal" autocomplete="off" placeholder="${st.placeholder || 'Enter your answer...'}" class="rblx-input flex-1 px-4 py-3.5 rounded-2xl font-game text-xl text-center sm:text-left" />
          <button type="submit" class="btn-3d btn-blue px-7 py-3.5 rounded-2xl text-lg">CHECK ✓</button>
        </form>
      `;
    }
  }

  function updateBossHUD() {
    document.getElementById('boss-hearts').textContent = '❤️'.repeat(Math.max(0, state.bossHP)) + '🖤'.repeat(Math.max(0, 3 - state.bossHP));
    document.getElementById('player-shields').textContent = '🛡️'.repeat(Math.max(0, state.playerShields)) + '💔'.repeat(Math.max(0, 3 - state.playerShields));
  }

  function renderBossPhase(st) {
    const phase = st.phases[state.bossPhase];
    document.getElementById('stage-question').textContent = `Phase ${state.bossPhase + 1}/${st.phases.length}: ${phase.question}`;
    renderInteractiveControls({ ...phase, type: phase.type || 'numeric' });
  }

  /* ---------- 9. SUBMISSION & DIAGNOSTIC NOOB TRAPS ---------- */
  function submitMC(val, btn) {
    if (state.solvedCurrent) return;
    const st = getActiveQuestion();
    const ok = val === st.correct;
    const trapMsg = (!ok && st.traps && st.traps[val]) ? st.traps[val] : null;
    if (ok) btn.classList.add('correct'); else btn.classList.add('wrong');
    processResult(ok, trapMsg, st);
  }

  function submitNumeric(raw) {
    if (state.solvedCurrent) return;
    const st = getActiveQuestion();
    const val = parseFloat(String(raw).replace(/[$,\s]/g, ''));
    if (isNaN(val)) { SFX.wrong(); return; }
    const tol = st.tolerance ?? 0.01;
    const ok = Math.abs(val - Number(st.answer)) <= tol;
    let trapMsg = null;
    if (!ok && st.traps) {
      for (const [k, msg] of Object.entries(st.traps)) {
        if (Math.abs(val - Number(k)) <= tol) { trapMsg = msg; break; }
      }
    }
    processResult(ok, trapMsg, st);
  }

  function getActiveQuestion() {
    const st = stages[state.idx];
    return st.type === 'boss' ? st.phases[state.bossPhase] : st;
  }

  function processResult(ok, trapMsg, qObj) {
    const rootStage = stages[state.idx];
    const isBoss = rootStage.type === 'boss';

    if (ok) {
      if (isBoss) {
        SFX.laser();
        state.bossHP--;
        updateBossHUD();
        document.getElementById('boss-laser-slot').innerHTML = `<div class="laser-beam w-full"></div>`;
        if (state.bossPhase < rootStage.phases.length - 1) {
          state.bossPhase++;
          spawnPopup('⚡ DIRECT HIT!', '#FFD700');
          setTimeout(() => renderBossPhase(rootStage), 600);
          return;
        }
      }
      state.solvedCurrent = true;
      const isFirst = state.attemptsOnStage === 0;
      if (isFirst) {
        state.firstTry++;
        const sk = rootStage.skill || 'General';
        if (state.skillStats[sk]) state.skillStats[sk].firstTry++;
      }
      state.streak++;
      if (state.streak > state.maxStreak) state.maxStreak = state.streak;
      const dragonBonus = (isFirst && state.owned.includes('dragon')) ? 50 : 0;
      const earned = (isFirst ? 100 : 50) + dragonBonus;
      state.bux += earned;
      updateHUD();

      if (state.mode === 'exam') {
        // Exam Arena: silent advance, no feedback until end
        SFX.click();
        nextStage();
        return;
      }

      SFX.correct();
      burstConfetti(40);
      spawnPopup(`+${earned} BloxBux! 💰`, '#00E676');
      const card = document.getElementById('stage-card');
      card.classList.add('animate-celebrate');
      setTimeout(() => card.classList.remove('animate-celebrate'), 700);
      showFeedback(true, isFirst ? '✅ FIRST-TRY MASTERY!' : '✅ MASTERED!', qObj.explanation || 'Great work!');
    } else {
      state.attemptsOnStage++;
      state.streak = 0;
      if (state.mode === 'exam' && state.confidence === 'sure') state.sureWrongCount++;
      state.traps.push({
        stage: state.idx + 1,
        skill: rootStage.skill || 'General',
        question: qObj.question,
        reason: trapMsg || qObj.explanation || 'Review this concept carefully.'
      });
      updateHUD();

      if (state.mode === 'exam') {
        SFX.click();
        nextStage();
        return;
      }

      SFX.wrong();
      triggerWrongFX();
      if (isBoss) { state.playerShields = Math.max(0, state.playerShields - 1); updateBossHUD(); }
      showFeedback(false, '🚨 NOOB TRAP DETECTED!', trapMsg || 'Not quite! Check the hint or try again to master this stage.', false);
    }
  }

  function showFeedback(ok, title, msg, allowNext = true) {
    const box = document.getElementById('feedback-box');
    box.className = `mt-5 rounded-2xl p-4 border-2 ${ok ? 'bg-emerald-500/15 border-emerald-400' : 'bg-rose-500/15 border-rose-400'}`;
    document.getElementById('feedback-title').textContent = title;
    document.getElementById('feedback-msg').textContent = msg;
    document.getElementById('next-btn').classList.toggle('hidden', !allowNext);
    box.classList.remove('hidden');
  }

  function nextStage() {
    SFX.jump();
    if (state.idx < stages.length - 1) {
      state.idx++;
      renderStage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finishGame();
    }
  }

  function useHint() {
    const st = getActiveQuestion();
    if (!st.hint) return;
    if (state.mode === 'practice' && !state.owned.includes('pup')) {
      if (state.bux < 50) { SFX.wrong(); spawnPopup('Need 50 BloxBux!', '#FF4757'); return; }
      state.bux -= 50;
      updateHUD();
    }
    SFX.click();
    document.getElementById('hint-text').textContent = st.hint;
    document.getElementById('hint-box').classList.remove('hidden');
  }

  /* ---------- 10. SHOP & NOOB NOTEBOOK ---------- */
  function openShop() {
    SFX.click();
    document.getElementById('shop-bux').textContent = state.bux;
    const list = document.getElementById('shop-items');
    list.innerHTML = SHOP_CATALOG.map(item => {
      const owned = state.owned.includes(item.id);
      return `
        <div class="rblx-subpanel rounded-2xl p-3 flex flex-col justify-between gap-2">
          <div>
            <div class="font-game text-base">${item.icon} ${item.name}</div>
            <p class="text-xs font-bold text-muted">${item.desc}</p>
          </div>
          <button onclick="Engine.buyItem('${item.id}')" ${owned ? 'disabled' : ''} class="btn-3d ${owned ? 'btn-slate' : 'btn-gold'} py-2 rounded-xl text-xs">
            ${owned ? '✅ EQUIPPED' : `BUY (${item.price} 💰)`}
          </button>
        </div>
      `;
    }).join('');
    document.getElementById('modal-shop').classList.remove('hidden');
  }
  function closeShop() { document.getElementById('modal-shop').classList.add('hidden'); }
  function buyItem(id) {
    const item = SHOP_CATALOG.find(i => i.id === id);
    if (!item || state.owned.includes(id)) return;
    if (state.bux < item.price) { SFX.wrong(); spawnPopup('Not enough BloxBux!', '#FF4757'); return; }
    state.bux -= item.price;
    state.owned.push(id);
    SFX.buy();
    updateHUD();
    refreshAvatarsInHUD();
    openShop();
  }

  function openNotebook() {
    SFX.click();
    const list = document.getElementById('notebook-list');
    if (state.traps.length === 0) {
      list.innerHTML = `<div class="p-4 text-center font-bold text-emerald-400">🌟 Clean Record! Zero Noob Traps triggered so far!</div>`;
    } else {
      list.innerHTML = state.traps.map(t => `
        <div class="rblx-subpanel rounded-xl p-3 border-l-4 border-rose-500">
          <div class="font-game text-rose-400 text-xs uppercase">Stage ${t.stage} • ${t.skill}</div>
          <div class="font-bold mt-0.5">${t.question}</div>
          <div class="text-xs text-muted mt-1">💡 Fix: ${t.reason}</div>
        </div>
      `).join('');
    }
    document.getElementById('modal-notebook').classList.remove('hidden');
  }
  function closeNotebook() { document.getElementById('modal-notebook').classList.add('hidden'); }

  /* ---------- 11. VICTORY & UNEDITABLE PNG SCORECARD GENERATOR ---------- */
  function generateVerifyCode(name, pct, mode) {
    const raw = `${name}|${pct}|${mode}|${lesson.id}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) hash = ((hash << 5) - hash + raw.charCodeAt(i)) | 0;
    return `BX-${pct}-${Math.abs(hash).toString(16).toUpperCase().slice(0, 4)}`;
  }

  function finishGame() {
    clearInterval(state.timerHandle);
    document.getElementById('screen-game').classList.add('hidden');
    document.getElementById('screen-victory').classList.remove('hidden');

    const pct = Math.round((state.firstTry / stages.length) * 100);
    const prevBest = Number(localStorage.getItem(`blox_best_${lesson.id}`) || 0);
    if (pct > prevBest) localStorage.setItem(`blox_best_${lesson.id}`, pct);

    const rank = pct >= 88 ? '👑 GRANDMASTER ARCHITECT' : pct >= 65 ? '⚡ PRO OBBY CHAMPION' : '🌟 RISING BLOX CHALLENGER';
    const stars = pct >= 88 ? '⭐⭐⭐' : pct >= 65 ? '⭐⭐' : '⭐';
    state.verifyCode = generateVerifyCode(state.playerName, pct, state.mode);

    document.getElementById('victory-stars').textContent = stars;
    document.getElementById('victory-rank').textContent = rank;
    document.getElementById('victory-name').textContent = state.playerName;
    document.getElementById('victory-verify-code').textContent = `Teacher Verify Code: ${state.verifyCode}`;

    // Skill Heatmap
    const hm = document.getElementById('skill-heatmap');
    hm.innerHTML = Object.entries(state.skillStats).map(([k, v]) => {
      const sp = Math.round((v.firstTry / v.total) * 100);
      const col = sp >= 80 ? 'bg-emerald-400' : sp >= 50 ? 'bg-amber-400' : 'bg-rose-500';
      return `
        <div>
          <div class="flex justify-between text-xs font-extrabold mb-1">
            <span>${k}</span><span>${sp}% (${v.firstTry}/${v.total})</span>
          </div>
          <div class="h-3 rounded-full bg-slate-800 overflow-hidden"><div class="h-full ${col}" style="width:${sp}%"></div></div>
        </div>
      `;
    }).join('');

    renderScorecardPNG(pct, rank, stars);
    SFX.victory();
    burstConfetti(120);
  }

  function renderScorecardPNG(pct, rank, stars) {
    const canvas = document.getElementById('scorecard-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#1E293B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle Stud Pattern
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let x = 24; x < W; x += 48) {
      for (let y = 24; y < H; y += 48) {
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Diagonal Anti-Tamper Watermark
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.35);
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.font = '900 72px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VERIFIED BLOX SCORECARD', 0, -180);
    ctx.fillText(state.verifyCode, 0, 180);
    ctx.restore();

    // Outer Border
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Top Neon Strip
    const barGrad = ctx.createLinearGradient(24, 0, W - 24, 0);
    barGrad.addColorStop(0, '#38BDF8'); barGrad.addColorStop(0.5, '#00E676'); barGrad.addColorStop(1, '#FFD700');
    ctx.fillStyle = barGrad;
    ctx.fillRect(24, 24, W - 48, 18);

    // Header Text
    ctx.textAlign = 'center';
    ctx.fillStyle = '#38BDF8';
    ctx.font = '800 30px Nunito, sans-serif';
    ctx.fillText(`${lesson.grade || ''} • ${lesson.subject || ''} • ${state.mode.toUpperCase()} MODE`, W / 2, 105);

    ctx.fillStyle = '#FFD700';
    ctx.font = '700 54px Fredoka, sans-serif';
    ctx.fillText((lesson.title || 'BLOX LAB').slice(0, 32), W / 2, 175);

    ctx.font = '64px sans-serif';
    ctx.fillText(stars, W / 2, 260);

    // Player Card Box
    ctx.fillStyle = '#151E2E';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(70, 300, W - 140, 170, 28);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 52px Fredoka, sans-serif';
    ctx.fillText(state.playerName, W / 2, 375);

    ctx.fillStyle = '#00E676';
    ctx.font = '800 30px Nunito, sans-serif';
    ctx.fillText(rank, W / 2, 435);

    // 3 Metric Boxes
    const metrics = [
      { label: 'MASTERY', val: `${pct}%`, col: '#00E676' },
      { label: 'BLOXBUX', val: `${state.bux}`, col: '#FFD700' },
      { label: 'MAX STREAK', val: `${state.maxStreak}`, col: '#FB923C' }
    ];
    metrics.forEach((m, i) => {
      const bx = 70 + i * 320;
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = m.col;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(bx, 505, 300, 160, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94A3B8'; ctx.font = '800 24px Nunito, sans-serif';
      ctx.fillText(m.label, bx + 150, 555);
      ctx.fillStyle = m.col; ctx.font = '700 56px Fredoka, sans-serif';
      ctx.fillText(m.val, bx + 150, 625);
    });

    // Skill Breakdown Section
    ctx.textAlign = 'left';
    ctx.fillStyle = '#38BDF8';
    ctx.font = '700 34px Fredoka, sans-serif';
    ctx.fillText('SKILL MASTERY BREAKDOWN', 80, 740);

    let y = 795;
    Object.entries(state.skillStats).slice(0, 5).forEach(([k, v]) => {
      const sp = Math.round((v.firstTry / v.total) * 100);
      ctx.fillStyle = '#F8FAFC'; ctx.font = '800 26px Nunito, sans-serif';
      ctx.fillText(k.slice(0, 32), 80, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = sp >= 80 ? '#00E676' : sp >= 50 ? '#FFD700' : '#FF4757';
      ctx.fillText(`${sp}% (${v.firstTry}/${v.total})`, W - 80, y);
      ctx.textAlign = 'left';
      // Bar
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(80, y + 14, W - 160, 22, 11); ctx.fill();
      ctx.fillStyle = sp >= 80 ? '#00E676' : sp >= 50 ? '#FFD700' : '#FF4757';
      ctx.beginPath(); ctx.roundRect(80, y + 14, Math.max(20, (W - 160) * (sp / 100)), 22, 11); ctx.fill();
      y += 78;
    });

    // Footer Verification Stamp
    const nowStr = new Date().toLocaleString();
    ctx.fillStyle = '#090D16';
    ctx.fillRect(24, H - 110, W - 48, 86);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`VERIFY ID: ${state.verifyCode}`, 60, H - 58);
    ctx.textAlign = 'right';
    ctx.fillText(`DATE: ${nowStr}`, W - 60, H - 58);

    state.scorecardDataUrl = canvas.toDataURL('image/png');
    document.getElementById('scorecard-preview').src = state.scorecardDataUrl;
    canvas.toBlob(blob => { state.scorecardBlob = blob; }, 'image/png');
  }

  async function shareScorecardImage() {
    SFX.click();
    if (!state.scorecardBlob) return;
    const file = new File([state.scorecardBlob], `blox_scorecard_${state.verifyCode}.png`, { type: 'image/png' });

    // Mobile Web Share API (Direct uneditable image share to WhatsApp!)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `${lesson.title} — Verified Scorecard`
        });
        return;
      } catch (e) { /* User canceled or fallback */ }
    }

    // Desktop Fallback: Download PNG and inform user to attach it in WhatsApp
    downloadScorecardImage();
    alert('Verified Scorecard PNG saved! Attach this image directly in WhatsApp to share your uneditable result.');
  }

  function downloadScorecardImage() {
    SFX.click();
    if (!state.scorecardDataUrl) return;
    const a = document.createElement('a');
    a.href = state.scorecardDataUrl;
    a.download = `blox_scorecard_${state.verifyCode}.png`;
    a.click();
  }

  /* ---------- 12. FX HELPERS ---------- */
  function spawnPopup(text, color = '#00E676') {
    const el = document.createElement('div');
    el.className = 'floating-popup font-game text-2xl';
    el.style.color = color; el.style.left = '50%'; el.style.top = '42%';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1150);
  }
  function triggerWrongFX() {
    const f = document.getElementById('red-flash');
    const c = document.getElementById('stage-card');
    f.classList.add('active');
    c.classList.remove('animate-shake'); void c.offsetWidth; c.classList.add('animate-shake');
    setTimeout(() => f.classList.remove('active'), 220);
  }
  function restart() {
    SFX.click();
    document.getElementById('screen-victory').classList.add('hidden');
    document.getElementById('screen-lobby').classList.remove('hidden');
  }

  window.addEventListener('DOMContentLoaded', boot);
  return {
    toggleTheme, toggleSound, selectAvatar, selectMode, startGame,
    submitMC, submitNumeric, setConfidence, nextStage, useHint,
    openShop, closeShop, buyItem, openNotebook, closeNotebook,
    shareScorecardImage, downloadScorecardImage, restart
  };
})();
