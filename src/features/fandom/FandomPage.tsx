/** 追星日记页：统计、Tab 编排与感悟区 */
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageIntro } from '@/shared/components/layout/PageIntro';
import { MotionConfig } from 'framer-motion';
import { SectionTabs } from '@/shared/components/ui/SectionTabs';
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
import './journal.css';

type TabId = 'idols' | 'concerts' | 'checkin' | 'collection';

const TABS: { id: TabId; label: string; short: string; icon: LucideIcon }[] = [
  { id: 'idols', label: uiText.fandom.tabs.idols, short: '艺人', icon: Heart },
  { id: 'concerts', label: uiText.fandom.tabs.concerts, short: '演出', icon: Calendar },
  { id: 'checkin', label: uiText.fandom.tabs.checkin, short: '打卡', icon: CheckCircle2 },
  { id: 'collection', label: uiText.fandom.tabs.collection, short: '收藏', icon: Gift },
];
const publishedLessons = lessons.filter((lesson) => lesson.trim() && lesson.trim() !== 'TODO');

const FandomPage = () => {
  usePageMeta(uiText.nav.fandom, fandomConfig.intro);
  const [query, setQuery] = useSearchParams();
  const tab = TABS.find(item => item.id === query.get('tab'))?.id ?? 'idols';
  const setTab = (next: TabId) => setQuery(next === 'idols' ? {} : { tab: next }, { replace: true });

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
        <PageIntro scene="fandom" label={<><Heart size={16} />{uiText.nav.fandom}</>} title={uiText.fandom.title}>
          <div className="fan-stats">
            <StatPill icon={Heart} value={stats.fanYears ? `${stats.fanYears}` : '—'} label={uiText.fandom.stats.years} tone="rose" />
            <StatPill icon={Ticket} value={stats.attended} label={uiText.fandom.stats.shows} tone="amber" />
            <StatPill icon={CheckCircle2} value={stats.checkIns} label={uiText.fandom.stats.checkins} tone="fuchsia" />
            <StatPill icon={Gift} value={stats.items} label={uiText.fandom.stats.collections} tone="indigo" />
          </div>
        </PageIntro>
        <MotionConfig reducedMotion="user">
          <SectionTabs id="fandom-tabs" label="追星栏目" tabs={TABS} value={tab} onChange={setTab}>
            <h2 className="sr-only">{TABS.find((t) => t.id === tab)?.label}</h2>
            {tab === 'idols' && <IdolsTab />}
            {tab === 'concerts' && <ConcertsTab />}
            {tab === 'checkin' && <CheckInTab />}
            {tab === 'collection' && <CollectionTab />}
          </SectionTabs>
        </MotionConfig>
        <p className="fan-intro">{fandomConfig.intro}</p>

        {publishedLessons.length > 0 && (
          <section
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
          </section>
        )}

        <div className="mt-10 grid grid-cols-1 gap-3">
          <RelatedLink to="/blog" title={uiText.related.blog.title} desc={uiText.related.blog.desc} />
        </div>

        <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
          {uiText.fandom.notice}
        </p>
      </div>
    </div>
  );
};

export default FandomPage;
