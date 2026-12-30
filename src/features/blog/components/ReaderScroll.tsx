import { useLayoutEffect, useState, type ReactNode } from 'react';

/** 仅在代码或表格需要横向滚动时引入额外的 Tab 停靠点。 */
export function ReaderScroll({ children, table = false }: { children: ReactNode; table?: boolean }) {
  const [el, setElement] = useState<HTMLElement | null>(null);
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    if (!el) return;
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    measure();
    document.fonts.addEventListener('loadingdone', measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', measure);
    };
  }, [children, el]);
  const Tag = table ? 'div' : 'pre';
  return (
    <Tag
      ref={setElement}
      tabIndex={overflow ? 0 : undefined}
      role={overflow ? 'region' : undefined}
      aria-label={overflow ? (table ? '可横向滚动的表格' : '可横向滚动的代码示例') : undefined}
      className={
        table
          ? 'table-scroll'
          : '!bg-slate-900 dark:!bg-slate-950 !rounded-t-none text-slate-100 rounded-b-lg !p-4 overflow-x-auto text-sm leading-relaxed !m-0'
      }
    >
      {children}
    </Tag>
  );
}
