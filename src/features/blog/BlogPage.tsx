/** 博客归档：按文章、类别及标签筛选，筛选条件保存在链接中。 */
import { useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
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
  const activeFilterCount = selectedTags.length + Number(selectedCategory !== 'all');

  usePageMeta(uiText.blog.title, uiText.blog.subtitle);

  const keyword = searchTerm.trim().toLowerCase();
  const filtered = blogMeta.filter((post) => {
    const matchesKeyword = !keyword || [post.title, post.excerpt, ...post.tags]
      .some((value) => value.toLowerCase().includes(keyword));
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesTags = selectedTags.length === 0 || selectedTags.some((tag) => post.tags.includes(tag));
    return matchesKeyword && matchesCategory && matchesTags;
  });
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
      <header className="journal-header">
        <h1 className="page-title">{uiText.blog.title}</h1>
        <p>{uiText.blog.subtitle}</p>
      </header>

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
          <button
            type="button"
            className="journal-filter-toggle"
            aria-expanded={filtersOpen}
            aria-controls={filtersId}
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <span>{uiText.blog.filterOptions}</span>
            {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <div id={filtersId} className="journal-filter-options" data-expanded={filtersOpen}>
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
            <div className="journal-filter-group" role="group" aria-label={uiText.blog.tagsLabel}>
              <p>{uiText.blog.tagsLabel}</p>
              <div className="journal-tag-options">
                {blogTags.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    aria-pressed={selectedTags.includes(tag)}
                    onClick={() => updateFilter('tag', selectedTags.includes(tag)
                      ? selectedTags.filter((selected) => selected !== tag)
                      : [...selectedTags, tag])}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {hasFilters && <button type="button" className="site-text-link" onClick={() => setParams({}, { replace: true })}>{uiText.blog.clearFilters}</button>}
        </aside>

        <section className="journal-results" aria-label={uiText.blog.results}>
          <p className="journal-result-count" aria-live="polite">{uiText.blog.found(filtered.length)}</p>
          {filtered.length === 0 ? (
            <div className="journal-empty">
              <h2>{uiText.blog.emptyTitle}</h2>
              <p>{uiText.blog.emptyDesc}</p>
            </div>
          ) : (
            [...postsByYear].map(([year, posts]) => (
              <section key={year}>
                <h2 className="journal-year">{year}</h2>
                <div className="journal-list">
                  {posts.map((post) => (
                    <article className="journal-row" key={post.id}>
                      <Link to={`/blog/${post.id}`} state={{ journalSearch: params.toString() }}>
                        <div className="journal-date">
                          <time dateTime={post.publishDate}>{post.publishDate}</time>
                          <span>{uiText.common.readingMin(post.readTime)}</span>
                        </div>
                        <div className="journal-body">
                          <h3>{post.title}</h3>
                          <p>{post.excerpt}</p>
                          {post.updatedDate && post.updatedDate.slice(0, 10) !== post.publishDate && (
                            <p className="journal-updated">{uiText.common.updatedAt} <time dateTime={post.updatedDate}>{post.updatedDate.slice(0, 10)}</time></p>
                          )}
                        </div>
                        <span className="journal-category">{post.category}</span>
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
