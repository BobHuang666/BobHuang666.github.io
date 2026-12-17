/** 404 页的弹弹球小游戏 */
import { uiText } from '@/data/uiText';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

// ── 画布与物理常量 ────────────────────────────────────────
const CW = 420, CH = 260;
const PW = 84, PH = 10;
const BR = 9;
const INIT_SPEED = 3.8;
const PADDLE_Y = CH - 28;

type Phase = 'idle' | 'playing' | 'over';

interface GameState {
  phase: Phase;
  ball: { x: number; y: number; vx: number; vy: number };
  paddleX: number;
  targetX: number;
  score: number;
  keysDown: Set<string>;
  raf: number;
}

/**
 * 物理状态全部走 ref，React state 只负责阶段与分数展示；
 * 键盘 / 鼠标 / 触屏皆可控挡板，空格或点击开始。
 */
const BallGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const stRef = useRef<GameState>({
    phase: 'idle',
    ball: { x: CW / 2, y: CH / 3, vx: 2.4, vy: INIT_SPEED },
    paddleX: CW / 2 - PW / 2,
    targetX: CW / 2 - PW / 2,
    score: 0,
    keysDown: new Set(),
    raf: 0,
  });
  const [phase, setPhase] = useState<Phase>('idle');
  const [score, setScore] = useState(0);

  const resetBall = () => {
    const s = stRef.current;
    const dir = Math.random() > 0.5 ? 1 : -1;
    const angle = Math.random() * 0.5 + 0.3; // 0.3-0.8 rad
    s.ball = {
      x: CW / 2,
      y: CH / 3,
      vx: dir * Math.cos(angle) * INIT_SPEED,
      vy: Math.abs(Math.sin(angle) * INIT_SPEED) || INIT_SPEED,
    };
    s.paddleX = CW / 2 - PW / 2;
    s.targetX = CW / 2 - PW / 2;
    s.score = 0;
  };

  const start = () => {
    resetBall();
    stRef.current.phase = 'playing';
    setPhase('playing');
    setScore(0);
  };

  const moveWithKey = (event: KeyboardEvent<HTMLCanvasElement>, pressed: boolean) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (!['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(key)) return;
    event.preventDefault();
    if (pressed) stRef.current.keysDown.add(key);
    else stRef.current.keysDown.delete(key);
  };

  useEffect(() => {
    if (phase === 'playing') {
      canvasRef.current?.focus({ preventScroll: true });
    } else if (phase === 'over' && document.activeElement === canvasRef.current) {
      playButton.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const toCanvasX = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      return (clientX - rect.left) * (CW / rect.width);
    };
    const onMouseMove = (e: MouseEvent) => { stRef.current.targetX = toCanvasX(e.clientX) - PW / 2; };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      stRef.current.targetX = toCanvasX(e.touches[0].clientX) - PW / 2;
    };
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });

    // ── 渲染 ─────────────────────────────────────────────
    const draw = () => {
      const { ball, paddleX, score: sc } = stRef.current;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, CW, CH);
      ctx.strokeStyle = 'rgba(99,102,241,0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= CW; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CH); ctx.stroke(); }
      for (let y = 0; y <= CH; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CW, y); ctx.stroke(); }

      const wallGrad = ctx.createLinearGradient(0, 0, CW, 0);
      wallGrad.addColorStop(0, 'rgba(99,102,241,0)');
      wallGrad.addColorStop(0.5, 'rgba(139,92,246,0.6)');
      wallGrad.addColorStop(1, 'rgba(99,102,241,0)');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, CW, 3);

      const pg = ctx.createLinearGradient(paddleX, 0, paddleX + PW, 0);
      pg.addColorStop(0, '#6366f1');
      pg.addColorStop(1, '#8b5cf6');
      ctx.shadowColor = '#6366f1';
      ctx.shadowBlur = 14;
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(paddleX, PADDLE_Y, PW, PH, 5);
      ctx.fill();
      ctx.shadowBlur = 0;

      const bg = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, BR);
      bg.addColorStop(0, '#e0d7ff');
      bg.addColorStop(1, '#a78bfa');
      ctx.shadowColor = '#c4b5fd';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BR, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = 'rgba(203,213,225,0.7)';
      ctx.font = '700 13px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`SCORE  ${sc}`, CW - 12, 20);
      ctx.textAlign = 'left';
    };

    // ── 物理循环：球速随得分递增，落板底部即结束 ──────────
    const tick = () => {
      const s = stRef.current;

      if (s.phase === 'playing') {
        const keySpeed = 9;
        if (s.keysDown.has('ArrowLeft') || s.keysDown.has('a')) s.targetX -= keySpeed;
        if (s.keysDown.has('ArrowRight') || s.keysDown.has('d')) s.targetX += keySpeed;
        s.targetX = Math.max(0, Math.min(CW - PW, s.targetX));
        s.paddleX += (s.targetX - s.paddleX) * 0.18;

        const mult = 1 + s.score * 0.028;
        s.ball.x += s.ball.vx * mult;
        s.ball.y += s.ball.vy * mult;

        if (s.ball.x - BR <= 0) { s.ball.vx = Math.abs(s.ball.vx); s.ball.x = BR; }
        if (s.ball.x + BR >= CW) { s.ball.vx = -Math.abs(s.ball.vx); s.ball.x = CW - BR; }
        if (s.ball.y - BR <= 0) { s.ball.vy = Math.abs(s.ball.vy); s.ball.y = BR; }

        // 挡板碰撞：按落点偏移决定反弹角度
        if (
          s.ball.vy > 0 &&
          s.ball.y + BR >= PADDLE_Y &&
          s.ball.y <= PADDLE_Y + PH + 5 &&
          s.ball.x + BR >= s.paddleX &&
          s.ball.x - BR <= s.paddleX + PW
        ) {
          const hit = (s.ball.x - s.paddleX) / PW - 0.5; // -0.5 ~ 0.5
          s.ball.vx = hit * 8;
          s.ball.vy = -Math.abs(s.ball.vy);
          s.ball.y = PADDLE_Y - BR;
          s.score++;
          setScore(s.score);
        }

        if (s.ball.y - BR > CH) {
          s.phase = 'over';
          setPhase('over');
        }
      }

      draw();
      if (s.phase === 'playing') s.raf = requestAnimationFrame(tick);
    };

    const st = stRef.current;
    if (phase === 'playing') st.raf = requestAnimationFrame(tick);
    else draw();

    return () => {
      cancelAnimationFrame(st.raf);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('touchmove', onTouchMove);
    };
  }, [phase]);

  return (
    <div className="relative select-none">
      <canvas
        ref={canvasRef}
        width={CW}
        height={CH}
        tabIndex={phase === 'playing' ? 0 : -1}
        aria-label={uiText.errors.game.controls}
        onKeyDown={(event) => moveWithKey(event, true)}
        onKeyUp={(event) => moveWithKey(event, false)}
        onBlur={() => stRef.current.keysDown.clear()}
        className={`rounded-xl border border-indigo-900/40 w-full max-w-[420px] ${phase === 'playing' ? 'cursor-none touch-none' : ''}`}
        style={{ imageRendering: 'pixelated' }}
      />

      {phase !== 'playing' && (
        <button
          ref={playButton}
          type="button"
          onClick={start}
          className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-slate-950/60 backdrop-blur-sm gap-2"
        >
          {phase === 'over' ? (
            <>
              <span className="text-rose-400 text-xl font-bold">{uiText.errors.game.over}</span>
              <span className="text-slate-200 text-sm">{uiText.errors.game.score} <strong>{score}</strong></span>
            </>
          ) : <span className="text-slate-300 text-xs">{uiText.errors.game.controls}</span>}
          <span className="text-indigo-300 text-base font-bold">{phase === 'idle' ? uiText.errors.game.start : uiText.errors.game.again}</span>
        </button>
      )}
    </div>
  );
};

export default BallGame;
