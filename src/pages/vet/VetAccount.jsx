import { useState } from "react";
import { Mail, Phone, Trash2, UserRound } from "lucide-react";
import AccountSecurity from "../../components/AccountSecurity";
import AlertDialog from "../../components/AlertDialog";

const cardClass = "rounded-3xl border border-sage-200 bg-band p-5 sm:p-7";
const outlineButton =
  "inline-flex min-h-12 items-center gap-2 rounded-xl border px-5 font-bold";

const shareOptions = [
  ["shared", "A pet was shared with me"],
  ["expiring", "A share is about to expire (24 h)"],
  ["revoked", "An owner stopped sharing"],
];

function ProfileField({ label, icon: Icon = UserRound, ...props }) {
  return (
    <label className="block min-w-0 text-sm font-bold text-ink">
      {label}
      <span className="relative mt-2 block">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-sage-700"
        />
        <input
          {...props}
          className="min-h-12 w-full rounded-xl border border-sage-200 bg-page py-2 pl-11 pr-4 text-base font-normal text-ink"
        />
      </span>
    </label>
  );
}

function formatDisplayName({
  displayName,
  title = "Dr.",
  firstName,
  lastName,
}) {
  const name = [firstName, lastName].filter(Boolean).join(" ");
  return (
    displayName?.trim() || (name ? [title, name].filter(Boolean).join(" ") : "")
  );
}

function readProfile(data) {
  const fields = [
    "firstName",
    "lastName",
    "title",
    "phone",
    "specialty",
    "displayName",
  ];
  return Object.fromEntries(
    fields.map((key) => [key, String(data.get(key) ?? "").trim()]),
  );
}

export default function VetAccount({
  account = {},
  onSave,
  onLogout,
  onChangePassword,
  onRequestEmailChange,
  onRequestClinicChange,
}) {
  const [alert, setAlert] = useState(null);
  const [draftName, setDraftName] = useState(null);
  const [saving, setSaving] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const clinicRequestPending =
    requestSent || account.clinicChangePending === true;
  const verified = account.status === "verified" || account.status === "active";
  const pending = account.status === "pending";
  const recordedAs = draftName ?? formatDisplayName(account);

  function message(variant, title, detail) {
    setAlert({ variant, title, message: detail });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const profile = readProfile(data);
    const digits = profile.phone.replace(/\D/g, "").length;

    if (!profile.firstName || !profile.lastName) {
      message("error", "Name required", "Enter your first and last name.");
      return;
    }
    if (
      profile.phone &&
      (!/^\+?[0-9(). -]+$/.test(profile.phone) || digits < 7 || digits > 15)
    ) {
      form.elements.namedItem("phone").focus();
      message(
        "error",
        "Check your phone number",
        "Enter a phone number with 7 to 15 digits, or leave it blank.",
      );
      return;
    }
    if (!onSave) {
      message(
        "info",
        "Saving unavailable",
        "Profile changes can be saved when the account service is connected.",
      );
      return;
    }

    setAlert({
      title: "Save account changes?",
      message: "Your profile and notification preferences will be updated.",
      cancelLabel: "Keep editing",
      confirmLabel: "Save changes",
      onConfirm: async () => {
        setAlert(null);
        setSaving(true);
        try {
          await onSave({
            ...profile,
            shareNotifications: data.getAll("shareNotifications"),
          });
          message(
            "success",
            "Changes saved",
            "Your account settings were updated.",
          );
        } catch {
          message("error", "Couldn’t save changes", "Please try again.");
        } finally {
          setSaving(false);
        }
      },
    });
  }

  function requestClinicChange() {
    if (!onRequestClinicChange) {
      message(
        "info",
        "Requests unavailable",
        "Clinic change requests will be available when the clinic service is connected.",
      );
      return;
    }
    setAlert({
      title: "Request clinic change?",
      message: "An administrator will review your request.",
      confirmLabel: "Send request",
      onConfirm: async () => {
        setAlert(null);
        setRequesting(true);
        try {
          await onRequestClinicChange();
          setRequestSent(true);
          message(
            "success",
            "Request sent",
            "Your clinic change request is awaiting review.",
          );
        } catch {
          message("error", "Couldn’t send request", "Please try again.");
        } finally {
          setRequesting(false);
        }
      },
    });
  }

  return (
    <main className="mx-auto max-w-[52rem] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
        Account
      </h1>

      <div className="mt-7 space-y-5">
        <form
          className="space-y-5"
          onSubmit={handleSubmit}
          onChange={(event) =>
            setDraftName(
              formatDisplayName(readProfile(new FormData(event.currentTarget))),
            )
          }
        >
          <section className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-ink">Profile</h2>
              {(verified || pending) && (
                <span
                  className={`rounded-full px-3 py-1 text-sm font-bold text-sage-800 [font-variant-ligatures:none] ${
                    verified ? "bg-sage-200" : "bg-sage-100"
                  }`}
                >
                  {verified ? "Verified" : "Pending approval"}
                </span>
              )}
            </div>
            {pending && (
              <p className="mt-2 text-sm text-ink-soft">
                Shared records will become available after your account is
                approved.
              </p>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <ProfileField
                label="First name"
                name="firstName"
                autoComplete="given-name"
                defaultValue={account.firstName ?? ""}
                required
              />
              <ProfileField
                label="Last name"
                name="lastName"
                autoComplete="family-name"
                defaultValue={account.lastName ?? ""}
                required
              />
              <ProfileField
                label="Email"
                icon={Mail}
                type="email"
                value={account.email ?? ""}
                readOnly
              />
              <ProfileField
                label="Phone number (optional)"
                icon={Phone}
                name="phone"
                type="tel"
                autoComplete="tel"
                defaultValue={account.phone ?? ""}
              />
            </div>

            <h3 className="mt-6 font-bold text-ink">Professional details</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <ProfileField
                label="Professional title"
                name="title"
                defaultValue={account.title ?? "Dr."}
              />
              <ProfileField
                label="Professional registration no."
                value={account.registrationNumber || "—"}
                readOnly
              />
              <ProfileField
                label="Specialty or species treated (optional)"
                name="specialty"
                defaultValue={account.specialty ?? ""}
              />
              <ProfileField
                label="Display name on records (optional)"
                name="displayName"
                defaultValue={account.displayName ?? ""}
                placeholder="Dr. Jane Doe"
              />
            </div>
            <p className="mt-4 text-sm text-ink-soft">
              Recorded as{" "}
              <strong className="text-ink">{recordedAs || "—"}</strong>
              {account.clinicName && ` · ${account.clinicName}`}
            </p>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-ink">Clinic</h2>
            <p className="mt-2 font-semibold text-ink">
              {account.clinicName || "No clinic assigned yet."}
            </p>
            {account.clinicName && (
              <address className="mt-1 space-y-1 text-sm not-italic text-ink-soft">
                {account.clinicAddress && <div>{account.clinicAddress}</div>}
                {(account.clinicDistrict || account.clinicCity) && (
                  <div>
                    {[account.clinicDistrict, account.clinicCity]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                )}
                {account.clinicPhone && <div>{account.clinicPhone}</div>}
              </address>
            )}
            <button
              type="button"
              onClick={requestClinicChange}
              disabled={clinicRequestPending || requesting}
              className="mt-2 min-h-11 font-bold text-sage-700 underline underline-offset-4 disabled:no-underline disabled:opacity-70"
            >
              {clinicRequestPending
                ? "Clinic change request pending"
                : requesting
                  ? "Sending request…"
                  : "Request clinic change"}
            </button>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-ink">Notifications</h2>
            <fieldset className="mt-3">
              <legend className="text-sm font-bold text-ink">
                Email me when
              </legend>
              {shareOptions.map(([value, label]) => (
                <label
                  key={value}
                  className="flex min-h-11 items-center gap-3 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    name="shareNotifications"
                    value={value}
                    defaultChecked={
                      account.shareNotifications?.includes(value) ??
                      (value === "shared" && account.emailReminders === true)
                    }
                    className="accent-evergreen"
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="min-h-12 rounded-xl bg-evergreen px-5 font-bold text-white hover:bg-forest disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>

        <AccountSecurity
          currentEmail={account.email}
          onChangePassword={onChangePassword}
          onRequestEmailChange={onRequestEmailChange}
        />

        <section
          aria-label="Account actions"
          className={`flex flex-wrap gap-3 ${cardClass}`}
        >
          <button
            type="button"
            onClick={() =>
              setAlert({
                variant: "warning",
                title: "Sign out?",
                message: "Any unsaved changes will be lost.",
                cancelLabel: "Stay signed in",
                confirmLabel: "Sign out",
                onConfirm: () => {
                  setAlert(null);
                  onLogout();
                },
              })
            }
            className={`${outlineButton} border-sage-300 text-evergreen hover:bg-sage-100`}
          >
            <span
              aria-hidden="true"
              className="size-5 shrink-0 bg-current"
              style={{
                mask: "url('/panel/logout.svg') center / contain no-repeat",
              }}
            />
            Sign out
          </button>
          <button
            type="button"
            onClick={() =>
              message(
                "warning",
                "Account deletion unavailable",
                "Account deletion will be available when the account service is connected.",
              )
            }
            className={`${outlineButton} border-paw-300 bg-paw-200/40 text-paw-ink hover:bg-paw-200`}
          >
            <Trash2 aria-hidden="true" className="size-5" /> Delete account
          </button>
        </section>
      </div>

      <AlertDialog
        open={alert !== null}
        {...alert}
        onClose={() => setAlert(null)}
      />
    </main>
  );
}
