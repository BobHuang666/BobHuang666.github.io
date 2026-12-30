import { useLocation } from 'react-router-dom';
/**
 * 骨架屏基础组件 + 常见布局变体
 * 使用纯 Tailwind animate-pulse，无额外依赖
 */

/** 单行骨架块 */
export const SkeletonLine = ({ className = '' }: { className?: string }) => (
  <div className={`h-3.5 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse ${className}`} />
);

/** 矩形骨架块 */
export const SkeletonRect = ({ className = '' }: { className?: string }) => (
  <div className={`rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse ${className}`} />
);

/** 博客/项目卡片骨架 */
export const CardSkeleton = () => (
  <div className="card-base p-6 space-y-4">
    <SkeletonRect className="h-40 mb-4" />
    <div className="flex gap-2">
      <SkeletonLine className="w-16" />
      <SkeletonLine className="w-10 ml-auto" />
    </div>
    <SkeletonLine className="w-3/4 h-4" />
    <SkeletonLine className="w-full" />
    <SkeletonLine className="w-5/6" />
    <SkeletonLine className="w-2/3" />
    <div className="flex gap-2 pt-2">
      <SkeletonLine className="w-14 h-6 rounded-full" />
      <SkeletonLine className="w-14 h-6 rounded-full" />
    </div>
  </div>
);

/** 路由加载时预留对应内容轮廓。 */
export function PageSkeleton() {
  const { pathname } = useLocation();
  const article = pathname.startsWith('/blog/');
  const media = pathname === '/travel' || pathname.startsWith('/projects/');
  return <div className={'site-container site-page min-h-screen space-y-6 ' + (article ? 'max-w-3xl' : '')} role="status">
    <span className="sr-only">正在加载页面</span>
    <SkeletonLine className="w-36 h-9" />
    <SkeletonLine className="w-1/2 h-5" />
    {media && <SkeletonRect className="w-full h-72" />}
    {Array.from({ length: article ? 10 : 5 }, (_, i) =>
      <SkeletonLine key={i} className={article ? 'h-4' : 'h-14'} />)}
  </div>;
}
