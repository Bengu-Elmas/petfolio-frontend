import { EyeOff } from "lucide-react";
const expiryFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function ActiveShares({ shares = [], onRevoke }) {
  const now = Date.now();

  const activeShares = shares.filter(
    (share) => !share.revokedAt && Date.parse(share.expiresAt) > now,
  );

  if (activeShares.length === 0) return null;

  return (
    <section
      aria-labelledby="active-shares-heading"
      className="rounded-3xl border border-sage-200 bg-band p-4
        shadow-sm shadow-forest/5 sm:p-6 lg:p-7"
    >
      <h2
        id="active-shares-heading"
        className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
      >
        Active shares
      </h2>

      <ul className="mt-4 divide-y divide-sage-200">
        {activeShares.map((share) => (
          <li
            key={share.id}
            className="flex flex-wrap items-center justify-between
              gap-x-5 gap-y-2 py-3"
          >
            <div className="min-w-0">
              <h3 className="font-bold text-ink">{share.petName}</h3>
              <p className="mt-0.5 text-sm text-ink-soft">
                {share.recordLabel}
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                Expires{" "}
                <time dateTime={share.expiresAt}>
                  {expiryFormatter.format(new Date(share.expiresAt))}
                </time>
              </p>
            </div>

            <button
              type="button"
              aria-label={`Revoke access to ${share.petName}'s ${share.recordLabel}`}
              onClick={() => onRevoke(share.id)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl
    border border-rose-200 bg-rose-50 px-3.5 text-sm font-bold
    text-rose-800 hover:border-rose-300 hover:bg-rose-100
    focus-visible:outline-2 focus-visible:outline-offset-2
    focus-visible:outline-rose-800 motion-safe:transition-colors
    motion-safe:duration-200"
            >
              <EyeOff size={17} strokeWidth={2} aria-hidden="true" />
              Revoke access
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
