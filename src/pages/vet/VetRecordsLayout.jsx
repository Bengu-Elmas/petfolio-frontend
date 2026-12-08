export default function VetRecordsLayout({ children }) {
  return (
    <div className="relative isolate bg-page">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10
          bg-[url('/vet-records-background.svg')] bg-[length:100%_100%]
          bg-no-repeat opacity-60 sm:opacity-80"
      />
      {children}
    </div>
  );
}
