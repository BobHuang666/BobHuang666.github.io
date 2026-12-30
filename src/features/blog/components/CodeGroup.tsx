/** 多语言代码分组组件（Tab 切换 + 复制） */
import { uiText } from '@/data/uiText';
import { useState } from 'react';
import { ReaderScroll } from './ReaderScroll';
import { CopyButton } from '@/shared/components/ui/CopyButton';
import { getLangMeta } from '../codeLanguage';

export interface CodeTab {
  lang: string;
  code: string;
  /** 可选覆盖显示名，如 "config.ts" */
  label?: string;
}

interface CodeGroupProps {
  tabs: CodeTab[];
}

/**
 * 同一段功能的多语言示例按 Tab 切换；
 * Markdown 中通过 :::code-group ... ::: 语法使用
 */
const CodeGroup = ({ tabs }: CodeGroupProps) => {
  const [active, setActive] = useState(0);

  if (!tabs.length) return null;

  const cur = tabs[active];

  return (
    <div className="not-prose my-4 rounded-xl overflow-hidden border border-white/5 shadow-sm">
      <div className="flex items-center bg-slate-800 dark:bg-slate-950 overflow-x-auto scrollbar-none">
        {tabs.map((tab, i) => {
          const { display, color } = getLangMeta(tab.lang);
          const label = tab.label ?? display;
          const isActive = i === active;
          return (
            <button
              key={i}
              aria-pressed={isActive} onClick={() => setActive(i)}
              className={`
                flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-mono font-medium whitespace-nowrap
                border-b-2 transition-colors shrink-0
                ${isActive
                  ? 'border-indigo-400 text-slate-100 bg-slate-900/50'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-white/5'}
              `}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: isActive ? color.dot : '#64748b' }}
              />
              {label}
            </button>
          );
        })}

        <CopyButton compact label={uiText.blog.copyCode} key={active} text={cur.code} />
      </div>

      <ReaderScroll>
        <code>{cur.code}</code>
      </ReaderScroll>
    </div>
  );
};

export default CodeGroup;
