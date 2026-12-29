// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Inter, Fredoka, Varela_Round, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  display: "swap",
  weight: ["500", "600"],
});

const varela = Varela_Round({
  subsets: ["latin"],
  variable: "--font-varela",
  display: "swap",
  weight: "400",
});

const sourceCode = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["500"],
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FDF9F3" },
    { media: "(prefers-color-scheme: dark)", color: "#141310" },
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
    <html
      lang="es-AR"
      className={`${inter.variable} ${fredoka.variable} ${varela.variable} ${sourceCode.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-mimo-background font-sans text-mimo-on-background antialiased dark:bg-mimo-background-dark dark:text-mimo-on-background-dark">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}