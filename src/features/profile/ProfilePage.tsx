/** 角色档案页：Tab 编排，五个 Tab 展示全部个人数据 */
import type { ComponentType } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SectionTabs } from '@/shared/components/ui/SectionTabs';
import {
  Mail, MapPin, Shield,
  CreditCard, Award, Compass, Briefcase, FlaskConical,
  type LucideIcon,
} from 'lucide-react';
import { OrbitScene } from '@/shared/components/layout/OrbitScene';
import { uiText } from '@/data/uiText';
import { profile } from '@/data/profile';
import { RelatedLink } from '@/shared/components/ui/RelatedLink';
import Avatar from '@/shared/components/ui/Avatar';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BasicInfoTab } from './tabs/BasicInfoTab';
import { AwardsTab } from './tabs/AwardsTab';
import { InternshipTab } from './tabs/InternshipTab';
import { ExperienceTab } from './tabs/ExperienceTab';
import { ResearchTab } from './tabs/ResearchTab';

type TabId = 'basic' | 'awards' | 'internship' | 'experience' | 'research';

interface TabDef {
  id: TabId;
  label: string;
  short: string;
  icon: LucideIcon;
}

const TABS: TabDef[] = [
  { id: 'basic', label: uiText.profile.tabs.basic, short: '资料', icon: CreditCard },
  { id: 'awards', label: uiText.profile.tabs.awards, short: '获奖', icon: Award },
  { id: 'internship', label: uiText.profile.tabs.internship, short: '实习', icon: Briefcase },
  { id: 'experience', label: uiText.profile.tabs.experience, short: '经历', icon: Compass },
  { id: 'research', label: uiText.profile.tabs.research, short: '科研', icon: FlaskConical },
];

const TAB_CONTENT: Record<TabId, ComponentType> = {
  basic: BasicInfoTab,
  awards: AwardsTab,
  internship: InternshipTab,
  experience: ExperienceTab,
  research: ResearchTab,
};

function ProfilePage() {
  const [params, setParams] = useSearchParams();
  const activeTab = TABS.find((tab) => tab.id === params.get('tab'))?.id ?? 'basic';
  const setActiveTab = (tab: TabId) => setParams(tab === 'basic' ? {} : { tab }, { replace: true });
  usePageMeta(uiText.nav.profile, uiText.search.pageDetails.profile);
  const ActiveContent = TAB_CONTENT[activeTab];

  return (
    <div className="min-h-screen profile-page">
      <div className="site-container site-page">
        <header className="site-page-intro sky-band">
          <OrbitScene scene="profile" />
          <div className="profile-heading">
            <Avatar src={profile.avatar} name={profile.name} size="md" />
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
        </header>

        <SectionTabs id="profile-tabs" label="档案栏目" tabs={TABS} value={activeTab} onChange={setActiveTab}>
          <ActiveContent />
        </SectionTabs>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <RelatedLink to="/" title={uiText.related.home.title} desc={uiText.related.home.desc} />
          <RelatedLink to="/blog" title={uiText.related.blog.title} desc={uiText.related.blog.desc} />
          <RelatedLink to="/friends" title={uiText.related.friends.title} desc={uiText.related.friends.desc} />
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
