/** 项目详情：项目封面、信息、目录与正文。 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Code2, Globe, Database, Shield, Zap, Users, Calendar, ChevronDown, ChevronLeft, ExternalLink, Github,
  type LucideIcon,
} from 'lucide-react';
import { getProjectDetail } from '@/data/projects';
import { uiText } from '@/data/uiText';
import { gradient } from '@/utils/gradients';
import { scrollToId } from '@/utils/scroll';
import { SmartImage } from '@/shared/components/ui/SmartImage';
import { usePageMeta } from '@/hooks/usePageMeta';

const SECTIONS = [
  { id: 'overview', title: uiText.project.sections.overview, icon: Globe },
  { id: 'features', title: uiText.project.sections.features, icon: Code2 },
  { id: 'techStack', title: uiText.project.sections.techStack, icon: Database },
  { id: 'challenges', title: uiText.project.sections.challenges, icon: Shield },
  { id: 'solutions', title: uiText.project.sections.solutions, icon: Zap },
  { id: 'results', title: uiText.project.sections.results, icon: Users },
  { id: 'lessons', title: uiText.project.sections.lessons, icon: Calendar },
] as const;

const TECH_COLUMNS = [
  { title: '前端', icon: Globe, key: 'frontend' },
  { title: '后端', icon: Database, key: 'backend' },
  { title: '数据库', icon: Shield, key: 'database' },
  { title: '工具', icon: Zap, key: 'tools' },
] as const;

const projectIndex = '/?section=projects';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const projectData = getProjectDetail(id);
  const [activeSection, setActiveSection] = useState<(typeof SECTIONS)[number]['id']>('overview');

  usePageMeta(projectData?.title ?? uiText.project.missing, projectData?.description);

  useEffect(() => {
    const update = () => {
      let current: typeof activeSection = 'overview';
      for (const section of SECTIONS) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 135) current = section.id;
      }
      setActiveSection(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [id]);

  if (!projectData) {
    return (
      <div className="site-container site-page article-missing">
        <h1 className="page-title">{uiText.project.missing}</h1>
        <p>{uiText.project.missingDescription}</p>
        <Link to={projectIndex} className="site-button site-button-primary">{uiText.project.backToProjects}</Link>
      </div>
    );
  }

  const { content } = projectData;
  const sectionLinks = (
    <ul>
      {SECTIONS.map(({ id, title }) => (
        <li key={id}>
          <button
            type="button"
            aria-current={activeSection === id ? 'location' : undefined}
            onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
              const heading = document.getElementById(id)?.querySelector('h2');
              if (heading) {
                heading.tabIndex = -1;
                heading.focus({ preventScroll: true });
              }
              scrollToId(id);
            }}
          >
            {title}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="site-container site-page">
      <header className="site-page-intro">
        <Link to={`${projectIndex}&project=${encodeURIComponent(projectData.id)}`} className="site-text-link reader-back">
          <ChevronLeft size={16} aria-hidden="true" /> {uiText.project.backToProjects}
        </Link>
        <h1 className="page-title">{projectData.title}</h1>
        {projectData.subtitle && <p className="shell-subtitle">{projectData.subtitle}</p>}
        <p className="mt-3 max-w-3xl leading-relaxed">{projectData.description}</p>
        <div className="reader-meta">
          {projectData.timeline && <span>{projectData.timeline}</span>}
          {projectData.role && <span>{projectData.role}</span>}
        </div>
        <ul className="project-tags">
          {projectData.tags.map((tag) => <li key={tag} className="tag-chip">{tag}</li>)}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          {projectData.link && (
            <a href={projectData.link} target="_blank" rel="noopener noreferrer" className="site-button site-button-outline gap-2">
              <ExternalLink size={16} aria-hidden="true" /> {uiText.common.demo}
            </a>
          )}
          {projectData.github && (
            <a href={projectData.github} target="_blank" rel="noopener noreferrer" className="site-button site-button-outline gap-2">
              <Github size={16} aria-hidden="true" /> {uiText.project.source}
            </a>
          )}
        </div>
      </header>

      <div className="project-cover">
        <SmartImage
          src={projectData.image}
          alt={projectData.title}
          fallbackTitle={projectData.title}
          fallbackGradient={gradient(projectData.imageTone)}
          zoomable loading="eager" width={1120} height={560}
          className="project-cover-image"
        />
      </div>

      <div className="project-layout">
        <aside>
          <nav className="project-outline project-outline-desktop" aria-label={uiText.project.contents}>
            <p>{uiText.project.contents}</p>
            {sectionLinks}
          </nav>
          <details className="reader-toc-mobile project-outline-mobile">
            <summary>{uiText.project.contents}<ChevronDown size={16} aria-hidden="true" /></summary>
            <nav className="project-outline" aria-label={uiText.project.contents}>{sectionLinks}</nav>
          </details>
        </aside>

        <div className="min-w-0">
          {SECTIONS.map(({ id, title, icon }) => (
            <SectionCard key={id} id={id} icon={icon} title={title}>
              {id === 'overview' ? (
                <p className="whitespace-pre-line leading-relaxed">{content.overview}</p>
              ) : id === 'techStack' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {TECH_COLUMNS.map(({ title, icon: Icon, key }) => (
                    <div key={key}>
                      <h3 className="flex items-center gap-2 font-semibold mb-2"><Icon size={16} aria-hidden="true" /> {title}</h3>
                      <ul className="space-y-1.5">
                        {content.techStack[key].map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="space-y-2 list-disc pl-5 leading-relaxed">
                  {content[id].map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </SectionCard>
          ))}
        </div>
      </div>
    </div>
  );
};

const SectionCard = ({ id, icon: Icon, title, children }: {
  id: string;
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) => (
  <section id={id} className="project-section">
    <h2><Icon size={20} aria-hidden="true" /> {title}</h2>
    {children}
  </section>
);

export default ProjectDetail;
