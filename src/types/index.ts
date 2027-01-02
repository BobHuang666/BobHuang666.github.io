/** 跨领域数据模型：数据层与视图层共用的全部类型 */
export type { LucideIcon } from 'lucide-react';

/** 渐变语义名：数据层只存语义，真实类名由 utils/gradients 的 GRADIENT 表解析 */
export type GradientTone =
  | 'indigo' | 'amber' | 'violet' | 'cyanBlue' | 'blueIndigo' | 'emeraldTeal'
  | 'rose' | 'indigoBlue' | 'orange' | 'violetPurple' | 'red' | 'green'
  | 'tealCyan' | 'pink' | 'blueBold' | 'yellowBold' | 'blueSoft' | 'yellowSoft'
  | 'cyanBold' | 'greenEmerald' | 'tealCyanBold' | 'orangeBold' | 'purpleBold'
  | 'gray' | 'indigoBold' | 'greenBold' | 'pinkRose' | 'emeraldTealBold'
  | 'cardEmerald' | 'cardIndigo' | 'cardAmber' | 'cardSky' | 'sunsetPink'
  | 'fuchsiaRose' | 'indigoViolet' | 'sunsetAmber' | 'fuchsiaRoseBold'
  | 'skyTeal' | 'indigoVioletBold' | 'mintCyan' | 'mintGreen' | 'slate';

/** lucide 图标名称字符串，供数据层使用（组件层通过 resolveIcon() 解析） */
export type IconName = string;

export interface Project {
  shortTitle?: string;
  id: string;
  title: string;
  titleParts: [string, string];
  subtitle?: string;
  description: string;
  /** 可选：项目封面图，不存在则降级为渐变色块 */
  image?: string;
  imageSize: [width: number, height: number];
  mobileImage?: string;
  /** 封面图缺失时的渐变 fallback：语义名，由 gradient() 映射为类名 */
  imageTone?: GradientTone;
  tags: string[];
  link: string;      // 在线演示 / 外链
  github?: string;
  timeline?: string;
  role?: string;
  contribution: string;
  highlight?: string;
}

export interface ProjectDetailData extends Project {
  purpose: string;
  content: {
    overview: string;
    features: string[];
    techStack: {
      frontend: string[];
      backend: string[];
      database: string[];
      tools: string[];
    };
    challenges: string[];
    solutions: string[];
    results: string[];
    lessons: string[];
  };
  team?: string[];
}

export interface SkillCategory {
  name: string;
  icon: IconName;
  skills: string[];
}

/** 奖项级别常量：数据、筛选器、类型共用同一份，避免各处重复声明 */
export const AWARD_LEVELS = ['国际级', '国家级', '省级', '市级', '校级', '院系级'] as const;
export type AwardLevel = (typeof AWARD_LEVELS)[number];

/** 奖项分类常量：分类视图按此顺序分组 */
export const AWARD_CATEGORIES = [
  '程序设计',
  '学科竞赛',
  '荣誉称号',
  '奖学金',
  '其他',
] as const;
export type AwardCategory = (typeof AWARD_CATEGORIES)[number];

export interface Award {
  id: string;
  experienceId?: string;
  projectId?: string;
  tripId?: string;
  title: string;
  /** 可选：关联链接里使用的短标题，缺省时用 title */
  shortTitle?: string;
  organization: string;
  year: string;
  month?: string;
  day?: string;
  level: AwardLevel;
  category: AwardCategory;
  description?: string;
  rank?: string;
  /** 可选：相关报道等外部链接 */
  link?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  publishDate: string;
  updatedDate?: string;
  readTime: number;
  author: string;
  coverImage?: string;
  isDraft?: boolean;
}

export interface Experience {
  id?: string;
  projectId?: string;
  time: string;
  org: string;
  role: string;
  description?: string;
  /** 可选：相关报道等外部链接 */
  link?: string;
}

/** 教育经历：学校、专业、学位、时间，可补充排名等信息 */
export interface Education {
  school: string;
  major: string;
  degree: string;
  period: string;
  /** 可选：综合排名等补充信息 */
  rank?: string;
}

export interface Research {
  title: string;
  source: string;
  level: string;
  leader?: string;
  period: string;
  result: string;
}

/** 著作成果：发明专利 / 计算机软件著作权等 */
export interface Work {
  title: string;
  type: string;
  rank: string;
  meta: { label: string; value: string }[];
}

/** 交通方式：数据层只存 key，图标 / 配色 / 线型由 features/travel/meta.ts 映射 */
export const TRANSPORT_MODES = ['plane', 'train', 'car', 'bus', 'ship', 'walk'] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

/** 足迹状态：住过 / 去过 / 途经 / 想去 */
export const PLACE_STATUSES = ['lived', 'visited', 'transit', 'wishlist'] as const;
export type PlaceStatus = (typeof PLACE_STATUSES)[number];

export interface CityVisit {
  /** ISO 日期，如 '2024-08-10' */
  date: string;
  note?: string;
}

export interface TravelPlace {
  id: string;
  /** 与地图数据中的行政区全称一致，如「北京市」「延边朝鲜族自治州」 */
  name: string;
  /** 地图名对不上时的备选名，用于兜底匹配 */
  aliases?: string[];
  status: PlaceStatus;
  /** 覆盖地图自带 center；缺省时取地图数据里的 center */
  lng?: number;
  lat?: number;
  /**
   * 展示用的「次级地名」：国内城市会自动显示所属省级行政区，
   * 世界国家没有省级概念，想写「济州」「东京」这类具体地方就填这里。
   */
  region?: string;
  visits: CityVisit[];
}

export interface TravelLeg {
  id: string;
  /** TravelPlace.id */
  from: string;
  to: string;
  date: string;
  transport: TransportMode;
  note?: string;
}

export interface TravelTrip {
  id: string;
  title: string;
  dateRange: [string, string];
  legs: TravelLeg[];
  tone: GradientTone;
  /** 归属哪张地图：决定它在哪个 Tab 下绘制、点击后跳到哪个 Tab */
  scope: 'china' | 'world';
  /** 关联游记：src/posts 下的文章 id（文件名去掉 .md），跳转 /blog/{postId} */
  postId?: string;
}
