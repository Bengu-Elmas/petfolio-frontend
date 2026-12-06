import { Eye, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { mockHealthEvents, mockPets } from "../../data/mockDashboardData";
import { getCreatedPets } from "./petProfileData";

const eventLabels = {
  vaccination: "Vaccination",
  medication: "Medication",
  visit: "Vet visit",
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

function PawIcon({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 bg-current ${className}`}
      style={{
        mask: "url(/paw.svg) center / contain no-repeat",
        WebkitMask: "url(/paw.svg) center / contain no-repeat",
      }}
    />
  );
}

function PetCard({ pet, nextEvent }) {
  const details = [
    pet.species ?? pet.type,
    pet.breed,
    pet.age != null
      ? `${pet.age} ${Number(pet.age) === 1 ? "yr" : "yrs"}`
      : null,
  ].filter(Boolean);

  return (
    <Link
      to={`/app/pets/${encodeURIComponent(pet.id)}`}
      className="group grid h-full min-h-[22rem] grid-rows-2 overflow-hidden
        rounded-3xl border border-sage-200 bg-band shadow-sm shadow-forest/5
        hover:border-sage-300 focus-visible:outline-2
        focus-visible:outline-offset-4 focus-visible:outline-sage-700
        motion-safe:transition-colors"
    >
      <div className="relative grid place-items-center overflow-hidden bg-sage-200">
        {pet.photoUrl ? (
          <img
            src={pet.photoUrl}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <PawIcon className="size-14 text-sage-700" />
        )}
      </div>

      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="break-words text-2xl font-bold tracking-tight text-ink">
              {pet.name}
            </h2>

            {details.length > 0 && (
              <p className="mt-1 text-sm text-ink-soft">
                {details.join(" · ")}
              </p>
            )}
          </div>

          <span
            className="inline-flex items-center gap-1.5 rounded-full
            bg-page px-2.5 py-1.5 text-xs font-bold text-sage-700
            group-hover:bg-sage-200 motion-safe:transition-colors"
          >
            <Eye size={16} aria-hidden="true" />
            View profile
          </span>
        </div>

        {nextEvent && (
          <div className="mt-auto rounded-xl bg-page px-3 py-2.5">
            <p className="text-xs font-semibold text-sage-700">
              Next ·{" "}
              <time dateTime={nextEvent.date}>
                {dateFormatter.format(nextEvent.localDate)}
              </time>
            </p>
            <p className="mt-0.5 text-sm font-bold text-ink">
              {nextEvent.title ?? eventLabels[nextEvent.type] ?? "Health event"}
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}

export default function MyPets() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = mockHealthEvents
    .map((event) => ({
      ...event,
      localDate: new Date(`${event.date}T00:00:00`),
    }))
    .filter((event) => event.localDate >= today)
    .sort((a, b) => a.localDate - b.localDate);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
        My Pets
      </h1>

      <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[...mockPets, ...getCreatedPets()].map((pet) => (
          <li key={pet.id}>
            <PetCard
              pet={pet}
              nextEvent={upcomingEvents.find((event) => event.petId === pet.id)}
            />
          </li>
        ))}

        <li>
          <Link
            to="/app/pets/new"
            className="grid h-full min-h-32 place-content-center justify-items-center
              gap-3 rounded-3xl border border-dashed border-sage-700
              bg-sage-200 p-5 font-bold text-sage-800 hover:bg-sage-300
              focus-visible:outline-2 focus-visible:outline-offset-4
              focus-visible:outline-sage-700 motion-safe:transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <PawIcon className="size-8" />
              <Plus size={24} aria-hidden="true" />
            </span>
            Add pet
          </Link>
        </li>
      </ul>
    </main>
  );
}
