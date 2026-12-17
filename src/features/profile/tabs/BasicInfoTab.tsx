/** 档案「基本信息」Tab：教育背景、技术栈、证书、兴趣 */
import { uiText } from '@/data/uiText';
import { motion } from 'framer-motion';
import { Code2, GraduationCap, Heart, Award } from 'lucide-react';
import { profile, skillGroups, hobbies } from '@/data/profile';
import type { SkillCategory } from '@/types';
import { SectionHeading, InfoLine } from './primitives';

/** 胶囊浅色调，按类目名区分 */
const PILL_STYLE: Record<string, string> = {
  '编程语言': 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
  '前端开发': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  '后端 & 数据': 'bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
  '工具 & 工程化': 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  '兴趣爱好': 'bg-pink-100 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300',
};
const pillColor = (name: string) =>
  PILL_STYLE[name] ?? 'bg-slate-100 text-slate-700 dark:bg-slate-950/40 dark:text-slate-300';

/** 胶囊列表：技术栈与兴趣爱好共用 */
const PillCloud = ({ groups }: { groups: SkillCategory[] }) => (
  <div className="flex flex-wrap gap-2.5">
    {groups.flatMap((g) =>
      g.skills.map((skill, i) => (
        <motion.span
          key={`${g.name}-${skill}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: i * 0.02 }}
          className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${pillColor(g.name)}`}
        >
          {skill}
        </motion.span>
      )),
    )}
  </div>
);

export const BasicInfoTab = () => (
  <div className="space-y-8">
    <div>
      <SectionHeading icon={GraduationCap} title={uiText.profile.education} />
      <div className="space-y-4">
        {profile.education.map((edu, i) => (
          <div
            key={i}
            className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40 rounded-xl p-6 border border-indigo-100 dark:border-indigo-900/50"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InfoLine label={uiText.profile.school} value={edu.school} />
              <InfoLine label={uiText.profile.major} value={edu.major} />
              <InfoLine label={uiText.profile.degree} value={edu.degree} />
              <InfoLine label={uiText.profile.years} value={edu.period} />
            </div>
          </div>
        ))}
      </div>
    </div>

    <div>
      <SectionHeading icon={Code2} title={uiText.profile.stack} />
      <PillCloud groups={skillGroups} />
    </div>

    <div>
      <SectionHeading icon={Award} title={uiText.profile.skills} />
      <div className="space-y-3">
        {profile.certificates.map((c, i) => (
          <div
            key={i}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3"
          >
            <span className="font-medium text-slate-900 dark:text-slate-100">{c.name}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{c.date}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{c.issuer}</span>
          </div>
        ))}
      </div>
    </div>

    <div>
      <SectionHeading icon={Heart} title={uiText.profile.interests} />
      <PillCloud groups={hobbies} />
    </div>
  </div>
);
