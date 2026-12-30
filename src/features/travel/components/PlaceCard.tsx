/** 地图上的城市详情浮层 */
import { uiText } from '@/data/uiText';
import { motion } from 'framer-motion';
import { MapPin, X, CalendarDays } from 'lucide-react';
import { PLACE_STATUS_META } from '@/features/travel/meta';
import { isPlanned, type FootprintPoint } from '@/features/travel/utils/footprint';

interface Props {
  point: FootprintPoint | null;
  onClose: () => void;
}

/** 选中地点后的详情卡：显示状态、所属省级行政区与到访记录 */
export const PlaceCard = ({ point, onClose }: Props) => {
  if (!point) return null;
  const meta = PLACE_STATUS_META[point.place.status];
  const visits = [...point.place.visits].sort((a, b) => b.date.localeCompare(a.date));
  const latest = visits.find((visit) => !isPlanned(visit.date));

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="place-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="place-stamp">
            <h3>
              <MapPin size={16} aria-hidden="true" />
              {point.place.name}
            </h3>
            <span>
              {meta.label}
              {latest && ' · ' + latest.date}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {/* 世界国家没有省级行政区，展示 data/travel.ts 里手填的 region（如「济州」） */}
            {[
              point.place.region || point.province,
              point.visitCount > 0 ? uiText.travel.visits(point.visitCount) : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid place-items-center -mt-2 -mr-2 h-11 w-11 shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          aria-label={uiText.travel.closePlace}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {point.place.visits.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {visits.map((v) => (
            <li key={v.date} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
              <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">{v.date}</span>
              <span className="min-w-0">
                {isPlanned(v.date) && (
                  <strong className="mr-1 text-indigo-600 dark:text-indigo-400">{uiText.travel.planned}</strong>
                )}
                {v.note}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{uiText.travel.wish}</p>
      )}
    </motion.div>
  );
};
