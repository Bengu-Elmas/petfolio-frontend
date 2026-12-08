import { useState } from "react";
import { useSearchParams } from "react-router-dom";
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

const roles = {
  owner: "Pet owner",
  veterinarian: "Veterinarian",
  admin: "Admin",
};

const statuses = {
  active: "Active",
  verified: "Verified",
  pending: "Pending approval",
  deactivated: "Deactivated",
  rejected: "Rejected",
};

const pageSize = 10;
const fieldClass =
  "min-h-11 w-full rounded-xl border border-sage-200 bg-page px-3 text-base text-ink";
const buttonClass =
  "min-h-11 rounded-xl border border-sage-300 px-3 font-bold text-sage-800 hover:bg-sage-100 disabled:opacity-50";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function parseDate(value) {
  return new Date(
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value,
  );
}

function displayDate(value) {
  if (!value) return "—";
  const date = parseDate(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function displayLastActive(value) {
  if (!value) return "Never";
  const activeDate = parseDate(value).toDateString();
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (activeDate === today.toDateString()) return "Today";
  if (activeDate === yesterday.toDateString()) return "Yesterday";
  return displayDate(value);
}

function UserIdentity({ user, onOpen }) {
  return (
    <AdminRowIdentity name={user.name || "Unnamed user"} secondary={user.email || "—"}
      onOpen={() => onOpen(user.id)} />
  );
}

function UserDetails({ user }) {
  const details = [
    ["Email", user.email],
    ["Role", roles[user.role]],
    ["Joined", displayDate(user.joinedAt)],
    ["Last active", displayLastActive(user.lastActiveAt)],
  ];

  if (user.role === "owner") {
    details.push(
      ["Pets", user.petCount ?? "—"],
      ["Active shares", user.activeShareCount ?? "—"],
    );
  }

  return (
    <>
      <AdminStatus label={statuses[user.status] ?? "Unknown"} />

      <dl className="mt-4 divide-y divide-sage-200">
        {details.map(([label, value]) => (
          <div key={label} className="py-3">
            <dt className="text-sm font-bold text-ink">{label}</dt>
            <dd className="mt-1 break-words text-sm text-ink-soft">
              {value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export default function AdminUsers({
  users = [],
  loading = false,
  currentAdminId,
  activeAdminCount,
  onInviteAdmin,
  onResetPassword,
  onDeactivateUser,
  onReactivateUser,
  onDeleteUser,
}) {
  const [query, setQuery] = useState("");
  const [params] = useSearchParams();
  const incomingRole = params.get("role");
  const [role, setRole] = useState(() =>
    Object.hasOwn(roles, incomingRole) ? incomingRole : "",
  );
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [typedName, setTypedName] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  const chips = [
    { label: "All", role: "", status: "" },
    { label: "Needs approval", role: "", status: "pending" },
    { label: "Veterinarians", role: "veterinarian", status: "" },
    { label: "Pet owners", role: "owner", status: "" },
    { label: "Deactivated", role: "", status: "deactivated" },
  ];
  const sortKey = sort?.key ?? "joinedAt";
  const direction = sort?.direction ?? "descending";

  const term = query.trim().toLocaleLowerCase();
  const selected = users.find((user) => user.id === selectedId);
  const filtered = users.filter((user) => {
    const text = [user.name, user.email]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase();
    return (
      text.includes(term) &&
      (!role || user.role === role) &&
      (!status || user.status === status)
    );
  });

  function sortValue(user) {
    if (sortKey === "role") return roles[user.role] ?? "";
    if (sortKey === "status") return statuses[user.status] ?? "";
    if (sortKey === "joinedAt" || sortKey === "lastActiveAt") {
      return user[sortKey] ? new Date(user[sortKey]).getTime() || 0 : 0;
    }
    return user.name ?? "";
  }

  filtered.sort((a, b) => {
    if (!sort) {
      const priority =
        Number(b.status === "pending") - Number(a.status === "pending");
      if (priority) return priority;
    }

    const left = sortValue(a);
    const right = sortValue(b);
    const order =
      typeof left === "number" ? left - right : left.localeCompare(right);
    return direction === "ascending" ? order : -order;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const offset = (currentPage - 1) * pageSize;
  const rows = filtered.slice(offset, offset + pageSize);
  const hasFilters = Boolean(term || role || status);

  function setFilter(setValue, value) {
    setValue(value);
    setPage(1);
  }

  function clearFilters() {
    setQuery("");
    setRole("");
    setStatus("");
    setPage(1);
  }

  function column(key, label, render) {
    return {
      key,
      label,
      render,
      sort: sortKey === key ? direction : undefined,
      onSort: () => {
        setSort({
          key,
          direction:
            sortKey === key && direction === "ascending"
              ? "descending"
              : "ascending",
        });
        setPage(1);
      },
    };
  }

  const columns = [
    column("name", "User", (user) => (
      <UserIdentity user={user} onOpen={openUser} />
    )),
    column("role", "Role", (user) => roles[user.role] ?? "—"),
    column("status", "Status", (user) => (
      <AdminStatus label={statuses[user.status] ?? "Unknown"} />
    )),
    column("joinedAt", "Joined", (user) => displayDate(user.joinedAt)),
    column("lastActiveAt", "Last active", (user) =>
      displayLastActive(user.lastActiveAt),
    ),
  ];

  function openUser(id) {
    setFeedback(null);
    setSelectedId(id);
  }

  const isSelf =
    currentAdminId != null && String(selected?.id) === String(currentAdminId);
  const inactive = selected?.status === "deactivated";
  const protectedAdmin =
    selected?.role === "admin" &&
    !inactive &&
    (activeAdminCount == null || activeAdminCount <= 1);
  const canRemoveAccess = currentAdminId != null && !isSelf && !protectedAdmin;
  const actionLabel = inactive ? "Reactivate" : "Deactivate";
  const nameConfirmed =
    !confirmation?.destructive || typedName.trim() === selected?.name?.trim();

  function ask(label, message, execute, success, destructive = false) {
    setTypedName("");
    setConfirmation({ label, message, execute, success, destructive });
  }

  async function runAction() {
    if (!confirmation || !selected || !nameConfirmed || busy) return;
    const action = confirmation;
    const userId = selected.id;
    setConfirmation(null);
    setFeedback(null);
    setBusy(true);
    try {
      await action.execute(userId);
      setSelectedId(null);
      setSuccessNotice(action.success);
    } catch {
      setFeedback("We couldn’t complete this action. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const filters = (
    <>
      <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold text-ink">
        Role
        <select
          value={role}
          className={fieldClass}
          onChange={(event) => setFilter(setRole, event.target.value)}
        >
          <option value="">All roles</option>
          {Object.entries(roles).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold text-ink">
        Status
        <select
          value={status}
          className={fieldClass}
          onChange={(event) => setFilter(setStatus, event.target.value)}
        >
          <option value="">All statuses</option>
          {Object.entries(statuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </>
  );

  return (
    <AdminPage
      title="Users"
      description="All users registered on PetFolio."
      wide
      showBackground
      action={
        onInviteAdmin && (
          <button type="button" onClick={onInviteAdmin} className={buttonClass}>
            + Invite admin
          </button>
        )
      }
    >
      <div
        aria-label="Quick filters"
        role="group"
        className="mb-4 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {chips.map((chip) => {
          const count = users.filter(
            (user) =>
              (!chip.role || user.role === chip.role) &&
              (!chip.status || user.status === chip.status),
          ).length;
          const active = role === chip.role && status === chip.status;
          return (
            <AdminFilterChip key={chip.label} active={active} type="button"
              aria-pressed={active} onClick={() => {
                setRole(chip.role);
                setStatus(chip.status);
                setPage(1);
              }}>
              {chip.label} ({count})
            </AdminFilterChip>
          );
        })}
      </div>

      <AdminListToolbar query={query} onSearch={(value) => setFilter(setQuery, value)}
        placeholder="Search by name or email">
        {filters}
      </AdminListToolbar>

      {loading ? (
        <div
          role="status"
          className="space-y-2 rounded-2xl border border-sage-200 bg-band p-4"
        >
          <span className="sr-only">Loading users…</span>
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
          message={
            hasFilters ? "No users match your filters." : "No users to display."
          }
          icon="/panel/users-plain.svg"
          action={
            hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className={buttonClass}
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <>
          <AdminTable
            label="Registered users"
            columns={columns}
            rows={rows}
            rowClass={(user) =>
              user.status === "pending" ? "bg-paw-200/30" : ""
            }
            rowAction={<span aria-hidden="true">View ›</span>}
            renderMobileRow={(user) => (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <UserIdentity user={user} onOpen={openUser} />
                  <AdminStatus label={statuses[user.status] ?? "Unknown"} />
                </div>
                <p className="mt-3 text-sm text-ink-soft">
                  {roles[user.role] ?? "—"} · Joined{" "}
                  {displayDate(user.joinedAt)}
                </p>
              </>
            )}
          />

          <nav
            aria-label="Users pagination"
            className="mt-4 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-ink-soft">
              Showing {offset + 1}–{offset + rows.length} of {filtered.length}
            </p>
            {pageCount > 1 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className={buttonClass}
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  Previous
                </button>
                <span className="text-sm text-ink-soft">
                  {currentPage} / {pageCount}
                </span>
                <button
                  type="button"
                  className={buttonClass}
                  disabled={currentPage === pageCount}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </nav>
        </>
      )}

      <AdminDrawer
        open={Boolean(selected)}
        title={selected?.name || "User details"}
        onClose={() => {
          if (!busy) setSelectedId(null);
        }}
      >
        {selected && (
          <>
            <UserDetails user={selected} />
            <section
              aria-label="Account actions"
              className="mt-6 space-y-3 border-t border-sage-200 pt-4"
            >
              {feedback && (
                <p
                  role="alert"
                  className="rounded-xl bg-paw-200/40 p-3 text-sm text-paw-ink"
                >
                  {feedback}
                </p>
              )}
              {!onResetPassword &&
                !onDeactivateUser &&
                !onReactivateUser &&
                !onDeleteUser && (
                  <p className="rounded-xl bg-sage-100 p-3 text-sm text-ink-soft">
                    Account actions will be available when the account service
                    is connected.
                  </p>
                )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={buttonClass}
                  disabled={busy || !onResetPassword || !selected.email}
                  onClick={() =>
                    ask(
                      "Send password reset email",
                      `Send a password reset email to ${selected.email}?`,
                      onResetPassword,
                      {
                        title: "Password reset email sent",
                        message: `The reset link was sent to ${selected.email}.`,
                      },
                    )
                  }
                >
                  Send password reset email
                </button>
                {(inactive || !isSelf) && (
                  <button
                    type="button"
                    className={buttonClass}
                    disabled={
                      busy ||
                      (inactive
                        ? !onReactivateUser
                        : !onDeactivateUser || !canRemoveAccess)
                    }
                    onClick={() =>
                      ask(
                        `${actionLabel} user`,
                        inactive
                          ? `${selected.name} will be able to sign in again.`
                          : `${selected.name} will no longer be able to sign in. Their pets and records are kept.`,
                        inactive ? onReactivateUser : onDeactivateUser,
                        {
                          title: inactive
                            ? "User reactivated"
                            : "User deactivated",
                          message: `${selected.name} was ${inactive ? "reactivated" : "deactivated"}.`,
                        },
                      )
                    }
                  >
                    {actionLabel}
                  </button>
                )}
              </div>
              {!isSelf && (
                <button
                  type="button"
                  className={`${buttonClass} border-paw-300 text-paw-ink`}
                  disabled={
                    busy ||
                    !onDeleteUser ||
                    !canRemoveAccess ||
                    !selected.name?.trim()
                  }
                  onClick={() =>
                    ask(
                      "Delete user",
                      `Are you sure you want to delete ${selected.name}? This permanently deletes the account and its data. This can’t be undone.`,
                      onDeleteUser,
                      {
                        title: "User deleted",
                        message: `${selected.name} was deleted.`,
                      },
                      true,
                    )
                  }
                >
                  Delete user
                </button>
              )}
              {!isSelf && protectedAdmin && activeAdminCount != null && (
                <p className="text-sm text-ink-soft">
                  At least one active admin must remain.
                </p>
              )}
            </section>
          </>
        )}
      </AdminDrawer>

      <AlertDialog
        open={Boolean(confirmation && selected)}
        variant="warning"
        title={confirmation?.label}
        message={confirmation?.message}
        confirmLabel={confirmation?.label}
        destructive={confirmation?.destructive}
        confirmDisabled={!nameConfirmed || busy}
        onClose={() => setConfirmation(null)}
        onConfirm={runAction}
      >
        {confirmation?.destructive && (
          <label className="block text-sm font-bold text-ink">
            Type {selected?.name} to confirm
            <input
              value={typedName}
              onChange={(event) => setTypedName(event.target.value)}
              autoComplete="off"
              className={`mt-2 ${fieldClass}`}
            />
          </label>
        )}
      </AlertDialog>
      <AlertDialog
        open={Boolean(successNotice)}
        variant="success"
        title={successNotice?.title}
        message={successNotice?.message}
        onClose={() => setSuccessNotice(null)}
      />
    </AdminPage>
  );
}
