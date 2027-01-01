import type { Metadata, Viewport } from "next";
import { Cairo, Montserrat } from "next/font/google";
import "./globals.css";
import { RootClient } from "@/components/organisms/RootClient";
import { LanguageProvider } from "@/lib/i18n";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ar9in-3556e.web.app";

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-montserrat",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0c1f39",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "8ar9in? — chnia a7wel kayasset andkom ?",
    template: "%s | 8ar9in?",
  },
  description:
    "État des inondations, de la pluie, du courant et de l'eau, signalé en direct par les habitants des villes tunisiennes. Sans connexion — choisissez juste votre ville.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "8ar9in",
  },
  openGraph: {
    type: "website",
    locale: "fr_TN",
    alternateLocale: ["ar_TN"],
    siteName: "8ar9in?",
    title: "8ar9in? — État des routes, pluie, courant & eau en Tunisie",
    description:
      "Signalements en direct par les habitants sur 485 villes et quartiers en Tunisie. Sans compte, mis à jour toutes les 24h.",
    url: SITE_URL,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "8ar9in? — État en direct des villes tunisiennes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "8ar9in? — chnia a7wel kayasset andkom ?",
    description:
      "Inondations, pluie, électricité et eau signalés en direct partout en Tunisie.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/8ar9in.png",
    shortcut: "/8ar9in.png",
    apple: "/8ar9in.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${cairo.variable}`}>
      <body className="font-body antialiased">
        <LanguageProvider>
          <RootClient>{children}</RootClient>
        </LanguageProvider>
      </body>
    </html>
  );
}
