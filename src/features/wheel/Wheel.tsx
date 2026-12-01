import { useEffect, useRef, useState } from 'react';
import { sfx } from '@/shared/lib/sound';
import { vibrate } from '@/shared/lib/haptics';
import { prefersReducedMotion } from '@/shared/lib/platform';

export interface WheelItem {
  label: string;
  emoji: string;
}

const COLORS = ['#FF8A3D', '#9B7BFF', '#45D6C4', '#FF6B8B', '#FFD36B', '#3D5AFE', '#3DDC97', '#F472B6', '#FFB86B', '#7DD3FC'];

interface Props {
  items: WheelItem[];
  size?: number;
  onResult: (index: number) => void;
  spinSignal?: number;
  onSpinStart?: () => void;
}

/** Физичное колесо: инерция, трение, щелчки на каждом секторе. */
export function Wheel({ items, size = 320, onResult, spinSignal = 0, onSpinStart }: Props) {
  const [angle, setAngle] = useState(0);
  const angleRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastSector = useRef(-1);
  const spinning = useRef(false);
  const drag = useRef<{ a: number; t: number; startA: number; lastA: number; lastT: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const n = Math.max(items.length, 1);
  const seg = 360 / n;

  const sectorAtPointer = (a: number) => {
    // указатель сверху (0°). Сектор i занимает [i*seg, (i+1)*seg) в системе колеса.
    const rel = (((-a % 360) + 360) % 360);
    return Math.floor(rel / seg) % n;
  };

  const step = () => {
    const v = velRef.current;
    angleRef.current += v;
    // трение: сначала мягкое, к концу сильнее — эффект «дотягивания»
    velRef.current *= Math.abs(v) > 4 ? 0.985 : 0.972;
    const s = sectorAtPointer(angleRef.current);
    if (s !== lastSector.current) {
      lastSector.current = s;
      sfx.tick();
      if (Math.abs(v) < 6) vibrate(5);
    }
    setAngle(angleRef.current);
    if (Math.abs(velRef.current) < 0.05) {
      spinning.current = false;
      rafRef.current = null;
      onResult(sectorAtPointer(angleRef.current));
      return;
    }
    rafRef.current = requestAnimationFrame(step);
  };

  const spin = (velocity?: number) => {
    if (spinning.current || items.length < 2) return;
    spinning.current = true;
    onSpinStart?.();
    if (prefersReducedMotion()) {
      const target = Math.floor(Math.random() * n);
      angleRef.current = -(target * seg + seg / 2) + 360 * 3;
      setAngle(angleRef.current);
      spinning.current = false;
      onResult(target);
      return;
    }
    velRef.current = velocity ?? 18 + Math.random() * 14;
    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (spinSignal) spin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinSignal]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const pointerAngle = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };

  const r = size / 2;
  const R = r - 8;
  return (
    <div className="wheel" style={{ width: size, height: size }}>
      <div className="wheel__pointer" aria-hidden />
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: `rotate(${angle}deg)`, touchAction: 'none' }}
        className="wheel__svg"
        role="img"
        aria-label="Колесо с вариантами"
        onPointerDown={(e) => {
          if (spinning.current) return;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          const a = pointerAngle(e);
          drag.current = { a, t: performance.now(), startA: angleRef.current, lastA: a, lastT: performance.now() };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const a = pointerAngle(e);
          let d = a - drag.current.a;
          if (d > 180) d -= 360;
          if (d < -180) d += 360;
          angleRef.current = drag.current.startA + d;
          setAngle(angleRef.current);
          drag.current.lastT = performance.now();
          drag.current.lastA = a;
        }}
        onPointerUp={(e) => {
          if (!drag.current) return;
          const a = pointerAngle(e);
          let d = a - drag.current.lastA;
          if (d > 180) d -= 360;
          if (d < -180) d += 360;
          const dt = Math.max(16, performance.now() - drag.current.lastT);
          const v = (d / dt) * 16;
          const total = angleRef.current - drag.current.startA;
          drag.current = null;
          if (Math.abs(v) > 2 || Math.abs(total) > 40) spin(Math.sign(v || total) * Math.min(40, Math.max(14, Math.abs(v) * 2)));
        }}
      >
        <defs>
          <radialGradient id="wheel-shine" cx="50%" cy="50%" r="50%">
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.25" />
          </radialGradient>
        </defs>
        <circle cx={r} cy={r} r={R + 6} fill="var(--surface-1)" stroke="var(--stroke-strong)" strokeWidth="2" />
        {items.map((it, i) => {
          const a0 = ((i * seg - 90) * Math.PI) / 180;
          const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
          const large = seg > 180 ? 1 : 0;
          const x0 = r + R * Math.cos(a0);
          const y0 = r + R * Math.sin(a0);
          const x1 = r + R * Math.cos(a1);
          const y1 = r + R * Math.sin(a1);
          const mid = i * seg + seg / 2;
          const color = COLORS[i % COLORS.length];
          const path = n === 1 ? '' : `M${r},${r} L${x0},${y0} A${R},${R} 0 ${large} 1 ${x1},${y1} Z`;
          const label = it.label.length > 14 ? it.label.slice(0, 13) + '…' : it.label;
          return (
            <g key={i}>
              {n === 1 ? <circle cx={r} cy={r} r={R} fill={color} /> : <path d={path} fill={color} stroke="rgba(0,0,0,0.25)" strokeWidth="1.5" />}
              <g transform={`rotate(${mid} ${r} ${r})`}>
                <text x={r} y={r - R + 30} textAnchor="middle" fontSize="22" dominantBaseline="middle">
                  {it.emoji}
                </text>
                <text
                  x={r}
                  y={r - R + 54}
                  textAnchor="start"
                  fontSize={n > 8 ? 11 : 12}
                  fontWeight="700"
                  fill="#15151B"
                  transform={`rotate(90 ${r} ${r - R + 54})`}
                  style={{ fontFamily: 'var(--font)' }}
                >
                  {label}
                </text>
              </g>
            </g>
          );
        })}
        <circle cx={r} cy={r} r={R} fill="url(#wheel-shine)" pointerEvents="none" />
        <circle cx={r} cy={r} r={28} fill="var(--surface-1)" stroke="var(--stroke-strong)" strokeWidth="2" />
        <circle cx={r} cy={r} r={10} fill="var(--accent)" />
      </svg>
    </div>
  );
}
