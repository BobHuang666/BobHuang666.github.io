import { usePageState } from '@/hooks/usePageMemory';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tracks } from './records';

const stories = [
  {
    title: '春天的两把尺',
    body: '一把藏在车把里，量得出转向的角度。另一把取名「墨尺」，试着衡量一篇议论文里，论据离论点有多远。',
    to: '/projects/ink-ruler', action: '走近墨尺',
  },
  {
    title: '四月，给这两页折个角',
    body: '4 月 10 日，腾讯的实习录用通知。隔天，ICPC 深圳站的一枚铜牌。一个月后再到深圳，目的地从赛场换成了腾讯理财通。',
    to: '/blog/实习感悟', action: '读《腾讯实习》',
  },
  {
    title: '八个字，问了一个秋天',
    body: '八月末，用一篇长文琢磨怎样把话说短。十七天后，整个秋天的悬念，恰好能装进八个字里。保研完了干什么好？',
    to: '/blog/保研完了干什么好', action: '翻开九月的清单',
  },
  {
    title: '从观众席到选手席',
    body: '十月的香港启德，十一月的南京，十二月的南昌。三次倒计时归零，一次舞台亮起，两次题面展开。',
    to: '/travel?years=2026', action: '翻看这一年的行程',
  },
];

export function Overview() {
  const [quarter, setQuarter] = usePageState('quarter', 1);
  const story = stories[quarter];
  return (
    <section className="yr-block yr-overview" id="year-overview" tabIndex={-1} aria-labelledby="overview-title">
      <div className="yr-kicker">全年速览</div>
      <h2 id="overview-title">一行履历，装不下一箱企鹅</h2>
      <p>五月到八月，写进履历只需一行。腾讯理财通，前端开发实习生。</p>
      <p>八月的最后一天，带着一整箱企鹅离开腾讯。同一天，小站多了第一篇长随笔。写的是一段写代码的日子，着墨最多的却是如何表达。</p>
      <div className="yr-almanac">
        <div className="yr-calendar">
          <div className="yr-quarters" role="group" aria-label="按季度看故事">
            {stories.map((s, i) => (
              <button key={s.title} type="button" aria-pressed={quarter === i} aria-controls="quarter-story"
                onClick={() => setQuarter(i)}>{i * 3 + 1}–{i * 3 + 3}月</button>
            ))}
          </div>
          <div className="yr-track" aria-hidden="true"><span>月份</span>
            {Array.from({ length: 12 }, (_, i) => <span key={i}>{i + 1}</span>)}
          </div>
          {tracks.map(row => <div className="yr-track" key={row.label}>
            <strong>{row.label}</strong>
            <span className="sr-only">{Array.from(new Set(row.active)).sort((a,b) => a - b).join('、')}月</span>
            {Array.from({ length: 12 }, (_, i) =>
              <i key={i} aria-hidden="true" data-lit={row.active.includes(i + 1)} data-picked={Math.floor(i / 3) === quarter} />)}
          </div>)}
          <small>色块标记有记录的月份，切换季度可读当季短篇。</small>
        </div>
        <div className="yr-story" id="quarter-story" aria-live="polite" aria-atomic="true">
          <span>2026 / 第{quarter + 1}季度</span>
          <h3>{story.title}</h3>
          <p>{story.body}</p>
          <Link state={{from: 'year'}} to={story.to}>{story.action} <ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
