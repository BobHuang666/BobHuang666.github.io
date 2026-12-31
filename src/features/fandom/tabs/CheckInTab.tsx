import { GroupHeading } from '@/shared/components/ui/GroupHeading';
/** 「线下打卡」Tab */
import { uiText } from '@/data/uiText';
import { MapPin } from 'lucide-react';
import { checkIns, type CheckIn } from '@/data/fandom';
import { fmtDate, parseLocalDate } from '@/features/fandom/format';
import { FandomEmptyState } from '@/features/fandom/components/primitives';

/** 按年份分组（倒序）；同一年内按日期倒序 */
const groupByYear = (items: CheckIn[]) => {
  const m = new Map<number, CheckIn[]>();
  for (const it of items) {
    const y = parseLocalDate(it.date).getFullYear();
    if (!m.has(y)) m.set(y, []);
    m.get(y)!.push(it);
  }
  return [...m.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(
      ([y, list]) =>
        [y, list.sort((a, b) => +parseLocalDate(b.date) - +parseLocalDate(a.date))] as [number, CheckIn[]],
    );
};

/** 线下打卡：每页按年份分组，日期与地点并列 */
export const CheckInTab = () => {
  if (checkIns.length === 0) return <FandomEmptyState icon={MapPin} text={uiText.fandom.emptyCheckIns} />;

  return (
    <div className="space-y-10">
      {groupByYear(checkIns).map(([year, list]) => (
        <section key={year}>
          <GroupHeading title={year} count={list.length} unit="次打卡" />
          <ol className="checkin-journal">
            {list.map(c => {
              const [, month, day] = fmtDate(c.date).split('.');
              return (
                <li key={c.id} className="checkin-entry">
                  <time dateTime={c.date} aria-label={fmtDate(c.date)}>
                    <span>{month} 月</span>
                    <strong>{day}</strong>
                  </time>
                  <div>
                    <span className="checkin-idol">{c.idol}</span>
                    <h3><MapPin size={16} aria-hidden="true" />{c.place}</h3>
                    {c.note && <p>{c.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
};
