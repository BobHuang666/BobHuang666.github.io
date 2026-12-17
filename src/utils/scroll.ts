/** 平滑滚动到页面内的锚点（元素不存在时静默跳过） */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  el?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  });
}
