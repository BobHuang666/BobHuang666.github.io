import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { blogMeta } from '@/data/blog';
import { projects } from '@/data/projects';
import { AnnouncementBar } from './AnnouncementBar';
import { SmartImage } from '@/shared/components/ui/SmartImage';
import { ResumeReading } from '@/shared/components/ui/ResumeReading';

const latest = blogMeta.filter(post => !post.tags.includes('公告')).slice(0, 3);
const featured = projects.find(project => project.id === 'ink-ruler');

export function BlogSection() {
  return <>
    <section className="home-journal" id="blog">
      <div className="split-heading">
        <h2 className="shell-title">最近写的文章</h2>
        <Link to="/blog" className="site-text-link">全部文章 →</Link>
      </div>
      <ResumeReading />
      {latest.map(post => <Link className="story-line" data-category={post.category} key={post.id} to={'/blog/' + post.id}>
        <time dateTime={post.publishDate}>{post.publishDate.slice(5).replace('-', '.')}</time>
        <strong>{post.title}</strong><span className="journal-category">{post.category}</span>
      </Link>)}
      <AnnouncementBar />
    </section>
    {featured && <section>
      <div className="split-heading">
        <h2 className="shell-title">代表项目</h2>
        <Link to="/?section=projects" className="site-text-link">全部项目 →</Link>
      </div>
      <Link className="featured-project" to={'/projects/' + featured.id}>
        <SmartImage src={featured.image} alt="" width={1280} height={613} fallbackTitle={featured.title} />
        <span><strong>{featured.title}</strong><small>{featured.role}</small><small>{featured.highlight}</small></span>
        <ArrowUpRight size={20} />
      </Link>

    </section>}
  </>;
}
