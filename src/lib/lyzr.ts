export const SESSION_KEY = "kindlepath-grant-session";
export const SAVED_KEY = "kindlepath-grant-saved";

export function createSessionId() {
  return `kindlepath-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getSessionId() {
  if (typeof window === "undefined") return "";
  const stored = window.localStorage.getItem(SESSION_KEY);
  if (stored) return stored;
  const next = createSessionId();
  window.localStorage.setItem(SESSION_KEY, next);
  return next;
}
