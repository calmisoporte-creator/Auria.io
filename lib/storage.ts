const KEYS = {
  lastDocType: "auria:lastDocType",
  history: "auria:history",
} as const;

export interface HistoryEntry {
  id: string;
  docType: string;
  transcript: string;
  html: string;
  createdAt: number;
}

const isBrowser = () => typeof window !== "undefined";

export function getLastDocType(): string {
  if (!isBrowser()) return "";
  return window.localStorage.getItem(KEYS.lastDocType) ?? "";
}

export function setLastDocType(value: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.lastDocType, value);
}

export function getHistory(): HistoryEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushHistory(entry: HistoryEntry): void {
  if (!isBrowser()) return;
  const list = getHistory();
  const next = [entry, ...list].slice(0, 10);
  window.localStorage.setItem(KEYS.history, JSON.stringify(next));
}

export function clearHistory(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(KEYS.history);
}
