import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { RootClient } from "@/components/organisms/RootClient";

// One family for everything — Montserrat. Big/primary text uses its
// heaviest weights (font-black/font-bold utility classes), small/
// secondary text uses regular/medium.
const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-montserrat",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "8ar9in? — chnia a7wel kayasset andkom ?",
  description:
    "État des inondations, de la pluie et du courant, signalé en direct par les habitants des villes tunisiennes. Sans connexion — choisissez juste votre ville.",
  icons: {
    icon: "/drop.png",
    shortcut: "/drop.png",
    apple: "/drop.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${montserrat.variable} font-body antialiased`}>
        <RootClient>{children}</RootClient>
      </body>
    </html>
  );
}
