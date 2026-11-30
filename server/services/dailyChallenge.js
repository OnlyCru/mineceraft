const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { CATEGORIES } = require('../data/categories');
const { ALL_QUESTIONS } = require('../data/questions');
const { MUSIC_TRACKS } = require('../data/musicTracks');
const { buildHitsterQuestion } = require('./audioPreview');

const DAILY_QUESTION_COUNT = 10;
const DAILY_TIME_SEC = 20;
const DAILY_MAX_SCORE = DAILY_QUESTION_COUNT * 1000;
const SCORES_FILE = path.join(__dirname, '..', 'data', 'daily_scores.json');

// Realistic prior distribution (0..10,000) blended with real daily anonymous scores
const PRIOR_MEAN = 5400;
const PRIOR_STD = 1600;
const PRIOR_WEIGHT = 35;

const dailyDecksCache = new Map(); // dateKey -> array of 10 prepared questions
const activeSessions = new Map(); // sessionId -> session state
let scoresStore = {}; // dateKey -> number[]

function loadScoresStore() {
  try {
    if (fs.existsSync(SCORES_FILE)) {
      const raw = JSON.parse(fs.readFileSync(SCORES_FILE, 'utf8'));
      if (raw && typeof raw === 'object') scoresStore = raw;
    }
  } catch {
    scoresStore = {};
  }
}

function saveScoresStore() {
  try {
    // Keep only the last 30 days to keep file tiny
    const keys = Object.keys(scoresStore).sort();
    if (keys.length > 30) {
      for (const oldKey of keys.slice(0, keys.length - 30)) {
        delete scoresStore[oldKey];
      }
    }
    fs.writeFileSync(SCORES_FILE, JSON.stringify(scoresStore), 'utf8');
  } catch {
    // Ephemeral/read-only filesystems stay in-memory safely
  }
}

loadScoresStore();

function getTodayDateKey() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNextResetTimestamp() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0);
}

// Deterministic seeded PRNG so every player gets the exact same Daily Challenge on a given date
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(items, rng) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDeterministicQuestion(rawQ, rng) {
  const order = seededShuffle([0, 1, 2, 3], rng);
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

async function getDailyDeck(dateKey) {
  const cached = dailyDecksCache.get(dateKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.questions;
  }

  const rng = mulberry32(hashString(`mineceraft-daily-${dateKey}`));
  const picked = [];
  const usedIds = new Set();

  // 1. Pick 1 guaranteed question from each of the 9 categories (using a real song clip for Música!)
  const shuffledCats = seededShuffle(CATEGORIES, rng);
  const clipTypes = ['artist', 'year', 'title'];

  for (const cat of shuffledCats) {
    if (cat.id === 'musica_pop') {
      const shuffledTracks = seededShuffle(MUSIC_TRACKS, rng);
      const clipType = clipTypes[Math.floor(rng() * clipTypes.length)];
      let audioQ = null;
      for (const trk of shuffledTracks.slice(0, 3)) {
        audioQ = await buildHitsterQuestion(trk, clipType);
        if (audioQ) break;
      }
      if (audioQ) {
        picked.push(buildDeterministicQuestion(audioQ, rng));
        usedIds.add(audioQ.id);
        continue;
      }
    }

    const catPool = seededShuffle(
      ALL_QUESTIONS.filter((q) => q.category === cat.id && !usedIds.has(q.id)),
      rng
    );
    if (catPool[0]) {
      picked.push(buildDeterministicQuestion(catPool[0], rng));
      usedIds.add(catPool[0].id);
    }
  }

  // 2. Pick the 10th bonus question (either a second song clip or a random remaining question)
  const remaining = seededShuffle(
    ALL_QUESTIONS.filter((q) => !usedIds.has(q.id)),
    rng
  );
  if (picked.length < DAILY_QUESTION_COUNT && remaining[0]) {
    picked.push(buildDeterministicQuestion(remaining[0], rng));
  }

  const finalQuestions = seededShuffle(picked.slice(0, DAILY_QUESTION_COUNT), rng);
  // Cache for 8 minutes (short enough that audio preview tokens stay fresh!)
  dailyDecksCache.set(dateKey, {
    questions: finalQuestions,
    expiresAt: Date.now() + 8 * 60 * 1000,
  });

  // Prune old date decks
  for (const key of dailyDecksCache.keys()) {
    if (key !== dateKey) dailyDecksCache.delete(key);
  }

  return finalQuestions;
}

function erf(x) {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * ax);
  const y = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-ax * ax);
  return sign * y;
}

function normalCdf(z) {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

function computeGaussianStats(dateKey, userScore = null) {
  const realScores = Array.isArray(scoresStore[dateKey]) ? scoresStore[dateKey] : [];
  const n = realScores.length;
  const totalWeight = PRIOR_WEIGHT + n;

  const realSum = realScores.reduce((acc, val) => acc + val, 0);
  const mean = (PRIOR_WEIGHT * PRIOR_MEAN + realSum) / totalWeight;

  const priorSq = PRIOR_WEIGHT * (PRIOR_STD * PRIOR_STD + (PRIOR_MEAN - mean) ** 2);
  const realSq = realScores.reduce((acc, val) => acc + (val - mean) ** 2, 0);
  const variance = (priorSq + realSq) / totalWeight;
  const stdDev = Math.max(700, Math.round(Math.sqrt(variance)));
  const roundedMean = Math.round(mean);

  const result = {
    dateKey,
    maxScore: DAILY_MAX_SCORE,
    mean: roundedMean,
    stdDev,
    totalPlayersToday: totalWeight,
    realPlayersToday: n,
  };

  if (typeof userScore === 'number' && Number.isFinite(userScore)) {
    const clampedScore = Math.max(0, Math.min(DAILY_MAX_SCORE, Math.round(userScore)));
    const z = (clampedScore - roundedMean) / stdDev;
    let percentile = Math.round(normalCdf(z) * 100);
    if (clampedScore === 0) percentile = 1;
    else percentile = Math.max(1, Math.min(99, percentile));

    result.score = clampedScore;
    result.deltaFromMean = clampedScore - roundedMean;
    result.percentile = percentile;
  }

  return result;
}

function recordAnonymousScore(dateKey, score) {
  if (!Array.isArray(scoresStore[dateKey])) {
    scoresStore[dateKey] = [];
  }
  scoresStore[dateKey].push(Math.max(0, Math.min(DAILY_MAX_SCORE, Math.round(score))));
  saveScoresStore();
}

function serializeDailyQuestion(q, startedAt, showAnswer = false) {
  return {
    id: q.id,
    category: q.category,
    subcategory: q.subcategory,
    translations: q.translations,
    startedAt,
    durationMs: DAILY_TIME_SEC * 1000,
    isAudioClip: Boolean(q.isAudioClip),
    clipType: q.clipType || null,
    audioUrl: q.audioUrl || null,
    ...(showAnswer
      ? {
          correctIndex: q.correctIndex,
          trackMeta: q.trackMeta || null,
        }
      : {}),
  };
}

function getDailyInfo() {
  const dateKey = getTodayDateKey();
  const stats = computeGaussianStats(dateKey);
  return {
    dateKey,
    totalQuestions: DAILY_QUESTION_COUNT,
    timePerQuestion: DAILY_TIME_SEC,
    maxScore: DAILY_MAX_SCORE,
    nextResetAt: getNextResetTimestamp(),
    stats,
  };
}

async function startDailySession({ isPractice = false } = {}) {
  const now = Date.now();
  // Clean old sessions (> 30 min)
  for (const [sid, sess] of activeSessions.entries()) {
    if (now - sess.createdAt > 30 * 60 * 1000) activeSessions.delete(sid);
  }

  const dateKey = getTodayDateKey();
  const questions = await getDailyDeck(dateKey);
  const sessionId = crypto.randomBytes(12).toString('hex');
  const startedAt = Date.now();

  const session = {
    sessionId,
    dateKey,
    isPractice: Boolean(isPractice),
    questions,
    currentIndex: 0,
    questionStartedAt: startedAt,
    answeredCurrent: false,
    totalScore: 0,
    correctCount: 0,
    totalTimeMs: 0,
    results: [], // boolean[] per question
    finished: false,
    createdAt: now,
  };

  activeSessions.set(sessionId, session);

  return {
    sessionId,
    dateKey,
    totalQuestions: questions.length,
    questionIndex: 0,
    totalScore: 0,
    results: [],
    question: serializeDailyQuestion(questions[0], startedAt, false),
    serverNow: Date.now(),
  };
}

function submitDailyAnswer(sessionId, optionIndex) {
  const session = activeSessions.get(sessionId);
  if (!session || session.finished || session.answeredCurrent) {
    return { error: 'INVALID_SESSION' };
  }

  const q = session.questions[session.currentIndex];
  const idx = Number(optionIndex);
  const durationMs = DAILY_TIME_SEC * 1000;
  const elapsedMs = Math.min(durationMs, Math.max(0, Date.now() - session.questionStartedAt));
  const isCorrect = idx === q.correctIndex;

  let pointsEarned = 0;
  if (isCorrect) {
    const speedRatio = Math.max(0, 1 - elapsedMs / durationMs);
    pointsEarned = 500 + Math.round(speedRatio * 500);
    session.totalScore += pointsEarned;
    session.correctCount += 1;
  }

  session.totalTimeMs += elapsedMs;
  session.results.push(isCorrect);
  session.answeredCurrent = true;

  const isLast = session.currentIndex >= session.questions.length - 1;
  let finalSummary = null;

  if (isLast) {
    session.finished = true;
    if (!session.isPractice) {
      recordAnonymousScore(session.dateKey, session.totalScore);
    }
    const gaussian = computeGaussianStats(session.dateKey, session.totalScore);
    finalSummary = {
      ...gaussian,
      correctCount: session.correctCount,
      totalQuestions: session.questions.length,
      avgTimeSec: Number((session.totalTimeMs / session.questions.length / 1000).toFixed(1)),
      results: session.results,
      nextResetAt: getNextResetTimestamp(),
    };
    activeSessions.delete(sessionId);
  }

  return {
    isCorrect,
    isTimeout: idx === -1,
    optionIndex: idx,
    correctIndex: q.correctIndex,
    pointsEarned,
    totalScore: session.totalScore,
    results: session.results,
    question: serializeDailyQuestion(q, session.questionStartedAt, true),
    isFinished: isLast,
    finalSummary,
  };
}

function nextDailyQuestion(sessionId) {
  const session = activeSessions.get(sessionId);
  if (!session || session.finished || !session.answeredCurrent) {
    return { error: 'INVALID_SESSION' };
  }

  session.currentIndex += 1;
  if (session.currentIndex >= session.questions.length) {
    return { error: 'ALREADY_FINISHED' };
  }

  session.answeredCurrent = false;
  session.questionStartedAt = Date.now();

  return {
    questionIndex: session.currentIndex,
    totalQuestions: session.questions.length,
    totalScore: session.totalScore,
    results: session.results,
    question: serializeDailyQuestion(
      session.questions[session.currentIndex],
      session.questionStartedAt,
      false
    ),
    serverNow: Date.now(),
  };
}

module.exports = {
  getDailyInfo,
  startDailySession,
  submitDailyAnswer,
  nextDailyQuestion,
  computeGaussianStats,
  getTodayDateKey,
  getNextResetTimestamp,
};
