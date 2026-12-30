/** 首页：编排手记、文章、项目与个人专题。 */
import { Hero } from './sections/Hero';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Orbit } from 'lucide-react';
import { ProjectsSection } from './sections/ProjectsSection';
import { BlogSection } from './sections/BlogSection';
import { AwardsSection } from './sections/AwardsSection';
import { SkillsSection } from './sections/SkillsSection';
import { ClosingSection } from './sections/ClosingSection';
import './home.css';

function HomePage() {
  return (
    <div>
      <Hero />
      <Link to="/year/2026" className="year-invitation">
        <Orbit aria-hidden="true" size={20} />
        <strong>2026 年度报告</strong>
        <span>写在页边的这一年</span>
        <ArrowUpRight aria-hidden="true" size={18} />
      </Link>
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
