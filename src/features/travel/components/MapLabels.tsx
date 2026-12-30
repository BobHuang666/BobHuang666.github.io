import type { FootprintPoint } from '../utils/footprint';

interface Props {
  points: FootprintPoint[];
  project: (lng: number, lat: number) => [number, number];
  view: { x: number; y: number; w: number; h: number };
  scale: number;
  selectedId: string | null;
}

/** 在点位四周尝试放下地名。缩小时先保证可以看到标记，放大后再补上重叠的地名。 */
export function MapLabels({ points, project, view, scale, selectedId }: Props) {
  const markers = points
    .map(({ lng, lat, place }) => {
      const [x, y] = project(lng, lat);
      return { place, x: (x - view.x) / scale, y: (y - view.y) / scale };
    })
    .sort((a, b) => Number(b.place.id === selectedId) - Number(a.place.id === selectedId));
  const occupied = markers.map(({ x, y }) => ({ left: x - 7, right: x + 7, top: y - 7, bottom: y + 7 }));

  return (
    <g transform={`translate(${view.x} ${view.y}) scale(${scale})`} pointerEvents="none" aria-hidden="true">
      {markers.map(({ x, y, place }) => {
        if (x < 0 || y < 0 || x > view.w / scale || y > view.h / scale) return null;
        const label = place.region || place.name;
        const w = label.length * 13 + 10;
        const positions = [
          [x + 10, y - 11],
          [x - w - 10, y - 11],
          [x - w / 2, y - 33],
          [x - w / 2, y + 11],
        ];
        const pos = positions.find(
          ([l, t]) =>
            l >= 0 &&
            t >= 0 &&
            l + w <= view.w / scale &&
            t + 22 <= view.h / scale &&
            !occupied.some((box) => l < box.right && l + w > box.left && t < box.bottom && t + 22 > box.top),
        );
        if (!pos) return null;
        const [left, top] = pos;
        occupied.push({ left, right: left + w, top, bottom: top + 22 });
        return (
          <g key={place.id} transform={`translate(${left} ${top})`}>
            <rect width={w} height={22} rx={5} fill="var(--surface)" stroke="var(--line)" />
            <text x={w / 2} y={16} textAnchor="middle" fill="var(--ink)" fontSize={13} fontWeight={600}>
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
