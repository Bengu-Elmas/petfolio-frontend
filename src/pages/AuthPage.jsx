import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Building2,
  CalendarDays,
  Check,
  CircleAlert,
  ClipboardList,
  Eye,
  EyeClosed,
  Hospital,
  IdCard,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Stethoscope,
  UserPen,
} from "lucide-react";

const authCopy = {
  login: {
    title: "Good to see you again.",
    lead: "Log in to pick up your records, dates and notes right where you left them.",
    benefits: [
      {
        Icon: ClipboardList,
        text: "Your records, exactly where you left them",
      },
      { Icon: CalendarDays, text: "Upcoming vaccines and visits at a glance" },
      { Icon: ShieldCheck, text: "Sharing always stays in the owner's hands" },
    ],
  },
  owner: {
    title: "Let's get to know your pet.",
    lead: "Create your account, add your pet, and keep vaccines, visits and notes together.",
    benefits: [
      {
        Icon: ClipboardList,
        text: "One profile per pet, for as many pets as you have",
      },
      { Icon: CalendarDays, text: "Vaccine and visit dates in one calendar" },
      {
        Icon: MapPin,
        text: "Find nearby vets when you're away from your usual clinic",
      },
    ],
  },
  vet: {
    title: "Welcome, doctor.",
    lead: "Create a veterinarian account to review the records owners share and add notes after each visit.",
    benefits: [
      {
        Icon: ShieldCheck,
        text: "Records open only with the owner's permission",
      },
      {
        Icon: CalendarDays,
        text: "Visit notes go straight into the pet's timeline",
      },
      {
        Icon: ClipboardList,
        text: "Everything an owner shares, in one readable history",
      },
    ],
  },
};

const signupRoles = [
  { value: "owner", title: "Pet owner", description: "Keep my pet's records" },
  {
    value: "vet",
    title: "Veterinarian",
    description: "Work with shared records",
  },
];

const backgroundPaws = [
  "left-[44%] top-28 size-9 -rotate-12 bg-paw-300/65",
  "right-[3%] top-[48%] size-10 rotate-12 bg-sage-400/55",
  "bottom-24 left-[8%] size-9 -rotate-12 bg-sage-400/50",
];

const pawMask = { mask: 'url("/paw.svg") center / contain no-repeat' };
const inputClass =
  "h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700";
const raisedSageClass =
  "bg-linear-to-b from-[#56784D] via-sage-700 to-[#2C4327] text-white " +
  "shadow-[inset_0_1px_0_rgb(255_255_255_/_0.22),inset_0_-2px_2px_rgb(0_0_0_/_0.18),0_5px_10px_rgb(44_67_39_/_0.24)]";

const submitClass =
  "flex min-h-[3.25rem] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 font-bold " +
  raisedSageClass;

function tabClass({ isActive }) {
  const base =
    "grid min-h-12 place-items-center rounded-full px-3 text-lg font-bold sm:text-xl";

  return `${base} ${
    isActive ? raisedSageClass : "text-sage-700 hover:bg-sage-200"
  }`;
}

function AuthField({ id, label, Icon, error, hint, action, ...inputProps }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block font-bold text-ink">
        {label}
      </label>

      <div className="relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
        />
        <input
          {...inputProps}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={`${inputClass} ${action ? "pr-14" : "pr-4"}`}
        />
        {action}
      </div>

      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-ink-soft">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          className="mt-2 flex items-center gap-2 text-sm text-[#B42318]"
        >
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordField({ id, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const VisibilityIcon = visible ? EyeClosed : Eye;

  return (
    <AuthField
      {...inputProps}
      id={id}
      label="Password"
      name="password"
      Icon={LockKeyhole}
      type={visible ? "text" : "password"}
      action={
        <button
          type="button"
          aria-controls={id}
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-xl text-sage-700 hover:bg-sage-100"
        >
          <VisibilityIcon aria-hidden="true" className="size-5" />
        </button>
      }
    />
  );
}

function SignupRolePicker({ role, onRoleChange }) {
  return (
    <fieldset className="mt-5 min-w-0">
      <legend className="mb-3 text-base font-bold leading-tight text-ink">
        I’m signing up as
      </legend>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {signupRoles.map(({ value, title, description }) => (
          <label key={value} className="block min-w-0 cursor-pointer">
            <input
              type="radio"
              name="signup-role"
              value={value}
              checked={role === value}
              onChange={() => onRoleChange(value)}
              className="peer sr-only"
            />

            <span className="flex h-full min-h-[4.75rem] flex-col gap-1 rounded-2xl bg-sage-50 p-2.5 text-sage-700 ring-1 ring-inset ring-sage-700/30 peer-checked:bg-sage-700 peer-checked:text-white peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-sage-700 sm:p-3">
              <span className="flex items-center justify-between">
                {value === "owner" ? (
                  <span
                    aria-hidden="true"
                    className="size-6 shrink-0 bg-current"
                    style={pawMask}
                  />
                ) : (
                  <Stethoscope aria-hidden="true" className="size-6 shrink-0" />
                )}
                {role === value && (
                  <Check aria-hidden="true" className="size-4" />
                )}
              </span>

              <span className="break-words text-base font-bold leading-tight">
                {title}
              </span>
              <span className="text-sm font-medium leading-snug">
                {description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function AuthPage() {
  const { pathname } = useLocation();
  const isSignUp = pathname === "/signup";

  const [signupRole, setSignupRole] = useState("owner");
  const [loginErrors, setLoginErrors] = useState({});
  const [loginStatus, setLoginStatus] = useState("");
  const [signupStatus, setSignupStatus] = useState("");

  const isVet = signupRole === "vet";
  const copy = authCopy[isSignUp ? signupRole : "login"];

  function handleLoginSubmit(event) {
    event.preventDefault();

    const email = event.currentTarget.elements.namedItem("email");
    const password = event.currentTarget.elements.namedItem("password");
    const errors = {};

    if (!email.value.trim()) {
      errors.email = "Enter your email address.";
    } else if (email.validity.typeMismatch) {
      errors.email = "Enter a valid email address.";
    }

    if (!password.value) {
      errors.password = "Enter your password.";
    }

    setLoginErrors(errors);

    const count = Object.keys(errors).length;
    if (count > 0) {
      setLoginStatus(
        `Please fix ${count} ${count === 1 ? "field" : "fields"}.`,
      );
      (errors.email ? email : password).focus();
      return;
    }

    setLoginStatus("This is a design preview. Log in is not connected yet.");
  }

  function clearLoginError(field) {
    setLoginErrors((current) => ({ ...current, [field]: undefined }));
    setLoginStatus("");
  }

  function handleSignupSubmit(event) {
    event.preventDefault();
    setSignupStatus("This is a design preview. Sign up is not connected yet.");
  }

  return (
    <div className="relative isolate min-h-dvh bg-page text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-40 -top-44 size-[28rem] rounded-full bg-sage-200/55 lg:size-[36rem]" />
        <div className="absolute -bottom-44 -right-44 size-[30rem] rounded-full bg-sage-300/25 lg:size-[38rem]" />

        {backgroundPaws.map((position) => (
          <span
            key={position}
            className={`absolute hidden lg:block ${position}`}
            style={pawMask}
          />
        ))}
      </div>

      <header className="bg-transparent">
        <div
          aria-hidden="true"
          className="h-1 bg-linear-to-r from-sage-400 to-sage-600"
        />

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-4 sm:px-6 xl:gap-6 xl:px-8 xl:py-5">
          <Link
            to="/"
            className="flex shrink-0 items-center rounded-lg font-logo text-2xl font-semibold text-sage-700 xl:text-3xl"
          >
            <img
              src="/petfolio_logo.png"
              alt=""
              className="h-12 w-auto origin-right scale-110 sm:scale-125 xl:h-16 xl:scale-150"
            />
            <span>PetFolio</span>
          </Link>

          <Link
            to="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-sage-100 px-3 text-base font-bold text-sage-700 hover:bg-sage-200 sm:px-4 xl:text-lg"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ←
            </span>
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-[30rem] gap-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 md:max-w-[38rem] lg:max-w-7xl lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12 lg:px-8 lg:pt-10 2xl:max-w-[88rem]">
        <section aria-labelledby="auth-title" className="lg:pt-36">
          <h1
            id="auth-title"
            className="text-[2rem] font-bold leading-tight tracking-tight text-sage-800 lg:text-[2.75rem]"
          >
            {copy.title}
          </h1>

          <p className="mt-3 max-w-[32rem] leading-relaxed text-ink-soft lg:text-lg">
            {copy.lead}
          </p>

          <ul className="mt-7 hidden space-y-3 lg:block">
            {copy.benefits.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-ink-soft">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage-200 text-sage-800">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </section>

        <div className="relative mt-20 w-full max-w-[28rem] justify-self-center md:max-w-[36rem] lg:mt-32 lg:max-w-[40rem] lg:justify-self-end">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 right-4 size-32 rounded-full bg-paw-200/45 lg:-top-24 lg:size-52"
          />
          <img
            src="/parrot.png"
            alt=""
            className="pointer-events-none absolute -top-[7.22rem] right-4 z-10 h-[9.5rem] w-auto origin-[36%_76%] motion-safe:animate-[parrot-sway_6s_ease-in-out_infinite] lg:-top-[10.26rem] lg:h-[13.5rem]"
          />

          <section
            aria-label={isSignUp ? "Create account" : "Log in"}
            className="relative overflow-hidden rounded-[2rem] bg-white shadow-[0_1rem_2.5rem_rgba(71,102,65,0.12)] ring-1 ring-sage-700/15"
          >
            <div
              aria-hidden="true"
              className="h-[0.4rem] bg-linear-to-r from-sage-400 to-sage-700"
            />

            <div className="px-5 pb-6 pt-14 lg:px-8 lg:pt-16">
              <nav
                aria-label="Account access"
                className="grid grid-cols-2 gap-1 rounded-full bg-sage-100 p-1"
              >
                <NavLink to="/login" end className={tabClass}>
                  Log in
                </NavLink>
                <NavLink to="/signup" end className={tabClass}>
                  Sign up
                </NavLink>
              </nav>

              {isSignUp ? (
                <form
                  onSubmit={handleSignupSubmit}
                  onChange={() => setSignupStatus("")}
                >
                  <SignupRolePicker
                    role={signupRole}
                    onRoleChange={setSignupRole}
                  />

                  <div className="mt-5">
                    <AuthField
                      id="signup-name"
                      name="fullName"
                      label="Full Name"
                      Icon={UserPen}
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <fieldset
                    hidden={!isVet}
                    disabled={!isVet}
                    className="mt-4 min-w-0"
                  >
                    <AuthField
                      id="signup-clinic"
                      name="clinicName"
                      label="Clinic name"
                      Icon={Hospital}
                      type="text"
                      autoComplete="organization"
                      placeholder="Your clinic or practice"
                      required
                    />
                  </fieldset>

                  <div className="mt-4 grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
                    <AuthField
                      id="signup-city"
                      name="city"
                      label="City"
                      Icon={Building2}
                      type="text"
                      autoComplete="address-level1"
                      placeholder="Your city"
                      required
                    />
                    <AuthField
                      id="signup-district"
                      name="district"
                      label="District"
                      Icon={MapPin}
                      type="text"
                      autoComplete="address-level2"
                      placeholder="Your district"
                      required
                    />
                  </div>

                  <fieldset
                    hidden={!isVet}
                    disabled={!isVet}
                    className="mt-4 min-w-0"
                  >
                    <AuthField
                      id="signup-registration"
                      name="registrationNumber"
                      label={
                        <>
                          Professional registration no.{" "}
                          <span className="text-sm font-medium text-ink-soft">
                            (optional)
                          </span>
                        </>
                      }
                      Icon={IdCard}
                      type="text"
                      placeholder="Registration number"
                    />
                  </fieldset>

                  <div className="mt-4">
                    <AuthField
                      id="signup-email"
                      name="email"
                      label={isVet ? "Work Email" : "Email"}
                      Icon={Mail}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      placeholder="you@example.com"
                      required
                    />
                  </div>

                  <div className="mt-4">
                    <PasswordField
                      id="signup-password"
                      autoComplete="new-password"
                      placeholder="Create a password"
                      hint="Use at least 8 characters."
                      required
                      minLength={8}
                    />
                  </div>

                  <div className="mt-5 rounded-xl border border-sage-200 bg-sage-50 px-4 py-3">
                    <p id="signup-legal-info" className="text-sm text-ink-soft">
                      Before creating your account, read our{" "}
                      <Link
                        to="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-sage-800 underline underline-offset-4"
                        aria-label="Terms of Use (opens in a new tab)"
                      >
                        Terms of Use
                      </Link>{" "}
                      and{" "}
                      <Link
                        to="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-sage-800 underline underline-offset-4"
                        aria-label="Privacy Policy (opens in a new tab)"
                      >
                        Privacy Policy
                      </Link>.
                    </p>
                    <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-ink">
                      <input
                        type="checkbox"
                        name="acceptedTerms"
                        required
                        aria-describedby="signup-legal-info"
                        className="size-5 shrink-0 accent-evergreen"
                      />
                      I agree to the Terms of Use.
                    </label>
                  </div>

                  <button type="submit" className={`mt-5 ${submitClass}`}>
                    <img src="/paw.svg" alt="" className="size-5 shrink-0" />
                    <span>Create account</span>
                  </button>

                  <p role="status" className="mt-2 text-sm text-ink-soft">
                    {signupStatus}
                  </p>
                </form>
              ) : (
                <form className="mt-5" noValidate onSubmit={handleLoginSubmit}>
                  <AuthField
                    id="login-email"
                    name="email"
                    label="Email"
                    Icon={Mail}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="you@example.com"
                    error={loginErrors.email}
                    onChange={() => clearLoginError("email")}
                  />

                  <div className="mt-4">
                    <PasswordField
                      id="login-password"
                      autoComplete="current-password"
                      enterKeyHint="go"
                      placeholder="Your password"
                      error={loginErrors.password}
                      onChange={() => clearLoginError("password")}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
                    <label
                      htmlFor="keep-logged-in"
                      className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-ink-soft"
                    >
                      <input
                        id="keep-logged-in"
                        name="remember"
                        type="checkbox"
                        className="size-5 accent-sage-700"
                      />
                      Keep me logged in
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setLoginStatus("Password reset is not connected yet.")
                      }
                      className="min-h-11 cursor-pointer rounded-sm text-sm font-medium text-sage-700 underline underline-offset-4"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button type="submit" className={`mt-3 ${submitClass}`}>
                    <img src="/paw.svg" alt="" className="size-5 shrink-0" />
                    <span>Log in</span>
                  </button>

                  <p role="status" className="mt-2 text-sm text-ink-soft">
                    {loginStatus}
                  </p>
                </form>
              )}
              {!isSignUp && (
                <nav aria-label="Legal" className="mt-3 flex flex-wrap items-center gap-x-5">
                  <Link to="/privacy" className="inline-flex min-h-11 items-center text-sm font-semibold text-sage-700 underline-offset-4 hover:underline">
                    Privacy Policy
                  </Link>
                  <Link to="/terms" className="inline-flex min-h-11 items-center text-sm font-semibold text-sage-700 underline-offset-4 hover:underline">
                    Terms of Use
                  </Link>
                </nav>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
