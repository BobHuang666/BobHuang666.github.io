/** 原生弹窗壳：隔离背景交互、处理关闭，并让浏览器恢复打开前的焦点。 */
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  initialFocus?: RefObject<HTMLElement>;
  children: ReactNode;
}

export function ModalDialog({ open, onClose, label, className, initialFocus, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    initialFocus?.current?.focus({ preventScroll: true });
    return () => { if (dialog.open) dialog.close(); };
  }, [open, initialFocus]);

  return (
    <dialog
      ref={dialogRef}
      className={`site-modal ${className ?? ''}`}
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
