/** 内容页之间的关联入口。 */
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

interface Props {
  to: string;
  emoji?: string;
  icon?: LucideIcon;
  title: string;
  desc?: string;
  className?: string;
}

export const RelatedLink = ({ to, emoji, icon: Icon, title, desc, className = '' }: Props) => (
  <Link to={to} className={`site-related-link ${className}`}>
    {(Icon || emoji) && <span className="site-related-icon" aria-hidden="true">{Icon ? <Icon size={20} /> : emoji}</span>}
    <span>
      <strong>{title}</strong>
      {desc && <small>{desc}</small>}
    </span>
  </Link>
);
