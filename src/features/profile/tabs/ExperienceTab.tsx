/** 档案「经历」Tab：学生工作与社会实践 */
import { uiText } from '@/data/uiText';
import { Compass, Users } from 'lucide-react';
import { practiceExperiences, studentWork } from '@/data/profile';
import { SectionHeading, TimelineCard } from './primitives';
import { useSearchParams } from 'react-router-dom';
import { useTargetFocus } from '@/hooks/useTargetFocus';

const organizations = [...new Set(studentWork.map((item) => item.org))];

export const ExperienceTab = () => {
  const [params] = useSearchParams();
  const target = studentWork.find((item) => item.id === params.get('role'));
  useTargetFocus(target ? 'role-' + target.id : null);
  return (
    <div className="space-y-10">
      <div>
        <SectionHeading icon={Users} title={uiText.profile.studentWork} />
        <div className="space-y-4">
          {organizations.map((org) => (
            <div key={org} className="experience-org">
              <h3>{org}</h3>
              {studentWork
                .filter((item) => item.org === org)
                .map((item) => (
                  <TimelineCard key={item.role + item.time} item={{ ...item, org: '' }} accent="green" />
                ))}
            </div>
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
};
