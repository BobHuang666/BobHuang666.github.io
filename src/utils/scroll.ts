/** 平滑滚动到页面内的锚点（元素不存在时静默跳过） */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  el?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  });
}

/** 先收起移动目录，再定位标题，使键盘可以从正文继续浏览。 */
export function jumpToHeading(trigger: HTMLElement, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  trigger.closest('details')?.removeAttribute('open');
  const heading = target.matches('h1,h2,h3,h4') ? target : target.querySelector('h2');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  scrollToId(id);
}
