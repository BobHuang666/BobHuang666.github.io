/** 首页生活专题：足迹、追星和友链接在一起，并提供联系入口。 */
import { MapPin, Music2, UsersRound } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { RelatedLink } from '@/shared/components/ui/RelatedLink';
import { SectionShell } from '@/shared/components/layout/SectionShell';

const topics = [
  { to: '/travel?trip=trip-nanjing-2026', icon: MapPin, meta: { ...uiText.related.travel, desc: uiText.home.featuredTrip } },
  { to: '/fandom', icon: Music2, meta: uiText.related.fandom },
  { to: '/friends', icon: UsersRound, meta: uiText.related.friends },
];

export const ClosingSection = () => {
  return (
    <SectionShell id="contact" title={uiText.home.moreTitle}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {topics.map(({ to, icon, meta }) => (
          <RelatedLink key={to} to={to} icon={icon} title={meta.title} desc={meta.desc} />
        ))}
      </div>
    </SectionShell>
  );
};
