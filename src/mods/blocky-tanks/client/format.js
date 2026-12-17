// Blocky Tanks' number and time formats for the HUD (pure, for the tests): scores as 585, 97.6k, 1.2m; a time alive
// as 42s or 3m 5s.

export function formatScore(n) {
  n = Math.max(0, Math.floor(Number(n) || 0));
  if (n >= 1e6) return `${Math.floor(n / 1e5) / 10}m`;
  if (n >= 1e3) return `${Math.floor(n / 1e2) / 10}k`;
  return String(n);
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0)), m = Math.floor(s / 60);
  return m ? `${m}m ${s % 60}s` : `${s}s`;
}
