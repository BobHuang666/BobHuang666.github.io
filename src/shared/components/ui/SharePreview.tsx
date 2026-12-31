import { useState } from 'react';
import { Share2, X } from 'lucide-react';
import { sharePath, type ShareKind } from '@/utils/share';
import { ModalDialog } from './ModalDialog';
import { CopyButton } from './CopyButton';

/** 预览构建时生成的封面，复制可被分享平台直接抓取的独立链接。 */
export function SharePreview({ kind, id, title }: { kind: ShareKind; id: string; title: string }) {
  const [open, setOpen] = useState(false);
  const path = sharePath(kind, id);
  const url = new URL(path, window.location.origin).href;
  return (
    <>
      <button type="button" className="share-trigger" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Share2 size={16} aria-hidden="true" />分享
      </button>
      <ModalDialog open={open} label="分享预览" className="share-dialog" onClose={() => setOpen(false)}>
        {open && (
          <div className="share-card">
            <div>
              <strong>分享预览</strong>
              <button type="button" aria-label="关闭分享预览" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <img src={path + 'cover.jpg'} alt={title} width="1200" height="630" />
            <div>
              <span>{window.location.host}</span>
              <CopyButton text={url} label="复制分享链接" />
            </div>
          </div>
        )}
      </ModalDialog>
    </>
  );
}
