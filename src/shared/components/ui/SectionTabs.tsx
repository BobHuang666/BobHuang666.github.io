import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { scrollToId } from '@/utils/scroll';

type Tab<T> = { id: T; label: string; short?: string; icon: LucideIcon };

export function SectionTabs<T extends string>({
  id,
  label,
  tabs,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  tabs: Tab<T>[];
  value: T;
  onChange: (value: T) => void;
  children: ReactNode;
}) {
  const index = tabs.findIndex((tab) => tab.id === value);
  function select(next: number, scroll = false) {
    const tab = tabs[(next + tabs.length) % tabs.length];
    if (tab.id !== value) onChange(tab.id);
    document.getElementById(id + '-' + tab.id)?.focus({ preventScroll: true });
    if (scroll) requestAnimationFrame(() => scrollToId(id));
  }
  return (
    <>
      <div className="topic-tab-strip" id={id} role="tablist" aria-label={label}>
        {tabs.map(({ id: key, label: name, short, icon: Icon }, i) => (
          <button
            key={key}
            type="button"
            id={id + '-' + key}
            role="tab"
            aria-controls={id + '-panel'}
            aria-selected={i === index}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => {
              const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 }[event.key];
              if (next !== undefined) {
                event.preventDefault();
                select(next);
              }
            }}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{name}</span>
            <span>{short ?? name}</span>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={id + '-panel'}
        aria-labelledby={id + '-' + value}
        tabIndex={0}
        className="topic-content"
      >
        {children}
      </div>
      <nav className="section-pager" aria-label={label + '翻页'}>
        <button onClick={() => select(index - 1, true)}>
          ← {tabs[(index + tabs.length - 1) % tabs.length].label}
        </button>
        <button onClick={() => select(index, true)}>回到栏目</button>
        <button onClick={() => select(index + 1, true)}>{tabs[(index + 1) % tabs.length].label} →</button>
      </nav>
    </>
  );
}
