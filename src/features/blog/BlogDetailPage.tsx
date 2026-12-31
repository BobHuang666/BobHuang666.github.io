import { useReadingPosition } from './useReadingPosition';
/** 文章阅读页：正文、目录、进度、评论和相关阅读。 */
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { DetailBackLink } from '@/shared/components/ui/DetailBackLink';
import { SharePreview } from '@/shared/components/ui/SharePreview';
import { useRestoringPosition } from '@/hooks/usePageMemory';
import { ScanLine } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { getPost, getRelatedPosts } from '@/data/blog';
import MarkdownRenderer from './components/MarkdownRenderer';
import TableOfContents from './components/TableOfContents';
import ReadingProgress from '@/shared/components/effects/ReadingProgress';
import Comments from './components/Comments';
import { usePageMeta } from '@/hooks/usePageMeta';

const BlogDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const post = id ? getPost(id) : undefined;
  const { state } = useLocation();
  const restoring = useRestoringPosition();
  const progress = useReadingPosition(post?.id, restoring ? undefined : state?.resume);
  const [focused, setFocused] = useState(false);
  const journalSearch = typeof state?.journalSearch === 'string' ? state.journalSearch : '';
  const journal = { pathname: '/blog', search: journalSearch ? `?${journalSearch}` : '' };

  usePageMeta(post?.title ?? uiText.common.notFound, post?.excerpt);

  if (!post) {
    return (
      <div className="site-container site-page article-missing">
        <h1 className="page-title">{uiText.common.notFound}</h1>
        <p>{uiText.blog.missingDescription}</p>
        <Link to={journal} className="site-button site-button-primary">{uiText.common.backToList}</Link>
      </div>
    );
  }

  const related = getRelatedPosts(post.id);
  // 有些早期文章把 front matter 标题又写在正文首行。
  const content = post.content.replace(/^\s*#[ \t]+([^\r\n]+)(?:\r?\n|$)/, (line, title: string) =>
    title.trim() === post.title.trim() ? '' : line,
  );

  return (
    <div className="site-container site-page reader-page" data-focus={focused}>
      <ReadingProgress bar={progress} />
      <article className="reader">
        <header className="reader-header" data-category={post.category}>
          <div className="reader-controls">
            <DetailBackLink to={journal} label={uiText.common.backToList} />
            <SharePreview key={post.id} kind="blog" id={post.id} title={post.title} />
            <button type="button" className="reader-focus" aria-pressed={focused} onClick={() => setFocused(!focused)}>
              <ScanLine size={16} aria-hidden="true" />{focused ? uiText.blog.leaveFocus : uiText.blog.focusReading}
            </button>
          </div>
          <p className="reader-category">{post.category}</p>
          <h1 className="page-title">{post.title}</h1>
          {post.id === '江南行' && <span className="tag-chip">示例游记</span>}
          {post.excerpt && <p className="reader-excerpt">{post.excerpt}</p>}
          <div className="reader-meta">
            <span>{post.author}</span>
            <time dateTime={post.publishDate}>{post.publishDate}</time>
            {post.updatedDate && (
              <span>{uiText.common.updatedAt} <time dateTime={post.updatedDate}>{post.updatedDate.slice(0, 10)}</time></span>
            )}
            <span>{uiText.common.readingMin(post.readTime)}</span>
          </div>
          {post.tags.length > 0 && (
            <ul className="reader-tags">
              {post.tags.map((tag) => (
                <li key={tag}><Link to={{ pathname: '/blog', search: `?${new URLSearchParams({ tag })}` }}>{tag}</Link></li>
              ))}
            </ul>
          )}
        </header>

        <TableOfContents key={post.id} articleId="article-body" />
        <div className="reader-content">
          <div id="article-body"><MarkdownRenderer content={content} /></div>
          {related.length > 0 && (
            <section className="reader-related">
              <h2>{uiText.blog.related}</h2>
              <ul>
                {related.map((item) => (
                  <li key={item.id}><Link to={`/blog/${item.id}`} state={{ journalSearch }}>{item.title}</Link></li>
                ))}
              </ul>
            </section>
          )}
          <Comments term={`blog-${post.id}`} />
        </div>
      </article>
    </div>
  );
};

export default BlogDetailPage;
