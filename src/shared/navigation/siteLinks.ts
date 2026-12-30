import { BookOpen, Fingerprint, Heart, Home, Layers3, MapPin, Orbit, Users } from 'lucide-react';
import { uiText } from '@/data/uiText';

const { nav, related, search } = uiText;

export const primaryLinks = [
  { id: 'home', to: '/', label: nav.home, icon: Home, description: search.pageDetails.home, keywords: ['首页', 'Home'] },
  { id: 'blog', to: '/blog', label: '文章', icon: BookOpen, description: search.pageDetails.blog, keywords: [nav.blog, '游戏攻略', '博客', 'Blog'] },
  { id: 'projects', to: '/?section=projects', label: '项目', icon: Layers3, description: search.pageDetails.projects, keywords: [nav.projects, '作品', 'Projects'] },
  { id: 'profile', to: '/profile', label: '档案', icon: Fingerprint, description: search.pageDetails.profile, keywords: [nav.profile, '关于我', 'Profile'] },
] as const;

export const topicLinks = [
  { id: 'year-2026', to: '/year/2026', label: '2026 年度报告', icon: Orbit, description: '项目、实习、比赛、旅行、演出与写作', keywords: ['年终总结', '年度回顾', '2026'] },
  { id: 'travel', to: '/travel', label: nav.travel, icon: MapPin, description: related.travel.desc, keywords: ['旅行', 'Travel'] },
  { id: 'fandom', to: '/fandom', label: nav.fandom, icon: Heart, description: related.fandom.desc, keywords: ['追星', 'Fandom'] },
  { id: 'friends', to: '/friends', label: nav.friends, icon: Users, description: related.friends.desc, keywords: ['友链', 'Friends'] },
] as const;
