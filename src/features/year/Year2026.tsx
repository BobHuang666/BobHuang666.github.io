import { usePageState } from '@/hooks/usePageMemory';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Bike, ChevronUp, MapPinned, Orbit, Ticket } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { SmartImage } from '@/shared/components/ui/SmartImage';
import { awardPath } from '@/data/awards';
import { formatAwardDate } from '@/utils/awardDate';
import { LakeScene } from './LakeScene';
import { Overview } from './Overview';
import { announcements, builds, education, honors, papers, publications, roles, shows, studies, travelDays, trips, visits, writing } from './records';
import './year.css';

const chapters = [
  ['trips', trips.length, '段行程'],
  ['awards', honors.length, '项荣誉'],
  ['roles', roles.length, '段经历'],
  ['projects', builds.length + studies.length + papers.length, '项成果'],
  ['shows', shows.length, '场演出'],
  ['writing', writing.length, '篇文章'],
] as const;

const journeyNotes: Record<string, string> = {
  'trip-nanchang-2026': '南昌的赛程落幕，鄱阳湖正逢候鸟越冬。七天的行程，后三天留给了吴城和庐山。',
  'trip-nanjing-2026': '南京航空航天大学记下一枚铜牌。赛场以外，六朝古都还有钟山、夫子庙和南京博物院。',
  'trip-shanwei-2026': '中秋晚会把人带到汕尾，金町湾和红海湾把这段行程写成了海岸线。',
  'trip-beijing-2026': '天安门广场的升旗仪式，什刹海的水面。九月的北京，还串起了北师大、北电和中戏。',
  'trip-huizhou-2026': '深圳往返，只用一天。循着西湖、合江楼和东坡祠，读了一小段惠州。',
};

function jump(id: string) {
  const section = document.getElementById('year-' + id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

function Journeys() {
  const [active, setActive] = usePageState('trip', trips[0]);
  return <section className="yr-block" id="year-trips" tabIndex={-1} aria-labelledby="yr-travel-title">
    <div className="yr-kicker"><span>01</span> 足迹</div>
    <h2 id="yr-travel-title">{travelDays} 天，写在地图上</h2>
    <p>这一年，地图上有十三天是 ICPC 带来的。南京六天，江西七天。赛程表上的两个地名，展开来还有钟山的林荫、吴城的候鸟和庐山的湖光。</p>
    <div className="yr-journey">
      <div className="yr-options" role="group" aria-label="选择行程">
        {trips.map(trip => <button key={trip.id} type="button" aria-pressed={active.id === trip.id}
          aria-controls="yr-route" onClick={() => setActive(trip)}>
          <time>{trip.dateRange[0].slice(5)}</time><span>{trip.title}</span><ArrowRight size={16} />
        </button>)}
      </div>
      <div id="yr-route" className="yr-route" aria-live="polite">
        <div><MapPinned size={18}/>{active.days} 天 <span>·</span> {active.dateRange[0].slice(5)}
          {active.days > 1 && ' — ' + active.dateRange[1].slice(5)}</div>
        <h3>{active.title}</h3>
        <ol>{active.stops.map((stop, i) => <li key={i}>{stop}</li>)}</ol>
        {journeyNotes[active.id] && <p>{journeyNotes[active.id]}</p>}
        <Link to={'/travel?trip=' + active.id}>查看行程地图 <ArrowUpRight size={17} /></Link>
      </div>
    </div>
    <Link className="yr-side-note" state={{from: 'year'}} to="/blog/保研完了干什么好">
      <strong>地图之外，随笔补了几站 <ArrowUpRight size={16} /></strong>
      <span>十月的几页，夹着广州塔的夜景、外伶仃岛和桂山岛的三天，还有香港启德的一场演唱会。</span>
    </Link>
  </section>;
}

function Highlights() {
  const [category, setCategory] = usePageState('category', '全部');
  const filtered = honors.filter(a => category === '全部' || a.category === category);
  return <section className="yr-block" id="year-awards" tabIndex={-1} aria-labelledby="yr-award-title">
    <div className="yr-kicker"><span>02</span> 获奖记录</div>
    <h2 id="yr-award-title">有一份荣誉，写着社团的名字</h2>
    <p>深圳和南京，各留下一枚 ICPC 铜牌。回到学校，站到了赛场的另一侧，和社员们一起办校赛、组织周赛、开设算法讲堂。社长任期结束四个月后，程序设计竞赛社获评「优秀学生社团」。</p>
    <div className="yr-filters" role="group" aria-label="按荣誉类别筛选">
      {['全部', ...new Set(honors.map(a => a.category))].map(c =>
        <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
          {c} <b>{c === '全部' ? honors.length : honors.filter(a => a.category === c).length}</b>
        </button>)}
    </div>
    <div className="yr-honors" aria-live="polite">
      {filtered.map(a => <Link key={a.id} to={awardPath(a.id)}>
        <time>{a.day ? formatAwardDate(a.year, a.month, a.day).slice(5) : a.month ? a.month + '月' : a.year}</time>
        <div><strong>{a.title}</strong><small>{a.organization}</small></div>
        <span>{a.category}</span><ArrowUpRight size={17} />
      </Link>)}
    </div>
  </section>;
}

function Work() {
  return <section className="yr-block" id="year-roles" tabIndex={-1} aria-labelledby="yr-role-title">
    <div className="yr-kicker"><span>03</span> 校园与实习</div>
    <h2 id="yr-role-title">沉默了两场评审之后</h2>
    <p>最初两次需求评审，一言未发。接手 AI 理财管家后，从代码里读出的疑问，成了与产品、后端讨论的开场白。再后来，那个沉默的实习生也发起并主持了一场会。</p>
    {education && <p>在{education.school}读{education.major}的这一年，校园与职场有四个月的交集。五月到八月，既是腾讯的实习期，也是程序设计竞赛社社长任期的最后一段。</p>}
    <div className="yr-periods">
      <div className="yr-axis" aria-hidden="true">
        {Array.from({length: 12}, (_, i) => <span key={i}>{i+1}月</span>)}
      </div>
      {roles.map(role => <Link to={role.href} key={role.org + role.role}>
        <div><strong>{role.role} <ArrowUpRight size={15} /></strong><small>{role.org}</small></div>
        <div className="yr-range" aria-label={role.startMonth + '月至' + role.endMonth + '月'}>
          <span style={{gridColumn: role.startMonth + ' / ' + (role.endMonth + 1)}}>
            {role.startMonth}–{role.endMonth}月
          </span>
        </div>
      </Link>)}
    </div>
    <Link state={{from: 'year'}} to="/blog/实习感悟" className="yr-more">读《腾讯实习》 <ArrowRight size={16} /></Link>
  </section>;
}

function Projects() {
  return <section className="yr-block" id="year-projects" tabIndex={-1} aria-labelledby="yr-project-title">
    <div className="yr-kicker"><span>04</span> 项目与科研</div>
    <h2 id="yr-project-title">一条反馈，要走多远？</h2>
    <p>从一段论证到页边的一行批注，从车把上细微的偏转到虚拟公路上的一道弯。十二月，问题移到低空。十五架无人机共用一段频谱，彼此之间，什么时候才需要通信？</p>
    {builds.map(project => <Link key={project.id} className="yr-ink" state={{from: 'year'}} to={'/projects/' + project.id}>
      <SmartImage src={project.image} alt="" width={project.imageSize[0]} height={project.imageSize[1]} fallbackTitle={project.title} />
      <div>
        <small>{project.role} · {project.timeline}</small>
        <h3>{project.title} <ArrowUpRight size={19} /></h3>
        <p>{project.id === 'ink-ruler' ? '负责前后端架构与模型接入。团队训练的模型从逻辑、语言和素材三个角度，给中学生的议论文写批注。' : project.contribution}</p>
      </div>
    </Link>)}
    <div className="yr-lab">
      {publications.map(work => <Link key={work.title} to="/profile?tab=research">
        <small>{work.date} · {work.type}</small>
        <h3>{work.title} <ArrowUpRight size={17}/></h3>
        <p>四月，墨尺完成软件著作权登记。七月，「墨尺衡文」获京师杯课外学术科技作品竞赛一等奖。</p>
      </Link>)}
      {studies.map(r => <Link key={r.title} to="/profile?tab=research">
        <small>{r.period} · {r.level}大创</small>
        <h3>{r.title} <ArrowUpRight size={17}/></h3>
        <p>负责蓝牙传输、虚拟场景与转向响应。历时近一年的课题于五月结项，原型调试的经验也带到了会同书院的分享会。</p>
        <Bike aria-hidden="true" size={88} />
      </Link>)}
    </div>
    {papers.map(paper => <Link key={paper.id} className="yr-paper" state={{from: 'year'}} to={paper.path}>
      <small>{paper.month} · 论文{paper.status} · {paper.role}</small>
      <h3>{paper.titleParts.map(part => <span key={part}>{part}</span>)} <ArrowUpRight size={18} /></h3>
      <p>在理想触发条件下，约 93% 的仿真时隙无需交换跨机信道信息。让机群学会何时沉默，也是一道通信题。</p>
      <span>{paper.venue}</span>
    </Link>)}
  </section>;
}

function Offstage() {
  return <section className="yr-block" id="year-shows" tabIndex={-1} aria-labelledby="yr-show-title">
    <div className="yr-kicker"><span>05</span> 演出与打卡</div>
    <h2 id="yr-show-title">七月的前奏，响在地铁站</h2>
    <p>R.E.D 深圳站的第一束光，来自宝体站的灯箱。第一次去看 BETTY，第二次去看团体应援。等到体育中心的灯光亮起，这场演出已经有了长达八天的前奏。</p>
    <div className="yr-after">
      <div className="yr-gigs">
        <h3>{shows.length} 场演出</h3>
        {shows.map(show => <div key={show.id}>
          <time>{show.date.slice(5).replace('-', '.')}</time>
          <div><strong>{show.tour}</strong><small>{show.city} · {show.venue}</small></div>
        </div>)}
        <Link to="/fandom?tab=concerts"><Ticket size={18} />看演出记录 <ArrowRight size={16}/></Link>
      </div>
      <aside className="yr-visits" aria-label="打卡记录">
        <h3>{visits.length} 次打卡</h3>
        {visits.map(v => <div key={v.id}>
          <time>{v.date.slice(5).replace('-', '.')}</time>
          <div><strong>{v.place}</strong><small>{v.note}</small></div>
        </div>)}
        <Link to="/fandom?tab=checkin">打开打卡记录 <ArrowRight size={16} /></Link>
      </aside>
    </div>
  </section>;
}

function Writing() {
  const [expanded, setExpanded] = usePageState('announcements', false);
  return <section className="yr-block" id="year-writing" tabIndex={-1} aria-labelledby="yr-writing-title">
    <div className="yr-kicker"><span>06</span> 写作与小站</div>
    <h2 id="yr-writing-title">一页不必打分的纸</h2>
    <p>年初，替议论文写评语。盛夏，轮到自己的答辩稿几经删改。到了秋天，博客里有了实习随笔、两段关于皮影与舞台的摘录，还有一个可以慢慢作答的问题。</p>
    <div className="yr-reading">
      <div className="yr-quote">
        <span>09.17 / 随笔</span>
        <p className="yr-quote-title">保研完了，<br/>干什么好？</p>
        <Link state={{from: 'year'}} to="/blog/保研完了干什么好">读这篇随笔 <ArrowUpRight size={16}/></Link>
      </div>
      <div className="yr-posts">
        {writing.map(post => <Link state={{from: 'year'}} to={'/blog/' + post.id} key={post.id}>
          <time>{post.publishDate.slice(5).replace('-', '.')}</time>
          <div><strong>{post.title}</strong><small>{post.id === '一点摘录' ? '摘自 R.E.D · 皮影戏与舞台' : post.category}</small></div>
          <ArrowUpRight size={16}/>
        </Link>)}
        <details open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}><summary>小站公告 · {announcements.length} 则</summary>
          {announcements.map(post => <Link state={{from: 'year'}} to={'/blog/' + post.id} key={post.id}>
            <time>{post.publishDate.slice(5).replace('-', '.')}</time><span>{post.title}</span><ArrowUpRight size={16}/>
          </Link>)}
        </details>
      </div>
    </div>
    <div className="yr-finale">
      <h3>留给十二月的页边</h3>
      <p>九月那张清单，写到了南京。<br/>没写到南昌，没写到吴城，也没写到鄱阳湖。</p>
      <p>幸好，页边留得足够宽。<br/>还容得下一行候鸟。</p>
    </div>
  </section>;
}

export default function Year2026() {
  usePageMeta('2026 年度报告', '写在页边的这一年。翻开 Bob 的 2026，读一行履历之外的故事，循着两张赛程表去看山湖与候鸟。');
  return <article className="annual">
    <header className="yr-cover" id="year-cover" tabIndex={-1}>
      <LakeScene />
      <div className="site-container">
        <div className="yr-byline"><Orbit size={19} />BOB HUANG / 年度报告</div>
        <h1>2026<span className="sr-only"> 年度报告 · 写在页边的这一年</span></h1>
        <p>若把这一年印成书，<br/>请把页边留得宽一些。</p>
        <button type="button" onClick={() => jump('overview')}>翻开这一年 <ArrowDown size={17} /></button>
      </div>
    </header>
    <div className="site-container yr-body">
      <nav className="yr-index" aria-label="年度报告章节">
        {chapters.map(([key, value, label]) => <button key={key} type="button" onClick={() => jump(key)}>
          <strong>{value}</strong><span>{label}</span><ArrowDown size={16}/>
        </button>)}
      </nav>
      <Overview />
      <Journeys />
      <Highlights />
      <Work />
      <Projects />
      <Offstage />
      <Writing />
      <footer className="yr-end">
        <button type="button" onClick={() => jump('cover')}><ChevronUp size={18} />回到封面</button>
        <Link to="/">返回主城 <ArrowRight size={17}/></Link>
      </footer>
    </div>
  </article>;
}
