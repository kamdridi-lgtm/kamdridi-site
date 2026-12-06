"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

export function HomeCinematicIntro() {
  const [mounted, setMounted] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(false), 10500);
    return () => window.clearTimeout(timer);
  }, []);
  if (!mounted) return null;
  return (
    <aside className="home-cinematic-intro actii-promo-intro italian-press-promo" aria-label="Italian press feature">
      <div className="italian-press-card">
        <a href="/undercover/index.html#chapters" className="italian-press-cover" aria-label="Listen to Goldorak on UNDERCOVER">
          <Image src="/assets/images/press/goldorak-italian-press.webp" alt="Italian press promotional artwork — We're getting noticed. Listen on UNDERCOVER." width={1536} height={1536} priority sizes="(max-width: 700px) 260px, 360px" />
        </a>
        <a className="italian-press-source" href="https://www.gonagaiworld.com/goldrake-da-montreal-lomaggio-hard-rock-di-kam-dridi-alla-storica-sigla-francese/" target="_blank" rel="noopener noreferrer">Read the full article · Go Nagai World ↗</a>
      </div>
    </aside>
  );
}
