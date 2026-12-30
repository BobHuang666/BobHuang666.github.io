/** 档案「基本信息」Tab：教育背景、技术栈、证书、兴趣 */
import { uiText } from '@/data/uiText';
import { Link, useSearchParams } from 'react-router-dom';
import { useTargetFocus } from '@/hooks/useTargetFocus';
import { projects } from '@/data/projects';
import { Code2, GraduationCap, Heart, Award } from 'lucide-react';
import { profile, skillGroups, hobbies } from '@/data/profile';
import type { SkillCategory } from '@/types';
import { SectionHeading } from './primitives';

function PillCloud({ groups }: { groups: SkillCategory[] }) {
  const [params] = useSearchParams();
  return (
    <div className="flex flex-wrap gap-2">
      {groups.flatMap((group) =>
        group.skills.map((skill) => (
          <span
            key={skill}
            id={'skill-' + skill}
            tabIndex={-1}
            className="skill-label"
            data-highlight={params.get('skill') === skill}
          >
            {skill}
          </span>
        )),
      )}
    </div>
  );
}

export function BasicInfoTab() {
  const [params] = useSearchParams();
  const skill = params.get('skill');
  useTargetFocus(skill ? 'skill-' + skill : null);
  const today = new Date();
  const month = today.getFullYear() + '.' + String(today.getMonth() + 1).padStart(2, '0');
  const related = projects.filter((p) => skill && p.tags.some((tag) => tag.startsWith(skill)));
  return (
    <div className="space-y-8">
      <div>
        <SectionHeading icon={GraduationCap} title={uiText.profile.education} />
        <div className="education-grid">
          {profile.education.map((edu) => (
            <div className="education-row" key={edu.period}>
              <div>
                <h3>{edu.school}</h3>
                <p>
                  {edu.major} · {edu.degree}
                </p>
              </div>
              <span>
                {edu.period.slice(0, 7) > month && '计划入学 · '}
                {edu.period}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div id="skill-all" tabIndex={-1}>
        <SectionHeading icon={Code2} title={uiText.profile.stack} />
        <div className="skill-catalog">
          {skillGroups.map((group) => (
            <section key={group.name}>
              <h3>{group.name}</h3>
              <PillCloud groups={[group]} />
            </section>
          ))}
        </div>
        {related.map((p) => (
          <Link className="site-text-link block mt-3" key={p.id} to={'/projects/' + p.id}>
            查看用到 {skill} 的项目 · {p.shortTitle} →
          </Link>
        ))}
      </div>

      <div>
        <SectionHeading icon={Award} title={uiText.profile.skills} />
        <div className="space-y-3 credentials">
          {profile.certificates.map((c, i) => (
            <div
              key={i}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3"
            >
              <span className="font-medium text-slate-900 dark:text-slate-100">{c.name}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{c.date}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{c.issuer}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <SectionHeading icon={Heart} title={uiText.profile.interests} />
        <PillCloud groups={hobbies} />
      </div>
    </div>
  );
}
