/** 文章目录：使用已渲染的 Markdown 标题，供桌面和移动端跳读。 */
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { scrollToId } from '@/utils/scroll';

const TableOfContents = ({ articleId }: { articleId: string }) => {
  const [headings, setHeadings] = useState<HTMLElement[]>([]);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const article = document.getElementById(articleId);
    if (!article) return;
    const elements = Array.from(article.querySelectorAll<HTMLElement>('h1[id], h2[id], h3[id], h4[id]'));
    setHeadings(elements);
    if (elements.length < 2) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = '';
      for (const heading of elements) {
        if (heading.getBoundingClientRect().top > 128) break;
        current = heading.id;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [articleId]);

  if (headings.length < 2) return null;
  const firstLevel = Math.min(...headings.map((heading) => Number(heading.tagName[1])));
  const links = (
    <ul>
      {headings.map((heading, index) => (
        <li key={index} style={{ paddingInlineStart: `${(Number(heading.tagName[1]) - firstLevel) * 0.65}rem` }}>
          <button
            type="button"
            aria-current={activeId === heading.id ? 'location' : undefined}
            onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
              heading.tabIndex = -1;
              heading.focus({ preventScroll: true });
              scrollToId(heading.id);
            }}
          >
            {heading.textContent}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="reader-toc">
      <nav aria-label={uiText.common.toc} className="reader-toc-desktop">
        <p>{uiText.common.toc}</p>
        {links}
      </nav>
      <details className="reader-toc-mobile">
        <summary>{uiText.common.toc}<ChevronDown size={16} aria-hidden="true" /></summary>
        <nav aria-label={uiText.common.toc}>{links}</nav>
      </details>
    </aside>
  );
};

export default TableOfContents;
