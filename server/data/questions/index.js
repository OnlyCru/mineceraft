const historia = require('./historia');
const pcGaming = require('./pc_gaming');
const cineSeries = require('./cine_series');
const ciencia = require('./ciencia');
const geografia = require('./geografia');
const deportes = require('./deportes');
const musicaPop = require('./musica_pop');
const arteLiteratura = require('./arte_literatura');
const culturaGeneral = require('./cultura_general');

const historiaExtra = require('./extra/historia_extra');
const pcGamingExtra = require('./extra/pc_gaming_extra');
const cineSeriesExtra = require('./extra/cine_series_extra');
const cienciaExtra = require('./extra/ciencia_extra');
const geografiaExtra = require('./extra/geografia_extra');
const deportesExtra = require('./extra/deportes_extra');
const musicaExtra = require('./extra/musica_extra');
const arteLiteraturaExtra = require('./extra/arte_literatura_extra');
const culturaGeneralExtra = require('./extra/cultura_general_extra');
const bonusPack = require('./extra/bonus_pack');

const ALL_QUESTIONS = [
  ...historia,
  ...historiaExtra,
  ...pcGaming,
  ...pcGamingExtra,
  ...cineSeries,
  ...cineSeriesExtra,
  ...ciencia,
  ...cienciaExtra,
  ...geografia,
  ...geografiaExtra,
  ...deportes,
  ...deportesExtra,
  ...musicaPop,
  ...musicaExtra,
  ...arteLiteratura,
  ...arteLiteraturaExtra,
  ...culturaGeneral,
  ...culturaGeneralExtra,
  ...bonusPack,
];

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getFilteredQuestions(selectedSubcategories, customQuestions = []) {
  const pool = [...ALL_QUESTIONS, ...customQuestions];
  if (!selectedSubcategories || Object.keys(selectedSubcategories).length === 0) {
    return pool;
  }
  return pool.filter((q) => {
    const allowedSubs = selectedSubcategories[q.category];
    if (!Array.isArray(allowedSubs) || allowedSubs.length === 0) return false;
    return allowedSubs.includes(q.subcategory);
  });
}

function prepareQuestionInstance(rawQuestion, lang = 'es') {
  const tr = rawQuestion.translations?.[lang] || rawQuestion.translations?.es || rawQuestion.translations?.en;
  const indexedOptions = tr.options.map((text, idx) => ({
    text,
    isCorrect: idx === rawQuestion.correctIndex,
  }));
  const shuffled = shuffleArray(indexedOptions);
  const newCorrectIndex = shuffled.findIndex((o) => o.isCorrect);

  return {
    id: rawQuestion.id,
    category: rawQuestion.category,
    subcategory: rawQuestion.subcategory,
    text: tr.q,
    options: shuffled.map((o) => o.text),
    explanation: tr.explanation || '',
    correctIndex: newCorrectIndex,
  };
}

function getCountsBySubcategory(customQuestions = []) {
  const counts = {};
  for (const q of [...ALL_QUESTIONS, ...customQuestions]) {
    if (!counts[q.category]) counts[q.category] = {};
    counts[q.category][q.subcategory] = (counts[q.category][q.subcategory] || 0) + 1;
  }
  return counts;
}

module.exports = {
  ALL_QUESTIONS,
  getFilteredQuestions,
  prepareQuestionInstance,
  getCountsBySubcategory,
  shuffleArray,
};
