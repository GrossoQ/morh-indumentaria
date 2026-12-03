// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class", // <-- Agregá esta línea acá
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta principal: celestes / verdes quirúrgicos
        brand: {
          50:  "#eff9fb",
          100: "#d6f0f5",
          200: "#b1e2eb",
          300: "#7ccddd",
          400: "#3fb1c9",
          500: "#2496af",  // primario
          600: "#1f7a92",
          700: "#1f6478",
          800: "#215363",
          900: "#1f4654",
          950: "#0f2c38",
        },
        // Verde quirúrgico (acentos, badges "Conjunto")
        surgical: {
          50:  "#f0fdf5",
          100: "#dcfce8",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",  // acento
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
        },
        // Acento para CTAs (agregar al carrito, pagar)
        accent: {
          50:  "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",  // botón principal
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-hover": "0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;