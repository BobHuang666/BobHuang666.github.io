import { useEffect, useRef } from 'react';
import { getBookmark, saveBookmark } from '@/utils/bookmark';

/** 仅记录有滚动空间的长文。进度相对正文计算，排除标题、评论和页脚。 */
export function useReadingPosition(id?: string, resume?: number) {
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const body = document.getElementById('article-body');
    if (!body || !id) return;
    const range = () => body.offsetHeight - window.innerHeight + 100;
    const ratio = () => range() > 0 ? (90 - body.getBoundingClientRect().top) / range() : 0;
    const paint = () => {
      const value = ratio();
      if (progress.current) progress.current.style.transform = 'scaleX(' + Math.max(0, Math.min(1, value)) + ')';
      return value;
    };
    const observer = new ResizeObserver(paint);
    observer.observe(body);
    const frame = requestAnimationFrame(() => {
      if (resume && resume > 0 && resume < 1 && range() > 0) {
        window.scrollTo({ top: window.scrollY + body.getBoundingClientRect().top - 90 + range() * resume, behavior: 'instant' });
      }
    });
    let timer: number | undefined;
    let last: number | undefined;
    const commit = () => {
      if (last === undefined) return;
      if (last >= .98) {
        if (getBookmark()?.id === id) saveBookmark(null);
      } else if (last > .04) saveBookmark({ id, ratio: last });
      last = undefined;
    };
    const track = () => {
      const value = paint();
      if (range() < 360) return;
      last = value;
      clearTimeout(timer);
      timer = window.setTimeout(commit, 180);
    };
    window.addEventListener('resize', paint);
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('pagehide', commit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', paint);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', track);
      window.removeEventListener('pagehide', commit);
      clearTimeout(timer);
      commit();
    };
  }, [id, resume]);
  return progress;
}
