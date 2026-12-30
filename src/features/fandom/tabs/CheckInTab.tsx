import { GroupHeading } from '@/shared/components/ui/GroupHeading';
/** 「线下打卡」Tab */
import { uiText } from '@/data/uiText';
import { CalendarDays, MapPin } from 'lucide-react';
import { checkIns, type CheckIn } from '@/data/fandom';
import { fmtDate, parseLocalDate } from '@/features/fandom/format';
import { FandomEmptyState } from '@/features/fandom/components/primitives';

/** 按年份分组（倒序）；同一年内按日期倒序 */
const groupByYear = (items: { date: string }[]) => {
  const m = new Map<number, CheckIn[]>();
  for (const it of items) {
    const y = parseLocalDate(it.date).getFullYear();
    if (!m.has(y)) m.set(y, []);
    m.get(y)!.push(it as CheckIn);
  }
  return [...m.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(
      ([y, list]) =>
        [y, list.sort((a, b) => +parseLocalDate(b.date) - +parseLocalDate(a.date))] as [number, CheckIn[]],
    );
};

/** 线下打卡：按年份分组的时间线（竖向路径 + 打卡点） */
export const CheckInTab = () => {
  if (checkIns.length === 0) return <FandomEmptyState icon={MapPin} text={uiText.fandom.emptyCheckIns} />;

  return (
    <div className="space-y-10">
      {groupByYear(checkIns).map(([year, list]) => (
        <section key={year}>
          <GroupHeading title={year} count={list.length} unit="次打卡" />
          <div className="space-y-1">
            {list.map((c, idx) => (
              <div key={c.id} className="flex gap-3">
                <div className="flex flex-col items-center pt-1">
                  <span className="grid place-items-center w-5 h-5 rounded-full bg-white dark:bg-slate-950 ring-4 ring-white dark:ring-slate-950">
                    <MapPin className="h-3 w-3 text-rose-500" />
                  </span>
                  {idx < list.length - 1 && (
                    <span className="w-px flex-1 bg-gradient-to-b from-fuchsia-300 to-rose-300 dark:from-fuchsia-800 dark:to-rose-800 my-1" />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <div className="checkin-entry">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="tag-chip font-semibold">{c.idol}</span>
                      <span className="shrink-0 ml-auto text-xs text-slate-400 dark:text-slate-500 inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {fmtDate(c.date)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 leading-snug mb-1.5">
                      {c.place}
                    </h3>
                    {c.note && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{c.note}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
