import { Link } from "react-router-dom";
import { AdminPage, AdminStatus } from "./AdminUI";

const usersRoute = "/admin/users";
const clinicsRoute = "/admin/clinics";
const card = "rounded-2xl border border-sage-200 bg-band";
const actionClass =
  "inline-flex min-h-11 shrink-0 items-center rounded-xl border border-sage-300 bg-band px-3 text-sm font-bold text-sage-800 group-hover:bg-sage-100";

const roleLabels = {
  owner: "Pet owner",
  veterinarian: "Veterinarian",
  admin: "Admin",
};

const attentionActions = {
  approval: { label: "Review", tab: "veterinarians", filter: "needs-approval" },
  unassigned: { label: "Assign clinic", tab: "veterinarians", filter: "no-clinic" },
  clinicRequest: { label: "Review", tab: "clinics", filter: "requests" },
  clinicChange: { label: "Review", tab: "clinics", filter: "requests" },
};

const attentionGroups = [
  { label: "Pending approval", types: ["approval"] },
  { label: "No clinic assigned", types: ["unassigned"] },
  { label: "Clinic requests", types: ["clinicRequest", "clinicChange"] },
];

function Monogram({ name = "" }) {
  const initial = name.trim().replace(/^(?:(?:Dr|Prof)\.?\s+)+/i, "")
    .charAt(0).toLocaleUpperCase("tr-TR");

  return (
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-sage-200 text-sm font-bold text-sage-800">
      {initial || "?"}
    </span>
  );
}

function greetingFor(now) {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

function joinedTime(value) {
  if (!value) return NaN;
  const localDate =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value;
  return new Date(localDate).getTime();
}

function reviewLink(item, action) {
  const query = new URLSearchParams({ tab: action.tab, filter: action.filter });
  if (item.type === "approval" || item.type === "unassigned") {
    if (item.userId != null) query.set("vet", String(item.userId));
  } else if (item.requestId != null) {
    query.set("request", String(item.requestId));
  }
  return `${clinicsRoute}?${query}`;
}

function DashboardStats({ users, clinicCount, pendingCount }) {
  const metrics = [
    { label: "Users", count: users.length, to: usersRoute },
    { label: "Pet owners", count: users.filter(({ role }) => role === "owner").length, to: `${usersRoute}?role=owner` },
    { label: "Veterinarians", count: users.filter(({ role }) => role === "veterinarian").length, to: `${clinicsRoute}?tab=veterinarians`, note: pendingCount ? `${pendingCount} pending` : null, warning: true },
    { label: "Clinics", count: clinicCount ?? 0, to: `${clinicsRoute}?tab=clinics`, note: clinicCount == null ? "Not connected yet" : null },
  ];

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4" aria-label="Account overview">
      {metrics.map(({ label, count, to, note, warning }) => (
        <li key={label}>
          <Link to={to} className={`block h-full p-4 hover:bg-sage-100 sm:p-5 ${card}`}>
            <span className="block text-sm font-bold text-sage-800">{label}</span>
            <span className="mt-2 block text-4xl font-bold tabular-nums text-ink">
              {count}
            </span>
            {note && (
              <span className={`mt-1 block text-sm ${warning ? "font-bold text-paw-ink" : "text-ink-soft"}`}>
                {note}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function AttentionGroup({ group, items, usersById }) {
  return (
    <li className="py-3">
      <h3 className="text-sm font-bold text-ink">
        {group.label} <span className="font-medium text-ink-soft">({items.length})</span>
      </h3>

      {items.length === 0 ? (
        <p className="mt-1 text-sm text-ink-soft">Nothing waiting</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {items.map((item) => {
            const action = attentionActions[item.type];
            const joined = joinedTime(item.joinedAt ?? usersById.get(item.userId)?.joinedAt);

            return (
              <li key={item.id}>
                <Link to={reviewLink(item, action)} className="group flex items-center justify-between gap-3 rounded-xl px-2 py-2 hover:bg-sage-50">
                  <div className="flex min-w-0 items-center gap-3">
                    <Monogram name={item.title} />
                    <div className="min-w-0">
                      <p className="wrap-break-word text-sm font-bold text-ink">{item.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
                        {item.type === "approval" && <AdminStatus label="Pending approval" />}
                        {Number.isFinite(joined) && (
                          <time dateTime={new Date(joined).toISOString()}>
                            Registered {dateFormatter.format(joined)}
                          </time>
                        )}
                        {item.description && item.description !== group.label && (
                          <span>{item.description}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className={actionClass}>{action.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

export default function AdminDashboard({ adminName, users = [], clinicCount, attention, now = new Date() }) {
  const pending = users
    .filter(({ role, status }) => role === "veterinarian" && status === "pending")
    .map((user) => ({
      id: `approval-${user.id}`,
      userId: user.id,
      type: "approval",
      title: user.name || "Veterinarian",
      joinedAt: user.joinedAt,
    }));
  const tasks = (attention ?? pending).filter(({ type }) => Object.hasOwn(attentionActions, type));
  const pendingCount = tasks.filter(({ type }) => type === "approval").length;
  const usersById = new Map(users.map((user) => [user.id, user]));
  const firstName = adminName?.trim().split(/\s+/)[0];
  const greeting = greetingFor(now);

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);
  const recentUsers = users
    .map((user) => ({ user, joined: joinedTime(user.joinedAt) }))
    .filter(({ joined }) => joined >= start.getTime() && joined <= now.getTime())
    .sort((a, b) => b.joined - a.joined)
    .slice(0, 5);

  return (
    <AdminPage
      title={
        <span className="flex items-center gap-2.5">
          <img src="/patiguard.svg" alt="" className="size-8 shrink-0" />
          <span>{firstName ? `${greeting}, ${firstName}` : greeting}</span>
        </span>
      }
      description="Here is what needs your attention today."
      wide
    >
      <div className="[font-variant-ligatures:none]">
        <DashboardStats users={users} clinicCount={clinicCount} pendingCount={pendingCount} />
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <section aria-labelledby="admin-attention-heading"
            className={`p-4 sm:p-5 ${card} ${tasks.length > 0 ? "border-l-4 border-l-paw-300" : ""}`}>
            <header className="flex items-center gap-3">
              <h2 id="admin-attention-heading" className="text-lg font-bold text-ink">Needs attention</h2>
              <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums ${tasks.length ? "bg-paw-200 text-paw-ink" : "bg-sage-100 text-sage-800"}`}>
                {tasks.length}
              </span>
            </header>
            <ul className="mt-2 divide-y divide-sage-200">
              {attentionGroups.map((group) => (
                <AttentionGroup key={group.label} group={group} usersById={usersById}
                  items={tasks.filter(({ type }) => group.types.includes(type))} />
              ))}
            </ul>
          </section>

          <section aria-labelledby="admin-signups-heading" className={`p-4 sm:p-5 ${card}`}>
            <h2 id="admin-signups-heading" className="text-lg font-bold text-ink">Recent sign-ups</h2>
            {recentUsers.length === 0 ? (
              <p className="mt-4 text-sm text-ink-soft">No sign-ups in the last 7 days.</p>
            ) : (
              <ul className="mt-2 divide-y divide-sage-200">
                {recentUsers.map(({ user, joined }) => (
                  <li key={user.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Monogram name={user.name} />
                      <div className="min-w-0">
                        <p className="wrap-break-word text-sm font-bold text-ink">{user.name || "Unnamed user"}</p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {roleLabels[user.role] && (
                            <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-sm font-medium text-sage-800">
                              {roleLabels[user.role]}
                            </span>
                          )}
                          {user.status === "pending" && (
                            <span className="rounded-full bg-paw-200 px-2.5 py-0.5 text-sm font-bold text-paw-ink">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <time dateTime={new Date(joined).toISOString()} className="shrink-0 text-sm text-ink-soft">
                      {dateFormatter.format(joined)}
                    </time>
                  </li>
                ))}
              </ul>
            )}
            <Link to={usersRoute} className="mt-2 inline-flex min-h-11 items-center font-bold text-sage-700 hover:underline">
              View all users →
            </Link>
          </section>
        </div>
      </div>
    </AdminPage>
  );
}
