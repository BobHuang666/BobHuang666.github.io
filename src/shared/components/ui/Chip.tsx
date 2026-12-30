/** 通用筛选/标签胶囊 */
import type { ReactNode } from 'react';

export type ChipTone = 'indigo' | 'rose';

interface Props {
  active?: boolean;
  disabled?: boolean;
  tone?: ChipTone;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}

export const Chip = ({ active = false, disabled = false, tone = 'indigo', onClick, className = '', children }: Props) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-pressed={onClick ? active : undefined}
    data-tone={tone}
    className={'filter-chip ' + className}
  >
    {children}
  </button>
);
