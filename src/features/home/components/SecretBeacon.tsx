/** 主城信标：三次轻点或按暗号可打开隐藏频道。 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Radio, Sparkles, X } from 'lucide-react';
import { uiText } from '@/data/uiText';

const unlockKey = 'bh:city-beacon';
const sequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const pingsToUnlock = 3;
const copy = uiText.home.beacon;

function isUnlocked() {
  try {
    return localStorage.getItem(unlockKey) === '1';
  } catch {
    return false;
  }
}

export function SecretBeacon() {
  const [unlocked, setUnlocked] = useState(isUnlocked);
  const [pings, setPings] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  const openChannel = useCallback(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    setUnlocked(true);
    try {
      localStorage.setItem(unlockKey, '1');
    } catch {
      // 禁用浏览器存储时，本次访问仍然可以打开频道。
    }
    el.showModal();
  }, []);

  useEffect(() => {
    const recent: string[] = [];
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey ||
        (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) ||
        document.querySelector('dialog[open], [aria-modal="true"]')
      ) {
        recent.length = 0;
        return;
      }

      recent.push(event.key.length === 1 ? event.key.toLowerCase() : event.key);
      if (recent.length > sequence.length) recent.shift();
      if (recent.length === sequence.length && recent.every((key, index) => key === sequence[index])) {
        recent.length = 0;
        openChannel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openChannel]);

  function ping() {
    const next = pings + 1;
    if (unlocked || next >= pingsToUnlock) openChannel();
    else setPings(next);
  }

  const label = unlocked ? copy.open : (pings > 0 ? copy.signal(pings, pingsToUnlock) : copy.scan);

  return (
    <>
      <button
        className="map-beacon"
        type="button"
        data-unlocked={unlocked}
        aria-label={label}
        aria-controls="city-channel"
        title={label}
        onClick={ping}
      >
        <Radio size={18} aria-hidden="true" />
        <span className="beacon-meter" aria-hidden="true">
          {Array.from({ length: pingsToUnlock }, (_, index) => (
            <i key={index} data-lit={unlocked || index < pings} />
          ))}
        </span>
      </button>
      <span className="sr-only" role="status">
        {pings > 0 && !unlocked ? copy.signal(pings, pingsToUnlock) : ''}
      </span>

      <dialog className="city-channel" id="city-channel" ref={dialog} aria-labelledby="city-channel-title">
        <form method="dialog">
          <button type="submit" className="channel-close" aria-label={uiText.common.close}>
            <X size={19} aria-hidden="true" />
          </button>
        </form>
        <div className="channel-emblem" aria-hidden="true"><Sparkles size={28} /></div>
        <h2 id="city-channel-title">{copy.title}</h2>
        <p>{copy.message}</p>
        <Link to="/404" className="site-button site-button-primary" onClick={() => dialog.current?.close()}>
          {copy.play}
        </Link>
      </dialog>
    </>
  );
}
