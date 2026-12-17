/** 主城攻略区：最新文章预览及站内归档入口。 */
import { Link } from 'react-router-dom';
import { uiText } from '@/data/uiText';
import { blogMeta } from '@/data/blog';

const latest = blogMeta.filter((post) => !post.tags.includes('公告')).slice(0, 3);

export const BlogSection = () => {
  const [featured, ...stories] = latest;
  if (!featured) return null;

  return (
    <section className="home-journal" id="blog">
      <header className="split-heading">
        <h2 className="shell-title">{uiText.home.blogTitle}</h2>
        <Link to="/blog" className="site-text-link">{uiText.home.viewAllPosts}</Link>
      </header>
      <div className="dispatch-grid">
        <article className="dispatch-lead">
          <Link to={`/blog/${featured.id}`}>
            <div className="dispatch-byline">
              <span className="tag-chip">{featured.category}</span>
              <time dateTime={featured.publishDate}>{featured.publishDate}</time>
            </div>
            <h3>{featured.title}</h3>
            <p>{featured.excerpt}</p>
          </Link>
        </article>
        <div className="dispatch-stack">
          {stories.map((post) => (
            <article key={post.id}>
              <Link to={`/blog/${post.id}`}>
                <time dateTime={post.publishDate}>{post.publishDate}</time>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
