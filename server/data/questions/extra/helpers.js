/**
 * Compact builder for trilingual questions.
 * Each langTuple is [question, correctOpt, wrong1, wrong2, wrong3, explanation].
 */
function q(id, category, subcategory, es, en, pt) {
  return {
    id,
    category,
    subcategory,
    correctIndex: 0,
    translations: {
      es: { q: es[0], options: es.slice(1, 5), explanation: es[5] || '' },
      en: { q: en[0], options: en.slice(1, 5), explanation: en[5] || '' },
      pt: { q: pt[0], options: pt.slice(1, 5), explanation: pt[5] || '' },
    },
  };
}

module.exports = { q };
