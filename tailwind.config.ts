import type { Config } from "tailwindcss";

/** Cada token é um canal RGB em globals.css; assim `bg-grena/20` funciona nos dois temas. */
const tok = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: tok("canvas"),
        surface: tok("surface"),
        subtle: tok("subtle"),
        line: { DEFAULT: tok("line"), strong: tok("line-strong") },
        ink: { DEFAULT: tok("ink"), 2: tok("ink-2"), 3: tok("ink-3") },
        grena: { DEFAULT: tok("grena"), hover: tok("grena-hover"), ink: tok("grena-ink"), tint: tok("grena-tint") },
        carmim: tok("carmim"),
        star: tok("star"),
        ok: { DEFAULT: tok("ok"), soft: tok("ok-soft") },
        warn: { DEFAULT: tok("warn"), soft: tok("warn-soft") },
        danger: { DEFAULT: tok("danger"), soft: tok("danger-soft") },
        // Cor do módulo: definida por estilo inline (areaVars) em --c / --ci.
        area: { DEFAULT: "rgb(var(--c) / <alpha-value>)", ink: "rgb(var(--ci) / <alpha-value>)" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { card: "18px" },
      boxShadow: {
        card: "0 1px 2px rgb(var(--shadow) / .06), 0 4px 16px rgb(var(--shadow) / .06)",
        pop: "0 12px 40px rgb(var(--shadow) / .22)",
      },
      maxWidth: { page: "1280px", narrow: "860px" },
    },
  },
  plugins: [],
};

export default config;
