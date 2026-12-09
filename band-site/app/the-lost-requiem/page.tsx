import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  AudioGuidePlayer,
  LostRequiemHero,
  LostRequiemManifesto,
  MuseumLayout,
  MuseumProgress,
  LostRequiemPhaseTwo,
  LostRequiemLanguageProvider,
  LanguageSelector
} from "@/components/lost-requiem";
import styles from "@/components/lost-requiem/lost-requiem.module.css";

const displayFont = localFont({
  src: "./fonts/cormorant-garamond.woff2",
  weight: "400 600",
  display: "swap",
  variable: "--lr-display-font"
});

const bodyFont = localFont({
  src: "./fonts/eb-garamond.woff2",
  weight: "400 600",
  display: "swap",
  variable: "--lr-body-font"
});

export const metadata: Metadata = {
  title: "The Lost Requiem",
  description:
    "Eine digitale Museumserfahrung rund um The Lost Requiem, eine Originalkomposition von K. Dridi.",
  alternates: {
    canonical: "/the-lost-requiem"
  },
  openGraph: {
    title: "The Lost Requiem | K. Dridi",
    description:
      "Eine zeitgenössische Komposition, inszeniert im Geist eines Wiener Musikmanuskripts von 1791.",
    url: "/the-lost-requiem",
    type: "website"
  }
};

export default function LostRequiemPage() {
  return (
    <div className={`${styles.routeScope} ${displayFont.variable} ${bodyFont.variable}`}>
      <LostRequiemLanguageProvider>
        <MuseumLayout>
          <LanguageSelector />
          <MuseumProgress />
          <main id="lost-requiem-content" className={styles.main}>
            <LostRequiemHero />
            <LostRequiemManifesto />
            <LostRequiemPhaseTwo />
          </main>
          <AudioGuidePlayer />
        </MuseumLayout>
      </LostRequiemLanguageProvider>
    </div>
  );
}
