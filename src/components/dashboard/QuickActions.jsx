import { Link } from "react-router-dom";

const actions = [
  {
    title: "Find a vet now",
    description: "Find nearby veterinary clinics.",
    path: "/owner/clinics",
    primary: true,
    iconPath: "M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z M12 7v6 m-3-3h6",
  },
  {
    title: "Share records",
    description: "Share your pet's health history.",
    path: "/owner/pets",
    iconPath:
      "M12 15V3 m-4 4 4-4 4 4 M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  },
  {
    title: "Add health event",
    description: "Keep your pet's health history up to date.",
    path: "/owner/calendar",
    iconPath:
      "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M8 3v4 m8-4v4 M3 10h18 m-9 3v5 m-2.5-2.5h5",
  },
];

export default function QuickActions() {
  return (
    <section
      aria-labelledby="quick-actions-heading"
      className="rounded-3xl border border-sage-200 bg-band p-4
        shadow-sm shadow-forest/5 sm:p-6 lg:p-7"
    >
      <h2
        id="quick-actions-heading"
        className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
      >
        Quick actions
      </h2>

      <ul className="mt-5 grid gap-2">
        {actions.map(({ title, description, path, primary, iconPath }) => (
          <li key={title}>
            <Link
              to={path}
              className={`group flex min-h-[72px] items-center gap-3 rounded-2xl p-3
                motion-safe:transition-colors motion-safe:duration-200
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-sage-700 ${
                  primary
                    ? "bg-evergreen text-page hover:bg-forest"
                    : "text-ink hover:bg-page"
                }`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                  primary ? "bg-page/10 text-page" : "bg-page text-sage-700"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d={iconPath} />
                </svg>
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-bold">{title}</span>
                <span
                  className={`mt-0.5 block text-sm ${
                    primary ? "text-sage-200" : "text-ink-soft"
                  }`}
                >
                  {description}
                </span>
              </span>

              <span
                aria-hidden="true"
                className={`shrink-0 pr-1 motion-safe:transition-transform
                  motion-safe:duration-200 motion-safe:group-hover:translate-x-0.5
                  ${primary ? "text-page" : "text-sage-700"}`}
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
