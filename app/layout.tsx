import type { Metadata } from "next";
import "./globals.css";
import "./motion.css";
import "./brand.css";
import "./calendar.css";

export const metadata: Metadata = { title: "RegliTrack", description: "Suivi des contrôles réglementaires" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
