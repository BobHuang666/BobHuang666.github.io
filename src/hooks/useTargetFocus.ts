import { useEffect } from 'react';
import { useRestoringPosition } from './usePageMemory';
import { useLocation } from 'react-router-dom';

/** 跨页定位在路由恢复滚动和懒加载完成后执行。 */
export function useTargetFocus(id: string | null) {
  const restoring = useRestoringPosition();
  const { key } = useLocation();
  useEffect(() => {
    if (!id || restoring) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [id, key, restoring]);
}
