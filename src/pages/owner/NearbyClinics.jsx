import { useState } from "react";
import { ExternalLink, LocateFixed, MapPin } from "lucide-react";

const mapsSearch = "https://www.google.com/maps/search/";

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-sage-200 bg-page px-4 text-base font-normal text-ink";

export default function NearbyClinics({ savedLocation }) {
  const [city, setCity] = useState(savedLocation?.city ?? "");
  const [district, setDistrict] = useState(savedLocation?.district ?? "");

  const area = [district.trim(), city.trim()].filter(Boolean).join(", ");
  const preferredClinic = savedLocation?.preferredClinic?.trim();
  const preferredQuery = encodeURIComponent(
    [preferredClinic, savedLocation?.district, savedLocation?.city].filter(Boolean).join(", "),
  );
  const nearbyQuery = encodeURIComponent("yakınımdaki veteriner klinikleri");

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
        Nearby Clinics
      </h1>

      {preferredClinic && (
        <section className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage-200 bg-band p-5">
          <div>
            <h2 className="text-sm font-semibold text-sage-700">Preferred clinic</h2>
            <p className="mt-1 font-bold text-ink">{preferredClinic}</p>
          </div>
          <a href={`${mapsSearch}?api=1&query=${preferredQuery}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 font-bold text-evergreen hover:underline">
            Find on Google Maps <ExternalLink size={17} aria-hidden="true" />
          </a>
        </section>
      )}

      <section
        aria-labelledby="clinic-search-heading"
        className="mt-7 grid items-center gap-8 rounded-3xl border border-sage-200 bg-band p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)] lg:p-10"
      >
        <div>
          <h2
            id="clinic-search-heading"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Search by location
          </h2>

          <p className="mt-2 text-ink-soft">
            Enter a city or district to find veterinary clinics on Google Maps.
          </p>

          <form
            action={mapsSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6"
          >
            <input type="hidden" name="api" value="1" />
            <input
              type="hidden"
              name="query"
              value={`${area} veteriner klinikleri`}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold text-ink">
                City
                <input
                  className={inputClass}
                  autoComplete="address-level1"
                  placeholder="e.g. İstanbul"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </label>

              <label className="text-sm font-bold text-ink">
                District
                <input
                  className={inputClass}
                  autoComplete="address-level2"
                  placeholder="e.g. Kadıköy"
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={!area}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-evergreen px-5 font-bold text-page hover:bg-forest disabled:opacity-50"
              >
                Search on Google Maps
                <ExternalLink size={17} aria-hidden="true" />
              </button>

              <a
                href={`${mapsSearch}?api=1&query=${nearbyQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sage-300 px-5 font-bold text-evergreen hover:bg-sage-100"
              >
                <LocateFixed size={18} aria-hidden="true" />
                Use current location
              </a>
            </div>
          </form>
        </div>

        <div
          aria-hidden="true"
          className="hidden min-h-64 place-items-center rounded-2xl bg-sage-100 lg:grid"
        >
          <div className="grid size-36 place-items-center rounded-full bg-sage-200">
            <MapPin size={60} strokeWidth={1.5} className="text-evergreen" />
          </div>
        </div>
      </section>
    </main>
  );
}
