/** 角色档案页：Tab 编排，五个 Tab 展示全部个人数据 */
import type { ComponentType } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSyncedScroll } from '@/hooks/useSyncedScroll';
import {
  Mail, MapPin, Shield,
  CreditCard, Award, Compass, Briefcase, FlaskConical,
  type LucideIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { uiText } from '@/data/uiText';
import { profile } from '@/data/profile';
import { RelatedLink } from '@/shared/components/ui/RelatedLink';
import Avatar from '@/shared/components/ui/Avatar';
import { usePageMeta } from '@/hooks/usePageMeta';
import { scrollToId } from '@/utils/scroll';
import { BasicInfoTab } from './tabs/BasicInfoTab';
import { AwardsTab } from './tabs/AwardsTab';
import { InternshipTab } from './tabs/InternshipTab';
import { ExperienceTab } from './tabs/ExperienceTab';
import { ResearchTab } from './tabs/ResearchTab';

type TabId = 'basic' | 'awards' | 'internship' | 'experience' | 'research';

interface TabDef {
  id: TabId;
  name: string;
  icon: LucideIcon;
}

const TABS: TabDef[] = [
  { id: 'basic', name: uiText.profile.tabs.basic, icon: CreditCard },
  { id: 'awards', name: uiText.profile.tabs.awards, icon: Award },
  { id: 'internship', name: uiText.profile.tabs.internship, icon: Briefcase },
  { id: 'experience', name: uiText.profile.tabs.experience, icon: Compass },
  { id: 'research', name: uiText.profile.tabs.research, icon: FlaskConical },
];

const TAB_CONTENT: Record<TabId, ComponentType> = {
  basic: BasicInfoTab,
  awards: AwardsTab,
  internship: InternshipTab,
  experience: ExperienceTab,
  research: ResearchTab,
};

/** 五个 Tab 的导航条，顶部与底部共用同一份状态，保证两个导航栏同步 */
const TabNav = ({
  activeTab,
  onSelect,
  scrollRef,
  onScroll,
}: {
  activeTab: TabId;
  onSelect: (id: TabId) => void;
  scrollRef?: React.Ref<HTMLDivElement>;
  onScroll?: () => void;
}) => (
  <div className="site-surface mb-6">
    <div
      ref={scrollRef}
      onScroll={onScroll}
      className="topic-tab-strip flex overflow-x-auto scrollbar-none"
    >
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={activeTab === tab.id}
          onClick={() => onSelect(tab.id)}
          className={`flex items-center gap-2 px-5 py-3.5 whitespace-nowrap transition-colors text-sm font-medium ${activeTab === tab.id
            ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30'
            : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
        >
          <tab.icon className="h-4 w-4" />
          {tab.name}
        </button>
      ))}
    </div>
  </div>
);

function ProfilePage() {
  const [params, setParams] = useSearchParams();
  const activeTab = TABS.find((tab) => tab.id === params.get('tab'))?.id ?? 'basic';
  const setActiveTab = (tab: TabId) => setParams(tab === 'basic' ? {} : { tab }, { replace: true });
  usePageMeta(uiText.nav.profile, uiText.search.pageDetails.profile);
  const { topRef, bottomRef, onTopScroll, onBottomScroll } = useSyncedScroll<HTMLDivElement>();
  const ActiveContent = TAB_CONTENT[activeTab];

  // 切换底部 Tab 时滚动回到主体内容（顶部 Tab）位置
  const scrollToTop = () => {
    scrollToId('profile-tabs');
  };

  return (
    <div className="min-h-screen bg-canvas">
      <div className="site-container site-page">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="site-page-intro"
        >
          <div className="profile-heading">
            <Avatar src={profile.avatar} name={profile.name} size="lg" />
            <div className="min-w-0 flex-1 max-[512px]:contents">
              <div>
                <p className="profile-zone">{uiText.nav.profile}</p>
                <h1 className="page-title mb-2">{profile.name}</h1>
                <p className="text-base md:text-lg text-indigo-600 dark:text-indigo-400 min-[513px]:mb-3">
                  {profile.title}
                </p>
              </div>
              <div className="profile-contact grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <InfoItem icon={Mail} text={profile.email || uiText.profile.emailUnavailable} href={profile.email ? `mailto:${profile.email}` : undefined} />
                <InfoItem icon={MapPin} text={profile.location} />
                <InfoItem icon={Shield} text={profile.politicalStatus} />
              </div>
            </div>
          </div>
        </motion.div>

        <div id="profile-tabs" className="scroll-mt-24">
          <TabNav activeTab={activeTab} onSelect={setActiveTab} scrollRef={topRef} onScroll={onTopScroll} />
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="site-surface p-4 sm:p-6 md:p-8"
        >
          <ActiveContent />
        </motion.div>

        {/* Tabs（底部导航，状态与顶部同步，切换后滚回顶部） */}
        <div className="mt-6">
          <TabNav
            activeTab={activeTab}
            scrollRef={bottomRef}
            onScroll={onBottomScroll}
            onSelect={(id) => {
              setActiveTab(id);
              scrollToTop();
            }}
          />
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <RelatedLink to="/" emoji="🏰" title={uiText.related.home.title} desc={uiText.related.home.desc} />
          <RelatedLink to="/blog" emoji="📝" title={uiText.related.blog.title} desc={uiText.related.blog.desc} />
          <RelatedLink to="/friends" emoji="🤝" title={uiText.related.friends.title} desc={uiText.related.friends.desc} />
        </div>
      </div>
    </div>
  );
}

const InfoItem = ({ icon: Icon, text, href }: { icon: LucideIcon; text: string; href?: string }) => (
  <div className="flex items-center text-slate-600 dark:text-slate-400">
    <Icon className="h-4 w-4 mr-2 text-indigo-500 dark:text-indigo-400 shrink-0" />
    {href ? <a href={href} className="break-all hover:underline">{text}</a> : <span className="truncate">{text}</span>}
  </div>
);

export default ProfilePage;
