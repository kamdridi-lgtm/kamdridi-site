import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Creative Services",
  description: "Cinematic cover art, thumbnails and vertical teasers for independent artists. Request a direct quote from the KAM DRIDI Autonomous Creative Studio.",
  alternates: { canonical: "/creative-services" },
};

const contact = "kamdridi@proton.me";
const brief = "Artist name:\nRelease title:\nPackage:\nVisual direction:\nTimeline:\nAuthorized assets:";
const quote = (subject: string) =>
  `mailto:${contact}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief)}`;

const packages = [
  {
    number: "01 / Thumbnail",
    name: "Thumbnail Express",
    price: "$36 CAD",
    includes: ["One 16:9 digital thumbnail", "JPG / PNG digital files", "One revision"],
  },
  {
    number: "02 / Cover art",
    name: "Release Cover",
    price: "$45 CAD",
    includes: ["One 3000 × 3000 px square cover", "Custom graphic treatment and typography", "One revision"],
  },
  {
    number: "03 / Release pack",
    name: "Launch Visual Pack",
    price: "$72 CAD",
    includes: ["One square cover", "One vertical 10–15 second visual teaser", "One revision for the package"],
  },
];

const works = [
  { name: "Visual Album", detail: "Cinematic worlds and visual identities", href: "/visual-album" },
  { name: "Salieri’s Hands", detail: "Release visual presentation", href: "/releases/salieris-hands" },
  { name: "The Gilded Null", detail: "Original game universe and concept art", href: "/games/the-gilded-null" },
];

const steps = [
  { title: "01 / Share your brief", detail: "Tell us the artist and release name, mood, format, timeline and available authorized assets." },
  { title: "02 / Confirm the scope", detail: "We agree on price, delivery, revision and usage rights before production." },
  { title: "03 / Review and receive", detail: "Review your visual. One revision is included; final files are delivered in the agreed format." },
];

const button = "inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-center text-xs font-black uppercase tracking-[0.15em] transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7efe2]";
const primary = button + " bg-[#f4c66a] text-black hover:bg-[#ffe09a]";
const secondary = button + " border border-[#f4c66a]/45 text-[#f4c66a] hover:bg-[#f4c66a]/10";

export default function CreativeServicesPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#090909] text-[#f7efe2]">
      <section className="border-b border-[#f4c66a]/15 bg-[radial-gradient(ellipse_at_90%_12%,#302414_0%,transparent_56%)] px-5 py-16 md:py-28">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#f4c66a]">KAM DRIDI · Autonomous Creative Studio · Montreal</p>
          <h1 className="mt-5 max-w-5xl font-display text-5xl uppercase leading-none tracking-[0.045em] sm:text-6xl md:text-8xl">
            Make your release <span className="text-[#f4c66a]">look unforgettable.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#d8c3a3]">Cinematic cover art, thumbnails and vertical teasers for independent artists. A focused visual identity that matches the mood of your release.</p>
          <a className={primary + " mt-7"} href="#packages">Explore services</a>
        </div>
      </section>

      <section id="packages" className="scroll-mt-24 border-b border-[#f4c66a]/15 px-5 py-12 md:py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#f4c66a]">Creative services</p>
          <h2 className="mt-3 font-display text-4xl uppercase tracking-[0.045em] md:text-5xl">Choose your visual package</h2>
          <p className="mt-4 max-w-2xl leading-7 text-[#d8c3a3]">Clear deliverables. One revision. Scope and usage rights agreed before production.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {packages.map((item, index) => (
              <article key={item.name} className={"flex min-w-0 flex-col rounded-[1.25rem] border bg-[linear-gradient(150deg,#1b1710,#0f0f0e)] p-6 " + (index === 1 ? "border-[#f4c66a]/80" : "border-[#f4c66a]/25")}>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f4c66a]">{item.number}</p>
                <h3 className="mt-3 text-xl font-bold">{item.name}</h3>
                <p className="mt-4 font-display text-4xl tracking-[0.04em] text-[#f4c66a]">{item.price}</p>
                <ul className="my-6 list-disc space-y-2 pl-5 text-sm leading-7 text-[#d8c3a3]">
                  {item.includes.map((line) => <li key={line}>{line}</li>)}
                </ul>
                <a className={(index === 1 ? primary : secondary) + " mt-auto"} href={quote(item.name + " Inquiry")}>Request quote</a>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm leading-7 text-[#d8c3a3]">AI-assisted visual development and graphic editing are disclosed. Client-supplied photos, logos and audio must be authorized for the requested use. If a soundtrack is requested for the teaser, the client provides the authentic audio and confirms its rights. Final scope, availability, price and usage rights are agreed in writing before work. No automatic payment, guaranteed audience results or promise of exclusive rights.</p>
        </div>
      </section>

      <section id="portfolio" className="scroll-mt-24 border-b border-[#f4c66a]/15 px-5 py-12 md:py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#f4c66a]">Selected work</p>
          <h2 className="mt-3 font-display text-4xl uppercase tracking-[0.045em] md:text-5xl">Explore the studio’s visual direction</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {works.map((work) => (
              <Link key={work.href} href={work.href} className="min-w-0 rounded-xl border border-[#f4c66a]/20 bg-[#15120e] p-5 transition hover:border-[#f4c66a] focus-visible:outline-2 focus-visible:outline-[#f4c66a]">
                <span className="block text-lg font-bold">{work.name} ↗</span>
                <span className="mt-2 block text-sm leading-6 text-[#d8c3a3]">{work.detail}</span>
              </Link>
            ))}
          </div>
          <p className="mt-5 text-sm leading-7 text-[#d8c3a3]">Portfolio examples demonstrate visual style only; existing work is not offered for resale.</p>
        </div>
      </section>

      <section className="border-b border-[#f4c66a]/15 px-5 py-12 md:py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#f4c66a]">How it works</p>
          <h2 className="mt-3 font-display text-4xl uppercase tracking-[0.045em] md:text-5xl">Brief. Design. Deliver.</h2>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {steps.map((step) => <div key={step.title}><h3 className="font-bold text-[#f4c66a]">{step.title}</h3><p className="mt-2 leading-7 text-[#d8c3a3]">{step.detail}</p></div>)}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-[linear-gradient(130deg,#211a10,#090909)] px-5 py-12 md:py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#f4c66a]">Start a project</p>
          <h2 className="mt-3 font-display text-4xl uppercase tracking-[0.045em] md:text-5xl">Tell us about your release.</h2>
          <p className="mt-4 max-w-2xl leading-7 text-[#d8c3a3]">Request a quote by email. Tell us the package and details of your project. There is no purchase or commitment at this stage.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className={primary} href={quote("Creative Services Quote Request")}>Email the studio</a>
            <Link className={secondary} href="/contact">Official contact page</Link>
          </div>
          <p className="mt-6 text-sm text-[#d8c3a3]">KAM DRIDI · Autonomous Creative Studio · Montreal, Canada · <Link className="text-[#f4c66a] underline" href="/label/artist-services">Artist services</Link></p>
        </div>
      </section>
    </main>
  );
}
