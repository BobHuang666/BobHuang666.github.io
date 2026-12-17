/** 共享区块外壳：固定内容宽度、标题层级和段落间距。 */
interface SectionShellProps {
  id?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const SectionShell = ({ id, title, subtitle, children }: SectionShellProps) => (
  <section id={id} className="site-container site-section">
    <header>
      <h2 className="shell-title">{title}</h2>
      {subtitle && <p className="shell-subtitle">{subtitle}</p>}
    </header>
    {children}
  </section>
);
