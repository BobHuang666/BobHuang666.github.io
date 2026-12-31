/** 友人帐页：友链列表、申请方式与加密名片入口 */
import { useState } from 'react';
import { PageIntro } from '@/shared/components/layout/PageIntro';
import { CopyButton } from '@/shared/components/ui/CopyButton';
import { Heart, Mail, Link2, Github } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { friends, myLinkCard } from '@/data/friends';
import { profile } from '@/data/profile';
import { RelatedLink } from '@/shared/components/ui/RelatedLink';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BusinessCardModal } from './components/BusinessCardModal';
import { FriendCard } from './components/FriendCard';
import './friends.css';

const FriendsPage = () => {
  const [showCard, setShowCard] = useState(false);
  usePageMeta(uiText.friends.heading, uiText.friends.desc);

  const fields = [
    ['站名', myLinkCard.name],
    ['网址', myLinkCard.url],
    ['简介', myLinkCard.description],
    ['头像链接', new URL(myLinkCard.avatar, myLinkCard.url).toString()],
  ];
  const myCardText = fields.map(([label, value]) => label + '：' + value).join('\n');

  const mailto = profile.email
    ? `mailto:${profile.email}?subject=${encodeURIComponent(uiText.friends.requestSubject)}&body=${encodeURIComponent(uiText.friends.requestBody)}`
    : undefined;

  return (
    <div className="min-h-screen site-topic-friends">
      <div className="site-container site-page">
        <PageIntro scene="friends" label={<><Link2 size={16} />{uiText.friends.subtitle}</>} title={uiText.friends.heading} subtitle={uiText.friends.desc} />

        <div className="friend-wall">
          {friends.map(friend => <FriendCard key={friend.url} friend={friend} />)}
        </div>

        {/* 申请友链 */}
        <section
          className="friend-exchange"
        >
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-slate-100 mb-3">
            <Heart className="h-5 w-5 text-rose-500" />
            {uiText.friends.apply}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">
            {uiText.friends.applyDesc}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 我的卡片 */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {uiText.friends.myCard}
                </h3>
                <CopyButton text={myCardText} label={uiText.friends.copy} />
              </div>
              <dl className="friend-fields">
                {fields.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            </div>

            {/* 申请方式 */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {uiText.friends.howToApply}
              </h3>
              <ol className="text-sm text-slate-700 dark:text-slate-300 space-y-2 list-decimal list-inside mb-4">
                <li>{uiText.friends.step1}</li>
                <li>{uiText.friends.step2}</li>
                <li>{uiText.friends.step3}</li>
              </ol>
              <div className="flex flex-wrap gap-2">
                {mailto && (
                  <a href={mailto} className="btn-primary text-sm py-2 px-3">
                    <Mail className="h-3.5 w-3.5 mr-1.5" /> {uiText.friends.mailBtn}
                  </a>
                )}
                {profile.github && (
                  <a
                    href={`${profile.github}/BobHuang666.github.io/issues/new?title=${encodeURIComponent(uiText.friends.requestSubject)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Github className="h-3.5 w-3.5 mr-1.5" /> {uiText.friends.issueBtn}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 生成专属名片 */}
        <div
          className="private-card"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
              {uiText.friends.card.entryTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {uiText.friends.card.entryDesc}
            </p>
          </div>
          <button onClick={() => setShowCard(true)} className="btn-outline shrink-0">
            {uiText.friends.card.button}
          </button>
        </div>



        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 gap-3">
          <RelatedLink to="/blog" title={uiText.related.blog.title} desc={uiText.related.blog.desc} />
        </div>
      </div>

      <BusinessCardModal open={showCard} onClose={() => setShowCard(false)} />
    </div>
  );
};

export default FriendsPage;
