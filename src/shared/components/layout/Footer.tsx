/** 全站页脚：站点入口与联系信息。 */
import { CopyButton } from '@/shared/components/ui/CopyButton';
import { Link } from 'react-router-dom';
import { Github, Mail, Orbit } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { profile } from '@/data/profile';

const Footer = () => (
  <footer className="site-footer">
    <div className="site-container">
      <div className="site-footer-content">
        <div>
          <Link to="/" className="site-brand">
            <span className="brand-mark" aria-hidden="true"><Orbit size={18} /></span>
            <span translate="no">{profile.name}</span>
          </Link>
          <p className="site-footer-description">{uiText.footer.contact}</p>
          <div className="site-footer-socials">
            <a href={profile.github} aria-label="GitHub"><Github size={18} aria-hidden="true" /></a>
            <a href={`mailto:${profile.email}`} aria-label={uiText.common.contactMe}><Mail size={18} aria-hidden="true" /> {profile.email}</a>
            <CopyButton label={uiText.home.copyEmail} text={profile.email} compact />
          </div>
        </div>
        <div>
          <h2>{uiText.footer.navTitle}</h2>
          <ul>
            <li><Link to="/blog">{uiText.nav.blog}</Link></li>
            <li><Link to="/?section=projects">{uiText.nav.projects}</Link></li>
            <li><Link to="/profile">{uiText.nav.profile}</Link></li>
          </ul>
        </div>
        <div>
          <h2>{uiText.nav.more}</h2>
          <ul>
            <li><Link to="/year/2026">2026 年度报告</Link></li>
            <li><Link to="/travel">{uiText.nav.travel}</Link></li>
            <li><Link to="/fandom">{uiText.nav.fandom}</Link></li>
            <li><Link to="/friends">{uiText.nav.friends}</Link></li>
          </ul>
        </div>
      </div>
      <p className="site-footer-copyright">© {new Date().getFullYear()} {profile.name}</p>
    </div>
  </footer>
);

export default Footer;
