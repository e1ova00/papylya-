import { motion } from 'framer-motion';

/** Векторный подарок: покачивается в закрытом виде, крышка улетает при открытии. */
export function GiftBox({ open = false, size = 200 }: { open?: boolean; size?: number }) {
  return (
    <div className={`giftbox ${open ? 'giftbox--open' : ''}`} style={{ width: size, height: size }}>
      <div className="giftbox__halo" />
      <motion.svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        className={open ? '' : 'giftbox__sway'}
        aria-hidden
      >
        <defs>
          <linearGradient id="gb-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF8FA6" />
            <stop offset="1" stopColor="#E0446B" />
          </linearGradient>
          <linearGradient id="gb-lid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFA3B6" />
            <stop offset="1" stopColor="#FF5C80" />
          </linearGradient>
          <linearGradient id="gb-ribbon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFE19A" />
            <stop offset="1" stopColor="#FFB86B" />
          </linearGradient>
        </defs>
        <rect x="38" y="92" width="124" height="88" rx="14" fill="url(#gb-body)" />
        <rect x="92" y="92" width="16" height="88" fill="url(#gb-ribbon)" />
        <rect x="38" y="92" width="124" height="10" fill="rgba(0,0,0,0.12)" />
        <motion.g
          initial={false}
          animate={open ? { y: -70, x: 24, rotate: 24, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          style={{ originX: '100px', originY: '80px' }}
        >
          <rect x="30" y="70" width="140" height="28" rx="10" fill="url(#gb-lid)" />
          <rect x="92" y="70" width="16" height="28" fill="url(#gb-ribbon)" />
          <path d="M100 70 C 82 38, 52 44, 58 62 C 62 74, 88 72, 100 70 Z M100 70 C 118 38, 148 44, 142 62 C 138 74, 112 72, 100 70 Z" fill="url(#gb-ribbon)" />
        </motion.g>
        {open && (
          <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 14 }} style={{ originX: '100px', originY: '90px' }}>
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return <line key={i} x1={100 + Math.cos(a) * 30} y1={70 + Math.sin(a) * 30} x2={100 + Math.cos(a) * 60} y2={70 + Math.sin(a) * 60} stroke="#FFE19A" strokeWidth="5" strokeLinecap="round" opacity="0.8" />;
            })}
            <text x="100" y="82" textAnchor="middle" fontSize="40">❤️</text>
          </motion.g>
        )}
      </motion.svg>
    </div>
  );
}
