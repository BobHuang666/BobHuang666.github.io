/** 首页公告：展示近期站点通知。 */
import { Link } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import { blogMeta } from '@/data/blog';
import { uiText } from '@/data/uiText';

export const AnnouncementBar = () => {
  const posts = blogMeta.filter((post) => post.tags.includes('公告')).slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <aside className="site-announcement" aria-label={uiText.home.announcements}>
      <h2><Megaphone size={16} aria-hidden="true" /> {uiText.home.announcements}</h2>
      <ul>
        {posts.map((post) => <li key={post.id}><Link to={`/blog/${post.id}`}>{post.title}</Link></li>)}
      </ul>
    </aside>
  );
};
