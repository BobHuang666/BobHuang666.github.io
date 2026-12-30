/** 加密名片弹窗：口令解密、字段勾选与导出 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ModalDialog } from '@/shared/components/ui/ModalDialog';
import {
  Lock,
  Eye,
  EyeOff,
  Download,
  RefreshCw,
  Check,
  X,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { uiText } from '@/data/uiText';
import { BUSINESS_CARD_CIPHERTEXT } from '@/data/businessCard';
import { decryptBusinessCard, type BusinessCardData } from '@/utils/crypto';
import { buildCardSvg, downloadSvgAsPng, type CardSvgResult } from '../cardSvg';

type Step = 'password' | 'select' | 'preview';

const t = uiText.friends.card;
const CONFIGURED = BUSINESS_CARD_CIPHERTEXT.length > 0;

const LangToggle = ({
  lang,
  onChange,
}: {
  lang: 'zh' | 'en';
  onChange: (l: 'zh' | 'en') => void;
}) => (
  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-medium">
    {(['zh', 'en'] as const).map((l) => (
      <button
        key={l}
        type="button"
        aria-pressed={lang === l}
        onClick={() => onChange(l)}
        className={`px-3 py-1.5 transition-colors ${
          lang === l
            ? 'bg-indigo-600 text-white'
            : 'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        {l === 'zh' ? '中文' : 'English'}
      </button>
    ))}
  </div>
);

export const BusinessCardModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const inputId = useId();
  const errorId = useId();
  const passwordField = useRef<HTMLInputElement>(null);
  const unlockAttempt = useRef(0);
  const [step, setStep] = useState<Step>('password');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<BusinessCardData | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [values, setValues] = useState<Record<string, { zh: string; en: string }>>({});
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const [card, setCard] = useState<CardSvgResult | null>(null);

  const selectableKeys = useMemo(
    () => (data ? Object.keys(data.fields) : []),
    [data],
  );

  useEffect(() => {
    if (open) return;
    unlockAttempt.current += 1;
    setStep('password');
    setPassword('');
    setShowPwd(false);
    setError('');
    setLoading(false);
    setData(null);
    setSelected(new Set());
    setValues({});
    setLang('zh');
    setCard(null);
  }, [open]);

  const handleUnlock = async () => {
    if (loading) return;
    if (!password.trim()) {
      setError(t.passwordEmpty);
      return;
    }
    if (!CONFIGURED) {
      setError(t.notConfigured);
      return;
    }
    const attempt = ++unlockAttempt.current;
    setError('');
    setLoading(true);
    try {
      const decrypted = await decryptBusinessCard(BUSINESS_CARD_CIPHERTEXT, password);
      if (attempt !== unlockAttempt.current) return;
      setData(decrypted);
      setSelected(new Set(Object.keys(decrypted.fields)));
      setValues(
        Object.fromEntries(
          Object.entries(decrypted.fields).map(([k, v]) => [
            k,
            { zh: v.value, en: v.enValue ?? v.value },
          ]),
        ),
      );
      setStep('select');
    } catch {
      if (attempt === unlockAttempt.current) setError(t.passwordError);
    } finally {
      if (attempt === unlockAttempt.current) setLoading(false);
    }
  };

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const updateValue = (key: string, l: 'zh' | 'en', value: string) => {
    setValues((prev) => ({ ...prev, [key]: { ...prev[key], [l]: value } }));
  };

  const buildContent = (l: 'zh' | 'en') => {
    if (!data) return null;
    const fields = selectableKeys
      .filter((k) => selected.has(k))
      .map((k) => {
        const f = data.fields[k];
        const label = l === 'en' ? f.enLabel ?? f.label : f.label;
        const value = values[k]?.[l] ?? (l === 'en' ? f.enValue ?? f.value : f.value);
        return { key: k, label, value };
      });
    return {
      title: l === 'en' ? t.cardTitleEn : t.cardTitle,
      kicker: l === 'en' ? 'CONTACT' : 'PERSONAL CARD',
      fields,
    };
  };

  const handleGenerate = () => {
    const content = buildContent(lang);
    if (!content) return;
    setCard(buildCardSvg(content));
    setStep('preview');
  };

  const switchLang = (l: 'zh' | 'en') => {
    setLang(l);
    const content = buildContent(l);
    if (content) setCard(buildCardSvg(content));
  };

  const handleDownload = async () => {
    if (!card) return;
    const name = values.name?.[lang] ?? data?.fields.name?.value ?? '名片';
    setError('');
    try { await downloadSvgAsPng(card.svg, card.width, card.height, `名片-${name}.png`); }
    catch { setError('图片生成失败，请截图保存预览，或返回编辑后重试。'); }
  };

  const handleReset = () => {
    setData(null);
    setSelected(new Set());
    setValues({});
    setLang('zh');
    setCard(null);
    setPassword('');
    setError('');
    setStep('password');
  };

  return (
    <ModalDialog open={open} onClose={onClose} label={t.title} className="business-card-dialog" initialFocus={passwordField}>
      <div className="relative site-surface">
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label={uiText.common.close}
      >
        <X className="h-5 w-5" />
      </button>

      {/* 标题区 */}
      <div className="px-6 pt-6 pb-2">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <span className="inline-flex w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-pink-500 text-white items-center justify-center">
            <Lock className="h-4 w-4" />
          </span>
          {t.title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.desc}</p>
      </div>

      <div className="px-6 pb-6">
        {step === 'password' && (
          <div className="space-y-4">
            {!CONFIGURED && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-3 text-sm text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{t.notConfigured}</span>
              </div>
            )}
            <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.passwordLabel}
            </label>
            <div className="relative">
              <input
                ref={passwordField}
                id={inputId}
                type={showPwd ? 'text' : 'password'}
                value={password}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && handleUnlock()}
                placeholder={t.passwordPlaceholder}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 pr-11 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                aria-label={showPwd ? t.hidePassword : t.showPassword}
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && <p id={errorId} role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
            <button
              type="button"
              onClick={handleUnlock}
              disabled={loading}
              className="btn-primary w-full disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t.loading}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 mr-2" />
                  {t.passwordSubmit}
                </>
              )}
            </button>
          </div>
        )}

        {step === 'select' && data && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t.selectTitle}
                </p>
                <div className="flex gap-2 text-xs">
                  <button
                    onClick={() => setSelected(new Set(selectableKeys))}
                    className="px-2 py-1 rounded bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-900/60 transition-colors"
                  >
                    {t.selectAll}
                  </button>
                  <button
                    onClick={() => setSelected(new Set())}
                    className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    {t.selectNone}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs text-slate-500 dark:text-slate-400">{t.langLabel}</span>
                <LangToggle lang={lang} onChange={setLang} />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t.selectDesc}</p>
              <div className="space-y-2">
                {selectableKeys.map((key) => {
                  const f = data.fields[key];
                  const on = selected.has(key);
                  const fieldLabel = lang === 'en' ? f.enLabel ?? f.label : f.label;
                  const fieldValue =
                    values[key]?.[lang] ?? (lang === 'en' ? f.enValue ?? f.value : f.value);
                  const multiline = fieldValue.includes('\n');
                  const inputCls = `w-full rounded-lg border px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                    on
                      ? 'border-slate-300 dark:border-slate-600'
                      : 'border-slate-200 dark:border-slate-700 opacity-50 cursor-not-allowed'
                  }`;
                  return (
                    <div
                      key={key}
                      className={`flex items-start gap-3 rounded-xl border p-3 transition-all ${
                        on
                          ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggle(key)}
                        className={`mt-0.5 shrink-0 w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          on
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-600 text-transparent hover:border-indigo-400'
                        }`}
                        aria-label={t.toggleField(fieldLabel, on)}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <div className="flex-1 min-w-0">
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                          {fieldLabel}
                        </label>
                        {multiline ? (
                          <textarea
                            aria-label={fieldLabel}
                            value={fieldValue}
                            disabled={!on}
                            onChange={(e) => updateValue(key, lang, e.target.value)}
                            rows={2}
                            className={`${inputCls} resize-y`}
                          />
                        ) : (
                          <input
                            type="text"
                            aria-label={fieldLabel}
                            value={fieldValue}
                            disabled={!on}
                            onChange={(e) => updateValue(key, lang, e.target.value)}
                            placeholder={fieldValue}
                            className={inputCls}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="text-sm" role="status">将显示 {selected.size} 项信息，请在保存前核对预览。</p>
            <button type="button" onClick={handleReset} className="site-text-link">{t.reset}</button>
            <button disabled={!selected.size} onClick={handleGenerate} className="btn-primary w-full">
              {t.generate}
            </button>
          </div>
        )}

        {step === 'preview' && card && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.previewTitle}</p>
              <LangToggle lang={lang} onChange={switchLang} />
            </div>
            {error && <p role="alert" className="text-[var(--danger)]">{error}</p>}
            <div className="card-preview mx-auto max-w-xs rounded-2xl overflow-hidden shadow-lg">
              <div dangerouslySetInnerHTML={{ __html: card.svg }} />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={handleDownload} className="btn-primary flex-1">
                <Download className="h-4 w-4 mr-2" />
                {t.download}
              </button>
              <button
                onClick={() => { setError(''); setStep('select'); }}
                className="flex-1 inline-flex items-center justify-center px-5 py-2.5 rounded-lg font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                {t.back}
              </button>
              <button
                onClick={handleReset}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label={t.reset}
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      </div>
    </ModalDialog>
  );
};
