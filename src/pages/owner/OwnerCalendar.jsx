import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCreatedPets, localDateInput } from "./petProfileData";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const monthButton =
  "grid size-11 place-items-center rounded-xl border border-sage-200 text-evergreen hover:bg-sage-100";

function getPetHistory(pet) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(`petfolio-demo-profile:${pet.id}`),
    );

    return saved?.history ?? pet.initialHistory ?? [];
  } catch {
    return pet.initialHistory ?? [];
  }
}

export default function OwnerCalendar() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [petFilter, setPetFilter] = useState("");
  const pets = getCreatedPets();
  const eventsByDay = new Map();

  for (const pet of pets) {
    if (petFilter && String(pet.id) !== petFilter) continue;

    for (const entry of getPetHistory(pet)) {
      let date;

      if (entry.category === "Visits") {
        date = entry.date;
      } else if (
        entry.category === "Vaccines" ||
        entry.category === "Parasite control"
      ) {
        date = entry.nextDate;
      }

      if (!date) continue;

      if (!eventsByDay.has(date)) eventsByDay.set(date, []);
      eventsByDay.get(date).push({
        ...entry,
        petId: pet.id,
        petName: pet.name,
      });
    }
  }

  const dayEvents = eventsByDay.get(localDateInput(selectedDate)) ?? [];
  const today = new Date();
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const leadingDays = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  function changeMonth(offset) {
    setSelectedDate(new Date(year, month + offset, 1));
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
          Calendar
        </h1>

        {pets.length > 0 && (
          <label className="flex items-center gap-3 text-sm font-bold text-ink">
            Pet
            <select
              value={petFilter}
              onChange={(event) => setPetFilter(event.target.value)}
              className="min-h-11 rounded-xl border border-sage-200 bg-band px-3 text-base text-ink"
            >
              <option value="">All pets</option>
              {pets.map((pet) => (
                <option key={pet.id} value={String(pet.id)}>
                  {pet.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby="calendar-month"
          className="rounded-3xl border border-sage-200 bg-band p-3 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="calendar-month" className="text-xl font-bold text-ink">
              {monthFormatter.format(firstDay)}
            </h2>

            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
                className={monthButton}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setSelectedDate(new Date())}
                className="min-h-11 rounded-xl bg-sage-100 px-4 font-bold text-evergreen hover:bg-sage-200"
              >
                Today
              </button>

              <button
                type="button"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
                className={monthButton}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1 text-center sm:gap-2">
            {weekdays.map((day) => (
              <span
                key={day}
                className="py-2 text-xs font-bold text-sage-700 sm:text-sm"
              >
                {day}
              </span>
            ))}

            {Array.from({ length: leadingDays }, (_, index) => (
              <span key={`blank-${index}`} aria-hidden="true" />
            ))}

            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const date = new Date(year, month, day);
              const isSelected = day === selectedDate.getDate();
              const isToday = date.toDateString() === today.toDateString();
              const eventCount =
                eventsByDay.get(localDateInput(date))?.length ?? 0;

              return (
                <button
                  key={day}
                  type="button"
                  aria-label={
                    eventCount
                      ? `${dayFormatter.format(date)}, ${eventCount} ${eventCount === 1 ? "event" : "events"}`
                      : dayFormatter.format(date)
                  }
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  onClick={() => setSelectedDate(date)}
                  className={`relative min-h-11 rounded-xl text-sm font-semibold sm:min-h-14 ${
                    isSelected
                      ? "bg-evergreen text-page"
                      : "bg-page text-ink hover:bg-sage-200"
                  } ${isToday && !isSelected ? "ring-1 ring-inset ring-sage-700" : ""}`}
                >
                  {day}
                  {eventCount > 0 && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full ${
                        isSelected ? "bg-page" : "bg-sage-700"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="selected-day"
          aria-live="polite"
          className="rounded-3xl border border-sage-200 bg-band p-5 sm:p-6"
        >
          <h2 id="selected-day" className="text-lg font-bold text-ink">
            {dayFormatter.format(selectedDate)}
          </h2>
          {dayEvents.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {dayEvents.map((entry) => (
                <li
                  key={`${entry.petId}-${entry.id}`}
                  className="rounded-xl bg-page px-4 py-3"
                >
                  <p className="font-bold text-ink">{entry.title}</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {entry.petName} · {entry.category}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">
              No events scheduled for this day.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
