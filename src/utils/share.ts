/** 独立的 HTML 链接供分享平台读取，旧站内链接继续用 HashRouter。 */
export type ShareKind = 'blog' | 'projects';

export function sharePath(kind: ShareKind, id: string) {
  return `/share/${kind}/${encodeURIComponent(id)}/`;
}
