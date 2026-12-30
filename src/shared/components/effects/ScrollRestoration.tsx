import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { usePageMemory } from '@/hooks/usePageMemory';
import { scrollToId } from '@/utils/scroll';

export default function ScrollRestoration() {
  const { pathname, search } = useLocation();
  const navType = useNavigationType();
  const entry = usePageMemory();
  const previous = useRef<{ pathname: string; search: string }>();

  useLayoutEffect(() => {
    const mode = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = mode; };
  }, []);

  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = { pathname, search };
    const replace = navType === 'REPLACE' && last?.pathname === pathname && last.search !== search;
    const saved = navType === 'POP' ? entry.y : undefined;
    const projects = pathname === '/' && new URLSearchParams(search).get('section') === 'projects';
    let frame = 0;
    let observer: ResizeObserver | undefined;
    let timer: number | undefined;
    const stop = () => {
      observer?.disconnect();
      observer = undefined;
      window.clearTimeout(timer);
    };
    const save = () => {
      if (!observer) entry.y = window.scrollY;
    };
    // 滚动事件可能晚于点击。离开前再记录一次，避免保存成下一个页面的高度。
    const interrupt = () => { stop(); save(); };
    if (replace) {
      save();
    } else if (projects && saved === undefined) {
      frame = requestAnimationFrame(() => scrollToId('projects'));
    } else {
      const top = saved ?? 0;
      const restore = () => {
        window.scrollTo({ top, behavior: 'instant' });
        if (window.scrollY >= top - 1) stop();
      };
      restore();
      // 懒加载期间骨架可能比原位置短；只在内容变高时重试，用户操作立即让位。
      if (window.scrollY < top - 1) {
        observer = new ResizeObserver(restore);
        observer.observe(document.body);
        timer = window.setTimeout(stop, 4000);
      }
    }
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('click', interrupt, true);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('keydown', interrupt);
    return () => {
      stop();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', save);
      window.removeEventListener('click', interrupt, true);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('keydown', interrupt);
    };
  }, [entry, navType, pathname, search]);

  return null;
}
