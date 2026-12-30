/** 滚动时只更新进度条的变换，避免重复渲染正文。 */
import type { RefObject } from 'react';

export default function ReadingProgress({ bar }: { bar: RefObject<HTMLDivElement> }) {
  return (
    <div className="fixed top-0 left-0 right-0 h-0.5 z-50 pointer-events-none" aria-hidden="true">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-150" />
    </div>
  );
}
