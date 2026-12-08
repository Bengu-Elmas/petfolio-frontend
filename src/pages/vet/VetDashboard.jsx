import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AlertDialog from "../../components/AlertDialog";

const hour = 60 * 60 * 1000;
const sharedRoute = "/vet/shared";
const visitRoute = "/vet/visit-records";

const card = "rounded-3xl border border-sage-200 bg-band p-4 shadow-sm sm:p-6";
const action =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-evergreen px-4 font-bold text-page hover:bg-forest";

const dateLabel = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
});

const emptyDashboard = {
  vet: { name: "", clinic: null, status: "active" },
  shares: [],
  visits: [],
};

function expired(share, now) {
  return (
    share.status === "expired" || new Date(share.expires_at).getTime() <= now
  );
}

function timeLeft(expiresAt, now) {
  const minutes = Math.max(
    1,
    Math.ceil((new Date(expiresAt).getTime() - now) / 60_000),
  );

  return minutes < 60 ? `${minutes} min` : `${Math.ceil(minutes / 60)} h`;
}

function Section({ title, to, count, children }) {
  return (
    <section
      className={`${card} ${
        count !== undefined ? "border-l-4 border-l-paw-300" : ""
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
          {title}
          {count !== undefined && (
            <span className="rounded-full bg-paw-200 px-2.5 py-1 text-xs font-bold tabular-nums text-paw-ink">
              {count}
            </span>
          )}
        </h2>

        {to && (
          <Link
            to={to}
            aria-label={`View all: ${title}`}
            className="inline-flex min-h-11 items-center font-bold text-sage-700 underline-offset-4 hover:underline"
          >
            View all
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ children }) {
  return (
    <div className="grid justify-items-center gap-3 py-5 text-center">
      <span
        aria-hidden="true"
        className="size-12 bg-sage-700 opacity-25 [mask:url('/paw.svg')_center/contain_no-repeat]"
      />
      <p className="font-semibold text-ink">{children}</p>
    </div>
  );
}

function ShareList({ shares, now, expiring = false }) {
  return (
    <ul className="divide-y divide-sage-200">
      {shares.map((share) => {
        const isExpired = expired(share, now);
        const remaining = new Date(share.expires_at).getTime() - now;
        const pill = isExpired
          ? "bg-sage-100 text-ink-soft"
          : remaining < 6 * hour
            ? "bg-paw-200 text-paw-ink"
            : remaining < 24 * hour
              ? "bg-sage-100 text-sage-800"
              : "border border-sage-200 text-ink-soft";

        const row =
          "grid min-h-11 grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 rounded-2xl px-1.5 py-3 sm:gap-x-3 sm:px-2";

        const content = (
          <>
            <span
              aria-hidden="true"
              className={`grid size-11 place-items-center rounded-full text-lg font-bold ${
                isExpired
                  ? "bg-sage-100 text-ink-soft"
                  : "bg-sage-200 text-sage-800"
              }`}
            >
              {Array.from(share.petName.trim())[0]?.toLocaleUpperCase()}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`break-words font-bold ${
                    isExpired ? "text-ink-soft" : "text-ink"
                  }`}
                >
                  {share.petName}
                </span>

                {!expiring && (
                  <ul
                    aria-label="Shared topics"
                    className="hidden flex-wrap gap-1 sm:flex"
                  >
                    {share.topics.map((topic) => (
                      <li
                        key={topic}
                        className="rounded-full bg-sage-100 px-2 py-0.5 text-xs text-ink-soft"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p className="mt-0.5 break-words text-sm text-ink-soft">
                {[share.owner, share.breed].filter(Boolean).join(" · ")}
              </p>
            </div>

            <span
              className={`max-w-[8rem] rounded-full px-2 py-1 text-center text-xs font-bold tabular-nums sm:px-3 sm:text-sm ${pill}`}
            >
              {isExpired
                ? "Expired"
                : `${timeLeft(share.expires_at, now)} left`}
            </span>

            {!expiring && (
              <ul
                aria-label="Shared topics"
                className="col-start-2 col-end-4 flex flex-wrap gap-1 sm:hidden"
              >
                {share.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-full bg-sage-100 px-2 py-0.5 text-xs text-ink-soft"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            )}
          </>
        );

        return (
          <li key={share.id}>
            {isExpired ? (
              <div className={`${row} bg-page`}>{content}</div>
            ) : (
              <Link
                to={`${sharedRoute}/${encodeURIComponent(share.petId ?? share.id)}?share=${encodeURIComponent(share.id)}`}
                className={`${row} hover:bg-sage-50 focus-visible:ring-4 focus-visible:ring-sage-300`}
              >
                {content}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function VetDashboard({ data }) {
  const [query, setQuery] = useState("");
  const [dismissedNotice, setDismissedNotice] = useState("");
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const dashboard = data ?? emptyDashboard;
  const { vet = emptyDashboard.vet, shares = [], visits = [], counts } = dashboard;
  const clinicUnassigned = Boolean(data?.vet && !vet.clinic);
  const pending = vet.status === "pending";
  const term = query.trim().toLowerCase();

  const matches = ({ petName, petId }) =>
    !term ||
    [petName, petId].some((value) => value?.toLowerCase().includes(term));

  const activeShares = shares.filter((share) => !expired(share, now));

  const expiringSoon = (dashboard.expiringShares ?? activeShares)
    .filter(
      (share) =>
        !expired(share, now) &&
        new Date(share.expires_at).getTime() - now < 24 * hour,
    )
    .sort((a, b) => new Date(a.expires_at) - new Date(b.expires_at));

  const recentShares = [...(term ? (dashboard.searchShares ?? shares) : shares)]
    .filter(matches)
    .sort((a, b) => new Date(b.shared_at) - new Date(a.shared_at))
    .slice(0, term ? undefined : 5);

  const recentVisits = [...visits]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

  const stats = [
    [
      "Active shares",
      counts?.activeShares ?? activeShares.length,
      `${sharedRoute}?filter=active`,
    ],
    [
      "Expiring in 24 h",
      counts?.expiringSoon ?? expiringSoon.length,
      `${sharedRoute}?filter=expiring`,
    ],
    [
      "Records added this week",
      counts?.addedThisWeek ??
        visits.filter(({ created_at }) => {
          const created = new Date(created_at).getTime();
          return created >= weekStart.getTime() && created <= now;
        }).length,
      `${visitRoute}?filter=this-week`,
    ],
  ];

  const filteredExpiring = expiringSoon.filter(matches);
  const notice = pending
    ? {
        title: "Approval pending",
        message:
          "Your account is awaiting approval. You'll be able to view shared records once it's approved.",
      }
    : clinicUnassigned
      ? {
          title: "No clinic assigned",
          message:
            "No clinic assigned yet. An admin will assign one, or you can request your clinic.",
        }
      : null;

  return (
    <main className="relative isolate overflow-hidden bg-page">
      <AlertDialog
        open={Boolean(notice && dismissedNotice !== notice.message)}
        variant="warning"
        title={notice?.title}
        message={notice?.message}
        confirmLabel="Close"
        onClose={() => setDismissedNotice(notice?.message ?? "")}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 flex justify-between px-5"
      >
        <span className="size-20 -rotate-12 bg-sage-300 opacity-30 [mask:url('/paw.svg')_center/contain_no-repeat] sm:size-28" />
        <span className="mt-10 size-16 rotate-12 bg-sage-300 opacity-30 [mask:url('/paw.svg')_center/contain_no-repeat] sm:size-24" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <section className="relative isolate overflow-hidden rounded-3xl bg-sage-100 p-5 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 -z-10 size-44 rounded-full bg-paw-200/70"
          />

          <div className="grid max-w-4xl items-start gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0">
              {vet.clinic && (
                <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-band px-3 py-1 text-sm font-medium text-sage-800">
                  <span
                    aria-hidden="true"
                    className="size-3.5 shrink-0 bg-current"
                    style={{
                      mask: "url('/paw.svg') center / contain no-repeat",
                    }}
                  />
                  {vet.clinic}
                </p>
              )}
              <h1 className="break-words text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {vet.name
                  ? `Good morning, Dr. ${vet.name}`
                  : "Veterinary Dashboard"}
              </h1>
            </div>

            {!pending && (
              <>
                <label className="block min-w-0 sm:col-start-1 sm:row-start-2">
                  <span className="sr-only">
                    Search shared pets by name or Pet ID
                  </span>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search shared pets by name or Pet ID"
                    className="min-h-12 w-full rounded-xl border border-sage-200 bg-band px-4 py-3 text-base text-ink placeholder:text-ink-soft focus:border-sage-600 focus:ring-4 focus:ring-sage-300/60"
                  />
                </label>

                <Link
                  to={`${sharedRoute}?action=new`}
                  className={`${action} min-h-12 w-full sm:col-start-2 sm:row-start-2 sm:w-auto`}
                >
                  + Add visit record
                </Link>
              </>
            )}
          </div>
        </section>

        {pending ? (
          <p role="alert" className={`${card} text-ink`}>{notice.message}</p>
        ) : (
          <>
            {clinicUnassigned && (
              <p role="alert" className={`${card} text-ink`}>{notice.message}</p>
            )}

            <ul className="grid auto-cols-[minmax(7.5rem,1fr)] grid-flow-col gap-2 overflow-x-auto p-1 min-[380px]:auto-cols-fr sm:gap-4">
              {stats.map(([label, total, to], index) => {
                const urgent = index === 1 && total > 0;
                const surface = urgent
                  ? "border-paw-300 bg-paw-200 text-paw-ink"
                  : index === 1
                    ? "border-sage-200 bg-sage-100 text-sage-800"
                    : "border-sage-200 bg-band text-ink-soft";

                const number =
                  index === 0 ? "text-sage-700" : index === 2 ? "text-ink" : "";

                return (
                  <li key={to}>
                    <Link
                      to={to}
                      className={`block h-full rounded-2xl border p-3 shadow-sm hover:shadow-md motion-safe:transition motion-safe:hover:-translate-y-0.5 sm:p-5 ${surface}`}
                    >
                      <span
                        className={`block text-4xl font-bold tabular-nums ${number}`}
                      >
                        {total}
                      </span>
                      <span className="mt-1 block text-xs font-medium sm:text-sm">
                        {label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="grid min-w-0 items-start gap-6 motion-safe:animate-[vet-fade-up_240ms_ease-out_both] lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="grid min-w-0 gap-6">
                {filteredExpiring.length > 0 ? (
                  <Section
                    title="Expiring soon"
                    count={filteredExpiring.length}
                  >
                    <ShareList shares={filteredExpiring} now={now} expiring />
                  </Section>
                ) : (
                  !term && (
                    <p className="text-sm text-ink-soft">
                      Nothing expires in the next 24 hours.
                    </p>
                  )
                )}

                <Section
                  title={term ? "Search results" : "Recently shared with you"}
                  to={sharedRoute}
                >
                  {recentShares.length ? (
                    <ShareList shares={recentShares} now={now} />
                  ) : (
                    <EmptyState>
                      {term
                        ? "No shared pets match your search."
                        : "No records shared with you yet."}
                    </EmptyState>
                  )}
                </Section>
              </div>

              <Section title="My recent visit records" to={visitRoute}>
                {recentVisits.length ? (
                  <ul className="divide-y divide-sage-200">
                    {recentVisits.map((visit) => (
                      <li key={visit.id}>
                        <Link
                          to={`${visitRoute}?edit=${encodeURIComponent(visit.id)}`}
                          className="grid min-h-11 grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-1 py-3 hover:bg-sage-50 focus-visible:ring-4 focus-visible:ring-sage-300"
                        >
                          <span className="w-14 text-sm tabular-nums text-ink-soft">
                            {dateLabel.format(new Date(visit.date))}
                          </span>

                          <span className="min-w-0">
                            <span className="block break-words font-bold text-ink">
                              {visit.petName}
                            </span>
                            <span className="mt-1 inline-block rounded-full bg-sage-100 px-2 py-0.5 text-xs text-ink-soft">
                              {visit.type}
                            </span>
                          </span>

                          <span className="text-sm font-bold text-sage-700">
                            Edit
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState>No visit records added yet.</EmptyState>
                )}
              </Section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
