/** Ícones de traço 2, estilo Heroicons. Nome desconhecido desenha um círculo, sem quebrar. */
const PATHS: Record<string, string> = {
  search: "m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z",
  menu: "M4 6h16M4 12h16M4 18h16",
  x: "M6 18 18 6M6 6l12 12",
  home: "m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10",
  calendar: "M8 3v3m8-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
  trophy: "M8 21h8m-4-4v4m-5-17h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4m10-4h3a3 3 0 0 1-3 4",
  news: "M5 4h11a1 1 0 0 1 1 1v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Zm12 5h2a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2M8 8h5m-5 4h5m-5 4h3",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
  play: "M7 4.5v15l13-7.5-13-7.5Z",
  pause: "M8 5v14m8-14v14",
  "chevron-left": "m15 18-6-6 6-6",
  "chevron-right": "m9 18 6-6-6-6",
  "chevron-down": "m6 9 6 6 6-6",
  "arrow-right": "M5 12h14m-6-6 6 6-6 6",
  "arrow-left": "M19 12H5m6-6-6 6 6 6",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 10a6 6 0 0 1 12 0m1-10a3 3 0 1 0 0-6m2 16h3a5 5 0 0 0-4-4.9",
  sun: "M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z",
  court: "M3 5h18v14H3zM12 5v14M3 9h4v6H3m18-6h-4v6h4",
  bag: "M6 8h12l1 13H5L6 8Zm3 0V7a3 3 0 0 1 6 0v1",
  logout: "M10 4H5v16h5m4-4 4-4-4-4m4 4H9",
  ticket: "M4 7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V7Zm10-1v12",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z",
  bolt: "M13 3 4 14h7l-1 7 9-11h-7l1-7Z",
  shield: "M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z",
  drop: "M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z",
  grid: "M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z",
  info: "M12 11v5m0-8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  filter: "M4 5h16l-6 7v6l-4 2v-8L4 5Z",
  external: "M14 4h6v6m0-6-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  chat: "M4 5h16v11H8l-4 4V5Z",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5",
  building: "M4 21V5l8-2v18m0 0h8V9l-8-2M8 8h.01M8 12h.01M8 16h.01M16 12h.01M16 16h.01",
  check: "m5 12 5 5L20 7",
};

/**
 * Troca animada entre dois ícones (play/pausa, lua/sol): ambos ficam no DOM e cruzam opacidade,
 * escala e blur por transição, então cliques rápidos não fazem o ícone pular. Ver .icon-swap no CSS.
 */
export function IconSwap({ on, a, b, className }: { on: boolean; a: string; b: string; className?: string }) {
  return (
    <span className="icon-swap" aria-hidden="true">
      <span data-on={String(on)}><Icon name={a} className={className} /></span>
      <span data-on={String(!on)}><Icon name={b} className={className} /></span>
    </span>
  );
}

export function Icon({ name, className = "size-5", label }: { name: string; className?: string; label?: string }) {
  const d = PATHS[name];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      focusable="false"
    >
      {d ? <path d={d} /> : <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}
