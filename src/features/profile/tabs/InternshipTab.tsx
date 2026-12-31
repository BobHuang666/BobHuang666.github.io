import { useSearchParams } from 'react-router-dom';
import { useTargetFocus } from '@/hooks/useTargetFocus';
/** 档案「实习」Tab：实习与培训经历 */
import { uiText } from '@/data/uiText';
import { Briefcase, GraduationCap } from 'lucide-react';
import { experiences, trainingExperiences } from '@/data/profile';
import { SectionHeading, TimelineCard } from './primitives';

export function InternshipTab() {
  const [params] = useSearchParams();
  useTargetFocus(params.has('project') ? 'intern-' + params.get('project') : null);
  return (
    <div className="space-y-10">
      <div>
        <SectionHeading icon={Briefcase} title={uiText.profile.internship} />
        <div className="intern-timeline">
          {experiences.map((exp, i) => (
            <div key={i} tabIndex={-1} id={exp.projectId && 'intern-' + exp.projectId}>
              <TimelineCard item={exp} bullets />
            </div>
          ))}
        </div>
      </div>
      <div>
        <SectionHeading icon={GraduationCap} title={uiText.profile.training} />
        <div className="intern-timeline">
          {trainingExperiences.map((t, i) => (
            <TimelineCard key={i} item={t} accent="amber" />
          ))}
        </div>
      </div>
    </div>
  );
}
