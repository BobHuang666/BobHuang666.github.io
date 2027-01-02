import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { blogMeta } from '@/data/blog';
import { projects } from '@/data/projects';
import { SmartImage } from '@/shared/components/ui/SmartImage';
import { ResumeReading } from '@/shared/components/ui/ResumeReading';
import { SectionHeader } from '@/shared/components/layout/SectionShell';

const latest = blogMeta.filter(post => !post.tags.includes('公告')).slice(0, 3);
const featured = projects.find(project => project.id === 'ink-ruler');

export function BlogSection() {
  return <>
    <section className="home-journal" id="blog">
      <SectionHeader title="最近写的文章" action={{ to: '/blog', label: '全部文章' }} />
      <ResumeReading />
      {latest.map(post => <Link className="story-line" data-category={post.category} key={post.id} to={'/blog/' + post.id}>
        <time dateTime={post.publishDate}>{post.publishDate.slice(5).replace('-', '.')}</time>
        <strong>{post.title}</strong><span className="journal-category">{post.category}</span>
      </Link>)}
    </section>
    {featured && <section className="home-featured">
      <SectionHeader title="代表项目" action={{ to: '/?section=projects', label: '全部项目' }} />
      <Link className="featured-project" to={'/projects/' + featured.id}>
        <SmartImage src={featured.image} alt="" width={featured.imageSize[0]} height={featured.imageSize[1]} fallbackTitle={featured.title} />
        <span><strong>{featured.title}</strong><small>{featured.role}</small><small>{featured.highlight}</small></span>
        <ArrowUpRight size={20} />
      </Link>

    </section>}
  </>;
}
