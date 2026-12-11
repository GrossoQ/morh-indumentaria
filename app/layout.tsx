// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // necesario para env(safe-area-inset-*)
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#030712" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "MORH Indumentaria — Indumentaria Sanitaria",
    template: "%s | MORH Indumentaria",
  },
  description:
    "Indumentaria sanitaria de alta calidad: chaquetas, pantalones y cofias. Diseños exclusivos y confección duradera. Envíos a todo el país.",
  keywords: [
    "indumentaria sanitaria",
    "chaquetas médicas",
    "pantalones médicos",
    "cofias",
    "MORH",
  ],
  metadataBase: new URL(appUrl),
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "MORH Indumentaria",
    title: "MORH Indumentaria — Indumentaria Sanitaria",
    description:
      "Chaquetas, pantalones y cofias sanitarias de alta calidad. Envíos a todo el país.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-AR" className={inter.variable} suppressHydrationWarning>
      <body className="bg-white font-sans text-gray-900 antialiased dark:bg-gray-950 dark:text-gray-100">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}