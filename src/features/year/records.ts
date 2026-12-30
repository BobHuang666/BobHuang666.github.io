import { awards } from '@/data/awards';
import { blogMeta } from '@/data/blog';
import { checkIns, concerts } from '@/data/fandom';
import { experiences, studentWork, practiceExperiences, trainingExperiences, profile, research, works } from '@/data/profile';
import { projects } from '@/data/projects';
import { uavPaper } from '@/data/papers';
import { travelTrips, travelPlaces, worldPlaces } from '@/data/travel';
import { compareAwardDateDesc } from '@/utils/awardDate';
import type { Experience } from '@/types';

const year = '2026';
export const honors = awards.filter(a => a.year === year).sort(compareAwardDateDesc);
export const shows = concerts.filter(c => c.date.startsWith(year + '-')).sort((a, b) => a.date.localeCompare(b.date));
export const visits = checkIns.filter(c => c.date.startsWith(year + '-')).sort((a, b) => a.date.localeCompare(b.date));
const posts = blogMeta.filter(p => p.publishDate.startsWith(year + '-'));
export const writing = posts.filter(p => !p.tags.includes('公告'));
export const announcements = posts.filter(p => p.tags.includes('公告'));

function months(period: string) {
  const [from, to] = period.match(/\d{4}\.\d{2}/g) ?? [];
  const end = to ?? (period.includes('至今') ? year + '.12' : from);
  if (!from || from > year + '.12' || end < year + '.01') return null;
  const startMonth = from.startsWith(year) ? Number(from.slice(5)) : 1;
  const endMonth = end.startsWith(year) ? Number(end.slice(5)) : 12;
  return { startMonth, endMonth };
}

export const education = profile.education.find(e => months(e.period));
export const builds = projects.filter(p => months(p.timeline ?? ''));
export const studies = research.filter(r => months(r.period));
export const papers = [uavPaper].filter(p => p.month.startsWith(year + '.'));
export const publications = works.flatMap(work => {
  const date = work.meta.find(m => ['获得时间', '申请日'].includes(m.label))?.value;
  return date?.startsWith(year + '.') ? [{ ...work, date }] : [];
});
const cities = new Map([...travelPlaces, ...worldPlaces].map(p => [p.id, p.region || p.name.replace(/市$/, '')]));
const dayNumber = (date: string) => Date.parse(date.replaceAll('.', '-') + 'T00:00:00Z') / 86400000;
const awayDays = new Set<number>();

export const trips = travelTrips
  .filter(t => t.dateRange[0].startsWith(year + '.'))
  .sort((a, b) => b.dateRange[0].localeCompare(a.dateRange[0]))
  .map(t => {
    const [start, end] = t.dateRange.map(dayNumber);
    for (let d = start; d <= Math.min(end, dayNumber(year + '.12.31')); d++) awayDays.add(d);
    const stops = t.legs.flatMap((leg, i) => [
      ...(t.legs[i - 1]?.to === leg.from ? [] : [cities.get(leg.from)]),
      cities.get(leg.to),
    ]);
    return { ...t, stops, days: end - start + 1 };
  });
export const travelDays = awayDays.size;

// 跨年任职按相交月份展示。只取已有的机构、角色和时间，保留原始经历描述。
function periods(items: Experience[], tab: string) {
  return items.flatMap(item => {
    const range = months(item.time);
    if (!range) return [];
    const href = '/profile?tab=' + tab + (item.id ? '&role=' + item.id : '');
    return [{ ...item, ...range, href }];
  });
}
export const roles = [
  ...periods(studentWork, 'experience'),
  ...periods(experiences, 'internship'),
  ...periods(trainingExperiences, 'internship'),
  ...periods(practiceExperiences, 'experience'),
].sort((a, b) => a.startMonth - b.startMonth || a.endMonth - b.endMonth);

// 各行只标记发生过的月份，不把持续时间和事件数量相加。
const monthOf = (date: string) => Number(date.slice(5, 7));
function span(range: ReturnType<typeof months>) {
  if (!range) return [];
  return Array.from({ length: range.endMonth - range.startMonth + 1 }, (_, i) => range.startMonth + i);
}
export const tracks = [
  { label: '行程', active: trips.flatMap(t => span(months(t.dateRange.join(' - ')))) },
  { label: '获奖', active: honors.map(h => Number(h.month)) },
  { label: '经历', active: roles.flatMap(span) },
  { label: '项目', active: [...builds.flatMap(p => span(months(p.timeline ?? ''))),
    ...studies.flatMap(r => span(months(r.period))), ...publications.map(p => monthOf(p.date)),
    ...papers.map(p => monthOf(p.month))] },
  { label: '追星', active: [...shows, ...visits].map(e => monthOf(e.date)) },
  { label: '写作', active: writing.map(p => monthOf(p.publishDate)) },
];
