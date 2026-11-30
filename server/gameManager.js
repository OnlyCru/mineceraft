const { CATEGORIES } = require('./data/categories');
const {
  ALL_QUESTIONS,
  getFilteredQuestions,
  getCountsBySubcategory,
  shuffleArray,
} = require('./data/questions');
const { MUSIC_TRACKS } = require('./data/musicTracks');
const { buildHitsterQuestion } = require('./services/audioPreview');

const AVATAR_SPECIES = ['owl', 'cat', 'fox', 'bear', 'frog', 'robot', 'ghost', 'blob'];
const AVATAR_COLORS = [
  '#58CC02',
  '#1CB0F6',
  '#FF9600',
  '#8B5CF6',
  '#EC4899',
  '#FF4B4B',
  '#00CD9C',
  '#FFC800',
  '#38BDF8',
  '#F97316',
];
const AVATAR_FACES = ['happy', 'cool', 'star', 'wink', 'sleepy', 'hyped'];
const AVATAR_HATS = ['none', 'crown', 'cap', 'headphones', 'wizard', 'beanie', 'halo', 'viking', 'grad'];
const AVATAR_GLASSES = ['none', 'shades', 'nerd', 'visor', 'blush'];
const AVATAR_BGS = ['sky', 'mint', 'sunset', 'galaxy', 'candy', 'gold'];

const VALID_CLIP_MODES = ['mixed', 'clips_only', 'trivia_only'];
const VALID_CLIP_TYPES = ['artist', 'year', 'title'];

const PLAYER_COLORS = [
  '#58CC02',
  '#1CB0F6',
  '#FF9600',
  '#CE82FF',
  '#FF4B4B',
  '#00CD9C',
  '#EC4899',
  '#F59E0B',
];

function sanitizeAvatar(raw, index = 0) {
  const fallback = {
    species: AVATAR_SPECIES[index % AVATAR_SPECIES.length],
    color: AVATAR_COLORS[index % AVATAR_COLORS.length],
    face: 'happy',
    hat: 'none',
    glasses: 'none',
    bg: AVATAR_BGS[index % AVATAR_BGS.length],
  };

  if (!raw) return fallback;
  if (typeof raw === 'string') {
    return {
      ...fallback,
      species: AVATAR_SPECIES.includes(raw) ? raw : fallback.species,
    };
  }
  if (typeof raw === 'object') {
    return {
      species: AVATAR_SPECIES.includes(raw.species) ? raw.species : fallback.species,
      color: AVATAR_COLORS.includes(raw.color) ? raw.color : fallback.color,
      face: AVATAR_FACES.includes(raw.face) ? raw.face : fallback.face,
      hat: AVATAR_HATS.includes(raw.hat) ? raw.hat : fallback.hat,
      glasses: AVATAR_GLASSES.includes(raw.glasses) ? raw.glasses : fallback.glasses,
      bg: AVATAR_BGS.includes(raw.bg) ? raw.bg : fallback.bg,
    };
  }
  return fallback;
}

function createDefaultSelectedSubcategories() {
  const map = {};
  for (const cat of CATEGORIES) {
    map[cat.id] = cat.subcategories.map((s) => s.id);
  }
  return map;
}

function generateRoomCode(existingCodes) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let attempt = 0; attempt < 100; attempt += 1) {
    code = '';
    for (let i = 0; i < 4; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!existingCodes.has(code)) return code;
  }
  return `R${Date.now().toString().slice(-3)}`;
}

/**
 * Shuffles options identically across all languages so option index 0..3
 * matches the exact same answer regardless of which UI language each player uses.
 */
function buildMultilingualQuestion(rawQ) {
  const order = shuffleArray([0, 1, 2, 3]);
  const newCorrectIndex = order.indexOf(rawQ.correctIndex ?? 0);
  const translations = {};
  const langs = ['es', 'en', 'pt'];
  const fallback =
    rawQ.translations?.es || rawQ.translations?.en || Object.values(rawQ.translations || {})[0];

  for (const lang of langs) {
    const src = rawQ.translations?.[lang] || fallback;
    translations[lang] = {
      q: src.q,
      options: order.map((idx) => src.options[idx]),
      explanation: src.explanation || '',
    };
  }

  return {
    id: rawQ.id,
    category: rawQ.category,
    subcategory: rawQ.subcategory,
    translations,
    correctIndex: newCorrectIndex,
    isAudioClip: Boolean(rawQ.isAudioClip),
    clipType: rawQ.clipType || null,
    audioUrl: rawQ.audioUrl || null,
    trackMeta: rawQ.trackMeta || null,
  };
}

class GameManager {
  constructor(io) {
    this.io = io;
    this.rooms = new Map();
    this.socketToRoom = new Map();
  }

  getCatalog() {
    return {
      categories: CATEGORIES,
      counts: getCountsBySubcategory(),
      totalQuestions: ALL_QUESTIONS.length + MUSIC_TRACKS.length,
      avatarOptions: {
        species: AVATAR_SPECIES,
        colors: AVATAR_COLORS,
        faces: AVATAR_FACES,
        hats: AVATAR_HATS,
        glasses: AVATAR_GLASSES,
        bgs: AVATAR_BGS,
      },
    };
  }

  createRoom(socket, { name, avatar, language }) {
    const cleanName = (name || 'Jugador').trim().slice(0, 18) || 'Jugador';
    const code = generateRoomCode(this.rooms);
    const player = this.makePlayer(socket.id, cleanName, avatar, 0, language);

    const room = {
      code,
      hostId: socket.id,
      status: 'lobby',
      matchNonce: 0,
      players: [player],
      settings: {
        mode: 'party',
        language: ['es', 'en', 'pt'].includes(language) ? language : 'es',
        timePerQuestion: 20,
        rounds: 10,
        crownsToWin: 6,
        selectedSubcategories: createDefaultSelectedSubcategories(),
        musicClipMode: 'mixed', // 'mixed' | 'clips_only' | 'trivia_only'
        musicClipTypes: ['artist', 'year', 'title'],
        customQuestions: [],
      },
      usedQuestionIds: new Set(),
      usedTrackIds: new Set(),
      game: null,
      timers: [],
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(socket.id, code);
    socket.join(code);
    this.broadcastRoom(room);
    return room;
  }

  joinRoom(socket, { code, name, avatar, language }) {
    const normalizedCode = (code || '').trim().toUpperCase();
    const room = this.rooms.get(normalizedCode);
    if (!room) {
      return { error: 'ROOM_NOT_FOUND' };
    }
    if (room.players.length >= 12) {
      return { error: 'ROOM_FULL' };
    }

    const cleanName = (name || 'Jugador').trim().slice(0, 18) || 'Jugador';
    const existing = room.players.find((p) => p.id === socket.id);
    if (!existing) {
      const player = this.makePlayer(socket.id, cleanName, avatar, room.players.length, language);
      room.players.push(player);
    }

    this.socketToRoom.set(socket.id, normalizedCode);
    socket.join(normalizedCode);
    this.broadcastRoom(room);
    return { room };
  }

  makePlayer(id, name, avatar, index, language) {
    return {
      id,
      name,
      avatar: sanitizeAvatar(avatar, index),
      color: PLAYER_COLORS[index % PLAYER_COLORS.length],
      language: ['es', 'en', 'pt'].includes(language) ? language : 'es',
      score: 0,
      streak: 0,
      bestStreak: 0,
      correctCount: 0,
      wrongCount: 0,
      crownCharge: 0,
      crowns: [],
    };
  }

  leaveRoom(socket) {
    const code = this.socketToRoom.get(socket.id);
    if (!code) return;
    this.socketToRoom.delete(socket.id);
    socket.leave(code);

    const room = this.rooms.get(code);
    if (!room) return;

    const leavingIdx = room.players.findIndex((p) => p.id === socket.id);
    if (leavingIdx === -1) return;

    const wasActiveClassic =
      room.status === 'playing' &&
      room.settings.mode === 'classic' &&
      room.game?.activePlayerId === socket.id;

    room.players.splice(leavingIdx, 1);

    if (room.players.length === 0) {
      this.clearTimers(room);
      room.matchNonce += 1;
      this.rooms.delete(code);
      return;
    }

    if (room.hostId === socket.id) {
      room.hostId = room.players[0].id;
    }

    if (wasActiveClassic && room.game) {
      this.clearTimers(room);
      room.matchNonce += 1;
      room.game.turnIndex = leavingIdx % room.players.length;
      room.game.activePlayerId = room.players[room.game.turnIndex].id;
      room.game.phase = 'wheel';
      room.game.wheelResult = null;
      room.game.question = null;
      room.game.answerResult = null;
      room.game.isCrownQuestion = false;
      room.game.targetCrownCategory = null;
    } else if (
      room.status === 'playing' &&
      room.settings.mode === 'party' &&
      room.game?.phase === 'question'
    ) {
      this.checkPartyAllAnswered(room);
    }

    this.broadcastRoom(room);
  }

  updatePlayerProfile(socket, { avatar, language, name }) {
    const room = this.getRoomBySocket(socket.id);
    if (!room) return;
    const idx = room.players.findIndex((p) => p.id === socket.id);
    if (idx === -1) return;
    const player = room.players[idx];
    if (avatar) player.avatar = sanitizeAvatar(avatar, idx);
    if (language && ['es', 'en', 'pt'].includes(language)) player.language = language;
    if (typeof name === 'string' && name.trim()) {
      player.name = name.trim().slice(0, 18);
    }
    this.broadcastRoom(room);
  }

  updateSettings(socket, patch) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.hostId !== socket.id || room.status !== 'lobby') return;

    if (patch.mode && ['party', 'classic'].includes(patch.mode)) {
      room.settings.mode = patch.mode;
    }
    if (patch.language && ['es', 'en', 'pt'].includes(patch.language)) {
      room.settings.language = patch.language;
    }
    if (typeof patch.timePerQuestion === 'number') {
      room.settings.timePerQuestion = Math.min(45, Math.max(8, Math.round(patch.timePerQuestion)));
    }
    if (typeof patch.rounds === 'number') {
      room.settings.rounds = Math.min(30, Math.max(3, Math.round(patch.rounds)));
    }
    if (patch.musicClipMode && VALID_CLIP_MODES.includes(patch.musicClipMode)) {
      room.settings.musicClipMode = patch.musicClipMode;
    }
    if (Array.isArray(patch.musicClipTypes)) {
      const cleanedTypes = patch.musicClipTypes.filter((t) => VALID_CLIP_TYPES.includes(t));
      if (cleanedTypes.length > 0) {
        room.settings.musicClipTypes = Array.from(new Set(cleanedTypes));
      }
    }
    if (patch.selectedSubcategories && typeof patch.selectedSubcategories === 'object') {
      const cleaned = {};
      for (const cat of CATEGORIES) {
        const list = patch.selectedSubcategories[cat.id];
        if (Array.isArray(list)) {
          const validSubs = new Set(cat.subcategories.map((s) => s.id));
          cleaned[cat.id] = list.filter((sub) => validSubs.has(sub));
        } else {
          cleaned[cat.id] = [];
        }
      }
      room.settings.selectedSubcategories = cleaned;
    }

    const enabledCats = this.getEnabledCategoryIds(room);
    if (typeof patch.crownsToWin === 'number') {
      const maxCrowns = Math.max(1, enabledCats.length);
      room.settings.crownsToWin = Math.min(maxCrowns, Math.max(1, Math.round(patch.crownsToWin)));
    } else if (enabledCats.length > 0 && room.settings.crownsToWin > enabledCats.length) {
      room.settings.crownsToWin = enabledCats.length;
    }

    this.broadcastRoom(room);
  }

  addCustomQuestion(socket, payload) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.hostId !== socket.id || room.status !== 'lobby') {
      return { error: 'NOT_ALLOWED' };
    }

    const cat = CATEGORIES.find((c) => c.id === payload.category);
    if (!cat) return { error: 'INVALID_CATEGORY' };
    const sub = cat.subcategories.find((s) => s.id === payload.subcategory) || cat.subcategories[0];

    const qText = (payload.question || '').trim();
    const options = Array.isArray(payload.options)
      ? payload.options.map((o) => String(o || '').trim())
      : [];
    const correctIndex = Number(payload.correctIndex);

    if (!qText || options.length !== 4 || options.some((o) => !o) || correctIndex < 0 || correctIndex > 3) {
      return { error: 'INVALID_QUESTION' };
    }

    const explanation = String(payload.explanation || '').trim();
    const customQ = {
      id: `custom-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      category: cat.id,
      subcategory: sub.id,
      correctIndex,
      isCustom: true,
      translations: {
        es: { q: qText, options, explanation },
        en: { q: qText, options, explanation },
        pt: { q: qText, options, explanation },
      },
    };

    room.settings.customQuestions.push(customQ);
    if (!room.settings.selectedSubcategories[cat.id]) {
      room.settings.selectedSubcategories[cat.id] = [];
    }
    if (!room.settings.selectedSubcategories[cat.id].includes(sub.id)) {
      room.settings.selectedSubcategories[cat.id].push(sub.id);
    }

    this.broadcastRoom(room);
    return { ok: true, question: customQ };
  }

  removeCustomQuestion(socket, questionId) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.hostId !== socket.id || room.status !== 'lobby') return;
    room.settings.customQuestions = room.settings.customQuestions.filter((q) => q.id !== questionId);
    this.broadcastRoom(room);
  }

  sendReaction(socket, emoji) {
    const room = this.getRoomBySocket(socket.id);
    if (!room) return;
    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;
    const allowed = ['🔥', '👏', '😂', '😱', '👑', '🧠'];
    if (!allowed.includes(emoji)) return;

    this.io.to(room.code).emit('room:reaction', {
      id: `${Date.now()}-${Math.random()}`,
      playerId: player.id,
      playerName: player.name,
      emoji,
    });
  }

  startGame(socket) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.hostId !== socket.id) return { error: 'NOT_HOST' };

    const totalAvail = this.getAvailableItemCount(room);
    if (totalAvail === 0) {
      return { error: 'NO_QUESTIONS_SELECTED' };
    }

    this.clearTimers(room);
    room.matchNonce += 1;
    room.status = 'playing';
    room.usedQuestionIds = new Set();
    room.usedTrackIds = new Set();

    for (const p of room.players) {
      p.score = 0;
      p.streak = 0;
      p.bestStreak = 0;
      p.correctCount = 0;
      p.wrongCount = 0;
      p.crownCharge = 0;
      p.crowns = [];
    }

    if (room.settings.mode === 'party') {
      room.game = {
        mode: 'party',
        phase: 'question',
        round: 0,
        totalRounds: room.settings.rounds,
        question: null,
        answers: {},
        revealData: null,
      };
      this.startNextPartyRound(room);
    } else {
      const enabledCategories = this.getEnabledCategoryIds(room);
      const targetCrowns = Math.min(room.settings.crownsToWin, enabledCategories.length);
      room.settings.crownsToWin = targetCrowns;

      room.game = {
        mode: 'classic',
        phase: 'wheel',
        turnIndex: 0,
        activePlayerId: room.players[0].id,
        enabledCategories,
        crownsToWin: targetCrowns,
        wheelResult: null,
        isCrownQuestion: false,
        targetCrownCategory: null,
        question: null,
        answerResult: null,
        spinNonce: 0,
      };
      this.broadcastRoom(room);
    }

    return { ok: true };
  }

  returnToLobby(socket) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.hostId !== socket.id) return;
    this.clearTimers(room);
    room.matchNonce += 1;
    room.status = 'lobby';
    room.game = null;
    this.broadcastRoom(room);
  }

  // ===================== PARTY MODE =====================
  async startNextPartyRound(room) {
    this.clearTimers(room);
    if (!room.game || room.status !== 'playing') return;

    if (room.game.round >= room.game.totalRounds) {
      room.status = 'finished';
      room.game.phase = 'finished';
      this.broadcastRoom(room);
      return;
    }

    const nonce = room.matchNonce;
    const rawQ = await this.pickQuestionAsync(room, null);
    if (room.matchNonce !== nonce || room.status !== 'playing' || !room.game) return;

    if (!rawQ) {
      room.status = 'finished';
      room.game.phase = 'finished';
      this.broadcastRoom(room);
      return;
    }

    const question = buildMultilingualQuestion(rawQ);
    // Give audio clips at least 20s so players can listen comfortably
    const baseSec = room.settings.timePerQuestion;
    const durationMs = (question.isAudioClip ? Math.max(baseSec, 20) : baseSec) * 1000;

    room.game.round += 1;
    room.game.phase = 'question';
    room.game.question = {
      ...question,
      startedAt: Date.now(),
      durationMs,
    };
    room.game.answers = {};
    room.game.revealData = null;

    this.broadcastRoom(room);

    this.schedule(room, durationMs + 300, () => {
      if (room.status === 'playing' && room.game?.phase === 'question') {
        this.finishPartyRound(room);
      }
    });
  }

  submitPartyAnswer(socket, optionIndex) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.status !== 'playing' || room.settings.mode !== 'party') return;
    if (!room.game || room.game.phase !== 'question' || !room.game.question) return;
    if (room.game.answers[socket.id]) return;

    const idx = Number(optionIndex);
    if (idx < 0 || idx > 3) return;

    const now = Date.now();
    const elapsedMs = Math.max(0, now - room.game.question.startedAt);
    const durationMs = room.game.question.durationMs;
    const isCorrect = idx === room.game.question.correctIndex;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;

    let pointsEarned = 0;
    if (isCorrect) {
      const speedRatio = Math.max(0, 1 - elapsedMs / durationMs);
      const speedBonus = Math.round(speedRatio * 500);
      pointsEarned = 500 + speedBonus;
      player.score += pointsEarned;
      player.streak += 1;
      player.bestStreak = Math.max(player.bestStreak, player.streak);
      player.correctCount += 1;
    } else {
      player.streak = 0;
      player.wrongCount += 1;
    }

    room.game.answers[socket.id] = {
      optionIndex: idx,
      timeMs: elapsedMs,
      isCorrect,
      pointsEarned,
    };

    this.checkPartyAllAnswered(room);
  }

  checkPartyAllAnswered(room) {
    const totalPlayers = room.players.length;
    const answeredCount = Object.keys(room.game.answers).length;
    if (answeredCount >= totalPlayers && totalPlayers > 0) {
      this.finishPartyRound(room);
    } else {
      this.broadcastRoom(room);
    }
  }

  finishPartyRound(room) {
    this.clearTimers(room);
    if (!room.game || room.game.phase !== 'question') return;

    for (const p of room.players) {
      if (!room.game.answers[p.id]) {
        p.streak = 0;
        p.wrongCount += 1;
        room.game.answers[p.id] = {
          optionIndex: -1,
          timeMs: room.game.question.durationMs,
          isCorrect: false,
          pointsEarned: 0,
        };
      }
    }

    room.game.phase = 'reveal';
    room.game.revealData = {
      correctIndex: room.game.question.correctIndex,
      answers: room.game.answers,
      nextAt: Date.now() + 5500,
    };

    this.broadcastRoom(room);

    this.schedule(room, 5500, () => {
      if (room.status === 'playing' && room.game?.phase === 'reveal') {
        this.startNextPartyRound(room);
      }
    });
  }

  partyNextNow(socket) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.hostId !== socket.id || room.status !== 'playing') return;
    if (room.settings.mode === 'party' && room.game?.phase === 'reveal') {
      this.startNextPartyRound(room);
    }
  }

  // ===================== CLASSIC MODE =====================
  classicSpinWheel(socket) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.status !== 'playing' || room.settings.mode !== 'classic') return;
    if (!room.game || room.game.phase !== 'wheel') return;
    if (room.game.activePlayerId !== socket.id) return;

    this.clearTimers(room);
    const wedges = [...room.game.enabledCategories, 'CROWN'];
    const wedgeIndex = Math.floor(Math.random() * wedges.length);
    const wedgeId = wedges[wedgeIndex];

    room.game.spinNonce += 1;
    room.game.phase = 'spinning';
    room.game.wheelResult = {
      wedgeId,
      wedgeIndex,
      totalWedges: wedges.length,
      wedges,
      spinNonce: room.game.spinNonce,
    };
    room.game.answerResult = null;
    room.game.question = null;

    this.broadcastRoom(room);

    this.schedule(room, 3400, () => {
      if (room.status !== 'playing' || room.game?.phase !== 'spinning') return;
      if (wedgeId === 'CROWN') {
        room.game.phase = 'choose_crown';
        room.game.isCrownQuestion = true;
        this.broadcastRoom(room);
      } else {
        this.startClassicQuestion(room, wedgeId, false);
      }
    });
  }

  classicChooseCrownCategory(socket, categoryId) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.status !== 'playing' || room.settings.mode !== 'classic') return;
    if (!room.game || room.game.phase !== 'choose_crown') return;
    if (room.game.activePlayerId !== socket.id) return;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;

    if (!room.game.enabledCategories.includes(categoryId)) return;
    if (player.crowns.includes(categoryId)) return;

    this.startClassicQuestion(room, categoryId, true);
  }

  async startClassicQuestion(room, categoryId, isCrownQuestion) {
    this.clearTimers(room);
    const nonce = room.matchNonce;
    const rawQ =
      (await this.pickQuestionAsync(room, categoryId)) ||
      (await this.pickQuestionAsync(room, null));

    if (room.matchNonce !== nonce || room.status !== 'playing' || !room.game) return;

    if (!rawQ) {
      room.status = 'finished';
      room.game.phase = 'finished';
      this.broadcastRoom(room);
      return;
    }

    const question = buildMultilingualQuestion(rawQ);
    const baseSec = room.settings.timePerQuestion;
    const durationMs = (question.isAudioClip ? Math.max(baseSec, 20) : baseSec) * 1000;

    room.game.phase = 'question';
    room.game.isCrownQuestion = isCrownQuestion;
    room.game.targetCrownCategory = isCrownQuestion ? categoryId : null;
    room.game.question = {
      ...question,
      startedAt: Date.now(),
      durationMs,
    };
    room.game.answerResult = null;

    this.broadcastRoom(room);

    this.schedule(room, durationMs + 300, () => {
      if (room.status === 'playing' && room.game?.phase === 'question') {
        this.resolveClassicAnswer(room, -1);
      }
    });
  }

  submitClassicAnswer(socket, optionIndex) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.status !== 'playing' || room.settings.mode !== 'classic') return;
    if (!room.game || room.game.phase !== 'question') return;
    if (room.game.activePlayerId !== socket.id) return;

    const idx = Number(optionIndex);
    if (idx < 0 || idx > 3) return;
    this.resolveClassicAnswer(room, idx);
  }

  resolveClassicAnswer(room, optionIndex) {
    this.clearTimers(room);
    const player = room.players.find((p) => p.id === room.game.activePlayerId);
    if (!player || !room.game.question) return;

    const isCorrect = optionIndex === room.game.question.correctIndex;
    let earnedCrownCategory = null;
    let triggersCrownChoice = false;
    let didWin = false;

    if (isCorrect) {
      player.correctCount += 1;
      player.streak += 1;
      player.bestStreak = Math.max(player.bestStreak, player.streak);

      if (room.game.isCrownQuestion && room.game.targetCrownCategory) {
        if (!player.crowns.includes(room.game.targetCrownCategory)) {
          player.crowns.push(room.game.targetCrownCategory);
          earnedCrownCategory = room.game.targetCrownCategory;
        }
        player.crownCharge = 0;
        player.score += 500;
        if (player.crowns.length >= room.game.crownsToWin) {
          didWin = true;
        }
      } else {
        player.score += 200;
        player.crownCharge += 1;
        if (player.crownCharge >= 3) {
          player.crownCharge = 0;
          triggersCrownChoice = true;
        }
      }
    } else {
      player.wrongCount += 1;
      player.streak = 0;
      player.crownCharge = 0;
    }

    room.game.phase = 'reveal';
    room.game.answerResult = {
      playerId: player.id,
      optionIndex,
      correctIndex: room.game.question.correctIndex,
      isCorrect,
      earnedCrownCategory,
      triggersCrownChoice,
      didWin,
      turnContinues: isCorrect && !didWin,
      nextAt: Date.now() + 4800,
    };

    this.broadcastRoom(room);

    this.schedule(room, 4800, () => {
      if (room.status === 'playing' && room.game?.phase === 'reveal') {
        this.advanceClassicAfterReveal(room);
      }
    });
  }

  classicContinueNow(socket) {
    const room = this.getRoomBySocket(socket.id);
    if (!room || room.status !== 'playing' || room.settings.mode !== 'classic') return;
    if (room.game?.phase !== 'reveal') return;
    if (socket.id !== room.game.activePlayerId && socket.id !== room.hostId) return;
    this.advanceClassicAfterReveal(room);
  }

  advanceClassicAfterReveal(room) {
    this.clearTimers(room);
    if (!room.game || room.game.phase !== 'reveal') return;

    const res = room.game.answerResult;
    if (res?.didWin) {
      room.status = 'finished';
      room.game.phase = 'finished';
      this.broadcastRoom(room);
      return;
    }

    if (res?.triggersCrownChoice) {
      room.game.phase = 'choose_crown';
      room.game.isCrownQuestion = true;
      room.game.targetCrownCategory = null;
      room.game.question = null;
      this.broadcastRoom(room);
      return;
    }

    if (!res?.isCorrect) {
      room.game.turnIndex = (room.game.turnIndex + 1) % room.players.length;
      room.game.activePlayerId = room.players[room.game.turnIndex].id;
    }

    room.game.phase = 'wheel';
    room.game.wheelResult = null;
    room.game.isCrownQuestion = false;
    room.game.targetCrownCategory = null;
    room.game.question = null;
    room.game.answerResult = null;
    this.broadcastRoom(room);
  }

  // ===================== HELPERS & HITSTER CLIP PICKER =====================
  getEligibleMusicTracks(room) {
    if (room.settings.musicClipMode === 'trivia_only') return [];
    const allowedSubs = room.settings.selectedSubcategories?.musica_pop || [];
    if (allowedSubs.length === 0) return [];
    return MUSIC_TRACKS.filter((trk) => allowedSubs.includes(trk.subcategory));
  }

  getFilteredTextQuestions(room) {
    const base = getFilteredQuestions(
      room.settings.selectedSubcategories,
      room.settings.customQuestions
    );
    if (room.settings.musicClipMode === 'clips_only') {
      return base.filter((q) => q.category !== 'musica_pop' || q.isCustom);
    }
    return base;
  }

  getAvailableItemCount(room) {
    return this.getFilteredTextQuestions(room).length + this.getEligibleMusicTracks(room).length;
  }

  getEnabledCategoryIds(room) {
    const textPool = this.getFilteredTextQuestions(room);
    const catsWithItems = new Set(textPool.map((q) => q.category));
    if (this.getEligibleMusicTracks(room).length > 0) {
      catsWithItems.add('musica_pop');
    }
    return CATEGORIES.map((c) => c.id).filter((id) => catsWithItems.has(id));
  }

  async pickMusicClipQuestion(room) {
    const tracks = this.getEligibleMusicTracks(room);
    if (tracks.length === 0) return null;

    let unused = tracks.filter((t) => !room.usedTrackIds.has(t.id));
    if (unused.length === 0) {
      for (const t of tracks) room.usedTrackIds.delete(t.id);
      unused = tracks;
    }

    const candidates = shuffleArray(unused).slice(0, 4);
    const allowedTypes =
      room.settings.musicClipTypes?.length > 0 ? room.settings.musicClipTypes : VALID_CLIP_TYPES;

    for (const track of candidates) {
      const clipType = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
      const built = await buildHitsterQuestion(track, clipType);
      if (built) {
        room.usedTrackIds.add(track.id);
        return built;
      }
    }
    return null;
  }

  async pickQuestionAsync(room, categoryId) {
    const tracks = this.getEligibleMusicTracks(room);
    const textPool = this.getFilteredTextQuestions(room);

    // Specific category requested (Classic Mode)
    if (categoryId === 'musica_pop') {
      if (room.settings.musicClipMode === 'clips_only') {
        const clip = await this.pickMusicClipQuestion(room);
        if (clip) return clip;
      } else if (room.settings.musicClipMode === 'mixed' && tracks.length > 0) {
        // 70% chance of Hitster song clip when landing on Música in mixed mode!
        if (Math.random() < 0.7) {
          const clip = await this.pickMusicClipQuestion(room);
          if (clip) return clip;
        }
      }
    } else if (!categoryId) {
      // Party mode: balance across enabled categories & give music clips a great presence
      const enabledCats = this.getEnabledCategoryIds(room);
      if (enabledCats.length > 0) {
        const chosenCat = enabledCats[Math.floor(Math.random() * enabledCats.length)];
        if (chosenCat === 'musica_pop') {
          if (room.settings.musicClipMode === 'clips_only') {
            const clip = await this.pickMusicClipQuestion(room);
            if (clip) return clip;
          } else if (room.settings.musicClipMode === 'mixed' && tracks.length > 0) {
            if (Math.random() < 0.7) {
              const clip = await this.pickMusicClipQuestion(room);
              if (clip) return clip;
            }
          }
        }
        return this.pickTextQuestion(room, textPool, chosenCat);
      }
    }

    const textQ = this.pickTextQuestion(room, textPool, categoryId);
    if (textQ) return textQ;
    if (tracks.length > 0) return this.pickMusicClipQuestion(room);
    return null;
  }

  pickTextQuestion(room, textPool, categoryId) {
    const filteredByCat = categoryId ? textPool.filter((q) => q.category === categoryId) : textPool;
    const source = filteredByCat.length > 0 ? filteredByCat : textPool;
    if (source.length === 0) return null;

    let unused = source.filter((q) => !room.usedQuestionIds.has(q.id));
    if (unused.length === 0) {
      for (const q of source) room.usedQuestionIds.delete(q.id);
      unused = source;
    }

    const chosen = unused[Math.floor(Math.random() * unused.length)];
    room.usedQuestionIds.add(chosen.id);
    return chosen;
  }

  getRoomBySocket(socketId) {
    const code = this.socketToRoom.get(socketId);
    if (!code) return null;
    return this.rooms.get(code) || null;
  }

  schedule(room, delayMs, fn) {
    const timer = setTimeout(() => {
      room.timers = room.timers.filter((t) => t !== timer);
      fn();
    }, delayMs);
    room.timers.push(timer);
  }

  clearTimers(room) {
    for (const t of room.timers) clearTimeout(t);
    room.timers = [];
  }

  serializeRoom(room) {
    const counts = getCountsBySubcategory(room.settings.customQuestions);

    let safeGame = null;
    if (room.game) {
      const { question, answers, ...rest } = room.game;
      let safeQuestion = null;
      if (question) {
        const showAnswer = room.game.phase === 'reveal' || room.game.phase === 'finished';
        safeQuestion = {
          id: question.id,
          category: question.category,
          subcategory: question.subcategory,
          translations: question.translations,
          startedAt: question.startedAt,
          durationMs: question.durationMs,
          isAudioClip: Boolean(question.isAudioClip),
          clipType: question.clipType || null,
          audioUrl: question.audioUrl || null,
          ...(showAnswer
            ? {
                correctIndex: question.correctIndex,
                trackMeta: question.trackMeta || null,
              }
            : {}),
        };
      }
      safeGame = {
        ...rest,
        question: safeQuestion,
        answeredPlayerIds: answers ? Object.keys(answers) : [],
      };
    }

    return {
      code: room.code,
      hostId: room.hostId,
      status: room.status,
      players: room.players,
      settings: {
        ...room.settings,
        customQuestionCount: room.settings.customQuestions.length,
        availableQuestionCount: this.getAvailableItemCount(room),
        enabledCategoryIds: this.getEnabledCategoryIds(room),
      },
      counts,
      game: safeGame,
      serverNow: Date.now(),
    };
  }

  broadcastRoom(room) {
    this.io.to(room.code).emit('room:state', this.serializeRoom(room));
  }
}

module.exports = { GameManager };
