/** 首页：编排手记、文章、项目与个人专题。 */
import { Hero } from './sections/Hero';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Orbit } from 'lucide-react';
import { ProjectsSection } from './sections/ProjectsSection';
import { BlogSection } from './sections/BlogSection';
import { AnnouncementBar } from './sections/AnnouncementBar';
import { AwardsSection } from './sections/AwardsSection';
import { SkillsSection } from './sections/SkillsSection';
import { ClosingSection } from './sections/ClosingSection';
import './home.css';

function localSky() {
  const hour = new Date().getHours();
  if (hour < 5 || hour >= 20) return 'night';
  if (hour < 9) return 'dawn';
  return hour < 17 ? 'day' : 'dusk';
}

function HomePage() {
  const [sky, setSky] = useState(localSky);
  useEffect(() => {
    const refresh = () => setSky(localSky());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return (
    <div data-sky={sky}>
      <Hero />
      <Link to="/year/2026" className="year-invitation">
        <Orbit aria-hidden="true" size={20} />
        <strong>2026 年度报告</strong>
        <span>写在页边的这一年</span>
        <ArrowUpRight aria-hidden="true" size={18} />
      </Link>
      <AnnouncementBar />
      <div className="site-container home-feed">
        <BlogSection />
      </div>
      <ProjectsSection />
      <AwardsSection />
      <SkillsSection />
      <ClosingSection />
    </div>
  );
}

export default HomePage;
