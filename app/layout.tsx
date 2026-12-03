// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MORH Indumentaria — Indumentaria Sanitaria",
    template: "%s | MORH Indumentaria",
  },
  description:
    "Indumentaria sanitaria de alta calidad: chaquetas, pantalones y cofias. Diseños exclusivos y confección duradera. Envíos a todo el país.",
  keywords: ["indumentaria sanitaria", "chaquetas médicas", "pantalones médicos", "cofias", "MORH"],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-AR" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-white font-sans dark:bg-gray-950 dark:text-gray-100 transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}