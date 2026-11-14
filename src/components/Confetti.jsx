import { useEffect, useRef } from 'react';

/**
 * Lightweight canvas confetti burst (no dependency). Fires whenever `fireKey`
 * changes to a truthy value. Skipped entirely for reduced-motion users.
 */
export default function Confetti({ fireKey, colors, disabled }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!fireKey || disabled) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = w < 600 ? 90 : 140;
    const originY = h * 0.38;
    const pieces = Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const angle = (-90 + side * (15 + Math.random() * 55)) * (Math.PI / 180);
      const speed = 7 + Math.random() * 9;
      return {
        x: w / 2 + side * Math.random() * 40,
        y: originY,
        vx: Math.cos(angle) * speed * (w < 600 ? 0.7 : 1),
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        tilt: Math.random() * Math.PI,
        color: colors[i % colors.length],
        shape: i % 3,
      };
    });

    const start = performance.now();
    const life = 2600;
    let raf = 0;

    const draw = (now) => {
      const t = now - start;
      ctx.clearRect(0, 0, w, h);
      const fade = t > life - 700 ? Math.max(0, (life - t) / 700) : 1;
      for (const p of pieces) {
        p.vy += 0.28;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.tilt += 0.12;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        const sy = Math.abs(Math.cos(p.tilt));
        if (p.shape === 0) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, (-p.size / 2) * sy, p.size, p.size * 0.6 * sy + 1);
        }
        ctx.restore();
      }
      if (t < life) raf = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    };
  }, [fireKey, colors, disabled]);

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />;
}
