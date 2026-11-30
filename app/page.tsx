import Link from "next/link";

export const dynamic = "force-dynamic";

/* Inline stroke icons so the grid needs no icon library */
function Icon({ d, extra }: { d: string; extra?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      <path d={d} />
      {extra ? <path d={extra} /> : null}
    </svg>
  );
}

const platformCards = [
  {
    title: "Topical by Chapter",
    href: "/topical",
    icon: "M9 3v7l-5 8.5A2 2 0 0 0 5.7 21h12.6a2 2 0 0 0 1.7-2.5L15 10V3M8 3h8",
    desc: "New-syllabus units 1.1–10: Paper 1 MCQ with instant marking and Paper 2 with official mark schemes.",
    tag: "Most used"
  },
  {
    title: "Full Past Papers",
    href: "/past-paper-sets",
    icon: "M4 5a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM15 3v5h5M8 13h8M8 17h5",
    desc: "Complete Paper 1 / Paper 2 sets for SL and HL, timed-style practice."
  },
  {
    title: "Exam Sprint",
    href: "/exam-sprint",
    icon: "M12 7v5l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
    desc: "Paper 1B and Paper 2 special training for the final sprint."
  },
  {
    title: "Question Hub",
    href: "/questions",
    icon: "M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z",
    desc: "Ask any IB Chemistry question — answered by IB chem Ni."
  },
  {
    title: "IA Programme",
    href: "/ia",
    icon: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
    desc: "The complete Internal Assessment series with draft feedback."
  },
  {
    title: "Video Tutor Courses",
    href: "/login",
    icon: "M15 10l4.6-2.7a1 1 0 0 1 1.5.9v7.6a1 1 0 0 1-1.5.9L15 14M4 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z",
    desc: "Log in to open your purchased chapter courses: recorded videos and handouts.",
    tag: "For enrolled students"
  }
];

const stats = [
  ["10+", "years teaching IB Chemistry"],
  ["4,000+", "exam questions in the bank"],
  ["4 → 7", "typical grade jumps, SL & HL"]
];

const reviews = [
  "The explanations made difficult chemistry concepts much clearer.",
  "I became more confident with calculations and Paper 2 questions.",
  "The structured revision plan helped me study with direction."
];

const features = ["Concept-first learning", "Visual explanations", "Exam strategy", "Structured notes", "Personalized guidance"];

/* Decorative molecule for the hero — benzene ring with substituents, brand blues only */
function MoleculeArt() {
  return (
    <svg viewBox="0 0 420 400" fill="none" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="heroGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f1f8ff" />
          <stop offset="100%" stopColor="#dbeeff" />
        </linearGradient>
      </defs>
      {/* soft background bubbles */}
      <circle cx="70" cy="60" r="34" fill="#ffffff" opacity="0.75" />
      <circle cx="370" cy="330" r="52" fill="#ffffff" opacity="0.6" />
      <circle cx="330" cy="40" r="18" fill="#4b9cf5" opacity="0.14" />
      {/* hexagon ring */}
      <g stroke="#4b9cf5" strokeWidth="7" strokeLinejoin="round">
        <path d="M210 90 L300 142 L300 246 L210 298 L120 246 L120 142 Z" />
      </g>
      <g stroke="#17304f" strokeWidth="5" opacity="0.85">
        <path d="M210 118 L272 154 M272 234 L210 270 M148 234 L148 154" />
      </g>
      {/* atoms */}
      <g>
        <circle cx="210" cy="90" r="17" fill="#17304f" />
        <circle cx="300" cy="246" r="17" fill="#17304f" />
        <circle cx="120" cy="142" r="17" fill="#4b9cf5" />
        <circle cx="120" cy="246" r="17" fill="#4b9cf5" />
        {/* OH group */}
        <path d="M300 142 L355 110" stroke="#4b9cf5" strokeWidth="7" strokeLinecap="round" />
        <circle cx="368" cy="103" r="15" fill="#4b9cf5" />
        <path d="M356 92 q6 -8 14 -6" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* CH3 group */}
        <path d="M210 298 L210 352" stroke="#17304f" strokeWidth="7" strokeLinecap="round" />
        <circle cx="210" cy="366" r="15" fill="#17304f" />
        {/* double bond up */}
        <path d="M210 90 L210 34" stroke="#4b9cf5" strokeWidth="7" strokeLinecap="round" />
        <path d="M228 88 L228 46" stroke="#4b9cf5" strokeWidth="7" strokeLinecap="round" />
        <circle cx="210" cy="26" r="14" fill="#4b9cf5" />
      </g>
    </svg>
  );
}

export default function HomePage() {
  return (
    <main>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_75%_20%,#e3f1ff_0%,transparent_60%),radial-gradient(45%_40%_at_10%_85%,#eaf4ff_0%,transparent_55%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-blue/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue">
              IB Chemistry · SL &amp; HL · IA · Exams
            </p>
            <h1 className="mobile-title mt-6 text-6xl font-semibold leading-[1.05] tracking-tight text-ink md:text-7xl">
              Understand chemistry,
              <span className="text-blue"> not memorize it.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted sm:text-xl sm:leading-9">
              IB chem Ni helps students build real understanding through structured explanations,
              visual learning and exam-focused practice — then turns it into grades.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/topical" className="min-h-12 rounded-full bg-blue px-7 py-3.5 text-center text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5">
                Start Practising
              </Link>
              <Link href="/login" className="min-h-12 rounded-full border border-blue/25 bg-white px-7 py-3.5 text-center text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-blue/50">
                Video Tutor Courses
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {stats.map(([num, label]) => (
                <div key={label} className="rounded-2xl bg-white/70 p-4 ring-1 ring-blue/10">
                  <dt className="text-2xl font-bold text-blue sm:text-3xl">{num}</dt>
                  <dd className="mt-1 text-xs font-semibold leading-5 text-muted">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="mobile-card card relative overflow-hidden rounded-[2.5rem]">
              <div className="bg-[linear-gradient(160deg,#f7fbff_0%,#eaf4ff_100%)] p-6 sm:p-8">
                <MoleculeArt />
              </div>
            </div>
            <div className="absolute -left-3 top-8 rounded-2xl bg-white px-4 py-3 text-xs font-bold text-ink shadow-soft ring-1 ring-blue/15 sm:-left-6">
              Paper 1 MCQ · instant marking
            </div>
            <div className="absolute -right-2 bottom-16 rounded-2xl bg-white px-4 py-3 text-xs font-bold text-ink shadow-soft ring-1 ring-blue/15 sm:-right-4">
              IA coaching · 14 → 21 / 24
            </div>
            <div className="absolute bottom-4 left-8 rounded-2xl bg-ink px-4 py-3 text-xs font-bold text-white shadow-soft">
              HL 5 → 7 · SL 4 → 6
            </div>
          </div>
        </div>
      </section>

      {/* ---------- platform grid ---------- */}
      <section className="mx-auto max-w-7xl px-5 pb-4 pt-6">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue">Platform</p>
        <h2 className="mobile-title mt-3 text-4xl font-semibold tracking-tight text-ink">Everything in one place.</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {platformCards.map(({ title, href, desc, icon, tag }) => (
            <Link key={title} href={href}
              className="group mobile-card card relative rounded-[1.75rem] p-6 transition duration-200 hover:-translate-y-1 hover:shadow-soft">
              {tag ? (
                <span className="absolute right-5 top-5 rounded-full bg-blue/10 px-3 py-1 text-[11px] font-bold text-blue">{tag}</span>
              ) : null}
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-soft text-blue transition group-hover:bg-blue group-hover:text-white">
                <Icon d={icon} />
              </span>
              <h3 className="mt-4 text-xl font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{desc}</p>
              <span className="mt-4 inline-block text-sm font-bold text-blue opacity-0 transition group-hover:opacity-100">
                Open →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- teacher band ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="mobile-card card grid gap-8 rounded-[2.5rem] p-8 md:p-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue">Your teacher</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              IB chem Ni · 10+ years of IB Chemistry
            </h2>
            <p className="mt-5 max-w-xl leading-8 text-muted">
              Hi, I am IB chem Ni. I help students build a clear understanding of chemistry through
              structured explanations, visual learning and exam-focused strategies — in English and 中文.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {features.map((feature) => (
                <span key={feature} className="rounded-full bg-soft px-4 py-2 text-xs font-bold text-blue sm:text-sm">{feature}</span>
              ))}
            </div>
            <Link href="/about" className="mt-7 inline-flex min-h-11 items-center text-sm font-bold text-blue">
              Meet IB chem Ni &amp; read student stories →
            </Link>
          </div>
          <figure className="mobile-card rounded-[2rem] bg-soft p-7">
            <blockquote className="text-lg leading-8 text-ink">
              “The structured revision plan helped me study with direction.”
            </blockquote>
            <figcaption className="mt-4 text-sm font-bold text-blue">IB Chemistry Student</figcaption>
            <div className="mt-6 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-white p-4 ring-1 ring-blue/10">
                <p className="text-2xl font-bold text-ink">4 → 6</p>
                <p className="mt-1 text-xs font-semibold text-muted">SL predicted → final</p>
              </div>
              <div className="rounded-2xl bg-white p-4 ring-1 ring-blue/10">
                <p className="text-2xl font-bold text-ink">5 → 7</p>
                <p className="mt-1 text-xs font-semibold text-muted">HL predicted → final</p>
              </div>
            </div>
          </figure>
        </div>
      </section>

      {/* ---------- reviews ---------- */}
      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <blockquote key={review} className="mobile-card card rounded-[1.75rem] p-6">
              <p className="leading-7 text-ink">“{review}”</p>
              <footer className="mt-4 text-sm font-bold text-blue">IB Chemistry Student</footer>
            </blockquote>
          ))}
        </div>
      </section>
    </main>
  );
}
