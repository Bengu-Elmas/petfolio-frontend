import { useState } from "react";
import { Mail, Phone, UserPen } from "lucide-react";
import AccountField from "../../components/AccountField";
import AccountSecurity from "../../components/AccountSecurity";
import AlertDialog from "../../components/AlertDialog";
import { AdminPage } from "./AdminUI";

const card = "rounded-3xl border border-sage-200 bg-band p-5 sm:p-7";
const primary = "min-h-11 rounded-xl bg-evergreen px-4 py-2 font-bold text-page hover:bg-forest disabled:opacity-50";
const secondary = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-sage-300 px-4 py-2 font-bold text-sage-800 hover:bg-sage-100";
const notificationOptions = [
  ["vet-registration", "New veterinarian registrations"],
  ["clinic-request", "New clinic requests"],
];

const signInDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

function lastSignIn(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default function AdminAccount({
  account = {},
  onSave,
  onLogout,
  onChangePassword,
  onRequestEmailChange,
}) {
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);
  const signedInAt = lastSignIn(account.lastSignInAt);
  const nameParts = account.name?.trim().split(/\s+/).filter(Boolean) ?? [];
  const firstName = account.firstName ??
    (nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : nameParts[0] ?? "");
  const lastName = account.lastName ?? (nameParts.length > 1 ? nameParts.at(-1) : "");

  function show(variant, title, message) {
    setAlert({ variant, title, message });
  }

  function submit(event) {
    event.preventDefault();
    if (saving) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const nextFirstName = String(data.get("firstName") ?? "").trim();
    const nextLastName = String(data.get("lastName") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const digits = phone.replace(/\D/g, "");
    const emailNotifications = data.getAll("emailNotifications");

    if (!nextFirstName || !nextLastName) {
      form.elements.namedItem(!nextFirstName ? "firstName" : "lastName").focus();
      show("error", "Name required", "Enter your first and last name.");
      return;
    }

    if (phone && (!/^\+?[0-9(). -]+$/.test(phone) || digits.length < 7 || digits.length > 15)) {
      form.elements.namedItem("phone").focus();
      show("error", "Check your phone number", "Enter a phone number with 7 to 15 digits, or leave it blank.");
      return;
    }

    if (!onSave) {
      show("info", "Saving unavailable", "You’ll be able to save account changes when the account service is connected.");
      return;
    }

    setAlert({
      title: "Save account changes?",
      message: "Your profile and email notification preferences will be updated.",
      cancelLabel: "Keep editing",
      confirmLabel: "Save changes",
      onConfirm: async () => {
        setAlert(null);
        setSaving(true);
        try {
          await onSave({
            firstName: nextFirstName,
            lastName: nextLastName,
            name: `${nextFirstName} ${nextLastName}`,
            phone,
            emailNotifications,
          });
          show("success", "Changes saved", "Your admin account settings were updated.");
        } catch {
          show("error", "Couldn’t save changes", "Please try again.");
        } finally {
          setSaving(false);
        }
      },
    });
  }

  function confirmSignOut() {
    setAlert({
      variant: "warning",
      title: "Sign out?",
      message: "You’ll be signed out of the admin panel. Any unsaved changes will be lost.",
      cancelLabel: "Stay signed in",
      confirmLabel: "Sign out",
      onConfirm: () => {
        setAlert(null);
        onLogout();
      },
    });
  }

  return (
    <div className="mx-auto max-w-[52rem]">
      <AdminPage title="Account">
        <div className="space-y-5">
          <form onSubmit={submit} className="space-y-5">
            <section className={card} aria-labelledby="admin-profile-title">
              <h2 id="admin-profile-title" className="text-xl font-bold text-ink">Profile</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <AccountField label="First name" icon={UserPen} name="firstName"
                  autoComplete="given-name" defaultValue={firstName} required />
                <AccountField label="Last name" icon={UserPen} name="lastName"
                  autoComplete="family-name" defaultValue={lastName} required />
                <AccountField label="Email" icon={Mail} type="email" value={account.email ?? ""} readOnly />
                <AccountField label={<>Phone number <span className="font-normal">(optional)</span></>}
                  icon={Phone} name="phone" type="tel" autoComplete="tel"
                  defaultValue={account.phone ?? ""} placeholder="+90 555 123 45 67" />
              </div>
            </section>

            <section className={card} aria-labelledby="admin-notifications-title">
              <h2 id="admin-notifications-title" className="text-xl font-bold text-ink">Notifications</h2>
              <fieldset className="mt-3 space-y-1">
                <legend className="text-sm text-ink-soft">Send me an email about</legend>
                {notificationOptions.map(([value, label]) => (
                  <label key={value} className="flex min-h-11 items-center gap-3 text-sm font-medium text-ink">
                    <input type="checkbox" name="emailNotifications" value={value}
                      defaultChecked={account.emailNotifications?.includes(value) ?? false}
                      className="size-4 accent-evergreen" />
                    {label}
                  </label>
                ))}
              </fieldset>
            </section>

            <button type="submit" className={primary} disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>

          <AccountSecurity currentEmail={account.email}
            onChangePassword={onChangePassword} onRequestEmailChange={onRequestEmailChange} />

          <section className={`flex flex-wrap items-center justify-between gap-4 ${card}`} aria-label="Session">
            <div>
              <h2 className="text-lg font-bold text-ink">Session</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Last sign-in · {signedInAt ? (
                  <time dateTime={signedInAt.toISOString()}>{signInDate.format(signedInAt)}</time>
                ) : "Not available"}
              </p>
            </div>
            {onLogout && (
              <button type="button" onClick={confirmSignOut} className={secondary}>
                <span aria-hidden="true" className="size-5 shrink-0 bg-current"
                  style={{ mask: "url('/panel/logout.svg') center / contain no-repeat" }} />
                Sign out
              </button>
            )}
          </section>
        </div>
        <AlertDialog open={alert !== null} {...alert} onClose={() => setAlert(null)} />
      </AdminPage>
    </div>
  );
}
