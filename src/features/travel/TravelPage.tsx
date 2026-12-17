/** 足迹地图页：地图模式切换、行程选中与区块编排 */
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPinned } from 'lucide-react';
import { travelPlaces, travelTrips, worldPlaces } from '@/data/travel';
import { uiText } from '@/data/uiText';
import { RelatedLink } from '@/shared/components/ui/RelatedLink';
import { usePageMeta } from '@/hooks/usePageMeta';
import { scrollToId } from '@/utils/scroll';
import { useChinaGeo, useWorldGeo } from './hooks/useGeoData';
import { buildFootprints, buildRouteSegments, buildStats } from './utils/footprint';
import { StatsSection } from './sections/StatsSection';
import { MapSection, type MapMode } from './sections/MapSection';
import { TimelineSection } from './sections/TimelineSection';

const TravelPage = () => {
  usePageMeta(uiText.nav.travel, uiText.travel.subtitle);
  const [mode, setMode] = useState<MapMode>('china');
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [highlightTripId, setHighlightTripId] = useState<string | null>(null);

  const china = useChinaGeo();
  // 世界底图只在切到世界地图时才下载
  const world = useWorldGeo(mode === 'world');

  const chinaData = useMemo(() => buildFootprints(china.geo, travelPlaces), [china.geo]);
  const worldData = useMemo(() => buildFootprints(world.geo, worldPlaces), [world.geo]);
  // 国内外地点放一起解析路径：跨国行程（北京→曼谷）需要同时引用两边
  const allPoints = useMemo(
    () => [...chinaData.points, ...worldData.points],
    [chinaData.points, worldData.points],
  );
  const segments = useMemo(() => buildRouteSegments(allPoints, travelTrips), [allPoints]);
  const stats = useMemo(
    () => buildStats(chinaData.points, travelTrips, worldData.points),
    [chinaData.points, worldData.points],
  );
  // 行程按出发日降序排，日期为 YYYY.MM.DD 定长零填充，字典序即时间序
  const trips = useMemo(
    () => [...travelTrips].sort((a, b) => b.dateRange[0].localeCompare(a.dateRange[0])),
    [],
  );

  const isChina = mode === 'china';
  const active = isChina ? china : world;

  const switchMode = (next: MapMode) => {
    if (next === mode) return;
    setMode(next);
    setSelectedTripId(null);
    setHighlightTripId(null);
  };

  /** 点击行程：切到它所属的那张地图、选中定位，并把页面滚回地图 */
  const handleSelectTrip = (id: string | null) => {
    setSelectedTripId(id);
    const trip = id ? travelTrips.find((t) => t.id === id) : null;
    if (!trip) return;
    setMode(trip.scope);
    requestAnimationFrame(() => {
      document.getElementById('travel-map')?.focus({ preventScroll: true });
      scrollToId('travel-map');
    });
  };

  return (
    <div className="min-h-screen site-topic-travel">
      <div className="site-container site-page">
        {/* ===== Hero ===== */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="site-page-intro"
        >
          <div className="flex items-center gap-2 site-topic-label text-sm mb-3">
            <MapPinned className="h-4 w-4" />
            {uiText.nav.travel}
          </div>
          <h1 className="page-title mb-3">
            {uiText.travel.title}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            {uiText.travel.subtitle}
          </p>
        </motion.div>

        <div className="space-y-6">
          <MapSection
            mode={mode}
            chinaGeo={china.geo}
            worldGeo={world.geo}
            mapError={active.error}
            onRetry={active.retry}
            points={isChina ? chinaData.points : worldData.points}
            segments={segments}
            stats={stats}
            trips={trips}
            selectedTripId={selectedTripId}
            onSelectTrip={handleSelectTrip}
            highlightTripId={highlightTripId}
            onModeChange={switchMode}
          />
          {china.geo && <StatsSection stats={stats} />}
          <TimelineSection
            trips={trips}
            segments={segments}
            highlightTripId={highlightTripId}
            onHighlight={setHighlightTripId}
            selectedTripId={selectedTripId}
            onSelectTrip={handleSelectTrip}
          />
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <RelatedLink to="/blog" emoji="📝" title={uiText.related.blog.title} desc={uiText.related.blog.desc} />
          <RelatedLink to="/" emoji="🏠" title={uiText.related.home.title} desc={uiText.related.home.desc} />
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-slate-400 dark:text-slate-500">
          {uiText.travel.dataSource}
        </p>
      </div>
    </div>
  );
};

export default TravelPage;
