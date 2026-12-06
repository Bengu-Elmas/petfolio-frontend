import { Link } from "react-router-dom";

const actions = [
  {
    title: "Find a vet now",
    description: "Find nearby veterinary clinics.",
    path: "/owner/clinics",
    primary: true,
  },
  {
    title: "Share records",
    description: "Share your pet's health history.",
    path: "/owner/pets",
  },
  {
    title: "Add health event",
    description: "Keep your pet's health history up to date.",
    path: "/owner/calendar",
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
        {actions.map(({ title, description, path, primary }) => (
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
