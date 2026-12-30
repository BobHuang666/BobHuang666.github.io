/** 全站搜索索引：由 data 层各来源派生的扁平条目，供 Fuse.js 检索 */
import { blogData } from './blog';
import { projects } from './projects';
import { uavPaper } from './papers';
import { awards, awardPath } from './awards';
import { skillGroups, hobbies } from './profile';
import type { LucideIcon } from 'lucide-react';
import { formatAwardDate } from '@/utils/awardDate';
import { primaryLinks, topicLinks } from '@/shared/navigation/siteLinks';

export type SearchResultKind = 'blog' | 'project' | 'award' | 'skill' | 'page';

export interface SearchItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  description: string;
  tags?: string[];
  icon?: LucideIcon;
  /** 跳转地址（Hash router 格式） */
  href: string;
}

export const searchPages: SearchItem[] = [...primaryLinks, ...topicLinks].map((page) => ({
  id: `page-${page.id}`,
  kind: 'page',
  title: page.label,
  description: page.description,
  tags: [...page.keywords],
  icon: page.icon,
  href: `#${page.to}`,
}));

const projectItems: SearchItem[] = projects.map((p) => ({
  id: `project-${p.id}`,
  kind: 'project',
  title: p.title,
  description: p.description,
  tags: p.tags,
  href: `#/projects/${p.id}`,
}));

const awardItems: SearchItem[] = awards.map((a) => ({
  id: `award-${a.id}`,
  kind: 'award',
  title: a.title,
  description: `${a.organization} · ${formatAwardDate(a.year, a.month, a.day)} · ${a.level}`,
  tags: [a.level, a.year],
  href: '#' + awardPath(a.id),
}));

const skillItems: SearchItem[] = [...skillGroups, ...hobbies].flatMap((cat) =>
  cat.skills.map((s) => ({
    id: `skill-${cat.name}-${s}`,
    kind: 'skill' as const,
    title: s,
    description: cat.name,
    href: '#/profile?skill=' + encodeURIComponent(s),
  })),
);

const blogItems: SearchItem[] = blogData.map((b) => ({
  id: `blog-${b.id}`,
  kind: 'blog',
  title: b.title,
  description: b.excerpt,
  tags: b.tags,
  href: `#/blog/${b.id}`,
}));

export const searchCorpus: SearchItem[] = [
  ...searchPages,
  {
    id: 'paper-' + uavPaper.id,
    kind: 'page',
    title: uavPaper.title,
    description: uavPaper.venue + ' · ' + uavPaper.status,
    tags: [...uavPaper.keywords, uavPaper.englishTitle],
    href: '#' + uavPaper.path,
  },
  ...projectItems,
  ...blogItems,
  ...awardItems,
  ...skillItems,
];
