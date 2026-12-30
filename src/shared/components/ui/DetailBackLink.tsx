import { Link, useLocation, useNavigate, type To } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

/** 站内打开的详情优先退回原历史项。直达、复制链接和新标签页保留正常的列表地址。 */
export function DetailBackLink({ to, label, className = 'site-text-link reader-back' }: {
  to: To;
  label: string;
  className?: string;
}) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const year = state?.from === 'year';
  const canGoBack = year || state?.from === 'research' || state?.from === 'projects'
    || state?.from === 'blog';
  return <Link className={className} to={year ? '/year/2026' : to} onClick={event => {
    if (!canGoBack || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    navigate(-1);
  }}>
    <ChevronLeft size={16} aria-hidden="true" /> {year ? '返回年度报告' : label}
  </Link>;
}
