import { DetailBackLink } from '@/shared/components/ui/DetailBackLink';
import { ProjectMark } from '@/shared/components/ui/ProjectMark';
import { awards, awardPath } from '@/data/awards';
import { experiences } from '@/data/profile';
/** 项目详情：项目封面、信息、目录与正文。 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Code2,
  Globe,
  Database,
  Shield,
  Zap,
  Users,
  Calendar,
  ChevronDown,
  ExternalLink,
  Github,
  type LucideIcon,
} from 'lucide-react';
import { getProjectDetail } from '@/data/projects';
import { uiText } from '@/data/uiText';
import { gradient } from '@/utils/gradients';
import { jumpToHeading } from '@/utils/scroll';
import { SmartImage } from '@/shared/components/ui/SmartImage';
import { usePageMeta } from '@/hooks/usePageMeta';

const SECTIONS = [
  { id: 'challenges', title: uiText.project.sections.challenges, icon: Zap },
  { id: 'overview', title: '项目背景', icon: Globe },
  { id: 'features', title: uiText.project.sections.features, icon: Code2 },
  { id: 'techStack', title: uiText.project.sections.techStack, icon: Database },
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
  const [activeSection, setActiveSection] = useState<(typeof SECTIONS)[number]['id']>('challenges');

  usePageMeta(projectData?.title ?? uiText.project.missing, projectData?.description);

  useEffect(() => {
    const update = () => {
      let current: typeof activeSection = 'challenges';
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
        <Link to={projectIndex} className="site-button site-button-primary">
          {uiText.project.backToProjects}
        </Link>
      </div>
    );
  }

  const { content } = projectData;
  const award = awards.find((a) => a.projectId === id);
  const experience = experiences.find((exp) => exp.projectId === id);
  const sectionLinks = (
    <ul>
      {SECTIONS.map(({ id, title }) => (
        <li key={id}>
          <button
            type="button"
            aria-current={activeSection === id ? 'location' : undefined}
            onClick={(event) => jumpToHeading(event.currentTarget, id)}
          >
            {title}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="site-container site-page case-study" data-project={projectData.id}>
      <DetailBackLink to={`${projectIndex}&project=${encodeURIComponent(projectData.id)}`} label={uiText.project.backToProjects} />
      <div className="case-header">
        <header>
          <div className="case-kicker">
            <ProjectMark id={projectData.id} />
            <p>
              {projectData.role} · {projectData.timeline}
            </p>
          </div>
          <h1 className="page-title">{projectData.title}</h1>
          <p className="case-intro">{projectData.contribution}</p>
          <strong className="case-result">{projectData.highlight}</strong>
          <div className="flex flex-wrap items-center gap-3">
            {projectData.link && (
              <a
                href={projectData.link}
                target="_blank"
                rel="noopener noreferrer"
                className="site-button site-button-primary gap-2"
              >
                <ExternalLink size={16} aria-hidden="true" /> {uiText.common.demo}
              </a>
            )}
            {projectData.github && (
              <a
                href={projectData.github}
                target="_blank"
                rel="noopener noreferrer"
                className="site-button site-button-outline gap-2"
              >
                <Github size={16} aria-hidden="true" /> {uiText.project.source}
              </a>
            )}
          </div>
          {award && (
            <Link className="site-text-link inline-block mt-4" to={awardPath(award.id)}>
              相关获奖记录 →
            </Link>
          )}
          {experience && (
            <Link className="site-text-link inline-block mt-4" to="/profile?tab=internship&project=aicv-resume">
              AiCV 实习经历 →
            </Link>
          )}
        </header>

        <div className="project-cover">
          <SmartImage
            src={projectData.image}
            alt={projectData.title}
            fallbackTitle={projectData.title}
            fallbackGradient={gradient(projectData.imageTone)}
            zoomable
            loading="eager"
            width={1280}
            height={projectData.id === 'aicv-resume' ? 1280 : 613}
            className="project-cover-image"
          />
        </div>
      </div>
      <div className="project-layout">
        <aside>
          <nav className="project-outline project-outline-desktop" aria-label={uiText.project.contents}>
            <p>{uiText.project.contents}</p>
            {sectionLinks}
          </nav>
          <details className="reader-toc-mobile project-outline-mobile">
            <summary>
              {uiText.project.contents}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <nav className="project-outline" aria-label={uiText.project.contents}>
              {sectionLinks}
            </nav>
          </details>
        </aside>

        <div className="min-w-0">
          {SECTIONS.map(({ id, title, icon }) => (
            <SectionCard key={id} id={id} icon={icon} title={title}>
              {id === 'challenges' ? (
                <ol className="decision-list">
                  {content.challenges.map((issue, i) => (
                    <li key={issue}>
                      <h3>{issue}</h3>
                      <p>{content.solutions[i]}</p>
                    </li>
                  ))}
                </ol>
              ) : id === 'overview' ? (
                <p className="whitespace-pre-line leading-relaxed">{content.overview}</p>
              ) : id === 'techStack' ? (
                <div className="case-tools">
                  {TECH_COLUMNS.map(({ title, icon: Icon, key }) => (
                    <div key={key}>
                      <h3 className="flex items-center gap-2 font-semibold mb-2">
                        <Icon size={16} aria-hidden="true" /> {title}
                      </h3>
                      <ul className="space-y-1.5">
                        {content.techStack[key].map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="case-points">
                  {content[id].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </SectionCard>
          ))}
        </div>
      </div>
    </div>
  );
};

const SectionCard = ({
  id,
  icon: Icon,
  title,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) => (
  <section id={id} className="project-section">
    <h2>
      <Icon size={20} aria-hidden="true" /> {title}
    </h2>
    {children}
  </section>
);

export default ProjectDetail;
