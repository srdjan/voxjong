// localStorage can throw, for example when storage is disabled. A failed read
// returns null. A failed write keeps the value in memory for this session.
export function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage is unavailable; the caller keeps the value in memory.
  }
}
