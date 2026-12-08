import { useEffect, useState } from "react";
import { Link, useBlocker, useSearchParams } from "react-router-dom";
import AlertDialog from "../../components/AlertDialog";
import {
  AdminDrawer,
  AdminEmpty,
  AdminPage,
  AdminStatus,
  AdminTable,
  AdminRowIdentity,
  AdminFilterChip,
  AdminListToolbar,
} from "./AdminUI";

const route = "/admin/clinics";
const primary =
  "min-h-11 rounded-xl bg-evergreen px-4 py-2 text-sm font-bold text-page hover:bg-forest disabled:opacity-50";
const secondary =
  "min-h-11 rounded-xl border border-sage-300 px-3 py-2 text-sm font-bold text-sage-800 hover:bg-sage-100 disabled:opacity-50";
const field =
  "w-full rounded-xl border border-sage-300 bg-page px-3 py-2.5 text-base text-ink";
const card = "rounded-2xl border border-sage-200 bg-band p-4";
const serviceNote = "Connect the admin service to save changes.";
const statusLabels = {
  active: "Active",
  verified: "Verified",
  pending: "Pending approval",
  deactivated: "Deactivated",
  rejected: "Rejected",
};
const vetFilters = [
  { id: "", label: "All", match: () => true },
  {
    id: "needs-approval",
    label: "Needs approval",
    match: (vet) => vet.status === "pending",
  },
  {
    id: "no-clinic",
    label: "No clinic",
    match: (vet) => vet.clinicId == null || vet.clinicId === "",
  },
  {
    id: "verified",
    label: "Verified",
    match: (vet) => vet.status === "verified",
  },
];
const clinicFields = [
  { name: "name", label: "Clinic name", autoComplete: "organization" },
  { name: "address", label: "Address", autoComplete: "street-address" },
  { name: "city", label: "City", autoComplete: "address-level1" },
  { name: "district", label: "District", autoComplete: "address-level2" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
  {
    name: "email",
    label: "E-mail (optional)",
    type: "email",
    autoComplete: "email",
    optional: true,
  },
];
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value,
  );
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("tr-TR");
}

function Status({ value }) {
  return <AdminStatus label={statusLabels[value] ?? "Unknown"} />;
}

function ClinicSelect({
  clinics,
  value,
  onChange,
  label = "Clinic",
  disabled = false,
}) {
  return (
    <label className="block space-y-1.5 text-sm font-bold text-ink">
      <span>{label}</span>
      <select
        className={field}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Select a clinic</option>
        {clinics.map((clinic) => (
          <option key={clinic.id} value={String(clinic.id)}>
            {[clinic.name, clinic.district].filter(Boolean).join(" · ")}
          </option>
        ))}
      </select>
    </label>
  );
}

function ClinicForm({ clinic, request, clinics, disabled, onSubmit }) {
  const source = clinic ?? request?.clinic;
  const [entry, setEntry] = useState(() =>
    Object.fromEntries(
      clinicFields.map(({ name }) => [name, source?.[name] ?? ""]),
    ),
  );
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const name = normalize(entry.name);
  const district = normalize(entry.district);
  const city = normalize(entry.city);
  const duplicate =
    name &&
    district &&
    city &&
    clinics.find(
      (item) =>
        item.id !== clinic?.id &&
        normalize(item.name) === name &&
        normalize(item.district) === district &&
        normalize(item.city) === city,
    );
  const missingRequired = clinicFields.some(
    ({ name, optional }) => !optional && !entry[name].trim(),
  );

  function submit(event) {
    event.preventDefault();
    if (disabled || missingRequired || (duplicate && !allowDuplicate)) return;
    const values = Object.fromEntries(
      Object.entries(entry).map(([key, value]) => [key, value.trim()]),
    );
    onSubmit(values, Boolean(duplicate && allowDuplicate));
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      {duplicate && (
        <div className="rounded-xl bg-sage-100 p-3 text-sm text-ink-soft">
          <p>
            A clinic named <strong>{duplicate.name}</strong> already exists in{" "}
            {duplicate.district}.
          </p>
          <label className="mt-2 flex min-h-11 items-center gap-2 font-bold text-ink">
            <input
              type="checkbox"
              checked={allowDuplicate}
              onChange={(event) => setAllowDuplicate(event.target.checked)}
              className="accent-evergreen"
            />
            {clinic ? "Save anyway" : "Add anyway"}
          </label>
        </div>
      )}
      {clinicFields.map(
        ({ name, label, type = "text", autoComplete, optional }) => (
          <label key={name} className="block space-y-1.5 text-sm font-bold">
            <span>{label}</span>
            <input
              className={field}
              type={type}
              autoComplete={autoComplete}
              required={!optional}
              value={entry[name]}
              onChange={(event) => {
                setAllowDuplicate(false);
                setEntry((current) => ({
                  ...current,
                  [name]: event.target.value,
                }));
              }}
            />
          </label>
        ),
      )}
      <button
        type="submit"
        className={primary}
        disabled={
          disabled || missingRequired || Boolean(duplicate && !allowDuplicate)
        }
      >
        {clinic ? "Save clinic" : "Create clinic"}
      </button>
    </form>
  );
}

function Details({ items }) {
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="font-bold text-ink">{label}</dt>
          <dd className="mt-1 wrap-break-word text-ink-soft">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function VetDetails({
  vet,
  clinic,
  clinics,
  clinicId,
  onClinicChange,
  busy,
  disabled,
  run,
  confirm,
}) {
  const selectedClinic = clinics.find((item) => String(item.id) === clinicId);
  const assigned = vet.clinicId != null && vet.clinicId !== "";
  const active = vet.status === "verified" || vet.status === "active";

  return (
    <div className="space-y-5">
      <Status value={vet.status} />
      <Details
        items={[
          ["Email", vet.email],
          ["Phone", vet.phone],
          ["Professional registration no.", vet.registrationNumber],
          ["Registered", formatDate(vet.joinedAt)],
        ]}
      />
      <section className={card} aria-label="Clinic assignment">
        <p className="mb-3 text-sm text-ink-soft">
          Assigned clinic · {clinic?.name || vet.clinicName || "Unassigned"}
        </p>
        <ClinicSelect
          clinics={clinics}
          value={clinicId}
          onChange={onClinicChange}
          disabled={busy}
        />
        <button
          type="button"
          className={`mt-3 ${secondary}`}
          disabled={
            disabled || !selectedClinic || clinicId === String(vet.clinicId)
          }
          onClick={() =>
            run(
              "assignClinic",
              { vetId: vet.id, clinicId: selectedClinic.id },
              `${selectedClinic.name} assigned to ${vet.name}.`,
            )
          }
        >
          Assign
        </button>
      </section>
      {vet.status === "pending" && (
        <div className="space-y-2">
          {!assigned && (
            <p className="text-sm text-ink-soft">Assign a clinic first.</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={primary}
              disabled={disabled || !assigned}
              onClick={() =>
                run(
                  "approveVet",
                  { vetId: vet.id },
                  `${vet.name} was approved.`,
                )
              }
            >
              Approve
            </button>
            <button
              type="button"
              className={secondary}
              disabled={disabled}
              onClick={() =>
                confirm({
                  title: "Reject registration",
                  message: `Enter a reason for rejecting ${vet.name}’s registration.`,
                  input: "reason",
                  type: "rejectVet",
                  payload: { vetId: vet.id },
                  success: "Registration rejected.",
                })
              }
            >
              Reject
            </button>
          </div>
        </div>
      )}
      {active && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={secondary}
            disabled={disabled}
            onClick={() =>
              confirm({
                title: "Deactivate veterinarian",
                message: `${vet.name} will lose access to shared records immediately.`,
                type: "deactivateVet",
                payload: { vetId: vet.id },
                success: `${vet.name} was deactivated.`,
              })
            }
          >
            Deactivate
          </button>
          <button
            type="button"
            className={secondary}
            disabled={disabled || !assigned}
            onClick={() =>
              confirm({
                title: "Remove from clinic",
                message: `${vet.name} will lose access to shared records until a new clinic is assigned.`,
                type: "removeVetFromClinic",
                payload: { vetId: vet.id, clinicId: vet.clinicId },
                success: `${vet.name} was removed from the clinic.`,
              })
            }
          >
            Remove from clinic
          </button>
        </div>
      )}
    </div>
  );
}

function RequestDetails({ request, clinics, disabled, onCreate, confirm }) {
  const [clinicId, setClinicId] = useState("");
  const selectedClinic = clinics.find(
    (clinic) => String(clinic.id) === clinicId,
  );
  const change = request.type === "clinicChange";
  return (
    <div className="space-y-4">
      <Details
        items={[
          ["Requested by", request.requestedBy],
          ["Clinic", request.clinic?.name ?? request.clinicName],
          ["District", request.clinic?.district],
          ["Submitted", formatDate(request.createdAt)],
        ]}
      />
      <ClinicSelect
        clinics={clinics}
        value={clinicId}
        onChange={setClinicId}
        label="Existing clinic"
      />
      <div className="flex flex-wrap gap-2">
        {!change && (
          <button type="button" className={primary} onClick={onCreate}>
            Create clinic
          </button>
        )}
        <button
          type="button"
          className={secondary}
          disabled={disabled || !selectedClinic}
          onClick={() =>
            confirm({
              title: change ? "Approve clinic change" : "Merge with existing",
              message: `Apply this request to ${selectedClinic.name}?`,
              type: change ? "approveClinicChange" : "mergeClinicRequest",
              payload: { requestId: request.id, clinicId: selectedClinic.id },
              success: change
                ? "Clinic change approved."
                : "Clinic request merged.",
            })
          }
        >
          {change ? "Approve change" : "Merge with existing"}
        </button>
        <button
          type="button"
          className={secondary}
          disabled={disabled}
          onClick={() =>
            confirm({
              title: "Reject clinic request",
              message: "Enter a reason for rejecting this request.",
              input: "reason",
              type: "rejectClinicRequest",
              payload: { requestId: request.id },
              success: "Clinic request rejected.",
            })
          }
        >
          Reject
        </button>
      </div>
    </div>
  );
}

export default function AdminVetsClinics({
  veterinarians = [],
  clinics = [],
  requests = [],
  loading = false,
  onAction,
}) {
  const [params, setParams] = useSearchParams();
  const [queries, setQueries] = useState({});
  const [statusFilters, setStatusFilters] = useState({});
  const [sorts, setSorts] = useState({});
  const [assignmentDraft, setAssignmentDraft] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successNotice, setSuccessNotice] = useState("");
  const tab = params.get("tab") === "clinics" ? "clinics" : "veterinarians";
  const filter = params.get("filter") ?? "";
  const showRequests = tab === "clinics" && filter === "requests";
  const vet =
    tab === "veterinarians"
      ? veterinarians.find((item) => String(item.id) === params.get("vet"))
      : undefined;
  const clinic =
    tab === "clinics"
      ? clinics.find((item) => String(item.id) === params.get("clinic"))
      : undefined;
  const request = showRequests
    ? requests.find((item) => String(item.id) === params.get("request"))
    : undefined;
  const editor = tab === "clinics" ? params.get("editor") : null;
  const editing = editor === "new" || (editor === "edit" && Boolean(clinic));
  const drawerOpen = Boolean(vet || clinic || request || editing);
  const disabled = busy || !onAction;
  const sourceRows =
    tab === "veterinarians"
      ? veterinarians.filter(
          (vetFilters.find((item) => item.id === filter) ?? vetFilters[0])
            .match,
        )
      : showRequests
        ? requests
        : clinics;

  const assignedClinicId = String(vet?.clinicId ?? "");
  const clinicSelection =
    vet && assignmentDraft?.vetId === vet.id
      ? assignmentDraft.clinicId
      : assignedClinicId;
  const hasUnsavedAssignment = Boolean(
    vet && clinicSelection !== assignedClinicId,
  );
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedAssignment &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search),
  );
  const leaveBlocked = hasUnsavedAssignment && blocker.state === "blocked";

  useEffect(() => {
    if (!hasUnsavedAssignment && blocker.state === "blocked") blocker.proceed();
  }, [blocker, hasUnsavedAssignment]);

  useEffect(() => {
    if (!hasUnsavedAssignment) return;

    function warnBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [hasUnsavedAssignment]);

  const clinicsById = new Map(clinics.map((item) => [String(item.id), item]));
  const vetGroups = Map.groupBy(
    veterinarians.filter(
      (item) => item.clinicId != null && item.clinicId !== "",
    ),
    (item) => String(item.clinicId),
  );
  const clinicVets = clinic ? (vetGroups.get(String(clinic.id)) ?? []) : [];
  const vetCount = (item) =>
    Math.max(item.vetCount ?? 0, vetGroups.get(String(item.id))?.length ?? 0);

  function update(values) {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(values)) {
      if (value == null || value === "") next.delete(name);
      else next.set(name, String(value));
    }
    setError("");
    setParams(next);
  }

  function closeDrawer() {
    update({ vet: null, clinic: null, request: null, editor: null });
  }

  async function run(type, payload, message, keepOpen = true) {
    if (disabled) return;
    setError("");
    setBusy(true);
    try {
      await onAction(type, payload);
      if (type === "assignClinic") setAssignmentDraft(null);
      setSuccessNotice(message);
      if (!keepOpen) closeDrawer();
    } catch {
      setError("We couldn’t save your changes. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function confirm(config) {
    setInput("");
    setDialog(config);
  }

  function saveClinic(values, allowDuplicate) {
    const payload = { ...values, allowDuplicate };
    if (clinic) payload.clinicId = clinic.id;
    if (request) payload.requestId = request.id;
    return run(
      clinic ? "updateClinic" : "createClinic",
      payload,
      clinic ? "Clinic updated." : "Clinic added.",
      false,
    );
  }

  function openRow(row) {
    update(
      showRequests
        ? { request: row.id }
        : tab === "clinics"
          ? { clinic: row.id }
          : { vet: row.id },
    );
  }

  function rowButton(row, title, subtitle) {
    return <AdminRowIdentity name={title} secondary={subtitle} onOpen={() => openRow(row)} />;
  }

  function titleFor(row) {
    if (showRequests)
      return row.clinic?.name || row.clinicName || "Clinic request";
    return row.name || (tab === "clinics" ? "Clinic" : "Veterinarian");
  }

  const columns =
    tab === "veterinarians"
      ? [
          {
            key: "name",
            label: "Veterinarian",
            render: (row) => rowButton(row, titleFor(row), row.email),
          },
          {
            key: "clinic",
            label: "Clinic",
            render: (row) =>
              clinicsById.get(String(row.clinicId))?.name ||
              row.clinicName || <AdminStatus label="Unassigned" />,
          },
          {
            key: "registrationNumber",
            label: "License no.",
            render: (row) => row.registrationNumber || "—",
          },
          {
            key: "status",
            label: "Status",
            render: (row) => <Status value={row.status} />,
          },
          {
            key: "joinedAt",
            label: "Registered",
            render: (row) => formatDate(row.joinedAt),
          },
        ]
      : showRequests
        ? [
            {
              key: "name",
              label: "Requested clinic",
              render: (row) => rowButton(row, titleFor(row), row.requestedBy),
            },
            {
              key: "type",
              label: "Type",
              render: (row) =>
                row.type === "clinicChange" ? "Clinic change" : "New clinic",
            },
            {
              key: "createdAt",
              label: "Submitted",
              render: (row) => formatDate(row.createdAt),
            },
          ]
        : [
            {
              key: "name",
              label: "Clinic",
              render: (row) => rowButton(row, titleFor(row), row.address),
            },
            {
              key: "location",
              label: "City / District",
              render: (row) =>
                [row.city, row.district].filter(Boolean).join(" / ") || "—",
            },
            { key: "count", label: "Veterinarians", render: vetCount },
            { key: "phone", label: "Phone", render: (row) => row.phone || "—" },
            {
              key: "status",
              label: "Status",
              render: (row) => <Status value={row.status} />,
            },
          ];
  const listKey = showRequests ? "requests" : tab;
  const query = queries[listKey] ?? "";
  const status = statusFilters[listKey] ?? "";
  const sort = sorts[listKey];
  const sortKey = sort?.key ?? (tab === "veterinarians" ? "joinedAt" : showRequests ? "createdAt" : "name");
  const direction = sort?.direction ?? (sortKey === "name" ? "ascending" : "descending");
  const term = normalize(query);
  const options = {
    name: titleFor,
    clinic: (row) => clinicsById.get(String(row.clinicId))?.name ?? row.clinicName ?? "",
    status: (row) => statusLabels[row.status] ?? "",
    joinedAt: (row) => Date.parse(row.joinedAt) || 0,
    createdAt: (row) => Date.parse(row.createdAt) || 0,
    location: (row) => [row.city, row.district].filter(Boolean).join(" "),
    count: vetCount,
  };
  const sortValue = options[sortKey] ?? ((row) => String(row[sortKey] ?? ""));
  const rows = sourceRows.filter((row) =>
    (!status || row.status === status) &&
    normalize([titleFor(row), row.email, row.address, row.city, row.district,
      row.requestedBy, row.registrationNumber, options.clinic(row)].filter(Boolean).join(" ")).includes(term),
  ).sort((a, b) => {
    if (!sort && tab === "veterinarians") {
      const pending = Number(b.status === "pending") - Number(a.status === "pending");
      if (pending) return pending;
    }
    const left = sortValue(a);
    const right = sortValue(b);
    const order = typeof left === "number" ? left - right : left.localeCompare(right, "tr");
    return direction === "ascending" ? order : -order;
  });
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.get("page"), 10) || 1));
  const offset = (page - 1) * pageSize;
  const visibleRows = rows.slice(offset, offset + pageSize);
  const tableColumns = columns.map((column) => ({
    ...column,
    sort: sortKey === column.key ? direction : undefined,
    onSort: () => {
      setSorts((current) => ({ ...current, [listKey]: {
        key: column.key,
        direction: sortKey === column.key && direction === "ascending" ? "descending" : "ascending",
      } }));
      if (params.has("page")) update({ page: null });
    },
  }));

  function setSearch(value) {
    setQueries((current) => ({ ...current, [listKey]: value }));
    if (params.has("page")) update({ page: null });
  }

  function setStatus(value) {
    setStatusFilters((current) => ({ ...current, [listKey]: value }));
    if (params.has("page")) update({ page: null });
  }

  const title = editing
    ? clinic
      ? "Edit clinic"
      : "Create clinic"
    : vet?.name || clinic?.name || (request ? titleFor(request) : "Details");
  const destructive = Boolean(dialog?.expected);
  const ready = destructive
    ? input.trim() === dialog.expected
    : dialog?.input === "reason"
      ? Boolean(input.trim())
      : true;

  return (
    <AdminPage
      title="Vets & Clinics"
      description="Manage veterinarian approvals, clinic assignments and requests."
      wide
      showBackground
      action={
        tab === "clinics" &&
        !showRequests && (
          <button
            type="button"
            className={primary}
            onClick={() => update({ editor: "new" })}
          >
            + Add clinic
          </button>
        )
      }
    >
      <nav
        aria-label="Vets and clinics sections"
        className="mb-4 flex flex-wrap gap-2"
      >
        {[
          ["veterinarians", "Veterinarians", veterinarians.length],
          ["clinics", "Clinics", clinics.length],
        ].map(([id, label, count]) => (
          <Link
            key={id}
            to={`${route}?tab=${id}`}
            aria-current={tab === id ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-bold ${tab === id ? "bg-evergreen text-page" : "bg-band text-sage-800 hover:bg-sage-100"}`}
          >
            {label} ({count})
          </Link>
        ))}
      </nav>

      {tab === "veterinarians" ? (
        <div className="mb-4">
          <p className="mb-2 text-sm text-ink-soft">
            Veterinarians must belong to a clinic.
          </p>
          <nav
            aria-label="Veterinarian filters"
            className="flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {vetFilters.map((item) => (
              <AdminFilterChip key={item.id} as={Link} active={filter === item.id}
                to={item.id ? `${route}?tab=veterinarians&filter=${item.id}` : route}
                aria-current={filter === item.id ? "true" : undefined}>
                {item.label} ({veterinarians.filter(item.match).length})
              </AdminFilterChip>
            ))}
          </nav>
        </div>
      ) : (
        <nav aria-label="Clinic filters" className="mb-4 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <AdminFilterChip as={Link} to={`${route}?tab=clinics`} active={!showRequests}
            aria-current={!showRequests ? "true" : undefined}>
            All clinics ({clinics.length})
          </AdminFilterChip>
          <AdminFilterChip as={Link} to={`${route}?tab=clinics&filter=requests`} active={showRequests}
            aria-current={showRequests ? "true" : undefined}>
            Requests
            <span className={`rounded-full px-2 py-0.5 ${requests.length ? "bg-paw-200 text-paw-ink" : "bg-sage-100 text-sage-800"}`}>
              {requests.length}
            </span>
          </AdminFilterChip>
        </nav>
      )}

      <AdminListToolbar query={query} onSearch={setSearch}
        placeholder={tab === "veterinarians" ? "Search by name or email" : showRequests ? "Search clinic requests" : "Search by clinic name or location"}>
        {!showRequests && (
          <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold text-ink">
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-sage-200 bg-page px-3 text-base text-ink">
              <option value="">All statuses</option>
              {Object.entries(statusLabels)
                .filter(([value]) => tab === "veterinarians" || value === "active" || value === "deactivated")
                .map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        )}
      </AdminListToolbar>

      {loading ? (
        <div role="status" className={`space-y-2 ${card}`}>
          <span className="sr-only">Loading records…</span>
          {[1, 2, 3].map((key) => (
            <div
              key={key}
              aria-hidden="true"
              className="h-14 rounded-xl bg-sage-100 motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <AdminEmpty
          message={term || status
            ? "No records match your filters."
            : tab === "veterinarians" ? "No veterinarians match this filter."
              : showRequests ? "No clinic requests." : "No clinics to display."}
          action={(term || status) && (
            <button type="button" className={secondary} onClick={() => {
              setSearch("");
              setStatus("");
            }}>Clear filters</button>
          )}
        />
      ) : (
        <>
          <AdminTable
            label={tab === "veterinarians" ? "Veterinarians" : showRequests ? "Clinic requests" : "Clinics"}
            columns={tableColumns}
            rows={visibleRows}
            rowClass={(row) => tab === "veterinarians" && row.status === "pending" ? "bg-paw-200/30" : ""}
            rowAction={<span aria-hidden="true">View ›</span>}
            renderMobileRow={(row) => (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  {rowButton(row, titleFor(row), showRequests ? row.requestedBy : tab === "veterinarians" ? row.email : row.district)}
                  {!showRequests && <Status value={row.status} />}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                  {tab === "veterinarians" ? (
                    <>
                      <span>Registered {formatDate(row.joinedAt)}</span>
                      {clinicsById.get(String(row.clinicId))?.name || row.clinicName || <AdminStatus label="Unassigned" />}
                    </>
                  ) : showRequests ? (
                    <span>Submitted {formatDate(row.createdAt)}</span>
                  ) : (
                    <span>Veterinarians · {vetCount(row)}</span>
                  )}
                </div>
              </>
            )}
          />

          <nav aria-label="Records pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">
              Showing {offset + 1}–{offset + visibleRows.length} of {rows.length}
            </p>
            {pageCount > 1 && (
              <div className="flex items-center gap-3">
                <button type="button" className={secondary} disabled={page === 1}
                  onClick={() => update({ page: page - 1 })}>Previous</button>
                <span className="text-sm text-ink-soft">{page} / {pageCount}</span>
                <button type="button" className={secondary} disabled={page === pageCount}
                  onClick={() => update({ page: page + 1 })}>Next</button>
              </div>
            )}
          </nav>
        </>
      )}

      <AdminDrawer
        open={drawerOpen}
        title={title}
        onClose={() => {
          if (!busy) closeDrawer();
        }}
      >
        <div className="space-y-4">
          {!onAction && (
            <p className="rounded-xl bg-sage-100 p-3 text-sm text-ink-soft">
              {serviceNote}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-xl bg-paw-200/40 p-3 text-sm text-paw-ink"
            >
              {error}
            </p>
          )}
          {editing ? (
            <ClinicForm
              key={clinic?.id ?? request?.id ?? "new-clinic"}
              clinic={clinic}
              request={request}
              clinics={clinics}
              disabled={disabled}
              onSubmit={saveClinic}
            />
          ) : vet ? (
            <VetDetails
              key={vet.id}
              vet={vet}
              clinic={clinicsById.get(String(vet.clinicId))}
              clinics={clinics}
              clinicId={clinicSelection}
              onClinicChange={(clinicId) =>
                setAssignmentDraft(
                  clinicId === assignedClinicId
                    ? null
                    : { vetId: vet.id, clinicId },
                )
              }
              busy={busy}
              disabled={disabled}
              run={run}
              confirm={confirm}
            />
          ) : request ? (
            <RequestDetails
              key={request.id}
              request={request}
              clinics={clinics}
              disabled={disabled}
              confirm={confirm}
              onCreate={() => update({ editor: "new" })}
            />
          ) : clinic ? (
            <div className="space-y-4">
              <Status value={clinic.status} />
              <Details
                items={[
                  ["Address", clinic.address],
                  ["City", clinic.city],
                  ["District", clinic.district],
                  ["Phone", clinic.phone],
                  ["E-mail", clinic.email],
                ]}
              />
              <button
                type="button"
                className={secondary}
                onClick={() => update({ editor: "edit" })}
              >
                Edit clinic
              </button>
              <section className={card}>
                <h3 className="font-bold text-ink">
                  Veterinarians ({vetCount(clinic)})
                </h3>
                {clinicVets.length > 0 ? (
                  <ul className="mt-2 divide-y divide-sage-200">
                    {clinicVets.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 py-2 text-sm"
                      >
                        <span className="min-w-0 wrap-break-word">
                          {item.name}
                        </span>
                        <button
                          type="button"
                          className={secondary}
                          disabled={disabled}
                          onClick={() =>
                            confirm({
                              title: "Remove from clinic",
                              message: `${item.name} will lose access to shared records until a new clinic is assigned.`,
                              type: "removeVetFromClinic",
                              payload: { vetId: item.id, clinicId: clinic.id },
                              success: `${item.name} was removed from the clinic.`,
                            })
                          }
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-ink-soft">
                    {vetCount(clinic)
                      ? "Veterinarian details are unavailable."
                      : "No veterinarians assigned."}
                  </p>
                )}
              </section>
              {vetCount(clinic) > 0 && (
                <p className="text-sm text-ink-soft">
                  Reassign the veterinarians before deleting this clinic.
                </p>
              )}
              <button
                type="button"
                className={`${secondary} border-paw-300 text-paw-ink`}
                disabled={
                  disabled || vetCount(clinic) > 0 || !clinic.name?.trim()
                }
                onClick={() =>
                  confirm({
                    title: "Delete clinic",
                    message: `Are you sure you want to delete ${clinic.name}? This permanently deletes the clinic and can’t be undone.`,
                    expected: clinic.name.trim(),
                    type: "deleteClinic",
                    payload: { clinicId: clinic.id },
                    success: "Clinic deleted.",
                    keepOpen: false,
                  })
                }
              >
                Delete clinic
              </button>
            </div>
          ) : null}
        </div>
      </AdminDrawer>

      <AlertDialog
        open={Boolean(dialog && drawerOpen)}
        variant="warning"
        title={dialog?.title}
        confirmLabel={dialog?.title}
        message={dialog?.message}
        destructive={destructive}
        confirmDisabled={!ready || disabled}
        onClose={() => setDialog(null)}
        onConfirm={() => {
          if (!dialog || !ready || disabled) return;
          const payload =
            dialog.input === "reason"
              ? { ...dialog.payload, reason: input.trim() }
              : dialog.payload;
          setDialog(null);
          run(dialog.type, payload, dialog.success, dialog.keepOpen ?? true);
        }}
      >
        {(destructive || dialog?.input === "reason") && (
          <label className="block space-y-1.5 text-sm font-bold text-ink">
            <span>
              {destructive ? `Type ${dialog.expected} to confirm` : "Reason"}
            </span>
            <input
              className={field}
              autoComplete="off"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </label>
        )}
      </AlertDialog>
      <AlertDialog
        open={leaveBlocked}
        variant="warning"
        title="Discard clinic change?"
        message="Your clinic selection has not been saved. You can stay here and select Assign to save it."
        cancelLabel="Keep editing"
        confirmLabel="Discard change"
        confirmDisabled={busy}
        onClose={() => blocker.reset?.()}
        onConfirm={() => {
          if (!leaveBlocked) return;
          setAssignmentDraft(null);
          setDialog(null);
          blocker.proceed();
        }}
      />
      <AlertDialog
        open={Boolean(successNotice)}
        variant="success"
        title={successNotice}
        onClose={() => setSuccessNotice("")}
      />
    </AdminPage>
  );
}
