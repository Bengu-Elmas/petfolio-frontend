import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./LegalPage.css";

const summary = [
  "This is a project preview. Use sample information only.",
  "You choose what a share or QR tag shows.",
  "Shares expire and you can stop them before they expire.",
  "Veterinarians see only what an owner shares with them.",
  "Admins manage accounts and clinics. Pet health records are outside their role.",
];

export function LegalCallout({ children, warning = false }) {
  const tone = warning ? "border-paw-300 bg-paw-200/35" : "border-sage-300 bg-sage-100";

  return (
    <aside className={`rounded-r-lg border-l-4 px-4 py-3 text-ink ${tone}`}>
      {children}
    </aside>
  );
}

export function LegalTable({ caption, columns, rows }) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className="legal-table-scroll max-w-full overflow-x-auto rounded-xl border border-sage-200"
    >
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm leading-relaxed">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-sage-100 text-ink">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-3 py-2.5 font-bold">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-sage-200">
          {rows.map(([label, ...values]) => (
            <tr key={label}>
              <th scope="row" className="px-3 py-2.5 align-top font-semibold text-ink">{label}</th>
              {values.map((value, index) => (
                <td key={columns[index + 1]} className="px-3 py-2.5 align-top">{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ContentsLinks({ sections, activeId, onSelect }) {
  return (
    <ul className="space-y-1">
      {sections.map(({ id, heading }) => {
        const active = id === activeId;

        return (
          <li key={id}>
            <Link
              to={{ hash: `#${id}` }}
              aria-current={active ? "location" : undefined}
              onClick={() => onSelect(id)}
              className={`block rounded-lg border-l-2 px-2.5 py-2 text-sm text-sage-700 underline underline-offset-4 hover:bg-sage-50 ${active ? "border-sage-600 bg-sage-100 font-bold" : "border-transparent"}`}
            >
              {heading}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function LegalPage({ title, introduction, sections, related }) {
  const { key, hash } = useLocation();
  const mobileContents = useRef(null);
  const [activeId, setActiveId] = useState(hash.slice(1) || sections[0]?.id);

  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));

    if (target) {
      target.scrollIntoView({ behavior: "instant" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [key, hash]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = sections.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }

      const firstVisible = elements.find((element) => visible.has(element));
      if (firstVisible) setActiveId(firstVisible.id);
    }, {
      rootMargin: "-128px 0px 0px 0px",
    });

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sections]);

  function selectSection(id) {
    if (mobileContents.current) mobileContents.current.open = false;
    setActiveId(id);
  }

  return (
    <main className="legal-page mx-auto w-full max-w-6xl px-4 py-10 text-ink [font-variant-ligatures:none] sm:px-6 sm:py-14 lg:px-8">
      <article aria-labelledby="legal-title">
        <header className="legal-header max-w-[70ch]">
          <p className="inline-flex rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-sage-700">
            Project preview
          </p>
          <h1 id="legal-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Last updated <time dateTime="2026-12-09">9 December 2026</time>
          </p>
          <p className="mt-3 leading-relaxed text-ink-soft">{introduction}</p>
        </header>

        <section className="mt-6 rounded-2xl bg-sage-100 px-5 py-4 sm:px-6" aria-labelledby="legal-summary">
          <h2 id="legal-summary" className="text-lg font-bold">At a glance</h2>
          <ul className="mt-2 max-w-[70ch] list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft sm:text-base">
            {summary.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <details ref={mobileContents} className="legal-screen-only mt-6 md:hidden">
          <summary className="cursor-pointer border-b border-sage-200 py-3 font-bold text-ink">On this page</summary>
          <nav aria-label="On this page" className="mt-2">
            <ContentsLinks sections={sections} activeId={activeId} onSelect={selectSection} />
          </nav>
        </details>

        <div className="legal-layout mt-8 grid items-start gap-6 md:grid-cols-[13rem_minmax(0,1fr)]">
          <nav aria-label="On this page" className="legal-screen-only hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border border-sage-200 bg-band p-4 md:sticky md:top-24 md:block">
            <p className="mb-2 font-bold">On this page</p>
            <ContentsLinks sections={sections} activeId={activeId} onSelect={selectSection} />
          </nav>

          <div className="legal-content min-w-0 rounded-2xl border border-sage-200 bg-band px-5 py-6 sm:px-8 sm:py-8">
            {sections.map(({ id, heading, body }) => (
              <section key={id} id={id} aria-labelledby={`${id}-heading`} className="legal-section scroll-mt-28 [&+section]:mt-9">
                <h2 id={`${id}-heading`} className="scroll-mt-28 text-xl font-bold tracking-tight">{heading}</h2>
                <div className="mt-3 space-y-4 leading-relaxed text-ink-soft [&_a]:font-semibold [&_a]:text-sage-700 [&_a]:underline [&_a]:underline-offset-4 [&_ul]:max-w-[70ch] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_p]:max-w-[70ch]">
                  {body}
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className="legal-screen-only mt-6">
          <Link to={related.to} className="inline-flex min-h-11 items-center rounded-2xl border border-sage-200 bg-band px-5 py-3 font-bold text-sage-700 underline underline-offset-4 hover:bg-sage-100">
            Next: {related.label} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </main>
  );
}
