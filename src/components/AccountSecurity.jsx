import { useId, useState } from "react";
import AlertDialog from "./AlertDialog";

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-sage-200 bg-page px-4 text-base text-ink";
const buttonClass =
  "min-h-11 rounded-xl border border-sage-300 px-4 font-bold text-evergreen hover:bg-sage-100 disabled:opacity-60";

function SecurityField({ label, ...props }) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <input {...props} className={inputClass} required />
    </label>
  );
}

export default function AccountSecurity({
  currentEmail,
  onChangePassword,
  onRequestEmailChange,
}) {
  const passwordRuleId = useId();
  const [alert, setAlert] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event, action) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const changingPassword = action === "password";
    const callback = changingPassword ? onChangePassword : onRequestEmailChange;
    const currentPassword = data.get("currentPassword");
    const newPassword = data.get("newPassword");
    const newEmail = String(data.get("newEmail") ?? "").trim();

    if (changingPassword && newPassword !== data.get("confirmPassword")) {
      form.elements.namedItem("confirmPassword").focus();
      setAlert({ variant: "error", title: "Passwords don’t match", message: "Enter the same new password in both fields." });
      return;
    }

    if (!changingPassword && newEmail.toLowerCase() === currentEmail?.trim().toLowerCase()) {
      setAlert({ variant: "info", title: "This is your current email", message: "Enter a different email address." });
      return;
    }

    if (!callback) {
      setAlert({ variant: "info", title: "Action unavailable", message: "This action will be available when the account service is connected." });
      return;
    }

    setBusy(true);
    try {
      await callback(changingPassword ? { currentPassword, newPassword } : { newEmail });
      form.reset();
      setAlert(changingPassword
        ? { variant: "success", title: "Password changed", message: "Your password has been updated." }
        : { variant: "success", title: "Verification email sent", message: `Check ${newEmail} for the verification link. Your current email stays active until you verify the new address.` });
    } catch {
      setAlert({ variant: "error", title: changingPassword ? "Couldn’t change password" : "Couldn’t send verification email", message: "Please check the information and try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-sage-200 bg-band p-5 sm:p-7">
      <h2 className="text-xl font-bold text-ink">Security</h2>
      <details className="mt-4 rounded-2xl border border-sage-200">
        <summary className="min-h-11 cursor-pointer px-4 py-3 font-bold text-ink">
          Change password
        </summary>
        <form className="space-y-4 px-4 pb-4" onSubmit={(event) => submit(event, "password")}>
          <SecurityField label="Current password" name="currentPassword" type="password" autoComplete="current-password" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <SecurityField label="New password" name="newPassword" type="password" autoComplete="new-password" minLength={8} aria-describedby={passwordRuleId} />
              <p id={passwordRuleId} className="mt-2 text-sm text-ink-soft">Use at least 8 characters.</p>
            </div>
            <SecurityField label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" />
          </div>
          <button type="submit" className={buttonClass} disabled={busy}>Change password</button>
        </form>
      </details>
      <details className="mt-3 rounded-2xl border border-sage-200">
        <summary className="min-h-11 cursor-pointer px-4 py-3 font-bold text-ink">
          Change email address
        </summary>
        <form className="space-y-4 px-4 pb-4" onSubmit={(event) => submit(event, "email")}>
          <SecurityField label="New email address" name="newEmail" type="email" autoComplete="email" />
          <button type="submit" className={buttonClass} disabled={busy}>Send verification email</button>
        </form>
      </details>
      <AlertDialog open={alert !== null} {...alert} onClose={() => setAlert(null)} />
    </section>
  );
}
