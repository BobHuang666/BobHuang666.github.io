/** 追星日记页：统计、Tab 编排与感悟区 */
import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSyncedScroll } from '@/hooks/useSyncedScroll';
import {
  Heart, Sparkles, Calendar, Ticket, Gift, CheckCircle2,
  type LucideIcon,
} from 'lucide-react';
import { concerts, checkIns, collections, fandomConfig, lessons } from '@/data/fandom';
import { uiText } from '@/data/uiText';
import { RelatedLink } from '@/shared/components/ui/RelatedLink';
import { usePageMeta } from '@/hooks/usePageMeta';
import { StatPill } from './components/primitives';
import { isUpcoming } from './format';
import { IdolsTab } from './tabs/IdolsTab';
import { ConcertsTab } from './tabs/ConcertsTab';
import { CheckInTab } from './tabs/CheckInTab';
import { CollectionTab } from './tabs/CollectionTab';

type TabId = 'idols' | 'concerts' | 'checkin' | 'collection';

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'idols', label: uiText.fandom.tabs.idols, icon: Heart },
  { id: 'concerts', label: uiText.fandom.tabs.concerts, icon: Calendar },
  { id: 'checkin', label: uiText.fandom.tabs.checkin, icon: CheckCircle2 },
  { id: 'collection', label: uiText.fandom.tabs.collection, icon: Gift },
];
const publishedLessons = lessons.filter((lesson) => lesson.trim() && lesson.trim() !== 'TODO');

/** 顶部与底部共用同一份 Tab 状态，保证两个导航栏同步；layoutId 需各自唯一避免动画冲突 */
const FandomTabNav = ({
  tab,
  onSelect,
  layoutId,
  scrollRef,
  onScroll,
}: {
  tab: TabId;
  onSelect: (id: TabId) => void;
  layoutId: string;
  scrollRef?: React.Ref<HTMLDivElement>;
  onScroll?: () => void;
}) => (
  <div
    ref={scrollRef}
    onScroll={onScroll}
    className="topic-tab-strip flex gap-1 p-1 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-rose-100 dark:border-slate-800 w-fit max-w-full overflow-x-auto scrollbar-none"
  >
    {TABS.map((tb) => (
      <button
        key={tb.id}
        type="button"
        aria-pressed={tab === tb.id}
        onClick={() => onSelect(tb.id)}
        className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${tab === tb.id
            ? 'text-white'
            : 'text-slate-500 dark:text-slate-400 hover:text-rose-500'
          }`}
      >
        {tab === tb.id && (
          <motion.span
            layoutId={layoutId}
            className="absolute inset-0 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 shadow"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        )}
        <tb.icon className="relative h-4 w-4" />
        <span className="relative">{tb.label}</span>
      </button>
    ))}
  </div>
);

const FandomPage = () => {
  usePageMeta(uiText.nav.fandom, fandomConfig.intro);
  const [tab, setTab] = useState<TabId>('idols');
  const topTabsRef = useRef<HTMLDivElement>(null);
  const { topRef, bottomRef, onTopScroll, onBottomScroll } = useSyncedScroll<HTMLDivElement>();

  // 切换底部 Tab 时滚动回到主体内容（顶部 Tab）位置
  const scrollToTop = () => {
    topTabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const stats = useMemo(() => {
    const attended = concerts.filter((c) => !isUpcoming(c.date)).length;
    const fanYears = fandomConfig.fanSince
      ? Math.max(1, new Date().getFullYear() - Number(fandomConfig.fanSince))
      : 0;
    return { attended, checkIns: checkIns.length, items: collections.length, fanYears };
  }, []);

  return (
    <div className="min-h-screen site-topic-fandom">
      <div className="site-container site-page">
          <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="site-page-intro"
        >
          <div className="flex items-center gap-2 site-topic-label text-sm mb-3">
            <Heart className="h-4 w-4 fill-rose-500" />
            {uiText.nav.fandom}
          </div>
          <h1 className="page-title mb-3">
            {uiText.fandom.title}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mb-6">
            {fandomConfig.intro}
          </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatPill icon={Heart} value={stats.fanYears ? `${stats.fanYears}` : '—'} label={uiText.fandom.stats.years} tone="rose" />
            <StatPill icon={Ticket} value={stats.attended} label={uiText.fandom.stats.shows} tone="amber" />
            <StatPill icon={CheckCircle2} value={stats.checkIns} label={uiText.fandom.stats.checkins} tone="fuchsia" />
            <StatPill icon={Gift} value={stats.items} label={uiText.fandom.stats.collections} tone="indigo" />
          </div>
        </motion.div>

        {/* ===== 顶部 Tab 导航（与底部导航共用状态） ===== */}
        <div ref={topTabsRef} className="mb-8">
          <FandomTabNav tab={tab} onSelect={setTab} layoutId="fandomTabTop" scrollRef={topRef} onScroll={onTopScroll} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="sr-only">{TABS.find((t) => t.id === tab)?.label}</h2>
            {tab === 'idols' && <IdolsTab />}
            {tab === 'concerts' && <ConcertsTab />}
            {tab === 'checkin' && <CheckInTab />}
            {tab === 'collection' && <CollectionTab />}
          </motion.div>
        </AnimatePresence>

        {/* 底部导航：状态与顶部同步，切换后滚回顶部 */}
        <div className="mt-8">
          <FandomTabNav
            tab={tab}
            scrollRef={bottomRef}
            onScroll={onBottomScroll}
            onSelect={(id) => {
              setTab(id);
              scrollToTop();
            }}
            layoutId="fandomTabBottom"
          />
        </div>

        {publishedLessons.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-12 rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/30 p-6 md:p-8"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
              <Sparkles className="h-5 w-5 text-rose-500" />
              {uiText.fandom.lessons}
            </h2>
            <ul className="space-y-3">
              {publishedLessons.map((l) => (
                <li key={l} className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                  <Heart className="shrink-0 h-4 w-4 mt-1 text-rose-400 fill-rose-300/60" />
                  <span className="leading-relaxed">{l}</span>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <RelatedLink to="/blog" emoji="📝" title={uiText.related.blog.title} desc={uiText.related.blog.desc} />
        </div>

        <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
          {uiText.fandom.notice}
        </p>
      </div>
    </div>
  );
};

export default FandomPage;
