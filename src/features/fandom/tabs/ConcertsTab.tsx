import { GroupHeading } from '@/shared/components/ui/GroupHeading';
/** 「演唱会」Tab：即将赴约倒计时 + 历史票根 */
import { uiText } from '@/data/uiText';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Music, Quote, Ticket } from 'lucide-react';
import { concerts, type Concert } from '@/data/fandom';
import { gradient } from '@/utils/gradients';
import { fmtDate, daysUntil, isUpcoming, parseLocalDate } from '@/features/fandom/format';
import { FandomEmptyState } from '@/features/fandom/components/primitives';

/** 按年份分组（倒序）；同一年内按日期倒序（最新在前） */
const groupByYear = (items: { date: string }[]) => {
  const m = new Map<number, Concert[]>();
  for (const it of items) {
    const y = parseLocalDate(it.date).getFullYear();
    if (!m.has(y)) m.set(y, []);
    m.get(y)!.push(it as Concert);
  }
  return [...m.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(
      ([y, list]) =>
        [y, list.sort((a, b) => +parseLocalDate(b.date) - +parseLocalDate(a.date))] as [number, Concert[]],
    );
};

/** 单张演唱会卡片（已结束） */
const ConcertCard = ({ c }: { c: Concert }) => (
  <article className="concert-ticket">
    <div className="ticket-stub">
      <time dateTime={c.date} aria-label={fmtDate(c.date)}>
        {c.date.slice(0, 4)}
        <strong>{fmtDate(c.date).slice(5)}</strong>
      </time>
      <span>{c.city}</span>
    </div>
    <div className="ticket-body">
      <p className="ticket-artist"><Music size={15} aria-hidden="true" />{c.idol}</p>
      <h3>{c.tour}</h3>
      <div className="ticket-venue">
        <span><MapPin size={15} aria-hidden="true" />{c.venue}</span>
        {c.seat && <span><Ticket size={15} aria-hidden="true" />{c.seat}</span>}
      </div>
      {c.highlight && <p className="ticket-note">{c.highlight}</p>}
    </div>
  </article>
);

/** 演唱会日历：待赴约（渐变卡 + 倒计时）置顶 + 按年份分组的「票根」卡片网格 */
export const ConcertsTab = () => {
  const upcoming = concerts
    .filter((c) => isUpcoming(c.date))
    .sort((a, b) => +parseLocalDate(a.date) - +parseLocalDate(b.date));
  const past = concerts.filter((c) => !isUpcoming(c.date));

  if (concerts.length === 0) {
    return <FandomEmptyState icon={Calendar} text={uiText.fandom.emptyConcerts} />;
  }

  return (
    <div className="space-y-10">
      {/* 待赴约：整卡渐变填充 + 大号倒计时，与历史票根的浅色卡片形成对比 */}
      {upcoming.length > 0 && (
        <section>
          <GroupHeading title={uiText.fandom.upcoming} count={upcoming.length} unit="场" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcoming.map((c, idx) => {
              const days = daysUntil(c.date);
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className={`relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br ${gradient(c.tone)} shadow-lg`}
                >
                  <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/15 blur-2xl" />
                  <div className="relative">
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/25 text-xs font-medium backdrop-blur-sm">
                        <Music className="h-3 w-3" /> {c.idol}
                      </span>
                      <div className="text-right">
                        <div className="text-2xl font-extrabold leading-none">
                          {days === 0 ? uiText.fandom.today : days}
                        </div>
                        <div className="text-[10px] opacity-90">{days > 0 && uiText.fandom.daysLeft}</div>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold mb-1">{c.tour}</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm opacity-95">
                      <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{fmtDate(c.date)}</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{c.city} · {c.venue}</span>
                    </div>
                    {c.seat && (
                      <span className="inline-flex items-center gap-1 mt-3 px-2 py-0.5 rounded-md bg-white/20 text-xs">
                        <Ticket className="h-3 w-3" />{c.seat}
                      </span>
                    )}
                    {c.highlight && (
                      <div className="mt-3 flex gap-2 rounded-lg bg-white/10 px-3 py-2 backdrop-blur-sm">
                        <Quote className="h-3.5 w-3.5 shrink-0 mt-0.5 text-white/70" />
                        <p className="text-sm leading-relaxed text-white/95">{c.highlight}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* 其余：按年份分组倒序 */}
      {groupByYear(past).map(([year, list]) => (
        <section key={year}>
          <GroupHeading title={year} count={list.length} unit="场" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map((c) => (
              <ConcertCard key={c.id} c={c} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
