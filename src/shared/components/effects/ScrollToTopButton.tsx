import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { uiText } from '@/data/uiText';

const RADIUS = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const ScrollToTopButton = () => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? Math.min(scrollY / maxScroll, 1) : 0);
      setVisible(scrollY > window.innerHeight * 0.5);
    };
    onScroll();
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);
    window.addEventListener('resize', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <button
      type="button"
      onClick={() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
        document.querySelector<HTMLElement>('.site-header .site-brand')?.focus({ preventScroll: true });
      }}
      aria-label={uiText.common.backToTop}
      tabIndex={visible ? 0 : -1}
      title={uiText.common.backToTop}
      aria-hidden={!visible}
      className="site-back-to-top grid place-items-center"
    >
      <svg
        className="absolute inset-0 w-full h-full -rotate-90"
        viewBox="0 0 44 44"
        aria-hidden="true"
      >
        <circle
          cx="22" cy="22" r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="opacity-20"
        />
        <circle
          cx="22" cy="22" r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-100"
        />
      </svg>

      <ArrowUp className="relative h-4 w-4" />
    </button>
  );
};

export default ScrollToTopButton;
