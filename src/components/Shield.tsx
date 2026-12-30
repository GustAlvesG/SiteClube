/** Escudo do Clube. Único lugar, com o texto ao lado dele, onde o carmim aparece. */
export const Shield = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg viewBox="0 0 40 44" className={className} style={style} aria-hidden="true">
    <path d="M20 1 38 7v15c0 11-7.6 18.6-18 21C9.6 40.6 2 33 2 22V7l18-6Z" fill="currentColor" />
    <text x="20" y="28" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="14" fill="white">CF</text>
  </svg>
);
