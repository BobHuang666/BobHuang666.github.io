/** 地图区块：年份筛选、播放控制、底图与详情侧栏 */
import { useEffect, useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, CalendarRange, Map as MapIcon, Globe2, X } from 'lucide-react';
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
  const reducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [yearFilter, setYearFilter] = useState<Set<number> | null>(null);
  const activeYears = useMemo(() => yearFilter ?? new Set(stats.years), [yearFilter, stats.years]);
  const [playing, setPlaying] = useState(false);
  const [playIndex, setPlayIndex] = useState(0);
  /** 是否显示出行路线（关闭则只显示城市，不画路径） */
  const [showRoutes, setShowRoutes] = useState(true);

  // 切换地图后原选中项不在新数据里，一并清空
  useEffect(() => {
    setSelectedId(null);
  }, [mode, selectedTripId]);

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
  }, [playing, playIndex, stats.years]);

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

  const visiblePoints = useMemo(() => points.filter((point) => {
    if (selectedTripPlaceIds) return selectedTripPlaceIds.has(point.place.id);
    return !yearFilter || point.visitYears.some((year) => yearFilter.has(year));
  }), [points, yearFilter, selectedTripPlaceIds]);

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
    () =>
      selectedTrip ? segmentBounds(segments.filter((s) => s.tripId === selectedTrip.id)) : null,
    [selectedTrip, segments],
  );

  const allActive = activeYears.size === stats.years.length && stats.years.length > 0;

  const toggleYear = (year: number) => {
    setPlaying(false);
    setPlayIndex(0);
    setSelectedId(null);
    setYearFilter((filter) => {
      const next = new Set(filter);
      if (next.has(year)) next.delete(year);
      else next.add(year);
      return !next.size || next.size === stats.years.length ? null : next;
    });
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
      setSelectedId(null);
      setYearFilter(new Set(stats.years.slice(0, 1)));
      setPlayIndex(1);
    }
    setPlaying(true);
  };

  const paused = playIndex > 0 && playIndex < stats.years.length;
  const isChina = mode === 'china';
  const geo = isChina ? chinaGeo : worldGeo;

  return (
    <motion.section
      id="travel-map"
      ref={ref}
      tabIndex={-1}
      aria-labelledby="travel-map-heading"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      // scroll-mt 给固定顶栏留位置，点击出行记录滚动过来时不会被遮住
      className="scroll-mt-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 p-4 sm:p-5"
    >
      {/* 地图模式切换：紧贴地图上方，不放在页面顶部 */}
      <div className="flex gap-2 mb-4">
        <Chip active={isChina} onClick={() => onModeChange('china')} className="min-h-11 px-4">
          {uiText.travel.tabChina}
        </Chip>
        <Chip active={!isChina} onClick={() => onModeChange('world')} className="min-h-11 px-4">
          {uiText.travel.tabWorld}
        </Chip>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h2 id="travel-map-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
          {isChina ? (
            <MapIcon className="h-4 w-4 text-emerald-500" />
          ) : (
            <Globe2 className="h-4 w-4 text-sky-500" />
          )}
          {isChina ? uiText.travel.mapChina : uiText.travel.mapWorld}
        </h2>

        {geo && <div className="flex flex-wrap items-center gap-2">
          {stats.years.length > 0 && (
            <button
              type="button"
              onClick={togglePlay}
              disabled={reducedMotion || Boolean(selectedTripId)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors disabled:opacity-40 disabled:hover:border-slate-200 dark:disabled:hover:border-slate-700"
              title={reducedMotion ? uiText.travel.replayDisabled : uiText.travel.replay}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? uiText.travel.pause : paused ? uiText.travel.resume : uiText.travel.play}
            </button>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={showRoutes}
            onClick={() => setShowRoutes((v) => !v)}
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
        </div>}
      </div>

      {/* 年份多选：只点亮选中年份的足迹；「全部」重置筛选。
          选中行程时与年份筛选互斥，年份控件禁用，仅显示该行程 */}
      {geo && stats.years.length > 0 && (
        <div role="group" aria-label={uiText.travel.yearFilter} className="travel-year-filter flex flex-wrap items-center gap-2 mb-3">
          <CalendarRange className="h-3.5 w-3.5 text-slate-400" />
          <Chip
            active={allActive}
            disabled={Boolean(selectedTripId)}
            onClick={toggleAll}
            className="min-h-9 px-3"
          >
            {uiText.common.all}
          </Chip>
          {stats.years.map((year) => (
            <Chip
              key={year}
              active={!allActive && activeYears.has(year)}
              disabled={Boolean(selectedTripId)}
              onClick={() => toggleYear(year)}
              className="min-h-9 px-3"
            >
              {year}
            </Chip>
          ))}
        </div>
      )}

      {mapError ? (
        <div role="status">
          <EmptyState
            icon={isChina ? MapIcon : Globe2}
            title={uiText.travel.errorTitle}
            description={uiText.travel.errorDesc}
            className="rounded-xl border border-slate-200 py-10 dark:border-slate-800"
            hint={<button type="button" onClick={() => {
              document.getElementById('travel-map')?.focus({ preventScroll: true });
              onRetry();
            }} className="site-button site-button-outline">{uiText.travel.retry}</button>}
          />
        </div>
      ) : !geo ? (
        <div
          role="status"
          className="w-full rounded-2xl border border-slate-200/60 dark:border-slate-800/60 bg-slate-100/60 dark:bg-slate-900/40 animate-pulse"
          style={{ aspectRatio: isChina ? '1000 / 820' : '1000 / 391' }}
        >
          <span className="sr-only">{uiText.travel.loading}</span>
        </div>
      ) : (
        <div className={selected || selectedTrip ? 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]' : ''}>
          <div className="min-w-0">
            {!visiblePoints.length && !playing && <p role="status" className="mb-3 text-sm">{uiText.travel.noPlaces}</p>}
            {visiblePoints.length > 0 && (
              <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                <label htmlFor={placeControlId} className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {uiText.travel.findPlace}
                </label>
                <select
                  id={placeControlId}
                  value={selected?.place.id ?? ''}
                  onChange={(event) => setSelectedId(event.target.value || null)}
                  className="min-h-11 max-w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <option value="">{uiText.travel.pickPlace}</option>
                  {visiblePoints.map(({ place }) => <option key={place.id} value={place.id}>{place.name}</option>)}
                </select>
              </div>
            )}
            {isChina ? (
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
            <div className="mt-3">
              <MapLegend />
            </div>
          </div>

          {(selectedTrip || selected) && (
            <aside className="min-w-0 space-y-3">
              {selectedTrip && selected && <button
                type="button"
                onClick={() => {
                  onSelectTrip(null);
                  setSelectedId(null);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-700 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-500 dark:hover:border-rose-500 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                {uiText.travel.clearSelection}
              </button>}
              {selectedTrip && (
                <TripDetail
                  trip={selectedTrip}
                  segments={segments}
                  onClose={() => onSelectTrip(null)}
                />
              )}
              {selected && <PlaceCard point={selected} onClose={() => setSelectedId(null)} />}
            </aside>
          )}
        </div>
      )}
    </motion.section>
  );
};
