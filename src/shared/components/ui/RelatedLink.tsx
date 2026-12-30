/** 内容页之间的关联入口。 */
import { Link } from 'react-router-dom';
import { BookOpen, Home, Users, type LucideIcon } from 'lucide-react';

interface Props {
  to: string;
  icon?: LucideIcon;
  title: string;
  desc?: string;
  className?: string;
}

export const RelatedLink = ({
  to,
  icon: Icon = to === '/' ? Home : to === '/friends' ? Users : BookOpen,
  title,
  desc,
  className = '',
}: Props) => (
  <Link to={to} className={`site-related-link ${className}`}>
    <span className="site-related-icon" aria-hidden="true">
      <Icon size={20} />
    </span>
    <span>
      <strong>{title}</strong>
      {desc && <small>{desc}</small>}
    </span>
  </Link>
);
