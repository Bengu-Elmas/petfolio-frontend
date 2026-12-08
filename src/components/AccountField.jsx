const inputClass =
  "min-h-12 w-full rounded-xl border border-sage-200 bg-page py-2 pl-11 pr-4 text-base font-normal text-ink";

export default function AccountField({ label, icon: Icon, ...inputProps }) {
  return (
    <label className="block min-w-0 text-sm font-bold text-ink">
      {label}
      <span className="relative mt-2 block">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-sage-700"
        />
        <input {...inputProps} className={inputClass} />
      </span>
    </label>
  );
}
