import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion';
import { ChevronLeft, X } from 'lucide-react';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { sfx } from '@/shared/lib/sound';

export const spring = { type: 'spring', stiffness: 420, damping: 32 } as const;

export const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] } },
};

export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

type Glow = 'movies' | 'jokes' | 'games' | 'toasts' | 'wheel' | 'party';

export const glowVar = (g: Glow | string): string =>
  g.startsWith('#') ? g : g === 'party' ? 'var(--glow-party-2)' : `var(--glow-${g})`;

/* ---------- Screen ---------- */
interface ScreenProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  back?: boolean | string;
  right?: ReactNode;
  children: ReactNode;
  noTabbar?: boolean;
  glow?: Glow | string;
  className?: string;
}

export function Screen({ title, subtitle, back, right, children, noTabbar, glow, className = '' }: ScreenProps) {
  const nav = useNavigate();
  return (
    <motion.main
      className={`screen ${noTabbar ? 'screen--no-tabbar' : ''} ${className}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      style={glow ? ({ '--glow': glowVar(glow) } as Style) : undefined}
    >
      {glow && <div className="screen-glow" aria-hidden />}
      {(back || right) && (
        <div className="screen-top">
          {back ? (
            <IconButton
              label="Назад"
              onClick={() => (typeof back === 'string' ? nav(back) : nav(-1))}
              icon={<ChevronLeft size={24} />}
            />
          ) : (
            <span />
          )}
          <div className="row">{right}</div>
        </div>
      )}
      {(title || subtitle) && (
        <header className="screen-head">
          {title && <h1 className="t-display balance">{title}</h1>}
          {subtitle && <p className="t-body c-2 pretty">{subtitle}</p>}
        </header>
      )}
      {children}
    </motion.main>
  );
}

/* ---------- Pressable ---------- */
type PressProps = HTMLMotionProps<'button'> & { haptic?: boolean };

export function Pressable({ children, onClick, haptic = true, ...rest }: PressProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={spring}
      onClick={(e) => {
        if (haptic) sfx.tap();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

/* ---------- Button ---------- */
interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'success' | 'danger';
  size?: 'md' | 'lg';
  block?: boolean;
  icon?: ReactNode;
  color?: string;
  children?: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', block, icon, color, children, className = '', style, ...rest }: ButtonProps) {
  return (
    <Pressable
      className={`btn btn--${variant} ${size === 'lg' ? 'btn--lg' : ''} ${block ? 'btn--block' : ''} ${className}`}
      style={{ ...(color ? ({ '--c': color } as Style) : {}), ...(style as Style) }}
      {...rest}
    >
      {icon}
      {children}
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  glass,
  active,
  size = 'md',
  className = '',
  ...rest
}: Omit<HTMLMotionProps<'button'>, 'children'> & { icon: ReactNode; label: string; glass?: boolean; active?: boolean; size?: 'md' | 'lg' }) {
  return (
    <Pressable
      aria-label={label}
      title={label}
      className={`icon-btn ${glass ? 'icon-btn--glass' : ''} ${active ? 'icon-btn--active' : ''} ${size === 'lg' ? 'icon-btn--lg' : ''} ${className}`}
      {...rest}
    >
      {icon}
    </Pressable>
  );
}

/* ---------- Cards ---------- */
interface GlowCardProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  glow?: Glow | string;
  large?: boolean;
  bottom?: boolean;
  children?: ReactNode;
}

export function GlowCard({ glow = 'movies', large, bottom, className = '', style, children, ...rest }: GlowCardProps) {
  return (
    <Pressable
      className={`card card--button glow-card ${large ? 'card--lg' : ''} ${bottom ? 'glow-card--bottom' : ''} ${className}`}
      style={{ '--glow': glowVar(glow), ...(style as Style) } as Style}
      {...rest}
    >
      {children}
    </Pressable>
  );
}

export function Card({ children, className = '', glow, large, style }: { children: ReactNode; className?: string; glow?: Glow | string; large?: boolean; style?: CSSProperties }) {
  return (
    <div
      className={`card ${glow ? 'glow-card' : ''} ${large ? 'card--lg' : ''} ${className}`}
      style={glow ? ({ '--glow': glowVar(glow), ...style } as Style) : style}
    >
      {children}
    </div>
  );
}

/* ---------- Chip ---------- */
export function Chip({
  active,
  children,
  onClick,
  color,
  small,
  glass,
  onRemove,
  className = '',
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  color?: string;
  small?: boolean;
  glass?: boolean;
  onRemove?: () => void;
  className?: string;
}) {
  return (
    <Pressable
      aria-pressed={active}
      className={`chip ${active ? 'chip--active' : ''} ${small ? 'chip--sm' : ''} ${glass ? 'chip--glass' : ''} ${className}`}
      style={color ? ({ '--c': color } as Style) : undefined}
      onClick={() => {
        if (onRemove) onRemove();
        else onClick?.();
      }}
    >
      {children}
      {onRemove && (
        <span className="chip-x" aria-label="Убрать">
          <X size={14} />
        </span>
      )}
    </Pressable>
  );
}

export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`label ${className}`}>{children}</span>;
}

export function SectionHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="section-head">
      <div className="section-head__titles">
        <h2 className="t-h1">{title}</h2>
        {subtitle && <p className="t-small c-2">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------- Toggle ---------- */
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle ${checked ? 'toggle--on' : ''}`}
      onClick={() => {
        sfx.tap();
        onChange(!checked);
      }}
    >
      <span className="toggle__knob" />
    </button>
  );
}

/* ---------- Segmented ---------- */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  id,
}: {
  value: T;
  options: Array<{ value: T; label: ReactNode }>;
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={`segmented__item ${o.value === value ? 'segmented__item--active' : ''}`}
          onClick={() => {
            sfx.tap();
            onChange(o.value);
          }}
        >
          {o.value === value && <motion.span layoutId={`seg-${id}`} className="segmented__pill" transition={spring} />}
          <span className="segmented__text">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Slider ---------- */
export function Slider({
  value,
  onChange,
  min = 0,
  max = 5,
  step = 1,
  label,
  hint,
  color,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: ReactNode;
  hint?: ReactNode;
  color?: string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="slider">
      <span className="row row--between">
        <span className="t-small">{label}</span>
        {hint && <span className="t-small c-3">{hint}</span>}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--fill': `${fill}%`, '--c': color } as Style}
      />
    </label>
  );
}

/* ---------- Sheet ---------- */
export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="sheet"
            role="dialog"
            aria-modal="true"
            initial={{ y: '100%', x: '-50%' }}
            animate={{ y: 0, x: '-50%' }}
            exit={{ y: '100%', x: '-50%' }}
            transition={spring}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            <div className="sheet__handle" />
            {title && <h2 className="t-h1" style={{ marginBottom: 'var(--gap-head-content)' }}>{title}</h2>}
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------- Skeleton / Empty ---------- */
export function Skeleton({ h = 16, w = '100%', r, style }: { h?: number | string; w?: number | string; r?: number | string; style?: CSSProperties }) {
  return <div className="skeleton" style={{ height: h, width: w, borderRadius: r, ...style }} aria-hidden />;
}

export function EmptyState({
  emoji,
  title,
  hint,
  action,
  glow = 'games',
}: {
  emoji: string;
  title: ReactNode;
  hint?: ReactNode;
  action?: ReactNode;
  glow?: Glow | string;
}) {
  return (
    <div className="empty" style={{ '--glow': glowVar(glow) } as Style}>
      <motion.div className="empty__art" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
        {emoji}
      </motion.div>
      <h3 className="t-h2">{title}</h3>
      {hint && <p className="t-small c-2 pretty" style={{ maxWidth: 320 }}>{hint}</p>}
      {action}
    </div>
  );
}

/* ---------- Toast ---------- */
let toastSetter: ((s: string | null) => void) | null = null;

export function showToast(text: string): void {
  toastSetter?.(text);
}

export function ToastHost() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    toastSetter = setText;
    return () => {
      toastSetter = null;
    };
  }, []);
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(null), 2200);
    return () => clearTimeout(t);
  }, [text]);
  return (
    <AnimatePresence>
      {text && (
        <motion.div
          className="toast glass"
          role="status"
          initial={{ opacity: 0, y: -16, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -16, x: '-50%' }}
          transition={spring}
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Bars (эквалайзер вайба) ---------- */
export function Bars({ items, color }: { items: Array<{ label: string; value: number }>; color?: string }) {
  return (
    <div className="bars">
      {items.map((it, i) => (
        <div className="bar" key={it.label}>
          <div className="bar__track">
            <motion.div
              className="bar__fill"
              style={{ '--c': color } as Style}
              initial={{ height: 0 }}
              animate={{ height: `${(it.value / 5) * 100}%` }}
              transition={{ delay: 0.1 + i * 0.04, ...spring }}
            />
          </div>
          <span className="bar__label">{it.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- ProgressRing ---------- */
export function ProgressRing({ progress, size = 220, stroke = 12, color = 'var(--accent)', children }: { progress: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, progress)))}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  );
}
