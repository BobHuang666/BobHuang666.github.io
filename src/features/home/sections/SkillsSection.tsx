import { ProjectMark } from '@/shared/components/ui/ProjectMark';
import { Link } from 'react-router-dom';
import { uiText } from '@/data/uiText';
import { projects } from '@/data/projects';
import { SectionShell } from '@/shared/components/layout/SectionShell';

export function SkillsSection() {
  return (
    <SectionShell id="skills" title={uiText.home.skillsTitle} subtitle={uiText.home.skillsSub}
      action={{ to: '/profile?skill=all', label: '常用技术清单' }}>
      <div className="skill-stories">
        {projects.map((p) => (
          <Link key={p.id} data-project={p.id} to={'/projects/' + p.id}>
            <ProjectMark id={p.id} />
            <strong>{p.shortTitle ?? p.title}</strong>
            <ul>
              {p.tags.slice(0, 4).map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </Link>
        ))}
      </div>
    </SectionShell>
  );
}
