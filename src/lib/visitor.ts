const VISITOR_KEY = "sija:visitor-id";

function createId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    // Fall through to a random id when crypto is unavailable.
  }
  return `anon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Stable per-browser identity for anonymous likes. One browser gets one vote
 * per portfolio/project. Clearing site data creates a new identity.
 */
export function getVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && /^[A-Za-z0-9-]{8,100}$/.test(existing)) return existing;
    const next = createId();
    window.localStorage.setItem(VISITOR_KEY, next);
    return next;
  } catch {
    return createId();
  }
}
