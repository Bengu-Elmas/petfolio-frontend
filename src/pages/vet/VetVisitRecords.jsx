import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AlertDialog from "../../components/AlertDialog";
import { localDate } from "../owner/petProfileData";
import { VisitForm } from "./VetShared";
import { createVisitPreview, shareAccess } from "./vetVisitData";
import VetRecordsLayout from "./VetRecordsLayout";

const types = ["Visit", "Vaccination", "Treatment", "Note"];
const primary =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-evergreen px-4 font-bold text-page hover:bg-forest";
const secondary =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-sage-300 bg-band px-3 font-semibold text-sage-800 hover:bg-sage-100";
const input =
  "min-h-11 w-full rounded-xl border border-sage-300 bg-band px-3 text-base font-normal text-ink";
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function timestamp(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? localDate(value).getTime()
    : value == null
      ? NaN
      : new Date(value).getTime();
}

function VisitTable({ rows, editLink }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-sage-200 bg-band">
      <table className="block w-full text-left text-sm md:table">
        <caption className="sr-only">
          Your visit records, newest visit first
        </caption>
        <thead className="sr-only bg-sage-100 text-ink-soft md:not-sr-only">
          <tr>
            {["Date", "Pet", "Record", "Type", "Action"].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-bold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map(({ visit, share, access }) => {
            const pet = visit.petName || share?.petName || "Pet";
            const petId = visit.petId ?? share?.petId;
            const date = timestamp(visit.date);
            const label =
              access === "unavailable" ? "Unavailable" : "Access ended";

            return (
              <tr
                key={visit.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-sage-200 p-4 last:border-b-0 md:table-row"
              >
                <td className="col-start-2 row-start-1 text-xs tabular-nums text-ink-soft md:whitespace-nowrap md:px-4 md:py-3 md:text-sm">
                  {Number.isFinite(date) ? (
                    <time dateTime={new Date(date).toISOString()}>
                      {dateLabel.format(date)}
                    </time>
                  ) : (
                    "Date unavailable"
                  )}
                </td>
                <td className="col-start-1 row-start-1 md:px-4 md:py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-sage-200 font-bold text-sage-800"
                    >
                      {Array.from(pet)[0]?.toLocaleUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block break-words font-bold">{pet}</span>
                      {petId && (
                        <span className="block text-xs text-ink-soft">
                          {petId}
                        </span>
                      )}
                    </span>
                  </div>
                </td>
                <td className="col-span-2 row-start-2 break-words font-semibold md:px-4 md:py-3">
                  {visit.title}
                </td>
                <td className="col-start-1 row-start-3 md:px-4 md:py-3">
                  <span className="inline-block rounded-full bg-sage-100 px-2.5 py-1 text-xs font-bold text-sage-800">
                    {visit.type}
                  </span>
                </td>
                <td className="col-start-2 row-start-3 justify-self-end md:px-4 md:py-3">
                  {access === "active" ? (
                    <Link
                      className={secondary}
                      to={editLink(visit.id)}
                      aria-label={`Edit ${visit.title} for ${pet}`}
                    >
                      Edit
                    </Link>
                  ) : (
                    <span className="inline-block whitespace-nowrap rounded-full border border-sage-200 px-2.5 py-1 text-xs font-semibold text-ink-soft">
                      {label}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function VisitRecordEditor({
  share,
  now,
  record,
  vet,
  onClose,
  onSave,
  onDelete,
}) {
  const [openedWithAccess] = useState(
    () => shareAccess(share, now) === "active",
  );
  const [dismissed, setDismissed] = useState(false);

  if (!openedWithAccess) {
    const message =
      "Sharing has ended. You can no longer edit or delete this record.";

    return (
      <section className="mx-auto max-w-2xl">
        <button type="button" onClick={() => onClose()} className={secondary}>
          ← Visit Records
        </button>
        <h1 className="mt-4 text-3xl font-bold">Visit record unavailable</h1>
        <p
          role="alert"
          className="mt-3 rounded-xl border border-sage-300 bg-sage-100 px-4 py-3 text-ink-soft"
        >
          {message}
        </p>
        <AlertDialog
          open={!dismissed}
          variant="warning"
          title="Access ended"
          message={message}
          confirmLabel="Close"
          onClose={() => setDismissed(true)}
        />
      </section>
    );
  }

  return (
    <VisitForm
      share={share}
      vet={vet}
      now={now}
      record={record}
      backLabel="Visit Records"
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
    />
  );
}

export default function VetVisitRecords({ data, onSave, onDelete }) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(Date.now);
  const [previewStart] = useState(Date.now);
  const [outcomes, setOutcomes] = useState({});
  const [notification, setNotification] = useState(null);
  const [dismissedWarning, setDismissedWarning] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const preview = import.meta.env.DEV && !data;
  const dataset = data ?? (preview ? createVisitPreview(previewStart) : null);
  const vet = dataset?.vet;
  const pending = vet?.status === "pending";
  const shareById = new Map(
    (dataset?.shares ?? []).map((share) => [share.id, share]),
  );
  const visits = (
    preview && params.get("state") === "empty" ? [] : (dataset?.visits ?? [])
  ).filter((visit) => vet?.id && visit.authorId === vet.id);

  function effectiveShare(visit) {
    const share = shareById.get(visit.shareId);
    const override = outcomes[visit.shareId];
    return share && override ? { ...share, status: override } : share;
  }

  function updateParam(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  }

  function editLink(id) {
    const next = new URLSearchParams(params);
    next.set("edit", id);
    return { search: next.toString() };
  }

  const requested = params.get("edit");
  const record = requested
    ? visits.find((visit) => String(visit.id) === requested)
    : null;
  const share = record ? effectiveShare(record) : null;
  const editable = !pending && Boolean(record && share);
  const type = types.includes(params.get("type")) ? params.get("type") : "";
  const thisWeek = params.get("filter") === "this-week";
  const term = query.trim().toLowerCase();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

  const rows = visits
    .map((visit) => {
      const share = effectiveShare(visit);
      return { visit, share, access: shareAccess(share, now) };
    })
    .filter(({ visit, share }) => {
      const added = timestamp(visit.created_at);
      return (
        (!type || visit.type === type) &&
        (!thisWeek || (added >= weekStart.getTime() && added <= now)) &&
        (!term ||
          [
            visit.petName ?? share?.petName,
            visit.petId ?? share?.petId,
            visit.title,
          ].some((part) =>
            String(part ?? "")
              .toLowerCase()
              .includes(term),
          ))
      );
    })
    .sort(
      (a, b) =>
        (timestamp(b.visit.date) || 0) - (timestamp(a.visit.date) || 0) ||
        (timestamp(b.visit.created_at) || 0) -
          (timestamp(a.visit.created_at) || 0),
    );

  const addLink = `/vet/shared?action=new&from=visits${preview ? "&preview=visits" : ""}`;

  function closeEditor(feedback) {
    if (feedback) setNotification(feedback);
    updateParam("edit", "");
  }

  async function mutate(handler, payload, feedback) {
    const status = shareAccess(share, Date.now());
    if (
      !record ||
      record.id !== payload.recordId ||
      record.shareId !== payload.shareId ||
      pending
    ) {
      throw { status: 403 };
    }
    if (status !== "active") throw { status: 410, reason: status };

    try {
      await handler(payload);
    } catch (failure) {
      if (failure?.status === 403 || failure?.status === 410) {
        const reason = ["expired", "revoked"].includes(failure.reason)
          ? failure.reason
          : "unavailable";
        setOutcomes((current) => ({ ...current, [payload.shareId]: reason }));
      }
      throw failure;
    }
    return feedback;
  }

  const warning = pending
    ? {
        title: "Approval pending",
        message: "Your account is awaiting approval.",
      }
    : requested && !editable
      ? {
          title: "Record unavailable",
          message:
            "You can only edit your own visit records when their share is available.",
        }
      : null;
  const notice = notification ?? warning;

  return (
    <VetRecordsLayout>
      <main className="mx-auto max-w-6xl px-4 py-8 text-ink sm:px-6 sm:py-12">
        <AlertDialog
          open={Boolean(
            notification || (warning && warning.message !== dismissedWarning),
          )}
          variant={notification ? "success" : "warning"}
          title={notice?.title}
          message={notice?.message}
          confirmLabel={notification ? "OK" : "Close"}
          onClose={() => {
            if (notification) setNotification(null);
            else setDismissedWarning(warning?.message ?? null);
          }}
        />

        {editable ? (
          <VisitRecordEditor
            key={record.id}
            share={share}
            vet={vet}
            now={now}
            record={record}
            onClose={closeEditor}
            onSave={
              onSave
                ? (payload) =>
                    mutate(onSave, payload, {
                      title: "Record updated",
                      message: "Your changes have been saved.",
                    })
                : undefined
            }
            onDelete={
              onDelete
                ? (payload) =>
                    mutate(onDelete, payload, {
                      title: "Record deleted",
                      message: "The visit record was deleted.",
                    })
                : undefined
            }
          />
        ) : (
          <>
            <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  Visit Records
                </h1>
                {!pending && (
                  <p className="mt-2 text-ink-soft">
                    Find and manage the records you’ve added.
                  </p>
                )}
              </div>
              {!pending && (
                <Link className={`${primary} w-full sm:w-auto`} to={addLink}>
                  + Add visit record
                </Link>
              )}
            </header>

            {warning && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-sage-300 bg-sage-100 px-4 py-3 text-ink-soft"
              >
                {warning.message}
              </p>
            )}

            {!pending && (
              <>
                <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
                  <label className="col-span-2 grid min-w-0 gap-1 text-sm font-bold sm:col-span-1">
                    Search records
                    <input
                      type="search"
                      className={input}
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search by pet, Pet ID, or record title"
                    />
                  </label>
                  <label className="grid min-w-0 gap-1 text-sm font-bold">
                    Record type
                    <select
                      className={input}
                      value={type}
                      onChange={(event) =>
                        updateParam("type", event.target.value)
                      }
                    >
                      <option value="">All types</option>
                      {types.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className={thisWeek ? primary : secondary}
                    aria-pressed={thisWeek}
                    onClick={() =>
                      updateParam("filter", thisWeek ? "" : "this-week")
                    }
                  >
                    This week
                  </button>
                </div>

                {rows.length > 0 ? (
                  <VisitTable rows={rows} editLink={editLink} />
                ) : (
                  <section className="grid justify-items-center gap-4 rounded-3xl border border-sage-200 bg-band px-4 py-10 text-center">
                    <span
                      aria-hidden="true"
                      className="size-14 bg-sage-700 opacity-25 [mask:url('/paw.svg')_center/contain_no-repeat]"
                    />
                    <p role="status" className="text-lg font-semibold">
                      {visits.length
                        ? "No records match your search."
                        : "No visit records yet."}
                    </p>
                    {visits.length ? (
                      <button
                        type="button"
                        className={secondary}
                        onClick={() => {
                          setQuery("");
                          const next = new URLSearchParams(params);
                          next.delete("type");
                          next.delete("filter");
                          setParams(next, { replace: true });
                        }}
                      >
                        Clear filters
                      </button>
                    ) : (
                      <Link className={primary} to={addLink}>
                        Add visit record
                      </Link>
                    )}
                  </section>
                )}
              </>
            )}
          </>
        )}
      </main>
    </VetRecordsLayout>
  );
}
