import { useEffect, useId, useRef } from 'react';

const spectra = {
  journal: ['#ffe6ba', '#e49b87', '#653882'],
  travel: ['#b7ffec', '#51b9b2', '#43317d'],
  profile: ['#eee0ff', '#af88ed', '#502c87'],
  fandom: ['#ffdcc2', '#f981ae', '#712b72'],
  friends: ['#ffe5b6', '#f5af60', '#913d70'],
};
export type Scene = keyof typeof spectra;

const stars = Array.from({ length: 71 }, (_, i) => ({
  x: ((i + 13) * 197.7) % 640,
  y: (i * i * 293.9 + 73) % 260,
  r: i % 9 === 0 ? 1.8 : i % 4 === 0 ? 1.1 : 0.75,
}));

/** 共用同一片夜空。页头可见时，导航也使用主城配色。 */
export function OrbitScene({ scene }: { scene: Scene }) {
  const key = useId().replaceAll(':', '');
  const ref = useRef<SVGSVGElement>(null);
  const [light, middle, shadow] = spectra[scene];
  useEffect(() => {
    const art = ref.current;
    const header = art?.closest('header');
    if (!art || !header) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        art.dataset.visible = String(entry.isIntersecting);
      },
      { rootMargin: '-66px 0px 0px' },
    );
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  return (
    <svg ref={ref} aria-hidden="true" className="orbit-scene" viewBox="0 0 640 260" fill="none">
      <defs>
        <radialGradient id={key + 'sphere'} cx=".24" cy=".13" r=".89">
          <stop stopColor={light} />
          <stop offset=".38" stopColor={middle} />
          <stop offset=".79" stopColor={shadow} />
          <stop offset="1" stopColor="#241732" />
        </radialGradient>
        <radialGradient id={key + 'halo'}>
          <stop stopColor={middle} stopOpacity=".45" />
          <stop offset="1" stopColor={shadow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={key + 'ring'}>
          <stop stopColor={middle} stopOpacity=".1" />
          <stop offset=".44" stopColor={light} />
          <stop offset=".74" stopColor={light} stopOpacity=".75" />
          <stop offset="1" stopColor={middle} stopOpacity=".18" />
        </linearGradient>
        <clipPath id={key + 'face'}>
          <circle r="72" />
        </clipPath>
      </defs>
      {stars.map(({ x, y, r }, i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff5e5" opacity={0.35 + (i % 5) * 0.12} />
      ))}
      <g transform="translate(378 128)">
        <circle r="210" fill={`url(#${key}halo)`} />
        <g transform="rotate(-17)" stroke={light} strokeWidth=".9">
          <ellipse rx="333" ry="91" opacity=".19" />
          <ellipse rx="277" ry="76" strokeDasharray="2 6" opacity=".46" />
          <ellipse rx="169" ry="45" opacity=".4" />
        </g>
        <circle r="72" fill={`url(#${key}sphere)`} stroke={light} strokeOpacity=".52" />
        <g clipPath={`url(#${key}face)`} stroke={light} transform="rotate(-17)">
          {scene === 'travel' ? (
            <g opacity=".46" strokeWidth="1.3">
              {[-42, 0, 42].map((y) => (
                <ellipse key={y} cy={y} rx={y ? 60 : 72} ry={y ? 11 : 14} />
              ))}
              {[25, 52].map((x) => (
                <ellipse key={x} rx={x} ry="72" />
              ))}
            </g>
          ) : scene === 'fandom' ? (
            <>
              {Array.from({ length: 13 }, (_, i) => (
                <circle key={i} r={25 + i * 3.6} opacity=".28" />
              ))}
              <circle r="19" fill={light} opacity=".9" />
              <circle r="5" fill={shadow} />
            </>
          ) : (
            Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`M-90 ${i * 10 - 70} q56 27 180 -9`}
                strokeWidth={[2, 7, 1, 3][i % 4]}
                opacity={i % 3 === 0 ? 0.2 : 0.09}
              />
            ))
          )}
        </g>
        <g transform="rotate(-17)" stroke={`url(#${key}ring)`}>
          <path d="M-70 -26C-242 4 -102 48 42 37S216 -22 71 -28" strokeWidth="3" />
          <path d="M-65 -33C-287 -2 -121 61 50 44S258 -31 65 -34" strokeWidth="1.2" />
        </g>
        <circle cx="-174" cy="70" r="16" fill={`url(#${key}sphere)`} stroke={light} strokeOpacity=".6" />
        <circle cx="157" cy="-65" r={scene === 'friends' ? 32 : 8} fill={`url(#${key}sphere)`} />
        <g fill="#ffe0a4">
          <path d="M-124 -80q2 15 14 16-12 1-14 16-2-15-14-16 12-1 14-16M147 39q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11" />
          <circle r="3.5" cx="-261" cy="92" />
          <circle r="2" cx="193" cy="-11" />
        </g>
      </g>
    </svg>
  );
}
