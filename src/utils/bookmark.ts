type Bookmark = { id: string; ratio: number };
const key = 'bh:reading';
export function getBookmark(): Bookmark | null {
  try {
    const record = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof record?.id === 'string' && typeof record.ratio === 'number' && record.ratio > 0 && record.ratio < 1) return record;
  } catch { /* 本地存储可能被禁用 */ }
  return null;
}
export function saveBookmark(mark: Bookmark | null) {
  try {
    if (mark) localStorage.setItem(key, JSON.stringify(mark));
    else localStorage.removeItem(key);
  } catch { /* 继续正常阅读 */ }
}
