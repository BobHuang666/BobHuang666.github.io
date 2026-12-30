/** giscus 评论区封装 */
import { lazy, Suspense } from 'react';
import { useInView } from '@/hooks/useInView';
import { MessageSquare } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { useTheme } from '@/contexts/theme';
import { giscusConfig, isGiscusEnabled } from '@/data/giscus';

const Giscus = lazy(() => import('@giscus/react'));

interface Props {
  /** 不传则用页面 pathname */
  term?: string;
}

const Comments = ({ term }: Props) => {
  const { theme } = useTheme();
  const { ref, inView } = useInView({ rootMargin: '360px', threshold: 0 });

  if (!isGiscusEnabled()) {
    return (
      <section className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100 mb-2">
          <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          {uiText.common.comments}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {uiText.common.commentsUnavailable}
        </p>
      </section>
    );
  }

  const lang = 'zh-CN';

  return (
    <section className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800">
      <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
        <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        {uiText.common.comments}
      </h3>
      <div ref={ref} className="min-h-48">
        {inView && <Suspense fallback={null}>
          <Giscus
            repo={giscusConfig.repo}
            repoId={giscusConfig.repoId}
            category={giscusConfig.category}
            categoryId={giscusConfig.categoryId}
            mapping={term ? 'specific' : giscusConfig.mapping}
            term={term}
            strict={giscusConfig.strict}
            reactionsEnabled={giscusConfig.reactionsEnabled}
            emitMetadata={giscusConfig.emitMetadata}
            inputPosition={giscusConfig.inputPosition}
            theme={theme === 'dark' ? 'dark' : 'light'}
            lang={lang}
            loading={giscusConfig.loading}
          />
        </Suspense>}
      </div>
    </section>
  );
};

export default Comments;
