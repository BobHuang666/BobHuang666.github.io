import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, Megaphone, Pause, Play } from 'lucide-react';
import { blogMeta, type BlogMeta } from '@/data/blog';
import { uiText } from '@/data/uiText';

// blogMeta 已排除草稿并按发布日期倒序排列。
const notices = blogMeta.filter(post => post.tags.includes('公告'));
const latest = notices.slice(0, 3);

function NoticeRow({ post }: { post: BlogMeta }) {
  const viewport = useRef<HTMLSpanElement>(null);
  const [scrollable, setScrollable] = useState(false);
  const [paused, setPaused] = useState(false);
  const animation = useRef<Animation>();

  useEffect(() => {
    const box = viewport.current!;
    const text = box.firstElementChild!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function measure() {
      animation.current?.cancel();
      setPaused(false);
      const distance = text.scrollWidth - box.clientWidth;
      const auto = distance > 1 && !motion.matches;
      setScrollable(auto);
      if (!auto) return;
      box.scrollLeft = 0;
      // 每秒约 32 像素，在两端各停留片刻，避免标题突然跳回开头。
      const duration = distance / 32 * 1000 + 3200;
      const end = `translateX(-${distance}px)`;
      animation.current = text.animate([
        { transform: 'none' },
        { transform: 'none', offset: 1600 / duration },
        { transform: end, offset: 1 - 1600 / duration },
        { transform: end },
      ], { duration, direction: 'alternate', iterations: Infinity });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(text);
    motion.addEventListener('change', measure);
    return () => {
      observer.disconnect();
      animation.current?.cancel();
      motion.removeEventListener('change', measure);
    };
  }, []);

  function toggleScroll() {
    if (paused) animation.current?.play();
    else animation.current?.pause();
    setPaused(!paused);
  }

  return (
    <li>
      <Link className="notice-headline" to={`/blog/${post.id}`}>
        <span className="notice-window" ref={viewport}><span>{post.title}</span></span>
      </Link>
      {scrollable ? (
        <button type="button" aria-label={(paused ? '继续滚动' : '暂停滚动') + ' · ' + post.title}
          onClick={toggleScroll}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      ) : <ArrowUpRight size={16} aria-hidden="true" />}
    </li>
  );
}

export function AnnouncementBar() {
  if (!latest.length) return null;
  return (
    <aside className="site-container site-announcement" aria-label={uiText.home.announcements}>
      <header>
        <h2><Megaphone size={18} aria-hidden="true" />{uiText.home.announcements}</h2>
        {notices.length > latest.length && (
          <Link to="/blog?tag=公告">全部公告<ChevronRight size={15} aria-hidden="true" /></Link>
        )}
      </header>
      <ul>{latest.map(post => <NoticeRow key={post.id} post={post} />)}</ul>
    </aside>
  );
}
