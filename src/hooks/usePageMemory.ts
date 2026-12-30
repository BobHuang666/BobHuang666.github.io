import { useLayoutEffect, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// HashRouter 的裸锚点可能复用 key。同一地址的多次访问也需要各自的阅读位置。
interface PageMemory {
  y?: number;
  fields: Map<string, unknown>;
}
const entries = new Map<string, PageMemory>();

export function usePageMemory() {
  const { key, pathname, search } = useLocation();
  const id = key + ':' + pathname + search;
  let entry = entries.get(id);
  if (!entry) {
    entry = { fields: new Map() };
    entries.set(id, entry);
    if (entries.size > 100) entries.delete(entries.keys().next().value!);
  }
  return entry;
}

export function useRestoringPosition() {
  const entry = usePageMemory();
  return useNavigationType() === 'POP' && entry.y !== undefined;
}

// 仅存放影响布局的临时控件值，不向可分享的地址添加参数。
export function usePageState<T>(field: string, initial: T) {
  const entry = usePageMemory();
  const read = () => (entry.fields.get(field) as T | undefined) ?? initial;
  const [snapshot, setSnapshot] = useState(() => ({ entry, value: read() }));
  if (snapshot.entry !== entry) setSnapshot({ entry, value: read() });
  useLayoutEffect(() => {
    entry.fields.set(field, snapshot.value);
  }, [entry, field, snapshot.value]);
  return [snapshot.value, (value: T) => setSnapshot({ entry, value })] as const;
}
