const hasLocalStorage = (): boolean => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export function saveToStorage<T>(key: string, value: T) {
  if (!hasLocalStorage()) return;

  try {
    const payload = JSON.stringify(value);
    try {
      console.debug(`[storage] setItem attempt`, { key, length: payload.length });
      localStorage.setItem(key, payload);
      console.debug(`[storage] setItem success`, { key });
    } catch (e) {
      console.error(`[storage] localStorage.setItem failed for key=${key}`, e);
      throw e;
    }
  } catch (e) {
    console.warn("storage.save error", e);
    // Re-throw so callers can observe failures if needed
    throw e;
  }
}

export function loadFromStorage<T>(key: string): T | null {
  if (!hasLocalStorage()) return null;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn("storage.load error", e);
    return null;
  }
}

export function removeFromStorage(key: string) {
  if (!hasLocalStorage()) return;
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn("storage.remove error", e);
  }
}
