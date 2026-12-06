import { useState } from "react";
import { Building2, Mail, MapPin, Phone, Trash2, UserPen } from "lucide-react";
import AlertDialog from "../../components/AlertDialog";

const cardClass = "rounded-3xl border border-sage-200 bg-band p-5 sm:p-7";

const inputClass =
  "min-h-12 w-full rounded-xl border border-sage-200 bg-page py-2 pl-11 pr-4 text-base font-normal text-ink";

function AccountField({ label, icon: Icon, ...inputProps }) {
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

export default function OwnerAccount({ account, onSave, onLogout }) {
  const [saved, setSaved] = useState(false);
  const [alert, setAlert] = useState(null);
  const nameParts = account.name?.trim().split(/\s+/).filter(Boolean) ?? [];
  const firstName =
    account.firstName ??
    (nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : nameParts[0] ?? "");
  const lastName = account.lastName ?? (nameParts.length > 1 ? nameParts.at(-1) : "");

  function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const phoneField = form.elements.namedItem("phone");
    const phone = phoneField.value.trim();
    const digits = phone.replace(/\D/g, "");
    const validPhone =
      !phone ||
      (/^\+?[0-9(). -]+$/.test(phone) && digits.length >= 7 && digits.length <= 15);

    if (!validPhone) {
      phoneField.setCustomValidity(
        "Enter a phone number with 7 to 15 digits, or leave it blank.",
      );
      phoneField.reportValidity();
      return;
    }

    const nextFirstName = String(data.get("firstName") ?? "").trim();
    const nextLastName = String(data.get("lastName") ?? "").trim();
    const changes = {
      ...account,
      firstName: nextFirstName,
      lastName: nextLastName,
      name: [nextFirstName, nextLastName].filter(Boolean).join(" "),
      email: String(data.get("email") ?? "").trim(),
      phone,
      city: String(data.get("city") ?? "").trim(),
      district: String(data.get("district") ?? "").trim(),
      emailReminders: data.has("emailReminders"),
    };

    setAlert({
      variant: "info",
      title: "Save account changes?",
      message: "Your updates will be kept for this session.",
      cancelLabel: "Keep editing",
      confirmLabel: "Save changes",
      onConfirm: () => {
        onSave(changes);
        setSaved(true);
      },
    });
  }

  function confirmLogout() {
    setAlert({
      variant: "warning",
      title: "Sign out?",
      message: "You’ll be signed out of the owner panel. Unsaved changes will be lost.",
      cancelLabel: "Stay signed in",
      confirmLabel: "Sign out",
      onConfirm: onLogout,
    });
  }

  function showDeletionWarning() {
    setAlert({
      variant: "warning",
      title: "Account deletion unavailable",
      message: "Account deletion will be available when the account service is connected.",
      cancelLabel: "Close",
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
          onChange={() => setSaved(false)}
        >
          <section className={cardClass}>
            <h2 className="text-xl font-bold text-ink">Profile</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <AccountField
                label="First name"
                icon={UserPen}
                name="firstName"
                autoComplete="given-name"
                defaultValue={firstName}
              />

              <AccountField
                label="Last name"
                icon={UserPen}
                name="lastName"
                autoComplete="family-name"
                defaultValue={lastName}
              />

              <AccountField
                label="Email"
                icon={Mail}
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={account.email}
              />

              <AccountField
                label={<>Phone number <span className="font-normal">(optional)</span></>}
                icon={Phone}
                name="phone"
                type="tel"
                autoComplete="tel"
                defaultValue={account.phone ?? ""}
                placeholder="+90 555 123 45 67"
                onInput={(event) => event.currentTarget.setCustomValidity("")}
              />
            </div>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-ink">Saved location</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Nearby Clinics uses this location to prefill your search.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <AccountField
                label="City"
                icon={Building2}
                name="city"
                autoComplete="address-level1"
                defaultValue={account.city}
              />

              <AccountField
                label="District"
                icon={MapPin}
                name="district"
                autoComplete="address-level2"
                defaultValue={account.district}
              />
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="min-h-12 rounded-xl bg-evergreen px-5 font-bold text-page hover:bg-forest"
            >
              Save changes
            </button>

            <p role="status" className="text-sm font-medium text-sage-700">
              {saved ? "Changes saved for this session." : ""}
            </p>
          </div>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-ink">Notifications</h2>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <label
                  htmlFor="email-reminders"
                  className="text-sm font-bold text-ink"
                >
                  Email reminders
                </label>
                <p id="email-reminders-help" className="mt-1 text-sm text-ink-soft">
                  Get an email 24 hours before a scheduled health event when
                  reminders become available.
                </p>
              </div>

              <label className="relative grid min-h-11 shrink-0 cursor-pointer place-items-center">
                <input
                  id="email-reminders"
                  name="emailReminders"
                  type="checkbox"
                  role="switch"
                  aria-describedby="email-reminders-help"
                  defaultChecked={account.emailReminders ?? false}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="relative h-6 w-11 rounded-full bg-sage-400 after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white peer-checked:bg-evergreen peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-evergreen peer-focus-visible:ring-offset-2"
                />
              </label>
            </div>
          </section>
        </form>

        <section aria-label="Account actions" className={cardClass}>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={confirmLogout}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-sage-300 px-5 font-bold text-evergreen hover:bg-sage-100"
            >
              <span
                aria-hidden="true"
                className="size-5 shrink-0 bg-current"
                style={{ mask: "url('/panel/logout.svg') center / contain no-repeat" }}
              />
              Sign out
            </button>

            <button
              type="button"
              aria-describedby="delete-account-help"
              onClick={showDeletionWarning}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-rose-300 px-5 font-bold text-rose-800 hover:bg-rose-50"
            >
              <Trash2 aria-hidden="true" className="size-5 shrink-0" />
              Delete account
            </button>
          </div>

          <p id="delete-account-help" className="mt-3 text-sm text-ink-soft">
            Account deletion will be available when the account service is connected.
          </p>
        </section>
      </div>

      <AlertDialog
        open={alert !== null}
        variant={alert?.variant}
        title={alert?.title}
        message={alert?.message}
        cancelLabel={alert?.cancelLabel}
        confirmLabel={alert?.confirmLabel}
        onClose={() => setAlert(null)}
        onConfirm={
          alert?.onConfirm
            ? () => {
                setAlert(null);
                alert.onConfirm();
              }
            : undefined
        }
      />
    </main>
  );
}
