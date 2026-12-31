import { useSearchParams } from 'react-router-dom';
import { PageIntro } from '@/shared/components/layout/PageIntro';
/** 足迹地图页：地图模式切换、行程选中与区块编排 */
import { useMemo, useState } from 'react';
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
import './travel.css';

const TravelPage = () => {
  usePageMeta(uiText.nav.travel, uiText.travel.subtitle);
  const [params, setParams] = useSearchParams();
  const trip = travelTrips.find(item => item.id === params.get('trip'));
  const mode: MapMode = trip?.scope ?? (params.get('map') === 'world' ? 'world' : 'china');
  const selectedTripId = trip?.id ?? null;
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

  function switchMode(next: MapMode) {
    if (next === mode) return;
    const query = new URLSearchParams(params);
    query.delete('trip');
    query.delete('restoreRoutes');
    query.delete('place');
    query.set('map', next);
    setParams(query, { replace: true });
    setHighlightTripId(null);
  }

  function handleSelectTrip(id: string | null) {
    const query = new URLSearchParams(params);
    if (id) {
      query.set('trip', id);
      // 选中行程时显示路线，退出后恢复之前的开关。
      if (query.get('routes') === 'off') query.set('restoreRoutes', 'off');
      query.delete('routes');
    } else {
      query.delete('trip');
      if (query.get('restoreRoutes') === 'off') query.set('routes', 'off');
      query.delete('restoreRoutes');
    }
    query.delete('place');
    setParams(query, { replace: true });
    setHighlightTripId(null);
    requestAnimationFrame(() => {
      document.getElementById('travel-map')?.focus({ preventScroll: true });
      scrollToId('travel-map');
    });
  }

  return (
    <div className="min-h-screen site-topic-travel">
      <div className="site-container site-page">
        <PageIntro scene="travel" label={<><MapPinned size={16} />{uiText.nav.travel}</>} title={uiText.travel.title}>
          <p>{china.geo ? `累计到访 ${stats.cityCount} 座城市 · ${stats.provinceCount} 个省级行政区` : china.error ? '暂时无法读取城市统计' : '正在整理足迹…'}</p>
        </PageIntro>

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
          {!china.error && (
            <section className="travel-total" aria-busy={!china.geo}>
              <h2>全部行程统计</h2>
              <StatsSection stats={stats} pending={!china.geo} />
            </section>
          )}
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
          <RelatedLink to="/blog" title={uiText.related.blog.title} desc={uiText.related.blog.desc} />
          <RelatedLink to="/" title={uiText.related.home.title} desc={uiText.related.home.desc} />
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-slate-400 dark:text-slate-500">
          {uiText.travel.dataSource}
        </p>
      </div>
    </div>
  );
};

export default TravelPage;
