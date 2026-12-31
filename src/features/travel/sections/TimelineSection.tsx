/** 出行记录时间线 */
import { uiText } from '@/data/uiText';
import { GroupHeading } from '@/shared/components/ui/GroupHeading';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronDown, MapPin } from 'lucide-react';
import { TRANSPORT_META } from '@/features/travel/meta';
import type { TravelTrip } from '@/types';
import type { RouteSegment } from '@/features/travel/utils/footprint';

interface Props {
  trips: TravelTrip[];
  segments: RouteSegment[];
  highlightTripId: string | null;
  onHighlight: (id: string | null) => void;
  /** 当前展开的行程（点击卡片切换） */
  selectedTripId: string | null;
  onSelectTrip: (id: string | null) => void;
}

/** 行程时间轴：列出每段路径的交通方式与里程；悬停高亮地图、点击展开详情并定位 */
export const TimelineSection = ({
  trips,
  segments,
  highlightTripId,
  onHighlight,
  selectedTripId,
  onSelectTrip,
}: Props) => {
  const segByTrip = new Map<string, RouteSegment[]>();
  for (const seg of segments) {
    segByTrip.set(seg.tripId, [...(segByTrip.get(seg.tripId) ?? []), seg]);
  }

  return (
    <section className="trip-history space-y-3">
      <GroupHeading title={uiText.travel.trips} count={trips.length} unit="次" />

      <div>
        {trips.map((trip) => {
          const legs = segByTrip.get(trip.id) ?? [];
          const km = legs.reduce((sum, s) => sum + s.km, 0);
          const opened = selectedTripId === trip.id;

          return (
            <div
              key={trip.id}
              onMouseEnter={() => onHighlight(trip.id)}
              onMouseLeave={() => onHighlight(null)}
              data-highlight={highlightTripId === trip.id}
              className="trip-record"
            >
              <header>
                <h3>
                  <button
                    id={`trip-row-${trip.id}`}
                    type="button"
                    aria-pressed={opened}
                    aria-controls="travel-map"
                    onClick={() => onSelectTrip(opened ? null : trip.id)}
                  >
                    <MapPin aria-hidden="true" size={19} />
                    {trip.title}
                    <span className="sr-only">{opened ? '返回地图总览' : '在地图上查看'}</span>
                  </button>
                </h3>
                {legs.length === trip.legs.length && (
                  <strong className="trip-distance">
                    <svg aria-hidden="true" viewBox="0 0 36 20" width="36" height="20" fill="none" stroke="currentColor">
                      {[4, 10, 16].map(y => <path key={y} d={`M0 ${y} q9 -5 18 0 t18 0`} />)}
                    </svg>
                    {km.toLocaleString()} km
                  </strong>
                )}
              </header>
              <p className="trip-period">
                <span>{trip.scope === 'china' ? '中国' : '世界'}</span>
                {trip.dateRange[0]} — {trip.dateRange[1]}
              </p>
              {legs.length > 0 && (
                <ol className="trip-stops" aria-label="行程路线">
                  {legs.map(({ id, from, to, leg }, i) => {
                    const { icon: Icon, label } = TRANSPORT_META[leg.transport];
                    const startsRoute = legs[i - 1]?.to.place.id !== from.place.id;
                    return (
                      <li key={id}>
                        {startsRoute && <span>{from.place.region || from.place.name}</span>}
                        <span className="trip-connection" style={{ color: TRANSPORT_META[leg.transport].color }}>
                          <Icon aria-hidden="true" size={16} />
                          <span className="sr-only">{label}前往</span>
                        </span>
                        <span>{to.place.region || to.place.name}</span>
                      </li>
                    );
                  })}
                </ol>
              )}
              {legs.length > 0 && (
                <details>
                  <summary>
                    行程明细（{legs.length} 段） <ChevronDown size={16} aria-hidden="true" />
                  </summary>
                  <ol className="space-y-2">
                    {legs.map((seg) => {
                      const meta = TRANSPORT_META[seg.leg.transport];
                      const Icon = meta.icon;
                      return (
                        <li key={seg.id} className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="text-slate-700 dark:text-slate-300">
                            {seg.from.place.region || seg.from.place.name}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <ArrowRight className="h-3 w-3" />
                            <Icon className="h-3.5 w-3.5" color={meta.color} />
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            {seg.to.place.region || seg.to.place.name}
                          </span>
                          <span className="text-xs text-[var(--muted)]">
                            {meta.label} · {seg.km.toLocaleString()} km · {seg.leg.date}
                          </span>
                          {seg.leg.note && <span className="text-xs text-[var(--muted)]">· {seg.leg.note}</span>}
                        </li>
                      );
                    })}
                  </ol>
                </details>
              )}

              {trip.postId && (
                <Link
                  to={`/blog/${trip.postId}`}
                  className="relative z-[1] mt-3 inline-flex min-h-7 items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {uiText.travel.readTrip}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
