import { useLayoutEffect } from "react";
import { Link, useLocation } from "react-router-dom";

export default function LegalPage({ title, introduction, sections, related }) {
  const { key, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      return;
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }, [key, hash]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 text-ink [font-variant-ligatures:none] sm:px-6 sm:py-14 lg:px-8">
      <article aria-labelledby="legal-title">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold text-sage-700">
            Project preview · <time dateTime="2026-12-08">8 December 2026</time>
          </p>
          <h1 id="legal-title" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 leading-relaxed text-ink-soft">{introduction}</p>
        </header>

        <div className="mt-8 grid items-start gap-6 md:grid-cols-[13rem_minmax(0,1fr)]">
          <nav aria-label="On this page" className="rounded-2xl border border-sage-200 bg-band p-4 md:sticky md:top-6">
            <p className="font-bold">On this page</p>
            <ul className="mt-2 space-y-1">
              {sections.map(({ id, heading }) => (
                <li key={id}>
                  <a href={`#${id}`} className="inline-block py-1.5 text-sm text-sage-800 underline-offset-4 hover:underline">
                    {heading}
                  </a>
                </li>
              ))}
            </ul>
            <Link to={related.to} className="mt-3 inline-flex min-h-11 items-center font-bold text-sage-700 hover:underline">
              {related.label}
            </Link>
          </nav>

          <div className="divide-y divide-sage-200 rounded-2xl border border-sage-200 bg-band px-5 sm:px-7">
            {sections.map(({ id, heading, body }) => (
              <section key={id} id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6 py-5 sm:py-6">
                <h2 id={`${id}-heading`} className="text-xl font-bold">{heading}</h2>
                <div className="mt-3 space-y-3 leading-relaxed text-ink-soft [&_a]:font-semibold [&_a]:text-sage-800 [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
                  {body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </article>
    </main>
  );
}
