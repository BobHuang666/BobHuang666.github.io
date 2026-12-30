/** 全局鼠标跟随粒子尾迹画布 */
import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  decay: number;
  hue: number;
  sat: number;
  lit: number;
}

const SPAWN_COUNT = 2;        // 减少每帧生成数量
const BASE_RADIUS = 2.5;      // 缩小粒子半径
const HUES_LIGHT = [250, 270, 290, 330, 210]; // indigo / violet / pink / blue
const HUES_DARK  = [190, 210, 260, 170, 220];  // cyan / blue / purple / teal

/**
 * pointer-events:none 不拦截交互；
 * 仅在鼠标移动产生尾迹后更新画布，并响应系统的减少动态效果设置。
 */
const MouseParticles = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.home-district');
    if (!hero) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let particles: Particle[] = [];
    let frame = 0;

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const alive: Particle[] = [];
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // 轻微重力
        p.r *= 0.97;
        p.alpha -= p.decay;
        if (p.alpha > 0 && p.r > 0.3) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue},${p.sat}%,${p.lit}%,${p.alpha.toFixed(3)})`;
          ctx.fill();
          alive.push(p);
        }
      }
      particles = alive;
      frame = alive.length > 0 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reducedMotion.matches) return;

      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      const isDark = document.documentElement.classList.contains('dark');
      const hues = isDark ? HUES_DARK : HUES_LIGHT;
      for (let i = 0; i < SPAWN_COUNT; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.6 + 0.4;
        particles.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          r: Math.random() * BASE_RADIUS + 1.5,
          alpha: Math.random() * 0.25 + 0.2,
          decay: Math.random() * 0.022 + 0.028,
          hue: hues[Math.floor(Math.random() * hues.length)],
          sat: isDark ? 90 : 75,
          lit: isDark ? 70 : 58,
        });
      }

      if (frame === 0) frame = requestAnimationFrame(tick);
    };

    const clearTrail = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      particles = [];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    reducedMotion.addEventListener('change', clearTrail);

    return () => {
      clearTrail();
      hero.removeEventListener('pointermove', onMove);
      reducedMotion.removeEventListener('change', clearTrail);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="mouse-particles fixed inset-0 z-[50] pointer-events-none"
      width={0}
      height={0}
      aria-hidden="true"
    />
  );
};

export default MouseParticles;
