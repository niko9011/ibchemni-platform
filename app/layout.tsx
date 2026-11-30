import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IB chem Ni Learning Platform",
  description: "IB Chemistry learning platform: teacher profile and reviews, Question Hub, past-paper and topical question practice, recorded course access, exam sprint (Paper 1B / Paper 2) and the IA programme."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const publicLinks = [
    ["About & Reviews", "/about"],
    ["Question Hub", "/questions"],
    ["Topical by Chapter", "/topical"],
    ["Full Past Papers", "/past-paper-sets"],
    ["Exam Sprint", "/exam-sprint"],
    ["IA Programme", "/ia"],
    ["Tools Handbook", "/tools-handbook"],
    ["Contact", "/contact"]
  ];

  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-50 border-b border-blue/10 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <a href="/" className="text-lg font-semibold text-ink">IB chem Ni</a>
            <nav className="hidden items-center gap-5 text-sm font-semibold text-muted lg:flex">
              {publicLinks.map(([label, href]) => (
                <a key={href} href={href} className="transition hover:text-ink">{label}</a>
              ))}
              <a href="/login" className="rounded-full bg-blue px-4 py-2 text-white">Login</a>
            </nav>
            <details className="mobile-menu relative lg:hidden">
              <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-blue/20 bg-white text-ink" aria-label="Open navigation">
                <span className="menu-icon" aria-hidden="true"><i /><i /><i /></span>
              </summary>
              <nav className="absolute right-0 top-14 w-64 rounded-2xl border border-blue/15 bg-white p-3 text-sm font-semibold text-muted shadow-soft">
                {publicLinks.map(([label, href]) => (
                  <a key={href} href={href} className="block rounded-xl px-4 py-3 hover:bg-soft hover:text-ink">{label}</a>
                ))}
                <a href="/login" className="mt-2 block rounded-xl bg-blue px-4 py-3 text-center text-white">Student Login</a>
              </nav>
            </details>
          </div>
        </header>
        {children}
        <footer className="border-t border-blue/10 bg-white/80">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">IB chem Ni · IB Chemistry SL &amp; HL · IA · Exams</p>
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <a href="/topical" className="hover:text-ink">Topical</a>
              <a href="/past-paper-sets" className="hover:text-ink">Past Papers</a>
              <a href="/questions" className="hover:text-ink">Question Hub</a>
              <a href="/ia" className="hover:text-ink">IA</a>
              <a href="/about" className="hover:text-ink">About</a>
              <a href="/contact" className="hover:text-ink">Contact</a>
              <a href="/login" className="font-semibold text-blue hover:text-ink">Course Login</a>
            </p>
            <p>© {new Date().getFullYear()} IB chem Ni</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
