import { Link } from 'react-router-dom';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: { to: string; label: string };
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <header className="section-heading">
      <div className="split-heading">
        <h2 className="shell-title">{title}</h2>
        {action && <Link to={action.to} className="site-text-link">{action.label} →</Link>}
      </div>
      {subtitle && <p className="shell-subtitle">{subtitle}</p>}
    </header>
  );
}

interface SectionShellProps extends SectionHeaderProps {
  id?: string;
  children: React.ReactNode;
}

export const SectionShell = ({ id, children, ...heading }: SectionShellProps) => (
  <section id={id} className="site-container site-section">
    <SectionHeader {...heading} />
    {children}
  </section>
);
