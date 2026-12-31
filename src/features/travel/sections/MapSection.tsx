import { Link, useSearchParams } from 'react-router-dom';
import { awards, awardPath } from '@/data/awards';
/** 地图区块：年份筛选、播放控制、底图与详情侧栏 */
import { useEffect, useId, useMemo, useState, useCallback, useRef } from 'react';
import { Play, Pause, CalendarRange, ChevronDown, MapPin, Map as MapIcon, Globe2 } from 'lucide-react';
import { Chip } from '@/shared/components/ui/Chip';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import type { PlaceStatus, TravelTrip } from '@/types';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/features/travel/hooks/useReducedMotion';
import { ChinaMap } from '@/features/travel/components/ChinaMap';
import { WorldMap } from '@/features/travel/components/WorldMap';
import { MapLegend } from '@/features/travel/components/primitives';
import { PlaceCard } from '@/features/travel/components/PlaceCard';
import { TripDetail } from '@/features/travel/components/TripDetail';
import { segmentBounds } from '@/features/travel/utils/footprint';
import type { FootprintPoint, FootprintStats, RouteSegment } from '@/features/travel/utils/footprint';
import type { ChinaGeo, WorldGeo } from '@/features/travel/utils/projection';
import { uiText } from '@/data/uiText';

export type MapMode = 'china' | 'world';

interface Props {
  mode: MapMode;
  chinaGeo: ChinaGeo | null;
  worldGeo: WorldGeo | null;
  mapError: boolean;
  onRetry: () => void;
  /** 当前模式下的点位（国内城市 / 世界国家） */
  points: FootprintPoint[];
  /** 路径段，仅中国地图有 */
  segments: RouteSegment[];
  stats: FootprintStats;
  trips: TravelTrip[];
  selectedTripId: string | null;
  onSelectTrip: (id: string | null) => void;
  highlightTripId: string | null;
  /** 切换中国 / 世界地图 */
  onModeChange: (mode: MapMode) => void;
}

const PLAY_INTERVAL = 900;

/**
 * 地图区块：年份多选 + 播放控制 + 底图 + 详情侧栏。
 * 只有被选中的年份会被点亮；世界地图与国家共用同一套年份游标。
 */
export const MapSection = ({
  mode,
  chinaGeo,
  worldGeo,
  mapError,
  onRetry,
  points,
  segments,
  stats,
  trips,
  selectedTripId,
  onSelectTrip,
  highlightTripId,
  onModeChange,
}: Props) => {
  const { ref, inView } = useInView();
  const placeControlId = useId();
  const picker = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dismiss = (event: Event) => {
      if (picker.current && event.target instanceof Node && !picker.current.contains(event.target))
        picker.current.open = false;
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useSearchParams();
  const selectedId = query.get('place');
  const years = query.get('years');
  const yearFilter = useMemo(() => {
    const valid = years
      ?.split(',')
      .map(Number)
      .filter((year) => stats.years.includes(year));
    return valid?.length ? new Set(valid) : null;
  }, [years, stats.years]);
  const activeYears = useMemo(() => yearFilter ?? new Set(stats.years), [yearFilter, stats.years]);
  const setYearFilter = useCallback(
    (filter: Set<number> | null) => {
      const next = new URLSearchParams(query);
      next.delete('place');
      if (filter) next.set('years', [...filter].join(','));
      else next.delete('years');
      setQuery(next, { replace: true });
    },
    [query, setQuery],
  );
  function setSelectedId(id: string | null) {
    const next = new URLSearchParams(query);
    if (id) {
      setPlaying(false);
      next.set('place', id);
    } else next.delete('place');
    setQuery(next, { replace: true });
  }
  const [playing, setPlaying] = useState(false);
  const [playIndex, setPlayIndex] = useState(0);
  /** 是否显示出行路线（关闭则只显示城市，不画路径） */
  const showRoutes = query.get('routes') !== 'off';
  function toggleRoutes() {
    const next = new URLSearchParams(query);
    if (showRoutes) next.set('routes', 'off');
    else next.delete('routes');
    setQuery(next, { replace: true });
  }

  useEffect(() => {
    if (reducedMotion || selectedTripId) setPlaying(false);
  }, [reducedMotion, selectedTripId]);

  useEffect(() => {
    if (!playing) return;
    if (playIndex >= stats.years.length) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setYearFilter(playIndex + 1 === stats.years.length ? null : new Set(stats.years.slice(0, playIndex + 1)));
      setPlayIndex((i) => i + 1);
    }, PLAY_INTERVAL);
    return () => clearTimeout(timer);
  }, [playing, playIndex, stats.years, setYearFilter]);

  // 行程与年份筛选互斥，默认展示全部地点，按年份筛选时包含重游记录。
  const selectedTripPlaceIds = useMemo(() => {
    if (!selectedTripId) return null;
    const ids = new Set<string>();
    for (const s of segments) {
      if (s.tripId === selectedTripId) {
        ids.add(s.from.place.id);
        ids.add(s.to.place.id);
      }
    }
    return ids;
  }, [selectedTripId, segments]);

  const visiblePoints = useMemo(
    () =>
      points.filter((point) => {
        if (selectedTripPlaceIds) return selectedTripPlaceIds.has(point.place.id);
        return !yearFilter || point.visitYears.some((year) => yearFilter.has(year));
      }),
    [points, yearFilter, selectedTripPlaceIds],
  );

  const statusByName = useMemo(() => {
    const map = new Map<string, PlaceStatus>();
    for (const p of visiblePoints) if (p.city) map.set(p.city.n, p.place.status);
    return map;
  }, [visiblePoints]);

  const selected = visiblePoints.find((p) => p.place.id === selectedId) ?? null;
  const selectedTrip = trips.find((t) => t.id === selectedTripId) ?? null;

  /** 只画归属当前地图的行程：国内行程画在中国图，跨国行程画在世界图 */
  const visibleSegments = useMemo(() => {
    const scopeById = new Map(trips.map((t) => [t.id, t.scope]));
    return segments.filter((s) => scopeById.get(s.tripId) === mode);
  }, [segments, trips, mode]);

  /**
   * 选中行程时聚焦到它的经纬度范围。
   * 用该行程的全部路径段（不受当前 Tab 过滤影响），切换 Tab 后也能正确定位。
   */
  const focusBbox = useMemo(
    () => (selectedTrip ? segmentBounds(segments.filter((s) => s.tripId === selectedTrip.id)) : null),
    [selectedTrip, segments],
  );

  const allActive = activeYears.size === stats.years.length;

  const toggleYear = (year: number) => {
    setPlaying(false);
    setPlayIndex(0);
    const next = new Set(yearFilter);
    if (next.has(year)) next.delete(year);
    else next.add(year);
    setYearFilter(!next.size || next.size === stats.years.length ? null : next);
  };

  const toggleAll = () => {
    setPlaying(false);
    setPlayIndex(0);
    setYearFilter(null);
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (!playIndex || playIndex >= stats.years.length) {
      setYearFilter(new Set(stats.years.slice(0, 1)));
      setPlayIndex(1);
    }
    setPlaying(true);
  };

  const paused = playIndex > 0 && playIndex < stats.years.length;
  const isChina = mode === 'china';
  const geo = isChina ? chinaGeo : worldGeo;

  const featured = trips.find(
    (item) =>
      item.scope === mode &&
      (!yearFilter || item.legs.some((leg) => activeYears.has(Number(leg.date.slice(0, 4))))),
  );
  const award = selectedTrip && awards.find((item) => item.tripId === selectedTrip.id);
  const legs = segments.filter((segment) => segment.tripId === featured?.id);
  const route = legs.flatMap((leg, i) => [
    ...(legs[i - 1]?.to.place.id === leg.from.place.id ? [] : [leg.from.place.region || leg.from.place.name]),
    leg.to.place.region || leg.to.place.name,
  ]);
  return (
    <section
      id="travel-map"
      ref={ref}
      tabIndex={-1}
      aria-labelledby="travel-map-heading"
      // scroll-mt 给固定顶栏留位置，点击出行记录滚动过来时不会被遮住
      className="travel-panel"
    >
      <h2 id="travel-map-heading" className="sr-only">
        {isChina ? uiText.travel.mapChina : uiText.travel.mapWorld}
      </h2>
      <div className="map-toolbar">
        <Chip active={isChina} onClick={() => onModeChange('china')}>
          {uiText.travel.tabChina}
        </Chip>
        <Chip active={!isChina} onClick={() => onModeChange('world')}>
          {uiText.travel.tabWorld}
        </Chip>
        {!selectedTrip && (
          <details
            ref={picker}
            className={geo ? 'year-picker' : 'year-picker invisible'}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && event.currentTarget.open) {
                event.currentTarget.open = false;
                event.currentTarget.querySelector('summary')?.focus();
              }
            }}
          >
            <summary>
              <CalendarRange size={15} />
              {allActive
                ? '全部年份'
                : [...activeYears].length === 1
                  ? [...activeYears][0]
                  : activeYears.size + ' 个年份'}{' '}
              <ChevronDown size={15} />
            </summary>

            {stats.years.length > 0 && (
              <div
                role="group"
                aria-label={uiText.travel.yearFilter}
                className="travel-year-filter flex flex-wrap items-center gap-2 mb-3"
              >
                <CalendarRange className="h-3.5 w-3.5 text-slate-400" />
                <Chip active={allActive} onClick={toggleAll} className="min-h-9 px-3">
                  {uiText.common.all}
                </Chip>
                {stats.years.map((year) => (
                  <Chip
                    key={year}
                    active={!allActive && activeYears.has(year)}
                    onClick={() => toggleYear(year)}
                    className="min-h-9 px-3"
                  >
                    {year}
                  </Chip>
                ))}
              </div>
            )}
          </details>
        )}
        {selectedTrip && (
          <button className="site-text-link" onClick={() => onSelectTrip(null)}>
            返回总览 ×
          </button>
        )}
      </div>

      {mapError ? (
        <div role="status">
          <EmptyState
            icon={isChina ? MapIcon : Globe2}
            title={uiText.travel.errorTitle}
            description={uiText.travel.errorDesc}
            className="rounded-xl border border-slate-200 py-10 dark:border-slate-800"
            hint={
              <button
                type="button"
                onClick={() => {
                  document.getElementById('travel-map')?.focus({ preventScroll: true });
                  onRetry();
                }}
                className="site-button site-button-outline"
              >
                {uiText.travel.retry}
              </button>
            }
          />
        </div>
      ) : (
        <div className="atlas-layout" aria-busy={!geo}>
          <div className="atlas-sheet min-w-0">
            {geo && !visiblePoints.length && !playing && (
              <p role="status" className="mb-3 text-sm">
                {uiText.travel.noPlaces}
              </p>
            )}
            {!geo ? (
              <div role="status" className="mb-[3.25rem] rounded-2xl bg-[var(--wash)] animate-pulse"
                style={{ aspectRatio: isChina ? '1000 / 820' : '1000 / 391' }}>
                <span className="sr-only">{uiText.travel.loading}</span>
              </div>
            ) : isChina ? (
              <ChinaMap
                geo={chinaGeo as ChinaGeo}
                points={visiblePoints}
                statusByName={statusByName}
                segments={visibleSegments}
                selectedId={selectedId}
                onSelect={setSelectedId}
                animate={inView && !reducedMotion}
                activeYears={activeYears}
                showRoutes={showRoutes}
                focusBbox={focusBbox}
                highlightTripId={highlightTripId}
                selectedTripId={selectedTripId}
              />
            ) : (
              <WorldMap
                geo={worldGeo as WorldGeo}
                points={visiblePoints}
                statusByName={statusByName}
                selectedId={selectedId}
                onSelect={setSelectedId}
                segments={visibleSegments}
                animate={inView && !reducedMotion}
                activeYears={activeYears}
                showRoutes={showRoutes}
                focusBbox={focusBbox}
                highlightTripId={highlightTripId}
                selectedTripId={selectedTripId}
              />
            )}
          </div>
          <aside className="atlas-info">
            {!geo ? (
              <div key="map-placeholder" className="space-y-5 animate-pulse" aria-hidden="true">
                <div className="h-10 w-1/2 bg-[var(--wash)] rounded-lg" />
                <div className="h-60 bg-[var(--wash)] rounded-lg" />
                <div className="h-6 w-3/4 bg-[var(--wash)] rounded-lg" />
              </div>
            ) : <>
              <div className="map-actions">
                {visiblePoints.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <label htmlFor={placeControlId} className="sr-only">
                      {uiText.travel.findPlace}
                    </label>
                    <select
                      id={placeControlId}
                      value={selected?.place.id ?? ''}
                      onChange={(event) => setSelectedId(event.target.value || null)}
                      className="min-h-11 max-w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="">{uiText.travel.pickPlace}</option>
                      {visiblePoints.map(({ place }) => (
                        <option key={place.id} value={place.id}>
                          {place.region || place.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {geo && (
                  <div className="flex flex-wrap items-center gap-2">
                    {stats.years.length > 0 && !selectedTrip && !reducedMotion && (
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors disabled:opacity-40 disabled:hover:border-slate-200 dark:disabled:hover:border-slate-700"
                        title={uiText.travel.replay}
                      >
                        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {playing ? uiText.travel.pause : paused ? uiText.travel.resume : uiText.travel.play}
                      </button>
                    )}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showRoutes}
                      onClick={toggleRoutes}
                      className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 select-none"
                      title={uiText.travel.routeHint}
                    >
                      <span>{uiText.travel.routes}</span>
                      <span
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                          showRoutes ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            showRoutes ? 'translate-x-[18px]' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {selectedTrip && (
                <TripDetail trip={selectedTrip} segments={segments} onClose={() => onSelectTrip(null)} />
              )}
              {selected && (
                <PlaceCard
                  point={selected}
                  onClose={() => {
                    setSelectedId(null);
                    document.getElementById(placeControlId)?.focus({ preventScroll: true });
                  }}
                />
              )}
              {award && (
                <Link state={{ travelSearch: query.toString() }} to={awardPath(award.id)} className="site-text-link">
                  南京站获奖记录 →
                </Link>
              )}
              {selectedTrip && (
                <button
                  className="site-text-link"
                  onClick={() => {
                    const row = document.getElementById('trip-row-' + selectedTrip.id);
                    row?.focus({ preventScroll: true });
                    row?.scrollIntoView({ block: 'center' });
                  }}
                >
                  在列表中查看 ↓
                </button>
              )}
              {!selected && !selectedTrip && featured && (
                <div className="featured-trip">
                  <span>
                    <MapPin size={16} />
                    最近的行程
                  </span>
                  <h3>{featured.title}</h3>
                  <p>
                    {featured.dateRange.join(' — ')}
                    {legs.length === featured.legs.length &&
                      ' · ' + legs.reduce((sum, leg) => sum + leg.km, 0).toLocaleString() + ' km'}
                  </p>
                  <p className="featured-stops">
                    {route.map((stop, i) => <span key={i}>{i > 0 && '→ '}{stop}</span>)}
                  </p>
                  <button className="site-button site-button-primary" onClick={() => onSelectTrip(featured.id)}>
                    只看这条路线
                  </button>
                </div>
              )}
              {!selected && !selectedTrip && !featured && <p role="status">没有匹配的行程，试试其他年份或地图。</p>}
              <MapLegend />
            </>}
          </aside>
        </div>
      )}
    </section>
  );
};
