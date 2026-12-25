import { uid } from '../utils/ids';

const OWNER_KEY = 'lz.owner.v1';
const CARD_KEY = 'lz.cards.v1';
const INTRO_KEY = 'lz.intro.v1';
const CARD_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{3,47}$/;

let memoryOwnerId: string | null = null;

function safeGet(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value);
  } catch {
    // Private-mode or sandboxed browsers: keep the in-memory profile for this session.
  }
}

/**
 * Anonymous local profile. This is intentionally NOT used as a security credential.
 * Production should replace it with authenticated user IDs and server-side ownership checks.
 */
export function getOwnerId(): string {
  if (memoryOwnerId) return memoryOwnerId;
  if (typeof window === 'undefined') return 'ssr-owner';
  const existing = safeGet(window.localStorage, OWNER_KEY);
  if (existing && CARD_PATTERN.test(existing)) {
    memoryOwnerId = existing;
    return existing;
  }
  const created = uid('device');
  safeSet(window.localStorage, OWNER_KEY, created);
  memoryOwnerId = created;
  return created;
}

export function getCardBindings(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CARD_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function bindCard(artifactSlug: string, cardId: string | null): void {
  if (typeof window === 'undefined' || !cardId) return;
  const normalized = cardId.trim();
  if (!CARD_PATTERN.test(normalized)) return;
  const bindings = getCardBindings();
  if (bindings[artifactSlug] === normalized) return;
  bindings[artifactSlug] = normalized;
  safeSet(window.localStorage, CARD_KEY, JSON.stringify(bindings));
}

export function getBoundCard(artifactSlug: string): string | undefined {
  return getCardBindings()[artifactSlug];
}

export function sanitizeCardId(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const normalized = value.trim();
  return CARD_PATTERN.test(normalized) ? normalized : undefined;
}

export function hasPlayedIntro(): boolean {
  if (typeof window === 'undefined') return true;
  return safeGet(window.sessionStorage, INTRO_KEY) === '1';
}

export function markIntroPlayed(): void {
  if (typeof window === 'undefined') return;
  safeSet(window.sessionStorage, INTRO_KEY, '1');
}

/** Used by automated tests and the "replay intro" control. */
export function resetIntro(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(INTRO_KEY);
  } catch {
    // ignore
  }
}

export function shortOwnerCode(ownerId: string): string {
  const hex = ownerId.replace(/[^a-zA-Z0-9]/g, '');
  return (hex.slice(-4) || '0000').toUpperCase();
}
