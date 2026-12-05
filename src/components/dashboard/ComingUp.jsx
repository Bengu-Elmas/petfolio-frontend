import { Link } from "react-router-dom";

export default function ComingUp({ pet, events = [] }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = events
    .filter((event) => new Date(`${event.date}T00:00:00`) >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <section
      aria-labelledby="coming-up-heading"
      className="rounded-3xl border border-sage-200 bg-band p-4
        shadow-sm shadow-forest/5 sm:p-6 lg:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2
            id="coming-up-heading"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Coming up
          </h2>

          <p className="mt-1.5 text-sm text-ink-soft">
            {pet
              ? `${pet.name}'s upcoming health events`
              : "Your upcoming health events"}
          </p>
        </div>

        <Link
          to="/owner/calendar"
          className="inline-flex min-h-10 shrink-0 items-center gap-2
    rounded-xl px-3 py-2 text-base font-bold text-sage-700
    hover:bg-sage-200/50 focus-visible:bg-sage-200/50
    focus-visible:outline-2 focus-visible:outline-offset-4
    focus-visible:outline-sage-700 motion-safe:transition-colors
    motion-safe:duration-200"
        >
          View calendar
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {upcomingEvents.length > 0 ? (
        <ul className="mt-4 divide-y divide-sage-200">
          {upcomingEvents.map((event) => {
            const date = new Date(`${event.date}T00:00:00`);

            const eventLabel =
              event.type === "vaccination"
                ? "Vaccination"
                : event.type === "medication"
                  ? "Medication"
                  : "Vet visit";

            return (
              <li key={event.id} className="flex items-center gap-4 py-3">
                <time
                  dateTime={event.date}
                  className="flex h-14 w-14 shrink-0 flex-col items-center
                    justify-center gap-0.5 rounded-xl bg-page text-sage-700"
                >
                  <span className="text-xl font-bold leading-none tabular-nums">
                    {date.getDate()}
                  </span>

                  <span className="text-[11px] font-bold uppercase tracking-wide">
                    {date.toLocaleDateString("en-US", { month: "short" })}
                  </span>
                </time>

                <div className="min-w-0">
                  <h3 className="font-bold text-ink">{event.title}</h3>
                  <p className="mt-0.5 text-sm text-ink-soft">{eventLabel}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-5 rounded-2xl bg-page px-4 py-7 text-center">
          <p className="font-bold text-ink">Nothing coming up!</p>
          <p className="mt-1 text-sm text-ink-soft">
            No upcoming health events scheduled.
          </p>
        </div>
      )}
    </section>
  );
}
