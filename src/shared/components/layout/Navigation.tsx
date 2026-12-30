/** 全站导航：主入口、专题下拉与移动菜单。 */
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Menu, Orbit, X } from 'lucide-react';
import { uiText } from '@/data/uiText';
import { profile } from '@/data/profile';
import { scrollToId } from '@/utils/scroll';
import { ThemeToggle } from '@/shared/components/controls/ThemeToggle';
import { primaryLinks, topicLinks } from '@/shared/navigation/siteLinks';

const Navigation = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const atProjects = location.pathname === '/' && new URLSearchParams(location.search).get('section') === 'projects';
  const [inHero, setInHero] = useState(true);
  const [projectsVisible, setProjectsVisible] = useState(false);
  useEffect(() => {
    if (location.pathname !== '/') return;
    const projects = document.getElementById('projects');
    if (!projects) return;
    const observer = new IntersectionObserver(([entry]) => setProjectsVisible(entry.isIntersecting), {
      rootMargin: '-90px 0px -110px 0px',
    });
    observer.observe(projects);
    const hero = document.querySelector('.home-district');
    const scene = new IntersectionObserver(([entry]) => setInHero(entry.isIntersecting), { rootMargin: '-66px 0px 0px' });
    if (hero) scene.observe(hero);
    return () => { observer.disconnect(); scene.disconnect(); };
  }, [location.pathname]);

  const projectsActive = (location.pathname === '/' && projectsVisible) || location.pathname.startsWith('/projects/');
  const moreActive = topicLinks.some(({ to }) => location.pathname === to);

  useEffect(() => {
    if (mobileOpen) navRef.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen && !moreOpen) return;
    const dismissOutside = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (target instanceof Element && target.closest('dialog[open]')) return;
      if (mobileOpen && !navRef.current?.contains(target) && !mobileButton.current?.contains(target)) {
        setMobileOpen(false);
      }
      if (moreOpen && !moreButton.current?.parentElement?.contains(target)) setMoreOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      event.preventDefault();
      if (moreOpen) {
        setMoreOpen(false);
        moreButton.current?.focus();
      } else {
        setMobileOpen(false);
        mobileButton.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, moreOpen]);

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 55rem)');
    const reset = () => {
      setMobileOpen(false);
      setMoreOpen(false);
    };
    narrow.addEventListener('change', reset);
    return () => narrow.removeEventListener('change', reset);
  }, []);

  const handleLink = (event: MouseEvent<HTMLAnchorElement>, projectsLink = false) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    setMobileOpen(false);
    setMoreOpen(false);
    if (projectsLink && atProjects) {
      event.preventDefault();
      scrollToId('projects');
    }
    if (mobileOpen || moreOpen) {
      requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }));
    }
  };

  return (
    <header className="site-header" data-scene={location.pathname === '/' && inHero ? 'home' : undefined}>
      <div className="site-container site-header-inner">
        <Link to="/" className="site-brand" aria-label={profile.name}>
          <span className="brand-mark" aria-hidden="true"><Orbit size={18} /></span>
          <span translate="no">{profile.name}</span>
        </Link>

        <nav ref={navRef} id="site-navigation" aria-label={uiText.nav.label} className="site-nav" data-open={mobileOpen}>
          <div className="site-nav-primary">
            {primaryLinks.map(({ id, to, label, icon: Icon }) => {
              const labelContent = <><Icon aria-hidden="true" size={17} />{label}</>;
              return id === 'projects' ? (
                <Link key={id} to={to} className="site-nav-link" aria-current={projectsActive ? 'location' : undefined} onClick={(event) => handleLink(event, true)}>
                  {labelContent}
                </Link>
              ) : (
                <NavLink key={id} to={to} className="site-nav-link" end={id === 'home'} aria-current={id === 'home' && projectsActive ? false : 'page'}
                  data-active={id === 'profile' && location.pathname.startsWith('/research/')}
                  onClick={handleLink}>
                  {labelContent}
                </NavLink>
              );
            })}
          </div>
          <div className="site-nav-more">
            <button
              ref={moreButton}
              type="button"
              className="site-nav-link site-topic-toggle"
              data-active={moreActive}
              aria-expanded={moreOpen}
              aria-controls="site-topics"
              onClick={() => setMoreOpen((open) => !open)}
            >
              {uiText.nav.more}
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            <p className="site-topic-label-mobile">{uiText.nav.more}</p>
            <div id="site-topics" className="site-topic-links" data-open={moreOpen}>
              {topicLinks.map(({ id, to, label, description, icon: Icon }) => (
                <NavLink to={to} key={id} onClick={handleLink}>
                  <Icon className="site-topic-icon" size={17} aria-hidden="true" />
                  <span>{label}<small>{description}</small></span>
                  <ArrowUpRight className="site-topic-arrow" size={14} aria-hidden="true" />
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        <div className="site-tools">
          {children}
          <ThemeToggle />
          <button
            ref={mobileButton}
            type="button"
            className="site-menu-button"
            aria-label={mobileOpen ? uiText.nav.closeMenu : uiText.nav.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="site-navigation"
            onClick={() => { setMobileOpen(!mobileOpen); setMoreOpen(false); }}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navigation;
