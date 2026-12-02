import { useEffect, useRef } from 'react';

/* Daylight through blinds: thin shafts of light drift slowly down and
   across the panel, the way sun comes through the audit office window.
   Seeded, so the same seed always draws the same light. Plain canvas,
   no extra library. */

export type FieldColor = 'daylight' | 'teal' | 'ink';

export interface FieldSettings {
  seed: number;
  speed: number;
  lines: number;
  color: FieldColor;
}

export const CHOSEN_FIELD: FieldSettings = { seed: 20261202, speed: 0.5, lines: 110, color: 'daylight' };

const COLORS: Record<FieldColor, string> = {
  daylight: '255, 255, 255',
  teal: '14, 107, 92',
  ink: '22, 24, 27',
};

function mulberry32(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Small deterministic value noise, seeded by the same seed. */
function makeNoise(seed: number) {
  const random = mulberry32(seed);
  const grid = new Float32Array(256);
  for (let i = 0; i < 256; i++) grid[i] = random();
  const hash = (x: number, y: number) => grid[((x * 73 + y * 149) & 255 + 256) % 256];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    const u = smooth(xf);
    const v = smooth(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

interface Particle { x: number; y: number; px: number; py: number; weight: number }

export function CaseFileField({ seed, speed, lines, color, label }: FieldSettings & { label?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const noise = makeNoise(seed);
    const random = mulberry32(seed * 7 + 11);
    const rgb = COLORS[color];
    let width = 0;
    let height = 0;
    let count = lines;
    let particles: Particle[] = [];
    let raf = 0;
    let visible = true;
    let time = random() * 100;

    const seedParticles = () => {
      particles = Array.from({ length: count }, () => {
        const x = random() * width;
        const y = random() * height;
        return { x, y, px: x, py: y, weight: 0.4 + random() * 0.6 };
      });
    };
    const resize = () => {
      const box = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, box.width);
      height = Math.max(1, box.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      count = width < 600 ? Math.ceil(lines / 2) : lines;
      seedParticles();
      if (reduced) drawSettled();
    };
    const step = (steps: number) => {
      const pointer = pointerRef.current;
      for (let s = 0; s < steps; s++) {
        time += 0.002 * speed;
        for (const p of particles) {
          p.px = p.x;
          p.py = p.y;
          const n = noise(p.x / 160 + time, p.y / 160 - time * 0.6);
          let angle = 1.15 + (n - 0.5) * 0.9;
          if (pointer) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110 && dist > 1) {
              const away = Math.atan2(dy, dx);
              const blend = (1 - dist / 110) * 0.7;
              angle = angle * (1 - blend) + away * blend;
            }
          }
          const stepSize = (0.9 + speed * 1.4) * p.weight;
          p.x += Math.cos(angle) * stepSize;
          p.y += Math.sin(angle) * stepSize;
          if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) {
            p.x = random() * width;
            p.y = -10 - random() * 30;
            p.px = p.x;
            p.py = p.y;
          }
        }
      }
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (const p of particles) {
        ctx.strokeStyle = `rgba(${rgb}, ${(0.14 * p.weight).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    };
    const drawSettled = () => {
      for (let i = 0; i < 260; i++) step(1);
      draw();
    };
    const frame = () => {
      if (!visible) return;
      step(1);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const onPointer = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointerRef.current = { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const onLeave = () => { pointerRef.current = null; };
    const observer = new IntersectionObserver(entries => {
      const next = entries[0]?.isIntersecting ?? true;
      if (next === visible) return;
      visible = next;
      if (visible && !reduced) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(raf);
      }
    });
    observer.observe(canvas);
    const resizer = new ResizeObserver(resize);
    resizer.observe(parent);
    resize();
    parent.addEventListener('pointermove', onPointer);
    parent.addEventListener('pointerleave', onLeave);
    if (!reduced) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizer.disconnect();
      parent.removeEventListener('pointermove', onPointer);
      parent.removeEventListener('pointerleave', onLeave);
    };
  }, [seed, speed, lines, color]);

  return <canvas ref={canvasRef} className="generative-field" aria-hidden="true" role="presentation" data-field-label={label ?? 'Daylight through blinds'} />;
}
