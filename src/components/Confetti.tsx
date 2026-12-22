import { useEffect, useRef } from 'react';

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vr: number;
  color: string;
  shape: 0 | 1 | 2;
  life: number;
}

const COLORS = ['#D9A441', '#B85332', '#144237', '#C0392B', '#3A6FD8', '#F2C94C', '#7A5BA6'];

/** Lightweight canvas confetti, listening to `sfv-confetti` events. */
export default function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let parts: P[] = [];
    let raf = 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      parts = parts.filter((p) => p.life > 0 && p.y < window.innerHeight + 30);
      for (const p of parts) {
        p.vy += 0.22;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 1;
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 0) ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        else if (p.shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            ctx.lineTo(Math.cos(a) * p.r, Math.sin(a) * p.r);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(tick) : 0;
    };

    const onBurst = (e: Event) => {
      const { x, y, amount } = (e as CustomEvent<{ x: number; y: number; amount: number }>).detail;
      const n = reduce ? 0 : amount;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 3 + Math.random() * 8;
        parts.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 5,
          r: 4 + Math.random() * 4,
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 0.4,
          color: COLORS[i % COLORS.length],
          shape: (i % 3) as 0 | 1 | 2,
          life: 90 + Math.random() * 50,
        });
      }
      if (!raf && parts.length) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('sfv-confetti', onBurst);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('sfv-confetti', onBurst);
    };
  }, []);
  return <canvas ref={ref} className="confetti-canvas" aria-hidden />;
}
