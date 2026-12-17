/** 首页：编排手记、文章、项目与个人专题。 */
import { Hero } from './sections/Hero';
import { AnnouncementBar } from './sections/AnnouncementBar';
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
      <div className="site-container home-feed">
        <BlogSection />
        <AnnouncementBar />
      </div>
      <ProjectsSection />
      <AwardsSection />
      <SkillsSection />
      <ClosingSection />
    </div>
  );
}

export default HomePage;
