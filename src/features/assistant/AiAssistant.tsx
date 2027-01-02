/** AI 助手浮层：聊天面板、设置与消息渲染 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, MotionConfig, AnimatePresence } from 'framer-motion';
import {
  Sparkles, X, Send, Settings, ChevronLeft,
  RotateCcw, Loader2, Bot, User, Copy, Check,
} from 'lucide-react';
import { streamAssistantReply } from './api';
import { uiText } from '@/data/uiText';
import { DEFAULT_ASSISTANT_CONFIG, ASSISTANT_STORAGE_KEY, ASSISTANT_PROXY, readAssistantConfig, validPersonalConfig } from './config';
import { DEFAULT_BASE } from './protocol';
import { buildKB, retrieve, buildContext, fallbackReply } from './knowledgeBase';
import type { AssistantApiConfig as ApiCfg, AssistantMessage as Msg } from './types';

// ── 类型 ──────────────────────────────────────────────────
const STORAGE_KEY = ASSISTANT_STORAGE_KEY;
const DEFAULT_CFG = DEFAULT_ASSISTANT_CONFIG;
const { assistant: copy } = uiText;

// ── Markdown 轻量渲染（加粗 / 斜体 / 链接 / 换行）────────
function renderMd(text: string) {
  const lines = text.split('\n');
  return lines.map((line, li) => {
    const parts: (string | JSX.Element)[] = [];
    let rem = line;
    let ki = 0;
    const push = (str: string) => str && parts.push(str);
    while (rem.length > 0) {
      const bold = rem.match(/^\*\*(.+?)\*\*/);
      const italic = rem.match(/^\*(.+?)\*/);
      const link = rem.match(/^\[(.+?)\]\((.+?)\)/);
      const code = rem.match(/^`(.+?)`/);
      if (bold) { parts.push(<strong key={ki++}>{bold[1]}</strong>); rem = rem.slice(bold[0].length); }
      else if (italic) { parts.push(<em key={ki++}>{italic[1]}</em>); rem = rem.slice(italic[0].length); }
      else if (link) {
        const [, label, href] = link;
        if (/^(?:https?:\/\/|#\/|mailto:)/i.test(href)) {
          parts.push(<a key={ki++} href={href} className="underline underline-offset-2">{label}</a>);
        } else push(label);
        rem = rem.slice(link[0].length);
      }
      else if (code) { parts.push(<code key={ki++} className="bg-black/20 rounded px-1 text-xs">{code[1]}</code>); rem = rem.slice(code[0].length); }
      else { push(rem[0]); rem = rem.slice(1); }
    }
    const isHr = line.trim() === '---';
    if (isHr) return <hr key={li} className="border-white/20 my-2" />;
    return (
      <span key={li}>
        {parts}
        {li < lines.length - 1 && <br />}
      </span>
    );
  });
}

// ── 单条消息气泡 ─────────────────────────────────────────
function Bubble({ msg, onCopy }: { msg: Msg; onCopy: (t: string) => void }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end`}>
      <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs ${
        isUser ? 'bg-indigo-500' : 'bg-indigo-600'
      }`}>
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>

      <div className={`relative group min-w-0 [overflow-wrap:anywhere] max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
        isUser
          ? 'bg-indigo-500 text-white rounded-br-md'
          : 'bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 rounded-bl-md shadow-sm'
      }`}>
        {msg.pending
          ? <span className="flex gap-1 items-center h-4" role="status" aria-label={copy.thinking}>
              {[0, 0.2, 0.4].map(d => (
                <span key={d} className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
              ))}
            </span>
          : <>{renderMd(msg.content)}</>
        }
        {!isUser && !msg.pending && (
          <button
            onClick={() => onCopy(msg.content)}
            aria-label={copy.copyReply}
            className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center"
          >
            <Copy size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

// ── 设置面板 ─────────────────────────────────────────────
function SettingsPanel({ cfg, onSave, onBack }: {
  cfg: ApiCfg;
  onSave: (c: ApiCfg) => void;
  onBack: () => void;
}) {
  const [draft, setDraft] = useState(cfg);
  const [personal, setPersonal] = useState(Boolean(cfg.key));
  const normalized = { base: draft.base.trim().replace(/\/+$/, ''), model: draft.model.trim(), key: draft.key.trim() };
  const ready = !personal || validPersonalConfig(normalized);
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-3 border-b border-black/10 dark:border-white/10">
        <button onClick={onBack} aria-label={uiText.common.back} className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
          <ChevronLeft size={18} />
        </button>
        <span className="font-semibold text-sm">{copy.settings}</span>
      </div>
      <div className="flex-1 p-4 space-y-4 overflow-y-auto text-sm">
        <div className="grid grid-cols-2 gap-1 bg-black/5 dark:bg-white/10 rounded-xl p-1">
          {[false, true].map(value => (
            <button key={String(value)} type="button" aria-pressed={personal === value}
              onClick={() => setPersonal(value)}
              className={`rounded-lg px-1 py-2 text-xs font-medium transition-colors ${personal === value
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-200'
                : 'text-slate-600 dark:text-slate-300'}`}>
              {value ? copy.personalMode : copy.siteMode}
            </button>
          ))}
        </div>
        {!personal ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/60 p-4 space-y-1 [overflow-wrap:anywhere]">
              <p className="font-semibold text-indigo-800 dark:text-indigo-200">{DEFAULT_CFG.model}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{DEFAULT_CFG.base}</p>
            </div>
            <p className="leading-relaxed">{ASSISTANT_PROXY ? copy.defaultIntro : copy.localIntro}</p>
            {cfg.key && <p className="text-xs text-amber-800 dark:text-amber-300">{copy.resetHint}</p>}
          </div>
        ) : (
          <div className="space-y-2">
            {[
              { label: copy.address, key: 'base', placeholder: DEFAULT_CFG.base },
              { label: copy.model, key: 'model', placeholder: DEFAULT_CFG.model },
              { label: copy.apiKey, key: 'key', placeholder: 'sk-…' },
            ].map(({ label, key, placeholder }) => (
              <label key={key} className="block space-y-1">
                <span className="text-slate-600 dark:text-slate-300 text-xs font-medium">{label}</span>
                <input
                  type={key === 'key' ? 'password' : 'text'}
                  value={draft[key as keyof ApiCfg]}
                  onChange={e => setDraft(prev => ({
                    ...prev, [key]: e.target.value, ...(key === 'base' && { key: '' }),
                  }))}
                  placeholder={placeholder}
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono placeholder:text-slate-400"
                />
              </label>
            ))}
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {copy.personalIntro}{' '}
              {normalized.base === DEFAULT_BASE && (
                <a className="whitespace-nowrap text-indigo-600 dark:text-indigo-300 underline underline-offset-2"
                  href="https://cloud.siliconflow.cn/account/ak" target="_blank" rel="noopener noreferrer">
                  {copy.createKey} ↗
                </a>
              )}
            </p>
          </div>
        )}
        <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
          {(personal || ASSISTANT_PROXY) && copy.settingsData}
        </p>
      </div>
      <div className="p-3 border-t border-black/10 dark:border-white/10">
        <button
          onClick={() => {
            onSave(personal ? normalized : DEFAULT_CFG);
            onBack();
          }}
          disabled={!ready}
          className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium transition-colors"
        >
          {copy.save}
        </button>
      </div>
    </div>
  );
}

// ── 主组件 ───────────────────────────────────────────────
const AiAssistant = () => {
  const [open, setOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [cfg, setCfg] = useState<ApiCfg>(readAssistantConfig);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 'welcome', role: 'assistant', content: copy.welcome },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'ok' | 'error'>();
  const copyTimer = useRef<number>();
  const [unread, setUnread] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const kb = useMemo(() => buildKB(), []);

  // 长回答从开头读，流式追加内容时不抢用户的滚动位置。
  const lastMessage = msgs[msgs.length - 1];
  useEffect(() => {
    const messages = messagesRef.current;
    if (!messages || !open || showSettings) return;
    const reply = messages.lastElementChild;
    messages.scrollTop = reply
      ? messages.scrollTop + reply.getBoundingClientRect().top - messages.getBoundingClientRect().top - 14
      : 0;
  }, [lastMessage.id, lastMessage.pending, open, showSettings]);

  // 打开时自动聚焦
  useEffect(() => {
    if (open) {
      setUnread(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const target = showSettings ? panelRef.current?.querySelector('button') : inputRef.current;
    target?.focus({ preventScroll: true });
  }, [open, showSettings]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && !launcherRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const panel = panelRef.current;
    if (!open || !viewport || !panel) return;
    const fit = () => {
      panel.style.setProperty('--visible-height', viewport.height + 'px');
      panel.style.setProperty('--visible-top', viewport.offsetTop + 'px');
    };
    fit();
    viewport.addEventListener('resize', fit);
    viewport.addEventListener('scroll', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      viewport.removeEventListener('scroll', fit);
    };
  }, [open]);

  const saveCfg = useCallback((c: ApiCfg) => {
    if (cfg.base !== c.base || cfg.model !== c.model || cfg.key !== c.key) {
      setMsgs([{ id: 'welcome', role: 'assistant', content: copy.welcome }]);
    }
    setCfg(c);
    try {
      if (c.key) localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // 禁用存储时仅保留当前会话的配置。
    }
  }, [cfg]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const handleCopy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('ok');
    } catch {
      setCopyStatus('error');
    }
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyStatus(undefined), 2200);
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || busy) return;
    setInput('');

    const userMsg: Msg = { id: Date.now().toString(), role: 'user', content: text.trim() };
    const pendingId = `pending-${Date.now()}`;
    const pendingMsg: Msg = { id: pendingId, role: 'assistant', content: '', pending: true };

    setMsgs(prev => [...prev, userMsg, pendingMsg]);
    setBusy(true);

    const chunks = retrieve(userMsg.content, kb);
    const showReply = (content: string) => {
      setMsgs(prev => prev.map(m => m.id === pendingId ? { ...m, content, pending: false } : m));
    };
    try {
      if (!cfg.key && !ASSISTANT_PROXY) {
        showReply(fallbackReply(chunks));
        return;
      }
      const messages = [...msgs, userMsg]
        .filter(m => !m.pending && m.id !== 'welcome' && !m.local)
        .slice(-9)
        .map(m => ({ role: m.role, content: m.content.slice(0, 2400) }));
      let accumulated = '';
      await streamAssistantReply({ context: buildContext(chunks), messages }, cfg, chunk => {
        accumulated += chunk;
        showReply(accumulated);
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      const content = cfg.key ? copy.requestFailed(detail) : `${copy.fallback}\n\n${fallbackReply(chunks)}`;
      setMsgs(prev => prev.map(m => m.id === pendingId ? { ...m, content, pending: false, local: true } : m));
    } finally {
      setBusy(false);
      if (launcherRef.current?.getAttribute('aria-expanded') === 'false') setUnread(true);
    }
  }, [busy, cfg, kb, msgs]);

  const clearChat = useCallback(() => {
    setMsgs([{ id: 'welcome', role: 'assistant', content: copy.welcome }]);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.button
        ref={launcherRef}
        title={open ? copy.close : copy.open}
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-label={open ? copy.close : copy.open}
        aria-expanded={open}
        aria-controls={open ? 'site-assistant-panel' : undefined}
        className="assistant-launcher relative flex h-11 w-11 items-center justify-center rounded-full"
        whileHover={{ scale: 1.045 }}
        whileTap={{ scale: 0.96 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open
            ? <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <X size={20} />
              </motion.span>
            : <motion.span key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <Sparkles size={20} />
              </motion.span>
          }
        </AnimatePresence>
          {unread && !open && (
          <span className="absolute top-0.5 right-0.5 w-3 h-3 bg-rose-500 rounded-full border-2 border-white" />
        )}
      </motion.button>

      {createPortal(<AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id="site-assistant-panel"
            role="region"
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest('a[href^="#/"]')) setOpen(false);
            }}
            aria-label={copy.title}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
              event.preventDefault();
              if (showSettings) setShowSettings(false);
              else {
                setOpen(false);
                launcherRef.current?.focus({ preventScroll: true });
              }
            }}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed z-50 left-3 right-3 sm:left-6 sm:right-auto sm:w-96 h-[min(520px,calc(100dvh-7rem))] flex flex-col rounded-2xl overflow-hidden
              bg-white/80 dark:bg-slate-900/85 backdrop-blur-2xl
              border border-white/50 dark:border-slate-700/60
              shadow-2xl shadow-indigo-500/10"
          >
            {showSettings
              ? <SettingsPanel cfg={cfg} onSave={saveCfg} onBack={() => setShowSettings(false)} />
              : <>
                  <div className="flex items-center gap-2 px-3.5 py-3 bg-indigo-600 text-white shrink-0">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <Bot size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-tight">{copy.title}</p>
                      <p className="text-xs text-white/70 leading-tight truncate">
                        {cfg.key ? cfg.model : ASSISTANT_PROXY ? `${copy.siteMode} · ${cfg.model}` : copy.localSearch}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        disabled={busy}
                        aria-label={copy.clear}
                        onClick={clearChat}
                        className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                        title={copy.clear}
                      >
                        <RotateCcw size={14} />
                      </button>
                      <button
                        onClick={() => setShowSettings(true)}
                        className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                        disabled={busy}
                        aria-label={copy.settings}
                        title={copy.settings}
                      >
                        <Settings size={16} />
                      </button>
                      <button
                        aria-label={copy.close}
                        title={copy.close}
                        className="p-1.5 rounded-lg hover:bg-white/20"
                        onClick={() => {
                          setOpen(false);
                          launcherRef.current?.focus({ preventScroll: true });
                        }}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>

                  <div ref={messagesRef} role="log" aria-label={copy.title} className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-3">
                    {msgs.map(msg => (
                      <Bubble key={msg.id} msg={msg} onCopy={handleCopy} />
                    ))}

                    {msgs.length === 1 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {copy.suggestions.map(s => (
                          <button
                            key={s}
                            onClick={() => {
                              inputRef.current?.focus({ preventScroll: true });
                              void sendMessage(s);
                            }}
                            className="text-xs px-3 py-1.5 rounded-full border border-indigo-300 dark:border-indigo-700
                              text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/40
                              transition-colors"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {copyStatus && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="status"
                        className="absolute top-16 inset-x-0 mx-auto w-fit px-3 py-1.5 rounded-full bg-slate-800 text-white text-xs flex items-center gap-1.5 shadow-lg"
                      >
                        {copyStatus === 'ok' ? <><Check size={12} /> {uiText.common.copied}</> : copy.copyFailed}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="shrink-0 p-3 border-t border-black/10 dark:border-white/10">
                    <div className="flex gap-2 items-end">
                      <input
                        ref={inputRef}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' && !event.nativeEvent.isComposing && !event.shiftKey && !busy) {
                            void sendMessage(input);
                          }
                        }}
                        maxLength={2400}
                        aria-label={copy.input}
                        placeholder={copy.input}
                        readOnly={busy}
                        className="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl text-sm bg-black/5 dark:bg-white/10
                          border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500
                          placeholder:text-slate-400 read-only:opacity-60 transition-shadow"
                      />
                      <button
                        onClick={() => sendMessage(input)}
                        aria-label={copy.send}
                        disabled={busy || !input.trim()}
                        className="w-10 h-10 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40
                          text-white flex items-center justify-center transition-colors shrink-0"
                      >
                        {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                      </button>
                    </div>
                    <p className="text-center text-xs text-slate-600 dark:text-slate-300 mt-2 [@media(max-height:500px)]:hidden">
                      {cfg.key ? copy.modelHint : (
                        <button type="button" disabled={busy} className="hover:underline" onClick={() => setShowSettings(true)}>
                          {ASSISTANT_PROXY ? copy.defaultHint : copy.localHint}
                        </button>
                      )}
                    </p>
                  </div>
                </>
            }
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </MotionConfig>
  );
};

export default AiAssistant;
