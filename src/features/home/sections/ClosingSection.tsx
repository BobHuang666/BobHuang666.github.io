/** 首页生活专题：足迹、追星和友链接在一起，并提供联系入口。 */
import { useState } from 'react';
import { Check, Copy, Github, Mail, MapPin, Music2, UsersRound } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { profile } from '@/data/profile';
import { RelatedLink } from '@/shared/components/ui/RelatedLink';
import { SectionShell } from '@/shared/components/layout/SectionShell';

const topics = [
  { to: '/travel', icon: MapPin, meta: uiText.related.travel },
  { to: '/fandom', icon: Music2, meta: uiText.related.fandom },
  { to: '/friends', icon: UsersRound, meta: uiText.related.friends },
];

export const ClosingSection = () => {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <SectionShell id="contact" title={uiText.home.moreTitle}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {topics.map(({ to, icon, meta }) => (
          <RelatedLink key={to} to={to} icon={icon} title={meta.title} desc={meta.desc} />
        ))}
      </div>
      <div className="home-contact">
        <h3>{uiText.home.contactTitle}</h3>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href={profile.github} className="site-text-link"><Github size={16} aria-hidden="true" /> GitHub</a>
          <a href={`mailto:${profile.email}`} className="site-text-link">
            <Mail size={16} aria-hidden="true" /> {profile.email}
          </a>
          <button type="button" className="site-button site-button-outline" onClick={copyEmail}>
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            <span aria-live="polite">{copied ? uiText.friends.copied : uiText.home.copyEmail}</span>
          </button>
        </div>
      </div>
    </SectionShell>
  );
};
