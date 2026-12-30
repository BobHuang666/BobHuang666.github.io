import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

export function CopyButton({ text, label, compact = false }: { text: string; label: string; compact?: boolean }) {
  const [state, setState] = useState<'ready' | 'done' | 'manual'>('ready');
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (state === 'manual') input.current?.select();
    if (state !== 'done') return;
    const timer = setTimeout(() => setState('ready'), 1800);
    return () => clearTimeout(timer);
  }, [state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('manual');
    }
  }
  return (
    <>
      <button
        type="button"
        className="copy-action"
        onClick={copy}
        aria-label={state === 'done' ? '已复制' : label}
      >
        {state === 'done' ? <Check size={16} /> : <Copy size={16} />}
        <span role="status">{state === 'done' ? '已复制' : compact ? '复制' : label}</span>
      </button>
      <ModalDialog
        open={state === 'manual'}
        onClose={() => setState('ready')}
        label="手动复制"
        initialFocus={input}
      >
        <div className="copy-manual">
          <label>
            无法访问剪贴板，请手动复制
            <textarea readOnly value={text} ref={input} onFocus={(e) => e.target.select()} />
          </label>
          <button type="button" className="site-button site-button-primary" onClick={() => setState('ready')}>
            关闭
          </button>
        </div>
      </ModalDialog>
    </>
  );
}
