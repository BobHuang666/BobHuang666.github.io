/** 键盘可关闭的图片放大弹窗。 */
import { X } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { ModalDialog } from './ModalDialog';

interface LightboxProps {
  src: string;
  alt: string;
  open: boolean;
  onClose: () => void;
}

const Lightbox = ({ src, alt, open, onClose }: LightboxProps) => (
  <ModalDialog open={open} onClose={onClose} label={uiText.common.zoomImage(alt)} className="image-dialog">
    <div className="relative">
      {open && <img src={src} alt={alt} className="block max-h-[calc(100dvh-2rem)] max-w-full object-contain rounded-xl" />}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-black/70 text-white hover:bg-black/90 transition-colors"
        aria-label={uiText.common.closeImage}
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  </ModalDialog>
);

export default Lightbox;
