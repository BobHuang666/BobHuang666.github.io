/** 唤起搜索面板的按钮 */
import { uiText } from '@/data/uiText';
import { Search } from 'lucide-react';
import { useSearch } from './searchState';

export const SearchButton = ({ className = '' }: { className?: string }) => {
  const { setOpen } = useSearch();
  const isMac = navigator.platform.toLowerCase().includes('mac');
  const shortcut = isMac ? '⌘K' : 'Ctrl+K';
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={uiText.search.title}
      aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
      title={uiText.search.shortcut(shortcut)}
      className={`inline-flex h-9 w-9 sm:w-auto items-center justify-center gap-2 sm:px-3 ${className}`}
    >
      <Search className="h-[18px] w-[18px]" aria-hidden="true" />
      <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded border border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400" aria-hidden="true">
        {shortcut}
      </kbd>
    </button>
  );
};
