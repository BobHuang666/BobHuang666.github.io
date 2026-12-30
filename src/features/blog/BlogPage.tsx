import { GroupHeading } from '@/shared/components/ui/GroupHeading';
import { PageIntro } from '@/shared/components/layout/PageIntro';
import { ResumeReading } from '@/shared/components/ui/ResumeReading';
/** 博客归档：按文章、类别及标签筛选，筛选条件保存在链接中。 */
import { useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Search, BookOpen, ArrowUpRight } from 'lucide-react';
import { blogCategories, blogMeta, blogTags } from '@/data/blog';
import { uiText } from '@/data/uiText';
import { usePageMeta } from '@/hooks/usePageMeta';

const BlogPage = () => {
  const searchId = useId();
  const filtersId = useId();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const searchTerm = params.get('q') ?? '';
  const selectedCategory = params.get('category') ?? 'all';
  const selectedTags = params.getAll('tag');
  const hasFilters = Boolean(searchTerm || selectedCategory !== 'all' || selectedTags.length);
  const activeFilterCount = selectedTags.length;

  usePageMeta(uiText.blog.title, uiText.blog.subtitle);

  const keyword = searchTerm.trim().toLowerCase();
  const filtered = blogMeta.filter((post) => {
    const matchesKeyword =
      !keyword || [post.title, post.excerpt, ...post.tags].some((value) => value.toLowerCase().includes(keyword));
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesTags = selectedTags.length === 0 || selectedTags.some((tag) => post.tags.includes(tag));
    return matchesKeyword && matchesCategory && matchesTags;
  });
  // 默认把站务排在同年文章之后，筛选时仍可找到完整档案。
  if (!hasFilters) filtered.sort((a, b) => Number(a.tags.includes('公告')) - Number(b.tags.includes('公告')));
  const postsByYear = new Map<string, typeof filtered>();
  for (const post of filtered) {
    const year = /^\d{4}/.exec(post.publishDate)?.[0] ?? uiText.blog.undated;
    const group = postsByYear.get(year);
    if (group) group.push(post);
    else postsByYear.set(year, [post]);
  }

  const updateFilter = (name: string, values: string[]) => {
    const next = new URLSearchParams(params);
    next.delete(name);
    values.filter(Boolean).forEach((value) => next.append(name, value));
    setParams(next, { replace: true });
  };

  return (
    <div className="site-container site-page journal-page">
      <PageIntro
        scene="journal"
        label={
          <>
            <BookOpen aria-hidden="true" size={16} />
            文章
          </>
        }
        title={uiText.blog.title}
        subtitle={uiText.blog.subtitle}
      />
      <ResumeReading />

      <div className="journal-layout">
        <aside className="journal-filters" aria-label={uiText.blog.filters}>
          <div className="journal-filter-group">
            <label htmlFor={searchId}>{uiText.blog.searchLabel}</label>
            <div className="journal-search">
              <Search size={18} aria-hidden="true" />
              <input
                id={searchId}
                name="q"
                type="search"
                autoComplete="off"
                placeholder={uiText.blog.searchPlaceholder}
                value={searchTerm}
                onChange={(event) => updateFilter('q', [event.target.value])}
              />
            </div>
          </div>
          <div className="journal-filter-group" role="group" aria-label={uiText.blog.categoryLabel}>
            <p>{uiText.blog.categoryLabel}</p>
            <div className="journal-category-options">
              {blogCategories.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  aria-pressed={selectedCategory === category.id}
                  onClick={() => updateFilter('category', category.id === 'all' ? [] : [category.id])}
                >
                  <span>{category.name}</span>
                  <span>{category.count}</span>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="journal-filter-toggle"
            aria-expanded={filtersOpen}
            aria-controls={filtersId}
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <span>{filtersOpen ? uiText.blog.hideTags : uiText.blog.showTags}</span>
            {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <div id={filtersId} className="journal-filter-options" data-expanded={filtersOpen}>
            <div className="journal-filter-group" role="group" aria-label={uiText.blog.tagsLabel}>
              <p>{uiText.blog.tagsLabel}</p>
              <div className="journal-tag-options">
                {blogTags.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    aria-pressed={selectedTags.includes(tag)}
                    onClick={() =>
                      updateFilter(
                        'tag',
                        selectedTags.includes(tag)
                          ? selectedTags.filter((selected) => selected !== tag)
                          : [...selectedTags, tag],
                      )
                    }
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {(activeFilterCount > 0 || selectedCategory !== 'all') && (
            <div className="selected-filters">
              {selectedCategory !== 'all' && (
                <button onClick={() => updateFilter('category', [])}>{selectedCategory} ×</button>
              )}
              {selectedTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() =>
                    updateFilter(
                      'tag',
                      selectedTags.filter((t) => t !== tag),
                    )
                  }
                >
                  {tag} ×
                </button>
              ))}
            </div>
          )}
          {hasFilters && (
            <button type="button" className="site-text-link" onClick={() => setParams({}, { replace: true })}>
              {uiText.blog.clearFilters}
            </button>
          )}
        </aside>

        <section className="journal-results" aria-label={uiText.blog.results}>
          <p className={filtered.length ? 'journal-result-count' : 'sr-only'} role="status">
            {hasFilters ? uiText.blog.found(filtered.length) : uiText.blog.total(filtered.length)}
          </p>
          {filtered.length === 0 ? (
            <div className="journal-empty">
              <h2>{uiText.blog.emptyTitle}</h2>
              <p>{uiText.blog.emptyDesc}</p>
              <button
                className="site-button site-button-outline mt-4"
                onClick={() => setParams({}, { replace: true })}
              >
                {uiText.home.viewAllPosts}
              </button>
            </div>
          ) : (
            [...postsByYear]
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([year, posts]) => (
                <section key={year}>
                  <GroupHeading title={year} count={posts.length} unit="篇" />
                  <div className="journal-list">
                    {posts.map((post) => (
                      <article className="journal-row" data-category={post.category} key={post.id}>
                        <Link to={`/blog/${post.id}`} state={{ from: 'blog', journalSearch: params.toString() }}>
                          <div className="journal-date">
                            <time dateTime={post.publishDate} aria-label={post.publishDate}>
                              <b>{post.publishDate.slice(5).replace('-', '.')}</b>
                            </time>
                            <span>{uiText.common.readingMin(post.readTime)}</span>
                          </div>
                          <div className="journal-body">
                            <h3>{post.title}</h3>
                            <p>{post.excerpt}</p>
                            {post.updatedDate && post.updatedDate.slice(0, 10) !== post.publishDate && (
                              <p className="journal-updated">
                                {uiText.common.updatedAt}{' '}
                                <time dateTime={post.updatedDate}>{post.updatedDate.slice(0, 10)}</time>
                              </p>
                            )}
                          </div>
                          <div className="journal-aside">
                            <span className="journal-category">{post.category}</span>
                            <ArrowUpRight aria-hidden="true" size={18} />
                          </div>
                        </Link>
                      </article>
                    ))}
                  </div>
                </section>
              ))
          )}
        </section>
      </div>
    </div>
  );
};

export default BlogPage;
