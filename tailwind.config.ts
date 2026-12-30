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
      // FUENTES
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
      // COLORES — Mimo Ambos (light + dark)
      // ============================================================
      colors: {
        // --- light ---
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

        // --- dark ---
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
      // BORDER RADIUS
      // ============================================================
      borderRadius: {
        "mimo-sm": "8px",
        "mimo": "16px",
        "mimo-md": "20px",
        "mimo-lg": "24px",
        "mimo-xl": "32px",
      },

      // ============================================================
      // SPACING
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
      // FONT SIZE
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
      // SHADOWS
      // ============================================================
      boxShadow: {
        "mimo": "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
      },

      // ============================================================
      // TRANSITIONS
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