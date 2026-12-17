/** 全站搜索命令面板：模糊查找与键盘选中结果。 */
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Fuse from 'fuse.js';
import { ArrowDown, ArrowUp, ArrowUpRight, Award, BookOpen, Code2, Compass, CornerDownLeft, Layers3, Search, X, XCircle } from 'lucide-react';
import { searchCorpus, searchPages, type SearchItem, type SearchResultKind } from '@/data/searchIndex';
import { uiText } from '@/data/uiText';
import { ModalDialog } from '@/shared/components/ui/ModalDialog';

const kindIcons = {
  blog: BookOpen,
  project: Layers3,
  award: Award,
  skill: Code2,
  page: Compass,
} satisfies Record<SearchResultKind, typeof Search>;

const SearchPalette = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const resultsPane = useRef<HTMLDivElement>(null);
  const listId = useId();
  const hasQuery = query.trim().length > 0;
  const navigate = useNavigate();

  const fuse = useMemo(() => new Fuse(searchCorpus, {
    keys: [
      { name: 'title', weight: 3 },
      { name: 'description', weight: 1 },
      { name: 'tags', weight: 2 },
    ],
    threshold: 0.4,
    ignoreLocation: true,
    minMatchCharLength: 1,
  }), []);

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return searchPages;
    // 明确的站内入口优先于同名的兴趣和文章标签。
    const page = searchPages.find(({ title, tags }) =>
      title.toLowerCase() === keyword || tags?.some((tag) => tag.toLowerCase() === keyword),
    );
    const matches = fuse.search(keyword, { limit: 12 }).map(({ item }) => item);
    return page ? [page, ...matches.filter(({ id }) => id !== page.id)].slice(0, 12) : matches;
  }, [fuse, query]);
  const activeId = results[active] ? `${listId}-${active}` : undefined;

  useEffect(() => {
    const pane = resultsPane.current;
    const option = activeId ? document.getElementById(activeId) : null;
    if (!open || !pane || !option) return;
    const row = option.getBoundingClientRect();
    const view = pane.getBoundingClientRect();
    if (!active) pane.scrollTop = 0;
    else if (row.bottom > view.bottom) pane.scrollTop += row.bottom - view.bottom;
    else if (row.top < view.top) pane.scrollTop += row.top - view.top;
  }, [open, active, activeId, results]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const dialog = input.current?.closest('dialog');
    if (!open || !viewport || !dialog) return;
    const fitViewport = () => dialog.style.setProperty('--search-viewport-height', `${viewport.height}px`);
    fitViewport();
    viewport.addEventListener('resize', fitViewport);
    return () => viewport.removeEventListener('resize', fitViewport);
  }, [open]);

  const jump = (item: SearchItem) => {
    onClose();
    navigate(item.href.replace(/^#/, ''));
    requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }));
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, Math.max(0, results.length - 1)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === 'Enter' && results[active]) {
      event.preventDefault();
      jump(results[active]);
    }
  };

  return (
    <ModalDialog open={open} onClose={onClose} label={uiText.search.title} className="search-dialog" initialFocus={input}>
      <div className="search-dialog-inner">
        <div className="search-dialog-header">
          <div className="search-dialog-input">
            <Search size={19} aria-hidden="true" />
            <input
              ref={input}
              name="search"
              type="text"
              inputMode="search"
              role="combobox"
              aria-label={uiText.search.inputLabel}
              aria-expanded={open && results.length > 0}
              aria-autocomplete="list"
              aria-controls={listId}
              aria-activedescendant={activeId}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={handleKey}
              placeholder={uiText.search.placeholder}
            />
            {query && (
              <button
                type="button"
                aria-label={uiText.search.clear}
                className="search-dialog-clear"
                onClick={() => {
                  setQuery('');
                  setActive(0);
                  input.current?.focus();
                }}
              >
                <XCircle size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label={uiText.search.close} className="search-dialog-close">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="search-dialog-results" ref={resultsPane}>
          {!hasQuery && <p className="search-list-label">{uiText.search.quickLinks}</p>}
          <ul id={listId} role="listbox" aria-label={hasQuery ? uiText.search.title : uiText.search.quickLinks}>
            {results.map((item, index) => {
              const Icon = item.icon ?? kindIcons[item.kind];
              return (
                <li
                  key={item.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={active === index}
                  onMouseMove={() => setActive(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => jump(item)}
                >
                  <span className="search-result-icon" aria-hidden="true"><Icon size={17} /></span>
                  <div className="min-w-0">
                    <div className="search-result-title">{item.title}</div>
                    {hasQuery && item.description && <div className="search-result-desc">{item.description}</div>}
                  </div>
                  {hasQuery
                    ? <span className="search-kind">{uiText.search.kind[item.kind]}</span>
                    : <ArrowUpRight className="search-result-arrow" size={15} aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
          {results.length === 0 && <p className="search-dialog-empty" role="status">{uiText.search.empty}</p>}
        </div>
        <div className="search-dialog-footer" data-results={hasQuery && results.length > 0}>
          <div className="search-shortcuts" aria-hidden="true">
            <span><kbd><ArrowUp size={12} /><ArrowDown size={12} /></kbd>{uiText.search.move}</span>
            <span><kbd><CornerDownLeft size={13} /></kbd>{uiText.search.open}</span>
            <span><kbd>Esc</kbd>{uiText.common.close}</span>
          </div>
          {hasQuery && results.length > 0 && <span role="status">{uiText.search.results(results.length)}</span>}
        </div>
      </div>
    </ModalDialog>
  );
};

export default SearchPalette;
