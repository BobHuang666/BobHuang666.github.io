/** 任务中心：访客切换任务，查看项目截图、成果与详情。 */
import { Link, useSearchParams } from 'react-router-dom';
import { ProjectMark } from '@/shared/components/ui/ProjectMark';
import { uiText } from '@/data/uiText';
import { projects } from '@/data/projects';
import { ProjectCover } from '@/features/projects/ProjectCover';
import { SectionShell } from '@/shared/components/layout/SectionShell';

export const ProjectsSection = () => {
  const [params, setParams] = useSearchParams();
  const id = params.get('project');
  const active = projects.find((project) => project.id === id) ?? projects[0];
  if (!active) return null;

  return (
    <SectionShell id="projects" title={uiText.home.projectsTitle} subtitle={uiText.home.projectsSub}>
      <div className="mission-board">
        <div className="mission-picker" role="group" aria-label={uiText.home.selectProject}>
          {projects.map((project) => (
            <button
              type="button"
              key={project.id}
              className="mission-option"
              data-project={project.id}
              aria-pressed={active.id === project.id}
              aria-controls="mission-preview"
              onClick={() => {
                if (active.id === project.id) return;
                const next = new URLSearchParams(params);
                next.set('section', 'projects');
                next.set('project', project.id);
                setParams(next, { replace: true });
              }}
            >
              <ProjectMark id={project.id} />
              <span>
                <strong>
                  <span className="mission-full-title">{project.title}</span>
                  <span className="mission-short-title">{project.shortTitle ?? project.title}</span>
                </strong>
                <small>{project.highlight ?? project.subtitle}</small>
              </span>
            </button>
          ))}
        </div>
        <article className="project-preview mission-preview" data-project={active.id} id="mission-preview">
          <Link state={{from: 'projects'}} to={`/projects/${active.id}`} className="project-image-link" aria-label={active.title}>
            <div className="mission-visual" key={active.id} data-transition={id !== null}>
              <ProjectCover project={active} />
            </div>
          </Link>
          <div className="project-preview-content">
            <div className="mission-heading">
              <h3 aria-live="polite">{active.titleParts[0]}<wbr />{active.titleParts[1]}</h3>
              {active.highlight && <span className="mission-highlight">{active.highlight}</span>}
            </div>
            <p className="mission-role">{active.role} · {active.timeline}</p>
            <p>{active.contribution}</p>
            <ul className="project-tags">
              {active.tags.map((tag) => <li key={tag} className="tag-chip">{tag}</li>)}
            </ul>
            <div className="mission-actions">
              <Link state={{from: 'projects'}} to={`/projects/${active.id}`} className="site-button site-button-primary">{uiText.common.detail}</Link>
              {active.link && (
                active.link.startsWith('http')
                  ? <a href={active.link} target="_blank" rel="noopener noreferrer" className="site-button site-button-outline">{uiText.common.demo}</a>
                  : <Link to={active.link} className="site-button site-button-outline">{uiText.common.demo}</Link>
              )}
            </div>
          </div>
        </article>
      </div>
    </SectionShell>
  );
};
