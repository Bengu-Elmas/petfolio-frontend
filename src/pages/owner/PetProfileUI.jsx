export const panelSurface =
  "rounded-3xl border border-sage-200 bg-band shadow-sm shadow-forest/5";
export const panelClass = `${panelSurface} p-4 sm:p-6`;

const buttonLayout =
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-700";
const buttonClass = `${buttonLayout} min-h-10 px-3 text-sm`;
export const profileButton = `${buttonLayout} min-h-12 px-4 text-base sm:px-5`;
export const backButton = `${buttonLayout} min-h-12 text-lg text-sage-800 hover:underline underline-offset-4 sm:text-xl`;

export const softButton = `${buttonClass} bg-page text-sage-800 hover:bg-sage-200`;
export const primaryButton = `${buttonClass} bg-evergreen text-page hover:bg-forest disabled:cursor-not-allowed disabled:opacity-50`;
export const dangerButton = `${buttonClass} border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100`;

export const inputClass =
  "mt-1 w-full rounded-xl border border-sage-200 bg-page px-3 py-2 text-ink";

export function Paw({ className = "size-9" }) {
  return (
    <span
      aria-hidden="true"
      className={`${className} shrink-0 bg-sage-700`}
      style={{
        mask: "url(/paw.svg) center / contain no-repeat",
        WebkitMask: "url(/paw.svg) center / contain no-repeat",
      }}
    />
  );
}

export function PetAvatar({ pet }) {
  return (
    <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-3xl bg-sage-200">
      {pet.avatar ? (
        <img src={pet.avatar} alt="" className="size-full object-cover" />
      ) : (
        <Paw />
      )}
    </div>
  );
}
