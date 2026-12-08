import { useEffect, useId, useRef, useState } from "react";

const statusStyles = {
  Active: "bg-sage-100 text-sage-800",
  Verified: "bg-sage-100 text-sage-800",
  "Pending approval": "bg-paw-200 text-paw-ink",
  Unassigned: "bg-paw-200 text-paw-ink",
  Rejected: "border border-paw-300 text-paw-ink",
};

export function AdminPage({ title, description, action, wide, children }) {
  return (
    <main className="bg-page">
      <div
        className={`mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8 ${wide ? "max-w-7xl" : "max-w-6xl"}`}
      >
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-ink">{title}</h1>
            {description && (
              <p className="mt-1.5 text-sm text-ink-soft">{description}</p>
            )}
          </div>
          {action}
        </header>
        {children}
      </div>
    </main>
  );
}

export function AdminStatus({ label }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[0.8125rem] font-bold [font-variant-ligatures:none] ${statusStyles[label] ?? "border border-sage-200 text-ink-soft"}`}
    >
      {label}
    </span>
  );
}

export function AdminEmpty({ message, action, icon }) {
  return (
    <div className="rounded-2xl border border-sage-200 bg-band px-5 py-8 text-center [font-variant-ligatures:none]">
      {icon && (
        <img
          src={icon}
          alt=""
          className="mx-auto mb-3 size-14 object-contain"
        />
      )}
      <p className="font-semibold text-ink">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function AdminTable({
  label,
  columns,
  rows,
  renderMobileRow,
  rowClass,
  rowAction,
}) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-sage-200 bg-band md:block">
        <table aria-label={label} className="w-full text-left text-sm">
          <thead className="bg-sage-100 text-ink">
            <tr>
              {columns.map(({ key, label: heading, sort, onSort }) => (
                <th
                  key={key}
                  scope="col"
                  aria-sort={sort}
                  className="px-4 py-2"
                >
                  {onSort ? (
                    <button
                      type="button"
                      onClick={onSort}
                      className="min-h-11 font-bold hover:underline"
                    >
                      {heading}
                      {sort && (
                        <span aria-hidden="true">
                          {sort === "ascending" ? " ↑" : " ↓"}
                        </span>
                      )}
                    </button>
                  ) : (
                    heading
                  )}
                </th>
              ))}
              {rowAction && (
                <th scope="col" className="sr-only">
                  Details
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-sage-200">
            {rows.map((row) => (
              <tr
                key={row.id}
                className={`relative h-14 hover:bg-sage-50 focus-within:bg-sage-50 ${rowClass?.(row) ?? ""}`}
              >
                {columns.map(({ key, render }) => (
                  <td key={key} className="px-4 py-2.5">
                    {render ? render(row) : row[key]}
                  </td>
                ))}
                {rowAction && (
                  <td className="px-4 text-right font-bold text-sage-700">
                    {rowAction}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul aria-label={label} className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li
            key={row.id}
            className={`relative rounded-2xl border border-sage-200 p-4 ${rowClass?.(row) || "bg-band"}`}
          >
            {renderMobileRow(row)}
          </li>
        ))}
      </ul>
    </>
  );
}

export function AdminDrawer({ open, title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none bg-band p-0 text-ink shadow-xl backdrop:bg-forest/50 sm:max-w-md"
    >
      <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-sage-200 bg-band p-4 sm:p-5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 shrink-0 rounded-lg px-3 font-bold text-sage-800 hover:bg-sage-100"
        >
          ← Back
        </button>
        <h2 id={titleId} className="min-w-0 wrap-break-word text-lg font-bold">
          {title}
        </h2>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </dialog>
  );
}

function Toast({ item, onDismiss }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (hovered || focused) return;
    const timer = window.setTimeout(
      () => onDismiss(item.id),
      item.onUndo ? 8000 : 5000,
    );
    return () => window.clearTimeout(timer);
  }, [focused, hovered, item, onDismiss]);

  return (
    <div
      role="status"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      className="flex items-center gap-3 rounded-xl border border-sage-200 border-l-4 border-l-sage-600 bg-band p-3 text-sm text-ink shadow-md"
    >
      <p className="min-w-0 flex-1">{item.message}</p>
      {item.onUndo && (
        <button
          type="button"
          className="min-h-11 font-bold text-sage-800"
          onClick={item.onUndo}
        >
          Undo
        </button>
      )}
      <button
        type="button"
        aria-label="Dismiss notification"
        className="size-11 shrink-0 rounded-lg hover:bg-sage-100"
        onClick={() => onDismiss(item.id)}
      >
        ×
      </button>
    </div>
  );
}

export function AdminToasts({ items, onDismiss }) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-40 space-y-2 sm:left-auto sm:right-5 sm:w-96">
      {items.slice(-3).map((item) => (
        <Toast key={item.id} item={item} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
