// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ============================================================
      // FUENTES (Mimo Ambos)
      // ============================================================
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-fredoka)", "system-ui", "sans-serif"],
        headline: ["var(--font-fredoka)", "system-ui", "sans-serif"],
        title: ["var(--font-fredoka)", "system-ui", "sans-serif"],
        label: ["var(--font-fredoka)", "system-ui", "sans-serif"],
        body: ["var(--font-varela)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },

      // ============================================================
      // COLORES — Viejos (brand, surgical, accent) se mantienen
      // en paralelo hasta terminar la migración.
      // Nuevos tokens: mimo-* (light) y mimo-*-dark (dark)
      // ============================================================
      colors: {
        // --- VIEJOS (se mantienen en paralelo) ---
        brand: {
          50:  "#eff9fb",
          100: "#d6f0f5",
          200: "#b1e2eb",
          300: "#7ccddd",
          400: "#3fb1c9",
          500: "#2496af",
          600: "#1f7a92",
          700: "#1f6478",
          800: "#215363",
          900: "#1f4654",
          950: "#0f2c38",
        },
        surgical: {
          50:  "#f0fdf5",
          100: "#dcfce8",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
        },
        accent: {
          50:  "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },

        // --- NUEVOS (Mimo Ambos, light) ---
        "mimo-primary": "#24657E",
        "mimo-on-primary": "#FFFFFF",
        "mimo-primary-container": "#8ECAE6",
        "mimo-on-primary-container": "#0A566E",
        "mimo-secondary": "#1C6A54",
        "mimo-on-secondary": "#FFFFFF",
        "mimo-secondary-container": "#A7F2D5",
        "mimo-on-secondary-container": "#24705A",
        "mimo-tertiary": "#8D4C49",
        "mimo-on-tertiary": "#FFFFFF",
        "mimo-tertiary-container": "#FFACA8",
        "mimo-on-tertiary-container": "#7B3D3B",
        "mimo-error": "#BA1A1A",
        "mimo-on-error": "#FFFFFF",
        "mimo-error-container": "#FFDAD6",
        "mimo-on-error-container": "#93000A",
        "mimo-background": "#FDF9F3",
        "mimo-on-background": "#2D3138",
        "mimo-surface": "#FDF9F3",
        "mimo-surface-dim": "#DDDAD4",
        "mimo-surface-bright": "#FDF9F3",
        "mimo-surface-container-lowest": "#FFFFFF",
        "mimo-surface-container-low": "#F7F3ED",
        "mimo-surface-container": "#F1EDE7",
        "mimo-surface-container-high": "#EBE8E2",
        "mimo-surface-container-highest": "#E6E2DC",
        "mimo-on-surface": "#2D3138",
        "mimo-surface-variant": "#DCE4E9",
        "mimo-on-surface-variant": "#40484C",
        "mimo-outline": "#70787D",
        "mimo-outline-variant": "#C0C8CD",
        "mimo-inverse-surface": "#31302D",
        "mimo-inverse-on-surface": "#F4F0EA",
        "mimo-inverse-primary": "#93CFEB",
        "mimo-lilac-accent": "#C5A8EB",
        "mimo-lilac-container": "#E6D9F7",
        "mimo-on-lilac-container": "#4B356B",

        // --- NUEVOS (Mimo Ambos, dark) ---
        "mimo-primary-dark": "#B0E5FF",
        "mimo-on-primary-dark": "#003546",
        "mimo-primary-container-dark": "#8ECAE6",
        "mimo-on-primary-container-dark": "#0A566E",
        "mimo-secondary-dark": "#8CD5BA",
        "mimo-on-secondary-dark": "#00382A",
        "mimo-secondary-container-dark": "#015B46",
        "mimo-on-secondary-container-dark": "#88D1B6",
        "mimo-tertiary-dark": "#FFD3D0",
        "mimo-on-tertiary-dark": "#541F1E",
        "mimo-tertiary-container-dark": "#FFACA8",
        "mimo-on-tertiary-container-dark": "#7B3D3B",
        "mimo-error-dark": "#FFB4AB",
        "mimo-on-error-dark": "#690005",
        "mimo-error-container-dark": "#93000A",
        "mimo-on-error-container-dark": "#FFDAD6",
        "mimo-background-dark": "#141310",
        "mimo-on-background-dark": "#E6E2DC",
        "mimo-surface-dark": "#141310",
        "mimo-surface-dim-dark": "#141310",
        "mimo-surface-bright-dark": "#3A3935",
        "mimo-surface-container-lowest-dark": "#0F0E0B",
        "mimo-surface-container-low-dark": "#1C1C18",
        "mimo-surface-container-dark": "#20201C",
        "mimo-surface-container-high-dark": "#2B2A26",
        "mimo-surface-container-highest-dark": "#363531",
        "mimo-on-surface-dark": "#E6E2DC",
        "mimo-surface-variant-dark": "#40484C",
        "mimo-on-surface-variant-dark": "#C0C8CD",
        "mimo-outline-dark": "#8A9297",
        "mimo-outline-variant-dark": "#40484C",
        "mimo-inverse-surface-dark": "#E6E2DC",
        "mimo-inverse-on-surface-dark": "#31302D",
        "mimo-inverse-primary-dark": "#24657E",
        "mimo-lilac-accent-dark": "#C5A8EB",
        "mimo-lilac-container-dark": "#E6D9F7",
        "mimo-on-lilac-container-dark": "#4B356B",
      },

      // ============================================================
      // BORDER RADIUS (Mimo Ambos)
      // Se agregan como mimo-* para no pisar los existentes
      // ============================================================
      borderRadius: {
        "mimo-sm": "8px",
        "mimo": "16px",
        "mimo-md": "20px",
        "mimo-lg": "24px",
        "mimo-xl": "32px",
      },

      // ============================================================
      // SPACING (Mimo Ambos)
      // ============================================================
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section": "48px",
        "page-margin": "24px",
      },

      // ============================================================
      // FONT SIZE (Mimo Ambos)
      // ============================================================
      fontSize: {
        "display-lg": ["48px", { lineHeight: "56px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-lg": ["34px", { lineHeight: "42px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-lg-mobile": ["26px", { lineHeight: "32px", letterSpacing: "-0.15px", fontWeight: "600" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "0px", fontWeight: "600" }],
        "title-lg": ["20px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "500" }],
        "title-md": ["17px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "500" }],
        "body-lg": ["17px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "19px", letterSpacing: "0.1px", fontWeight: "400" }],
        "label-lg": ["15px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "500" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "400" }],
        "mono-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "500" }],
      },

      // ============================================================
      // SHADOWS (se mantienen los existentes + nuevo mimo)
      // ============================================================
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-hover": "0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.08)",
        "mimo": "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
      },

      // ============================================================
      // TRANSITIONS (Mimo Ambos)
      // ============================================================
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "250ms",
        "surface-exit": "150ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
    },
  },
  plugins: [],
};

export default config;