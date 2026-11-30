const STORAGE_KEY = 'color-scheme';

export function getSystemScheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredScheme() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getEffectiveScheme() {
  return getStoredScheme() ?? getSystemScheme();
}

export function applyMetaScheme(stored) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? 'light dark';
  }
}

/**
 * Two-state toggle following modern-web-guidance `dark-mode-toggle`:
 * - Target = opposite of currently rendered scheme
 * - If target differs from current system preference, store it literally
 * - If target matches current system preference, remove stored value (revert to system)
 */
export function toggleColorScheme() {
  const currentRendered = getEffectiveScheme();
  const target = currentRendered === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();

  let nextStored = null;
  if (target !== system) {
    nextStored = target;
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {}
  } else {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  applyMetaScheme(nextStored);
  return target;
}
