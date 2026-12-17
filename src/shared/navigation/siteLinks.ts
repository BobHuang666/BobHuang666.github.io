import { BookOpen, Fingerprint, Heart, Home, Layers3, MapPin, Users } from 'lucide-react';
import { uiText } from '@/data/uiText';

const { nav, related, search } = uiText;

export const primaryLinks = [
  { id: 'home', to: '/', label: nav.home, icon: Home, description: search.pageDetails.home, keywords: ['首页', 'Home'] },
  { id: 'blog', to: '/blog', label: nav.blog, icon: BookOpen, description: search.pageDetails.blog, keywords: ['博客', 'Blog'] },
  { id: 'projects', to: '/?section=projects', label: nav.projects, icon: Layers3, description: search.pageDetails.projects, keywords: ['项目', 'Projects'] },
  { id: 'profile', to: '/profile', label: nav.profile, icon: Fingerprint, description: search.pageDetails.profile, keywords: ['关于我', 'Profile'] },
] as const;

export const topicLinks = [
  { id: 'travel', to: '/travel', label: nav.travel, icon: MapPin, description: related.travel.desc, keywords: ['旅行', 'Travel'] },
  { id: 'fandom', to: '/fandom', label: nav.fandom, icon: Heart, description: related.fandom.desc, keywords: ['追星', 'Fandom'] },
  { id: 'friends', to: '/friends', label: nav.friends, icon: Users, description: related.friends.desc, keywords: ['友链', 'Friends'] },
] as const;
