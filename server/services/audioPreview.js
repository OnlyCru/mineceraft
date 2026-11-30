const crypto = require('crypto');

const CACHE_TTL_MS = 25 * 60 * 1000;
const TOKEN_TTL_MS = 10 * 60 * 1000;

const trackCache = new Map(); // trackId -> { previewUrl, artworkUrl, source, expiresAt }
const clipTokens = new Map(); // token -> { previewUrl, expiresAt }

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function resolveFromItunes(query) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=5`;
  const data = await fetchJsonWithTimeout(url);
  const results = data?.results || [];
  const hit = results.find((r) => r.previewUrl);
  if (!hit) return null;
  return {
    previewUrl: hit.previewUrl,
    artworkUrl: hit.artworkUrl100 ? hit.artworkUrl100.replace('100x100bb', '300x300bb') : '',
    source: 'Apple Music Preview',
  };
}

async function resolveFromDeezer(query) {
  const url = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=5`;
  const data = await fetchJsonWithTimeout(url);
  const results = data?.data || [];
  const hit = results.find((r) => r.preview);
  if (!hit) return null;
  return {
    previewUrl: hit.preview,
    artworkUrl: hit.album?.cover_medium || hit.album?.cover || '',
    source: 'Deezer Preview',
  };
}

async function resolveTrackPreview(track) {
  const now = Date.now();
  const cached = trackCache.get(track.id);
  if (cached && cached.expiresAt > now) {
    return cached;
  }

  let found = await resolveFromItunes(track.query);
  if (!found) {
    found = await resolveFromDeezer(track.query);
  }
  if (!found) return null;

  const entry = {
    ...found,
    expiresAt: now + CACHE_TTL_MS,
  };
  trackCache.set(track.id, entry);
  return entry;
}

function registerClipToken(previewUrl) {
  const now = Date.now();
  // Prune expired tokens lazily
  for (const [k, v] of clipTokens.entries()) {
    if (v.expiresAt <= now) clipTokens.delete(k);
  }
  const token = crypto.randomBytes(12).toString('hex');
  clipTokens.set(token, {
    previewUrl,
    expiresAt: now + TOKEN_TTL_MS,
  });
  return token;
}

function getClipUrlByToken(token) {
  const entry = clipTokens.get(token);
  if (!entry || entry.expiresAt <= Date.now()) {
    clipTokens.delete(token);
    return null;
  }
  return entry.previewUrl;
}

function generateWrongYears(correctYear) {
  const maxYear = new Date().getFullYear();
  const candidates = new Set();
  const offsets = [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 8];
  const shuffled = offsets.sort(() => Math.random() - 0.5);

  for (const off of shuffled) {
    const y = correctYear + off;
    if (y >= 1955 && y <= maxYear && y !== correctYear) {
      candidates.add(String(y));
    }
    if (candidates.size === 3) break;
  }
  // Fallback if somehow fewer than 3
  let fallback = correctYear - 2;
  while (candidates.size < 3) {
    if (fallback !== correctYear) candidates.add(String(fallback));
    fallback -= 1;
  }
  return Array.from(candidates);
}

/**
 * Builds a raw multilingual Hitster-style audio question from a track + resolved preview
 * clipType: 'artist' | 'year' | 'title'
 */
async function buildHitsterQuestion(track, clipType = 'artist') {
  const resolved = await resolveTrackPreview(track);
  if (!resolved) return null;

  const token = registerClipToken(resolved.previewUrl);
  let options;
  let qEs;
  let qEn;
  let qPt;

  if (clipType === 'year') {
    options = [String(track.year), ...generateWrongYears(track.year)];
    qEs = '🎧 Escucha el fragmento: ¿En qué año se lanzó esta canción?';
    qEn = '🎧 Listen to the clip: What year was this song released?';
    qPt = '🎧 Ouça o trecho: Em que ano esta música foi lançada?';
  } else if (clipType === 'title') {
    options = [track.title, ...track.wrongTitles.slice(0, 3)];
    qEs = '🎧 Escucha el fragmento: ¿Cómo se llama esta canción?';
    qEn = '🎧 Listen to the clip: What is the title of this song?';
    qPt = '🎧 Ouça o trecho: Qual é o nome desta música?';
  } else {
    options = [track.artist, ...track.wrongArtists.slice(0, 3)];
    qEs = '🎧 Escucha el fragmento: ¿Quién interpreta esta canción?';
    qEn = '🎧 Listen to the clip: Who performs this song?';
    qPt = '🎧 Ouça o trecho: Quem canta esta música?';
  }

  const expEs = `🎵 "${track.title}" — ${track.artist} (${track.year})`;
  const expEn = `🎵 "${track.title}" — ${track.artist} (${track.year})`;
  const expPt = `🎵 "${track.title}" — ${track.artist} (${track.year})`;

  return {
    id: `${track.id}-${clipType}`,
    category: 'musica_pop',
    subcategory: track.subcategory,
    correctIndex: 0,
    isAudioClip: true,
    clipType,
    audioUrl: `/api/audio-clip/${token}`,
    trackMeta: {
      title: track.title,
      artist: track.artist,
      year: track.year,
      artworkUrl: resolved.artworkUrl,
      source: resolved.source,
    },
    translations: {
      es: { q: qEs, options, explanation: expEs },
      en: { q: qEn, options, explanation: expEn },
      pt: { q: qPt, options, explanation: expPt },
    },
  };
}

module.exports = {
  resolveTrackPreview,
  getClipUrlByToken,
  buildHitsterQuestion,
};
