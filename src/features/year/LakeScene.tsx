import { Code2, GraduationCap, Music2, Plane, Trophy } from 'lucide-react';

const satellites = [
  { Icon: Code2, x: 766, y: 284 },
  { Icon: GraduationCap, x: 899, y: 188 },
  { Icon: Music2, x: 1062, y: 142 },
  { Icon: Trophy, x: 1222, y: 128 },
  { Icon: Plane, x: 1260, y: 216 },
];

/** 全年各专题环绕湖面上空的轨道。 */
function ridge(base: number, phase: number, height: number) {
  let points = '';
  for (let x = 0; x <= 1440; x += 3) {
    const t = x + phase;
    const y = base + Math.sin(t / 83) * height + Math.sin(t / 36) * height * .42
      + Math.sin(t / 12) * 4 + Math.cos(t / 4) * 1.4 + Math.sin(t * 5);
    points += 'L' + x + ',' + Math.round(y);
  }
  return 'M0,455' + points + 'V455Z';
}

export function LakeScene() {
  return <svg className="yr-scene" viewBox="0 0 1440 600" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="yr-sky" x2="0" y2="1">
        <stop stopColor="#16132d" /><stop offset=".42" stopColor="#624477" />
        <stop offset=".7" stopColor="#efa897" /><stop offset="1" stopColor="#e7ad89" />
      </linearGradient>
      <linearGradient id="yr-shade">
        <stop stopColor="#1b142e" /><stop offset=".34" stopColor="#211732" stopOpacity=".94" />
        <stop offset=".69" stopColor="#251634" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="yr-water" x2="0" y2="1">
        <stop stopColor="#ac7792" /><stop offset=".5" stopColor="#5b4375" /><stop offset="1" stopColor="#211832" />
      </linearGradient>
      <radialGradient id="yr-aura">
        <stop stopColor="#ffdfa4" stopOpacity=".9" /><stop offset="1" stopColor="#ff977e" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="yr-moon" x2="0" y2="1">
        <stop stopColor="#fff3c8" /><stop offset="1" stopColor="#ffbf90" />
      </linearGradient>
    </defs>
    <path fill="url(#yr-sky)" d="M0 0H1440V600H0Z" />
    <circle cx="1020" cy="272" r="351" fill="url(#yr-aura)" />
    {Array.from({length: 115}, (_, i) =>
      <circle key={i} fill="#fff8d2" opacity={.28 + i % 5 * .14}
        cx={(i * 827) % 1440} cy={(i * 1937) % 275} r={i % 7 === 0 ? 1.8 : .9} />)}
    <circle cx="1020" cy="272" r="112" fill="url(#yr-moon)" />
    <g fill="none" stroke="#ffddaf">
      <circle cx="1020" cy="272" r="140" opacity=".38" />
      <circle cx="1020" cy="272" r="210" opacity=".23" strokeDasharray="2 6" />
      <ellipse cx="1020" cy="272" rx="368" ry="103" transform="rotate(-22 1020 272)" opacity=".52" />
    </g>
    <g fill="#ffeec0">
      <path d="M800 128l3 12 11 3-11 3-3 12-3-12-11-3 11-3ZM1275 50l2 9 8 2-8 2-2 9-2-9-8-2 8-2Z" />
      <circle cx="1164" cy="109" r="4" />
    </g>
    <g stroke="#38223f" strokeWidth="2.7" fill="none" strokeLinecap="round">
      <path d="M895 246q14 -1 21 9q3 -14 19 -19M946 221q9 -1 14 5q4 -10 14 -11M905 211q7 -1 10 4q3 -7 9 -8M875 262q8 -1 11 5q3 -8 11 -9" />
    </g>
    <path d={ridge(345, 172, 39)} fill="#946286" />
    <path d={ridge(385, 84, 32)} fill="#684b77" />
    <path d={ridge(420, 391, 20)} fill="#43365f" />
    <path fill="url(#yr-water)" d="M0 443H1440V600H0Z" />
    {Array.from({length: 84}, (_, i) =>
      <rect key={i} x={931 + (i * 131) % 157} y={444 + i * 1.72} rx="1"
        width={9 + (i * 23) % 54} height={1 + i % 2} opacity={.9 - i / 100} fill="#ffd59e" />)}
    <path fill="#261d40" d="M1440 361L1372 383L1353 404L1308 410L1270 424L1160 426L1140 438L1106 442L1094 449H1440Z" />
    <g transform="translate(1212,429)" fill="#241832">
      <path d="M-69 0V-14H-58V-31H58V-14H69V0ZM-3 -125L0 -166L3 -125Z" />
      {[0, 1, 2].map(i =>
        <g key={i} transform={'translate(0,' + (-26 - i * 35) + ') scale(' + (1 - i * .115) + ',1)'}>
          <rect x="-50" y="-29" width="100" height="30" />
          {Array.from({length: 11}, (_, j) => <rect key={j} x={j * 8 - 42} y="-24" width="4" height="15" fill="#ffd18d" />)}
          <path d="M-78 -40Q-56 -24 -20 -47L-17 -53H17L20 -47Q56 -24 78 -40L67 -27L52 -24H-52L-67 -27ZM-63 -7H63V-3H-63Z" />
          <path d="M-75 -37Q-56 -24 -20 -47H20Q56 -24 75 -37" fill="none" stroke="#ffbd7c" strokeWidth="1.5" />
        </g>)}
    </g>
    <path d="M1440 467Q1338 479 1290 511L1223 526L1183 557L983 600H1440ZM0 347L734 407L799 459L884 467L935 513L994 532L885 549L950 600H0Z" fill="#211934" />
    <path className="yr-scene-shade" fill="url(#yr-shade)" d="M0 0H1440V600H0Z" />
    <path d="M766 284Q893 164 1062 142T1222 128Q1302 129 1260 216" stroke="#ffe7bf" fill="none" strokeDasharray="3 7" strokeWidth="2" />
    {satellites.map(({ Icon, x, y }) => <g key={x} transform={`translate(${x} ${y})`}>
      <circle r="31" fill="#ffda8b" fillOpacity=".13"/>
      <circle r="24" fill="#36264c" stroke="#ffe4b5" strokeWidth="1.6"/>
      <Icon x="-13" y="-13" size="26" strokeWidth={1.8} color="#ffebc6"/>
    </g>)}
  </svg>;
}
