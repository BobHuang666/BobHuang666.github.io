import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { awards, awardPath } from '@/data/awards';
import { formatAwardDate } from '@/utils/awardDate';
import { SectionShell } from '@/shared/components/layout/SectionShell';

const selected = ['icpc-nanjing-2026', 'jingshi-cup-2025', 'igem-2024'];

export function AwardsSection() {
  return <SectionShell id="awards" title="成就簿">
    {selected.map(id => {
      const award = awards.find(item => item.id === id);
      return award && <Link key={id} to={awardPath(id)} className="story-line">
        <time>{formatAwardDate(award.year, award.month, award.day)}</time>
        <h3>{award.title}</h3><span>{award.level} <ArrowUpRight size={16} /></span>
      </Link>;
    })}
    <Link to="/profile?tab=awards" className="site-text-link inline-flex items-center min-h-11 mt-3">全部 {awards.length} 项荣誉 →</Link>
  </SectionShell>;
}
