/** 档案「经历」Tab：学生工作与社会实践 */
import { uiText } from '@/data/uiText';
import { Compass, Users } from 'lucide-react';
import { practiceExperiences, studentWork } from '@/data/profile';
import { SectionHeading, TimelineCard } from './primitives';

export const ExperienceTab = () => (
  <div className="space-y-10">
    <div>
      <SectionHeading icon={Users} title={uiText.profile.studentWork} />
      <div className="space-y-4">
        {studentWork.map((w, i) => (
          <TimelineCard key={i} item={w} accent="green" />
        ))}
      </div>
    </div>
    <div>
      <SectionHeading icon={Compass} title={uiText.profile.practice} />
      <div className="space-y-4">
        {practiceExperiences.map((p, i) => (
          <TimelineCard key={i} item={p} accent="amber" />
        ))}
      </div>
    </div>
  </div>
);
