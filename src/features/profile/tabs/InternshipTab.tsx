/** 档案「实习」Tab：实习与培训经历 */
import { uiText } from '@/data/uiText';
import { Briefcase, GraduationCap } from 'lucide-react';
import { experiences, trainingExperiences } from '@/data/profile';
import { SectionHeading, TimelineCard } from './primitives';

export const InternshipTab = () => (
  <div className="space-y-10">
    <div>
      <SectionHeading icon={Briefcase} title={uiText.profile.internship} />
      <div className="space-y-4">
        {experiences.map((exp, i) => (
          <TimelineCard key={i} item={exp} bullets />
        ))}
      </div>
    </div>
    <div>
      <SectionHeading icon={GraduationCap} title={uiText.profile.training} />
      <div className="space-y-4">
        {trainingExperiences.map((t, i) => (
          <TimelineCard key={i} item={t} accent="amber" />
        ))}
      </div>
    </div>
  </div>
);
