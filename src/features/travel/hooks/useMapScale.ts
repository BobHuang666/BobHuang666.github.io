import { useEffect, useState, type RefObject } from 'react';

/** 每个 CSS 像素对应的 SVG 坐标长度，同时考虑地图容器大小和缩放。 */
export function useMapScale(svg: RefObject<SVGSVGElement>, viewWidth: number) {
  const [width, setWidth] = useState(720);
  useEffect(() => {
    if (!svg.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, [svg]);

  return viewWidth / width;
}
