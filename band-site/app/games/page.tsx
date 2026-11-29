import type { Metadata } from "next";
import { CTAButton, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Games",
  description: "The Gilded Null — Act I and Act II — War Machines. Two KAMDRIDI video games in development."
};

export default function GamesPage() {
  return (
    <Section className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs uppercase tracking-[0.42em] text-[#f4c66a]">KAMDRIDI video games</p>
        <h1 className="mt-4 font-display text-5xl uppercase leading-none tracking-[0.06em] text-[#f3dfb6] md:text-7xl">Coming soon</h1>
        <p className="mt-5 text-base leading-8 text-stone-300">Both games are in development. Public play is currently unavailable.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="rounded-[24px] border border-[#f4c66a]/30 bg-black/45 p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.26em] text-[#f4c66a]">Act I · In development</p>
            <h2 className="mt-3 font-display text-3xl uppercase text-white">The Gilded Null</h2>
            <p className="mt-4 leading-7 text-stone-300">A free trial is planned on kamdridi.com when Act I is ready.</p>
            <div className="mt-6">
              <CTAButton href="/games/the-gilded-null-act1" tone="secondary">View development progress</CTAButton>
            </div>
          </article>
          <article className="rounded-[24px] border border-[#f4c66a]/30 bg-black/45 p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.26em] text-[#f4c66a]">Act II · Coming 2027</p>
            <h2 className="mt-3 font-display text-3xl uppercase text-white">War Machines</h2>
            <p className="mt-4 leading-7 text-stone-300">The second video game is planned as a paid release. Collector Fan Club members are planned to get access to both games at no extra charge once they are available.</p>
          </article>
        </div>
      </div>
    </Section>
  );
}
