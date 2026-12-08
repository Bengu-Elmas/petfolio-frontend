import { useEffect, useRef, useState } from "react";
import {
  Link,
  useBlocker,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { isPetDate, localDate, localDateInput } from "../owner/petProfileData";
import AlertDialog from "../../components/AlertDialog";
import { createVisitPreview, shareAccess as access } from "./vetVisitData";
import { Trash2 } from "lucide-react";
import VetRecordsLayout from "./VetRecordsLayout";

const route = "/vet/shared";
const hour = 3_600_000;
const card = "rounded-2xl border border-sage-200 bg-band p-4 sm:p-5";
const button =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-evergreen px-4 font-bold text-page hover:bg-forest disabled:opacity-50";
const field =
  "mt-1 block min-h-11 w-full rounded-xl border border-sage-200 bg-band px-3 py-2 text-base";
const warning =
  "rounded-xl border border-paw-300 bg-paw-200 px-4 py-3 text-paw-ink";

const topics = ["Vaccinations", "Allergies", "Visit history", "Medications"];
const recordTypes = {
  Visit: { title: "Reason for visit", placeholder: "Annual check-up" },
  Vaccination: {
    title: "Vaccine name",
    placeholder: "Rabies",
    nextDate: "Next due date",
    hint: "If known, e.g. the next booster.",
  },
  Treatment: {
    title: "Treatment",
    placeholder: "Wound dressing",
    nextDate: "Follow-up date",
  },
  Note: { title: "Title", placeholder: "Aftercare note" },
};
const visitField = `${field} border-sage-300 font-normal aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger`;
const columns = [
  ["Pet", "petName"],
  ["Owner", "owner"],
  ["Shared items", "topics"],
  ["Shared on", "shared_at"],
  ["Access", "expires_at"],
];
const tabs = [
  ["active", "Active"],
  ["expiring", "Expiring soon"],
  ["expired", "Expired"],
];

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
});

function dateLabel(value) {
  const date =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? localDate(value)
      : new Date(value);

  return dateFormat.format(date);
}

function shareLink(share) {
  return `${route}/${encodeURIComponent(share.petId ?? share.id)}?share=${encodeURIComponent(share.id)}`;
}

const emptyVet = { id: "", status: "active" };

function AccessPill({ share, now, form = false }) {
  const status = access(share, now);
  const left = new Date(share.expires_at).getTime() - now;
  const minutes = Math.max(1, Math.ceil(left / 60_000));

  const label =
    status === "active"
      ? `${minutes < 60 ? `${minutes} min` : `${Math.ceil(minutes / 60)} h`} left`
      : { expired: "Expired", revoked: "Revoked", unavailable: "Unavailable" }[
          status
        ];

  const tone =
    status !== "active"
      ? "bg-sage-100 text-ink-soft"
      : left < (form ? 15 * 60_000 : 6 * hour)
        ? "bg-paw-200 text-paw-ink"
        : form || left < 24 * hour
          ? "bg-sage-100 text-sage-800"
          : "border border-sage-200 text-ink-soft";

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${tone}`}
    >
      {label}
    </span>
  );
}

function Monogram({ name, large = false }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-sage-200 font-bold text-sage-800 ${large ? "size-12 text-xl" : "size-11"}`}
    >
      {Array.from(name)[0]?.toUpperCase()}
    </span>
  );
}

function ShareList({ shares, now }) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");

  const filter = tabs.some(([key]) => key === params.get("filter"))
    ? params.get("filter")
    : "active";
  const sort = columns.some(([, key]) => key === params.get("sort"))
    ? params.get("sort")
    : "expires_at";
  const descending = params.get("order") === "desc";

  const active = shares.filter((share) => access(share, now) === "active");
  const groups = {
    active,
    expiring: active.filter(
      (share) => new Date(share.expires_at).getTime() - now < 24 * hour,
    ),
    expired: shares.filter((share) => access(share, now) === "expired"),
  };

  function update(values) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) next.set(key, value);
    setParams(next, { replace: true });
  }

  const term = query.trim().toLowerCase();
  const rows = groups[filter]
    .filter(({ petName, petId }) =>
      [petName, petId].some((value) => value?.toLowerCase().includes(term)),
    )
    .sort((a, b) => {
      const order = sort.endsWith("_at")
        ? new Date(a[sort]) - new Date(b[sort])
        : String(a[sort] ?? "").localeCompare(String(b[sort] ?? ""));
      return descending ? -order : order;
    });

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Shared records
      </h1>
      <p className="mt-2 text-ink-soft">
        Records owners have shared with you. Access ends when the link expires.
      </p>
      <input
        aria-label="Search shared pets by name or Pet ID"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search shared pets by name or Pet ID"
        className={`${field} mt-5`}
      />

      <div className="my-4 flex flex-wrap gap-2" aria-label="Access status">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => update({ filter: key })}
            className={`min-h-11 rounded-xl px-3 text-sm font-bold ${
              filter === key
                ? "bg-evergreen text-page"
                : "bg-sage-100 text-sage-800"
            }`}
          >
            {label} ({groups[key].length})
          </button>
        ))}
      </div>

      {rows.length ? (
        <div className="rounded-2xl border border-sage-200 bg-band">
          <div className="hidden grid-cols-[1.4fr_1fr_1.5fr_.75fr_.75fr] gap-3 border-b border-sage-200 px-4 md:grid">
            {columns.map(([label, key]) => (
              <button
                key={key}
                type="button"
                onClick={() =>
                  update({
                    sort: key,
                    order: sort === key && !descending ? "desc" : "asc",
                  })
                }
                className="min-h-11 text-left text-sm font-bold text-sage-700"
              >
                {label}
                {sort === key ? (descending ? " ↓" : " ↑") : ""}
              </button>
            ))}
          </div>

          <ul className="divide-y divide-sage-200">
            {rows.map((share) => (
              <li key={share.id}>
                <Link
                  to={shareLink(share)}
                  className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-4 hover:bg-sage-50 md:grid-cols-[1.4fr_1fr_1.5fr_.75fr_.75fr]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Monogram name={share.petName} />
                    <span className="min-w-0">
                      <strong className="block break-words">
                        {share.petName}
                      </strong>
                      <span className="block text-xs text-ink-soft">
                        {[share.species, share.breed]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                  </span>
                  <span className="order-4 text-xs text-ink-soft md:order-none md:text-sm">
                    <span className="md:hidden">Owner: </span>
                    {share.owner}
                  </span>
                  <span className="col-span-2 flex flex-wrap gap-1 md:col-span-1">
                    {share.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-sage-100 px-2 py-1 text-xs text-sage-800"
                      >
                        {topic}
                      </span>
                    ))}
                  </span>
                  <span className="order-5 text-xs tabular-nums text-ink-soft md:order-none md:text-sm">
                    <span className="md:hidden">Shared on </span>
                    {dateLabel(share.shared_at)}
                  </span>
                  <span className="col-start-2 row-start-1 justify-self-end md:col-auto md:row-auto md:justify-self-start">
                    <AccessPill share={share} now={now} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div
          className={`${card} grid justify-items-center gap-3 py-8 text-center sm:py-10`}
        >
          <span
            aria-hidden="true"
            className="size-14 bg-sage-700 opacity-25 [mask:url('/paw.svg')_center/contain_no-repeat]"
          />
          <p className="text-base font-semibold text-ink sm:text-lg">
            {!shares.length
              ? "No records shared with you yet."
              : term
                ? "No shared pets match your search."
                : "No records in this view."}
          </p>
        </div>
      )}
    </>
  );
}

export function VisitForm({
  share,
  vet,
  now,
  record,
  onSave,
  onDelete,
  onClose,
  onExit,
  backLabel,
}) {
  const [initialValues] = useState(() => ({
    date: record?.date ?? localDateInput(),
    type:
      record && Object.hasOwn(recordTypes, record.type) ? record.type : "Visit",
    title: record?.title ?? "",
    note: record?.note ?? "",
    nextDate: record?.nextDate ?? "",
  }));
  const [values, setValues] = useState(initialValues);
  const [blocked, setBlocked] = useState("");
  const [lastMutation, setLastMutation] = useState("save");
  const [error, setError] = useState(null);
  const [dismissedWarning, setDismissedWarning] = useState("");
  const [operation, setOperation] = useState("");
  const [deleteRequested, setDeleteRequested] = useState(false);
  const saving = operation !== "";
  const [cancelRequested, setCancelRequested] = useState(false);
  const allowLeave = useRef(false);
  const status = access(share, now);
  const ended = blocked || (status === "active" ? "" : status);
  const canDelete = Boolean(record?.id && vet.id && record.authorId === vet.id);
  const deleteOpen = deleteRequested && canDelete && !ended;
  const hasChanges = Object.keys(initialValues).some(
    (key) => values[key] !== initialValues[key],
  );
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !allowLeave.current &&
      (hasChanges || saving) &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search),
  );
  const latestBlocker = useRef(blocker);
  const routeBlocked = blocker.state === "blocked";
  const exitOpen = cancelRequested || routeBlocked;
  const type = Object.hasOwn(recordTypes, values.type)
    ? recordTypes[values.type]
    : null;
  const hasTitle = Boolean(values.title.trim());
  const saveUnavailable = Boolean(ended || saving || !onSave || !hasTitle);
  const author = [vet.name, vet.clinic].filter(Boolean).join(" · ");

  useEffect(() => {
    latestBlocker.current = blocker;
  }, [blocker]);

  useEffect(() => {
    if (!hasChanges && !saving) return;
    function warn(event) {
      if (allowLeave.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges, saving]);

  function closeExitDialog() {
    setCancelRequested(false);
    if (routeBlocked) blocker.reset();
  }

  function leave() {
    if (saving) return;
    allowLeave.current = true;
    if (routeBlocked) {
      onExit?.();
      blocker.proceed();
    } else {
      onClose();
    }
  }

  function requestCancel() {
    if (hasChanges) setCancelRequested(true);
    else leave();
  }

  function change(event) {
    const { name, value } = event.target;
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === "type" && !recordTypes[value].nextDate
        ? { nextDate: "" }
        : {}),
    }));
    setError(null);
  }

  function finish(result) {
    allowLeave.current = true;
    const pendingNavigation = latestBlocker.current;
    if (pendingNavigation.state === "blocked") pendingNavigation.reset();
    onClose(result);
  }

  function requestDelete() {
    if (!canDelete || saving || ended) return;
    setDismissedWarning("");
    if (!onDelete) {
      setError({
        title: "Delete unavailable",
        message:
          "Deleting will be available when the records service is connected.",
      });
      return;
    }
    setDeleteRequested(true);
  }

  async function deleteRecord() {
    setDeleteRequested(false);
    if (!canDelete || saving || blocked || !onDelete) return;

    setLastMutation("delete");
    const current = access(share, Date.now());
    if (current !== "active") {
      setBlocked(current);
      return;
    }

    setOperation("delete");
    setError(null);
    try {
      const result = await onDelete({ shareId: share.id, recordId: record.id });
      finish(result);
    } catch (failure) {
      if (failure?.status === 403 || failure?.status === 410) {
        setBlocked(failure.reason ?? "unavailable");
      } else {
        setError({
          title: "Record could not be deleted",
          message: "Deletion could not be confirmed. Please try again.",
        });
      }
    } finally {
      setOperation("");
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (saving || blocked) return;
    setLastMutation("save");
    setDismissedWarning("");
    const current = access(share, Date.now());
    if (current !== "active") {
      setBlocked(current);
      return;
    }

    const form = event.currentTarget;
    function showError(field, message) {
      form.querySelector(`[name="${field}"]`)?.focus();
      setError({ field, message });
    }

    if (!isPetDate(values.date) || values.date > localDateInput()) {
      showError("date", "Enter a valid visit date on or before today.");
      return;
    }
    if (!type) {
      showError("type", "Choose a record type.");
      return;
    }
    if (!hasTitle) {
      showError("title", `Fill in ${type.title.toLowerCase()} to save.`);
      return;
    }
    const nextDateField = form.elements.namedItem("nextDate");
    if (
      type.nextDate &&
      (nextDateField?.validity.badInput ||
        (values.nextDate && !isPetDate(values.nextDate)))
    ) {
      showError("nextDate", "Enter a valid next date or leave it blank.");
      return;
    }
    if (type.nextDate && values.nextDate && values.nextDate < values.date) {
      showError("nextDate", "The next date cannot be before the record date.");
      return;
    }
    if (!onSave) {
      setError({
        title: "Saving unavailable",
        message:
          "Saving will be available when the records service is connected.",
        variant: "info",
      });
      return;
    }

    setOperation("save");
    setError(null);
    try {
      const result = await onSave({
        shareId: share.id,
        recordId: record?.id,
        ...values,
        title: values.title.trim(),
        note: values.note.trim(),
        nextDate: type.nextDate ? values.nextDate : "",
      });
      finish(result);
    } catch (failure) {
      if (failure?.status === 403 || failure?.status === 410)
        setBlocked(failure.reason ?? "unavailable");
      else
        setError({
          message:
            "The record could not be saved. Your changes are still in the form.",
        });
    } finally {
      setOperation("");
    }
  }

  const formWarning = ended
    ? {
        title: "Access to the record has ended",
        message:
          ended === "revoked"
            ? `The owner stopped sharing. This record was not ${lastMutation === "delete" ? "deleted" : "saved"}.`
            : ended === "expired"
              ? `Access ended. This record was not ${lastMutation === "delete" ? "deleted" : "saved"} because the owner's sharing has ended.`
              : "Access to this pet's records has ended.",
      }
    : error
      ? { title: "Record could not be saved", variant: "error", ...error }
      : null;

  function validationProps(name, hint) {
    const invalid = error?.field === name;
    return {
      "aria-invalid": invalid || undefined,
      "aria-describedby":
        [hint, invalid && "visit-field-error"].filter(Boolean).join(" ") ||
        undefined,
    };
  }

  return (
    <div className="mx-auto max-w-2xl">
      <button
        type="button"
        className="mb-4 inline-flex min-h-11 items-center font-bold text-sage-700 hover:underline"
        onClick={requestCancel}
        disabled={saving}
      >
        ← {backLabel ?? `${share.petName}'s records`}
      </button>
      <div className={`${card} space-y-5`}>
        <header className="flex flex-wrap items-center gap-3 sm:gap-4">
          <Monogram name={share.petName} large />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-ink">
              {record ? "Edit visit record" : "Add visit record"}
            </h1>
            <p className="break-words text-ink-soft">
              {share.petName}
              {share.owner ? ` · Owner: ${share.owner}` : ""}
            </p>
          </div>
          {!ended && <AccessPill share={share} now={now} form />}
        </header>
        {ended && (
          <p role="alert" className={warning}>
            {formWarning.message}
          </p>
        )}

        <form className="space-y-5" onSubmit={submit} noValidate>
          <fieldset disabled={saving} className="space-y-4">
            <div>
              <p id="visit-record-type" className="font-medium text-ink">
                Type <span aria-hidden="true">*</span>
              </p>
              <div
                role="radiogroup"
                aria-required="true"
                aria-labelledby="visit-record-type"
                {...validationProps("type")}
                className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {Object.keys(recordTypes).map((option) => (
                  <label key={option} className="cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={option}
                      checked={values.type === option}
                      onChange={change}
                      required
                      disabled={Boolean(ended)}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-11 items-center justify-center rounded-xl border border-sage-300 px-2 text-center text-sm font-medium peer-checked:border-evergreen peer-checked:bg-evergreen peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-evergreen">
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block font-medium">
                Date <span aria-hidden="true">*</span>
                <input
                  className={visitField}
                  type="date"
                  name="date"
                  value={values.date}
                  max={localDateInput()}
                  required
                  readOnly={Boolean(ended)}
                  onChange={change}
                  {...validationProps("date")}
                />
              </label>
              {type?.nextDate && (
                <label className="block font-medium">
                  {type.nextDate}{" "}
                  <span className="text-sm font-normal text-ink-soft">
                    (optional)
                  </span>
                  <input
                    className={visitField}
                    type="date"
                    name="nextDate"
                    value={values.nextDate}
                    min={values.date}
                    readOnly={Boolean(ended)}
                    onChange={change}
                    {...validationProps(
                      "nextDate",
                      type.hint && "visit-next-date-hint",
                    )}
                  />
                  {type.hint && (
                    <span
                      id="visit-next-date-hint"
                      className="mt-1 block text-sm font-normal text-ink-soft"
                    >
                      {type.hint}
                    </span>
                  )}
                </label>
              )}
            </div>

            <label className="block font-medium">
              {type?.title ?? "Title"} <span aria-hidden="true">*</span>
              <input
                className={visitField}
                name="title"
                value={values.title}
                placeholder={type?.placeholder}
                list={
                  values.type === "Vaccination"
                    ? "visit-vaccine-names"
                    : undefined
                }
                required
                maxLength={120}
                readOnly={Boolean(ended)}
                onChange={change}
                {...validationProps("title")}
              />
            </label>
            {values.type === "Vaccination" && (
              <datalist id="visit-vaccine-names">
                {["Rabies", "Combo", "FVRCP", "DHPP", "Bordetella"].map(
                  (vaccine) => (
                    <option key={vaccine} value={vaccine} />
                  ),
                )}
              </datalist>
            )}
            <label className="block font-medium">
              Note{" "}
              <span className="text-sm font-normal text-ink-soft">
                (optional)
              </span>
              <textarea
                className={visitField}
                name="note"
                value={values.note}
                rows={4}
                maxLength={4000}
                placeholder="What was done, findings, advice for the owner"
                readOnly={Boolean(ended)}
                onChange={change}
              />
            </label>
          </fieldset>

          {!ended && error?.field && (
            <p id="visit-field-error" className="text-sm text-danger">
              {error.message}
            </p>
          )}
          {!ended && !onSave && import.meta.env.DEV && (
            <p className="border-l-2 border-sage-300 bg-sage-100 px-3 py-2 text-sm text-ink-soft">
              Saving will be available when the records service is connected.
            </p>
          )}

          <div className="space-y-1 text-sm text-ink-soft">
            {author && (
              <p>
                Recorded as <strong className="text-ink">{author}</strong>
              </p>
            )}
            <p>The owner will see this record in {share.petName}'s timeline.</p>
          </div>

          <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-start gap-3 border-t border-sage-200 bg-band px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:px-0 sm:py-0">
            <div>
              <button
                type="submit"
                className={`${button} gap-2`}
                aria-disabled={saveUnavailable}
                aria-describedby={
                  !hasTitle && !ended ? "visit-save-hint" : undefined
                }
              >
                <span
                  aria-hidden="true"
                  className="size-4 shrink-0 bg-current [mask:url('/paw.svg')_center/contain_no-repeat]"
                />
                {operation === "save" ? "Saving…" : "Save record"}
              </button>
              {!hasTitle && !ended && (
                <p id="visit-save-hint" className="mt-1 text-xs text-ink-soft">
                  Fill in the title to save.
                </p>
              )}
            </div>
            <button
              type="button"
              className="min-h-11 rounded-xl px-4 font-bold text-sage-700"
              onClick={requestCancel}
              disabled={saving}
            >
              Cancel
            </button>
            {canDelete && !ended && (
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-paw-300/70 bg-paw-200/55 px-4 font-bold text-paw-ink hover:bg-paw-200 disabled:opacity-50 sm:ml-auto"
                onClick={requestDelete}
                disabled={saving}
              >
                <Trash2 aria-hidden="true" className="size-4 shrink-0" />
                {operation === "delete" ? "Deleting…" : "Delete record"}
              </button>
            )}
          </div>
        </form>

        <AlertDialog
          open={
            exitOpen ||
            deleteOpen ||
            Boolean(formWarning && dismissedWarning !== formWarning.message)
          }
          variant={
            exitOpen
              ? saving
                ? "info"
                : "warning"
              : deleteOpen
                ? "warning"
                : (formWarning?.variant ?? "warning")
          }
          title={
            exitOpen
              ? saving
                ? operation === "delete"
                  ? "Deleting visit record"
                  : "Saving visit record"
                : "Discard this record?"
              : deleteOpen
                ? "Delete visit record?"
                : formWarning?.title
          }
          message={
            exitOpen
              ? saving
                ? "Please wait for the operation to finish."
                : "Your unsaved changes will be lost if you leave."
              : deleteOpen
                ? "This visit record will be removed from the timeline."
                : formWarning?.message
          }
          confirmLabel={
            exitOpen
              ? saving
                ? "Close"
                : "Discard changes"
              : deleteOpen
                ? "Delete record"
                : "Close"
          }
          cancelLabel={exitOpen ? "Keep editing" : "Cancel"}
          onClose={
            exitOpen
              ? closeExitDialog
              : deleteOpen
                ? () => setDeleteRequested(false)
                : () => setDismissedWarning(formWarning?.message ?? "")
          }
          onConfirm={
            exitOpen
              ? saving
                ? undefined
                : leave
              : deleteOpen
                ? deleteRecord
                : undefined
          }
        />
      </div>
    </div>
  );
}

function Permissions({ allowed }) {
  return (
    <ul className="mt-3 space-y-2">
      {topics.map((topic) => (
        <li
          key={topic}
          className={
            allowed.includes(topic) ? "font-semibold" : "text-ink-soft"
          }
        >
          {topic}
          <span className="ml-2 text-xs">
            {allowed.includes(topic) ? "Shared" : "Not shared"}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Timeline({ share, vet, onEdit, highlightedRecordId }) {
  const [filter, setFilter] = useState("");

  const records = (share.records ?? [])
    .filter((record) => share.topics.includes(record.topic))
    .sort((a, b) => {
      const first =
        Number(String(b.id) === highlightedRecordId) -
        Number(String(a.id) === highlightedRecordId);
      return first || b.date.localeCompare(a.date);
    });

  const filters = share.topics.filter((topic) =>
    records.some((record) => record.topic === topic),
  );
  const selected = filters.includes(filter) ? filter : "";
  const visible = records.filter(
    (record) => !selected || record.topic === selected,
  );

  return (
    <section className={card}>
      <h2 className="text-xl font-bold">
        Health timeline{" "}
        <span className="text-sm font-normal text-ink-soft">(read-only)</span>
      </h2>

      <div className="my-3 flex flex-wrap gap-1">
        {["", ...filters].map((topic) => (
          <button
            type="button"
            key={topic}
            aria-pressed={topic === selected}
            onClick={() => setFilter(topic)}
            className={`min-h-11 rounded-full px-3 text-sm ${
              topic === selected
                ? "bg-evergreen text-page"
                : "bg-sage-100 text-sage-800"
            }`}
          >
            {topic || "All"}
          </button>
        ))}
      </div>

      {visible.length ? (
        <ul className="divide-y divide-sage-200">
          {visible.map((record) => (
            <li
              key={record.id}
              className={`flex justify-between gap-3 py-3 ${String(record.id) === highlightedRecordId ? "border-l-2 border-sage-600 bg-sage-100 px-3" : ""}`}
            >
              <div className="min-w-0">
                <p className="break-words font-bold">
                  {dateLabel(record.date)} · {record.title}
                </p>
                <p className="text-sm text-ink-soft">
                  {record.author === "Owner" ? "Added by owner" : record.author}
                </p>
                {record.note && (
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                    {record.note}
                  </p>
                )}
              </div>

              {vet.id && record.authorId === vet.id && (
                <button
                  type="button"
                  className="min-h-11 font-bold text-sage-700"
                  onClick={() => onEdit(record)}
                >
                  Edit
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-soft">No entries in the shared timeline.</p>
      )}
    </section>
  );
}

export default function VetShared({ data, onSave, onDelete }) {
  const { petId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const routeKey = `${petId ?? ""}:${params.get("action") ?? ""}:${params.get("share") ?? ""}`;
  const [now, setNow] = useState(Date.now);
  const [selectedId, setSelectedId] = useState("");
  const [openEditor, setEditor] = useState(null);
  const editor = openEditor?.routeKey === routeKey ? openEditor : null;
  const [serverStatus, setServerStatus] = useState({});
  const [dismissedFeedbackKey, setDismissedFeedbackKey] = useState(null);
  const feedback = location.state?.visitFeedback;
  const announcement = dismissedFeedbackKey === location.key ? null : feedback;
  const [dismissedNotice, setDismissedNotice] = useState("");

  const [previewStart] = useState(Date.now);
  const preview =
    import.meta.env.DEV && !data && params.get("preview") === "visits"
      ? createVisitPreview(previewStart)
      : null;
  const visitData = data ?? preview;
  const vet = visitData?.vet ?? emptyVet;
  const shares = (visitData?.shares ?? []).map((share) =>
    serverStatus[share.id]
      ? { ...share, status: serverStatus[share.id] }
      : share,
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const requestedShare = params.get("share");
  const matching = petId
    ? shares.filter((share) => share.id === petId || share.petId === petId)
    : [];
  const selected = requestedShare
    ? matching.find((share) => share.id === requestedShare)
    : (matching.find((share) => access(share, now) === "active") ??
      matching[0]);

  const actionNew = !petId && params.get("action") === "new";
  const active = shares.filter((share) => access(share, now) === "active");
  const chosen =
    shares.find((share) => share.id === selectedId) ??
    (selectedId ? null : active[0]);
  const editorShare = editor
    ? (shares.find((share) => share.id === editor.share.id) ?? {
        ...editor.share,
        status: "unavailable",
      })
    : null;

  async function runMutation(handler, payload) {
    try {
      return await handler(payload);
    } catch (failure) {
      if (failure?.status === 403 || failure?.status === 410) {
        const status = ["expired", "revoked"].includes(failure.reason)
          ? failure.reason
          : "unavailable";
        setServerStatus((current) => ({
          ...current,
          [payload.shareId]: status,
        }));
      }
      throw failure;
    }
  }

  async function save(values) {
    const saved = await runMutation(onSave, values);
    const id = saved?.id ?? values.recordId;

    return {
      title: values.recordId ? "Record updated" : "Record added",
      message: values.recordId
        ? "Your changes have been saved."
        : "The record was added to the timeline.",
      highlightedRecordId: id == null ? undefined : String(id),
    };
  }

  async function removeRecord({ shareId, recordId }) {
    const share = shares.find((item) => item.id === shareId);
    const status = access(share, Date.now());
    if (status !== "active") throw { status: 410, reason: status };
    if (
      !vet.id ||
      editor?.record?.id !== recordId ||
      editor.record.authorId !== vet.id
    ) {
      throw { status: 403 };
    }

    await runMutation(onDelete, { shareId, recordId });
    return {
      title: "Visit record deleted",
      message: "The visit record was deleted.",
    };
  }

  function begin(share, record) {
    if (access(share, Date.now()) === "active") {
      setEditor({ share, record, routeKey });
    }
  }

  function closeEditor(result) {
    setEditor(null);
    if (editor && (actionNew || result)) {
      const destination =
        !result && params.get("from") === "visits"
          ? "/vet/visit-records"
          : shareLink(editor.share);
      navigate(destination, {
        replace: true,
        state: result ? { visitFeedback: result } : null,
      });
    }
  }

  const status = access(selected, now);
  const notice =
    vet.status === "pending"
      ? {
          title: "Approval pending",
          message: "Your account is awaiting approval.",
        }
      : actionNew && !editor && !active.length
        ? {
            title: "No active shares",
            message:
              "No active shares. Ask an owner to share a pet's records to add a visit record.",
          }
        : petId && !editor && status !== "active"
          ? {
              title: "Shared record unavailable",
              message:
                status === "expired"
                  ? `Access to ${selected.petName}'s records has ended. Ask the owner to share again.`
                  : status === "revoked"
                    ? `The owner has stopped sharing ${selected.petName}'s records. Ask the owner to share again.`
                    : "This shared record is unavailable.",
            }
          : null;

  const notification = (
    <AlertDialog
      open={Boolean(
        announcement || (notice && dismissedNotice !== notice.message),
      )}
      variant={announcement ? "success" : "warning"}
      title={announcement?.title ?? notice?.title}
      message={announcement?.message ?? notice?.message}
      confirmLabel={announcement ? "OK" : "Close"}
      onClose={() => {
        if (announcement) setDismissedFeedbackKey(location.key);
        else setDismissedNotice(notice?.message ?? "");
      }}
    />
  );

  if (vet.status === "pending") {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {notification}
        <p role="alert" className={warning}>
          {notice.message}
        </p>
      </main>
    );
  }

  return (
    <VetRecordsLayout>
      <main className="mx-auto max-w-6xl px-4 py-8 text-ink sm:px-6">
        {notification}
        {(petId || actionNew) && !editor && (
          <Link
            to={params.get("from") === "visits" ? "/vet/visit-records" : route}
            className="mb-4 inline-flex min-h-11 items-center font-bold text-sage-700"
          >
            ←{" "}
            {params.get("from") === "visits"
              ? "Visit Records"
              : "Shared records"}
          </Link>
        )}

        {actionNew && !editor && (
          <section className={card}>
            <h1 className="text-3xl font-bold">Add visit record</h1>
            {active.length ? (
              <form
                className="mt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (chosen) begin(chosen);
                }}
              >
                <label>
                  Pet
                  <select
                    className={field}
                    value={chosen?.id ?? ""}
                    onChange={(event) => setSelectedId(event.target.value)}
                  >
                    <option value="" disabled>
                      Select a pet
                    </option>
                    {active.map((share) => (
                      <option key={share.id} value={share.id}>
                        {share.petName} · {share.petId}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className={`${button} mt-3`}
                  disabled={!chosen || access(chosen, now) !== "active"}
                >
                  Continue
                </button>
              </form>
            ) : (
              <p role="alert" className={`${warning} mt-3`}>
                {notice.message}
              </p>
            )}
          </section>
        )}

        {!petId && !actionNew && <ShareList shares={shares} now={now} />}

        {petId && !editor && status !== "active" && (
          <p role="alert" className={warning}>
            {notice.message}
          </p>
        )}

        {petId && status === "active" && !editor && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Monogram name={selected.petName} />
                <div className="min-w-0">
                  <h1 className="break-words text-3xl font-bold">
                    {selected.petName}
                  </h1>
                  <p className="text-sm text-ink-soft">
                    {[selected.breed, selected.age, selected.sex]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>
              <AccessPill share={selected} now={now} />
            </div>

            <p className="mt-3 text-sm text-ink-soft">
              Owner: {selected.owner} · Shared on{" "}
              {dateLabel(selected.shared_at)}
            </p>

            <div className="mt-5 grid items-start gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
              <details className={`${card} lg:hidden`}>
                <summary className="cursor-pointer font-bold">
                  Shared with you
                </summary>
                <Permissions allowed={selected.topics} />
              </details>
              <aside className={`${card} hidden lg:block`}>
                <h2 className="text-xl font-bold">Shared with you</h2>
                <Permissions allowed={selected.topics} />
              </aside>
              <Timeline
                key={selected.id}
                share={selected}
                vet={vet}
                highlightedRecordId={feedback?.highlightedRecordId}
                onEdit={(record) => begin(selected, record)}
              />
            </div>

            <p className="mt-4 text-sm text-ink-soft">
              You can only see what the owner chose to share. Information here
              is for care purposes only.
            </p>

            <div className="sticky bottom-0 mt-4 border-t border-sage-200 bg-page pt-3 pb-3 lg:static lg:border-0">
              <button
                type="button"
                className={`${button} w-full lg:w-auto`}
                onClick={() => begin(selected)}
              >
                + Add visit record
              </button>
            </div>
          </>
        )}

        {editorShare && (
          <VisitForm
            key={`${editorShare.id}:${editor.record?.id ?? "new"}`}
            share={editorShare}
            vet={vet}
            now={now}
            record={editor.record}
            onSave={onSave ? save : undefined}
            onDelete={onDelete ? removeRecord : undefined}
            onClose={closeEditor}
            onExit={() => setEditor(null)}
            backLabel={
              params.get("from") === "visits" ? "Visit Records" : undefined
            }
          />
        )}
      </main>
    </VetRecordsLayout>
  );
}
