export const AVATAR_SPECIES = [
  { id: 'owl', labels: { es: 'Búho', en: 'Owl', pt: 'Coruja' } },
  { id: 'cat', labels: { es: 'Gato', en: 'Cat', pt: 'Gato' } },
  { id: 'fox', labels: { es: 'Zorro', en: 'Fox', pt: 'Raposa' } },
  { id: 'bear', labels: { es: 'Oso', en: 'Bear', pt: 'Urso' } },
  { id: 'frog', labels: { es: 'Rana', en: 'Frog', pt: 'Sapo' } },
  { id: 'robot', labels: { es: 'Robot', en: 'Robot', pt: 'Robô' } },
  { id: 'ghost', labels: { es: 'Fantasma', en: 'Ghost', pt: 'Fantasma' } },
  { id: 'blob', labels: { es: 'Slime', en: 'Slime', pt: 'Slime' } },
];

export const AVATAR_COLORS = [
  { id: '#58CC02', shade: '#3F9A00', tint: '#CCF5A5' },
  { id: '#1CB0F6', shade: '#0F82BD', tint: '#C9EEFF' },
  { id: '#FF9600', shade: '#C96D00', tint: '#FFE4B5' },
  { id: '#8B5CF6', shade: '#6035C9', tint: '#DDD6FE' },
  { id: '#EC4899', shade: '#B6226D', tint: '#FBCFE8' },
  { id: '#FF4B4B', shade: '#C72424', tint: '#FECACA' },
  { id: '#00CD9C', shade: '#009672', tint: '#BDF7E8' },
  { id: '#FFC800', shade: '#C99600', tint: '#FEF08A' },
  { id: '#38BDF8', shade: '#0284C7', tint: '#E0F2FE' },
  { id: '#F97316', shade: '#C2410C', tint: '#FED7AA' },
];

export const AVATAR_FACES = [
  { id: 'happy', labels: { es: 'Alegre', en: 'Happy', pt: 'Feliz' } },
  { id: 'cool', labels: { es: 'Confiado', en: 'Cool', pt: 'Descolado' } },
  { id: 'star', labels: { es: 'Estrellas', en: 'Starry', pt: 'Estrelas' } },
  { id: 'wink', labels: { es: 'Guiño', en: 'Wink', pt: 'Piscada' } },
  { id: 'sleepy', labels: { es: 'Relajado', en: 'Chill', pt: 'Tranquilo' } },
  { id: 'hyped', labels: { es: 'Hype', en: 'Hyped', pt: 'Animado' } },
];

export const AVATAR_HATS = [
  { id: 'none', labels: { es: 'Ninguno', en: 'None', pt: 'Nenhum' } },
  { id: 'crown', labels: { es: 'Corona', en: 'Crown', pt: 'Coroa' } },
  { id: 'headphones', labels: { es: 'Audífonos', en: 'Headset', pt: 'Headset' } },
  { id: 'cap', labels: { es: 'Gorra', en: 'Cap', pt: 'Boné' } },
  { id: 'wizard', labels: { es: 'Mago', en: 'Wizard', pt: 'Mago' } },
  { id: 'beanie', labels: { es: 'Gorro', en: 'Beanie', pt: 'Touca' } },
  { id: 'viking', labels: { es: 'Vikingo', en: 'Viking', pt: 'Viking' } },
  { id: 'grad', labels: { es: 'Birrete', en: 'Grad Cap', pt: 'Capelo' } },
  { id: 'halo', labels: { es: 'Aureola', en: 'Halo', pt: 'Auréola' } },
];

export const AVATAR_GLASSES = [
  { id: 'none', labels: { es: 'Nada', en: 'None', pt: 'Nada' } },
  { id: 'shades', labels: { es: 'Sol', en: 'Shades', pt: 'Escuros' } },
  { id: 'nerd', labels: { es: 'Lentes', en: 'Glasses', pt: 'Óculos' } },
  { id: 'visor', labels: { es: 'Visor', en: 'Visor', pt: 'Visor' } },
  { id: 'blush', labels: { es: 'Sonrojo', en: 'Blush', pt: 'Blush' } },
];

export const AVATAR_BGS = [
  { id: 'sky', from: '#BAE6FD', to: '#60A5FA', ring: '#2563EB' },
  { id: 'mint', from: '#A7F3D0', to: '#34D399', ring: '#059669' },
  { id: 'sunset', from: '#FDE68A', to: '#FB7185', ring: '#E11D48' },
  { id: 'galaxy', from: '#312E81', to: '#7C3AED', ring: '#4C1D95' },
  { id: 'candy', from: '#FBCFE8', to: '#C084FC', ring: '#9333EA' },
  { id: 'gold', from: '#FEF08A', to: '#F59E0B', ring: '#B45309' },
];

export const DEFAULT_AVATAR = {
  species: 'owl',
  color: '#58CC02',
  face: 'happy',
  hat: 'headphones',
  glasses: 'none',
  bg: 'sky',
};

export function normalizeAvatar(raw) {
  if (!raw || typeof raw !== 'object') {
    if (typeof raw === 'string' && AVATAR_SPECIES.some((s) => s.id === raw)) {
      return { ...DEFAULT_AVATAR, species: raw };
    }
    return { ...DEFAULT_AVATAR };
  }
  return {
    species: AVATAR_SPECIES.some((s) => s.id === raw.species) ? raw.species : DEFAULT_AVATAR.species,
    color: AVATAR_COLORS.some((c) => c.id === raw.color) ? raw.color : DEFAULT_AVATAR.color,
    face: AVATAR_FACES.some((f) => f.id === raw.face) ? raw.face : DEFAULT_AVATAR.face,
    hat: AVATAR_HATS.some((h) => h.id === raw.hat) ? raw.hat : DEFAULT_AVATAR.hat,
    glasses: AVATAR_GLASSES.some((g) => g.id === raw.glasses) ? raw.glasses : DEFAULT_AVATAR.glasses,
    bg: AVATAR_BGS.some((b) => b.id === raw.bg) ? raw.bg : DEFAULT_AVATAR.bg,
  };
}

export function randomAvatar() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  return {
    species: pick(AVATAR_SPECIES).id,
    color: pick(AVATAR_COLORS).id,
    face: pick(AVATAR_FACES).id,
    hat: pick(AVATAR_HATS).id,
    glasses: pick(AVATAR_GLASSES).id,
    bg: pick(AVATAR_BGS).id,
  };
}

export function loadSavedAvatar() {
  try {
    const raw = localStorage.getItem('mineceraft_avatar_v2');
    if (!raw) return { ...DEFAULT_AVATAR };
    return normalizeAvatar(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_AVATAR };
  }
}

export function saveAvatar(avatar) {
  try {
    localStorage.setItem('mineceraft_avatar_v2', JSON.stringify(normalizeAvatar(avatar)));
  } catch {}
}
