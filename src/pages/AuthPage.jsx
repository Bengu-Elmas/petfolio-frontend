import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  CircleAlert,
  Eye,
  EyeClosed,
  LockKeyhole,
  Mail,
  Check,
  Stethoscope,
  UserPen,
  Hospital,
  IdCard,
  Building2,
  MapPin,
} from "lucide-react";

function tabClass({ isActive }) {
  const base = "grid min-h-11 place-items-center rounded-full px-3 font-bold";

  return `${base} ${isActive ? "bg-sage-700 text-white" : "text-sage-700"}`;
}

const authCopy = {
  login: {
    title: "Good to see you again.",
    lead: "Log in to pick up your records, dates and notes right where you left them.",
    benefits: [
      "Your records, exactly where you left them",
      "Upcoming vaccines and visits at a glance",
      "Sharing always stays in the owner's hands",
    ],
  },
  owner: {
    title: "Let's get to know your pet.",
    lead: "Create your account, add your pet, and keep vaccines, visits and notes together.",
    benefits: [
      "One profile per pet, for as many pets as you have",
      "Vaccine and visit dates in one calendar",
      "Find nearby vets when you're away from your usual clinic",
    ],
  },
  vet: {
    title: "Welcome, doctor.",
    lead: "Create a veterinarian account to review the records owners share and add notes after each visit.",
    benefits: [
      "Records open only with the owner's permission",
      "Visit notes go straight into the pet's timeline",
      "Everything an owner shares, in one readable history",
    ],
  },
};

export default function AuthPage() {
  const { pathname } = useLocation();
  const isSignUp = pathname === "/signup";
  const [showPassword, setShowPassword] = useState(false);

  const [loginErrors, setLoginErrors] = useState({});
  const [loginStatus, setLoginStatus] = useState("");

  const [signupRole, setSignupRole] = useState("owner");
  const copy = authCopy[isSignUp ? signupRole : "login"];
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupStatus, setSignupStatus] = useState("");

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

  return (
    <div className="relative isolate min-h-dvh bg-page text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-40 -top-44 size-[28rem] rounded-full bg-sage-200/55 lg:size-[36rem]" />
        <div className="absolute -bottom-44 -right-44 size-[30rem] rounded-full bg-sage-300/25 lg:size-[38rem]" />

        {[
          "left-[44%] top-28 size-9 -rotate-12 bg-paw-300/65",
          "right-[3%] top-[48%] size-10 rotate-12 bg-sage-400/55",
          "bottom-24 left-[8%] size-9 -rotate-12 bg-sage-400/50",
        ].map((position) => (
          <span
            key={position}
            className={`absolute hidden lg:block ${position}`}
            style={{ mask: 'url("/paw.svg") center / contain no-repeat' }}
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
            {copy.benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-3 text-ink-soft"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sage-700 text-white">
                  <Check aria-hidden="true" className="size-4" />
                </span>
                {benefit}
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
            aria-labelledby="auth-card-title"
            className="relative overflow-hidden rounded-[2rem] bg-white shadow-[0_1rem_2.5rem_rgba(71,102,65,0.12)] ring-1 ring-sage-700/15"
          >
            <div
              aria-hidden="true"
              className="h-[0.4rem] bg-linear-to-r from-sage-400 to-sage-700"
            />
            <div className="px-5 pb-6 pt-14 lg:px-8 lg:pt-16">
              <h2
                id="auth-card-title"
                className="text-[1.75rem] font-bold leading-tight tracking-tight text-sage-800 lg:text-[2rem]"
              >
                {isSignUp ? "Create account" : "Log in"}
              </h2>
              <nav
                aria-label="Account access"
                className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-sage-100 p-1"
              >
                <NavLink to="/login" end className={tabClass}>
                  Log in
                </NavLink>
                <NavLink to="/signup" end className={tabClass}>
                  Sign up
                </NavLink>
              </nav>
              {!isSignUp && (
                <form className="mt-5" noValidate onSubmit={handleLoginSubmit}>
                  <label
                    htmlFor="login-email"
                    className="mb-2 block font-bold text-ink"
                  >
                    Email
                  </label>

                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                    />

                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      placeholder="you@example.com"
                      aria-invalid={Boolean(loginErrors.email)}
                      aria-describedby={
                        loginErrors.email ? "login-email-error" : undefined
                      }
                      onChange={() => clearLoginError("email")}
                      className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-4 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                    />
                  </div>
                  {loginErrors.email && (
                    <p
                      id="login-email-error"
                      className="mt-2 flex items-center gap-2 text-sm text-[#B42318]"
                    >
                      <CircleAlert
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                      {loginErrors.email}
                    </p>
                  )}
                  <div className="mt-4">
                    <label
                      htmlFor="login-password"
                      className="mb-2 block font-bold text-ink"
                    >
                      Password
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                      />

                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        enterKeyHint="go"
                        placeholder="Your password"
                        aria-invalid={Boolean(loginErrors.password)}
                        aria-describedby={
                          loginErrors.password
                            ? "login-password-error"
                            : undefined
                        }
                        onChange={() => clearLoginError("password")}
                        className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-20 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                      />

                      <button
                        type="button"
                        aria-controls="login-password"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((visible) => !visible)}
                        className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-xl text-sage-700 hover:bg-sage-100"
                      >
                        {showPassword ? (
                          <EyeClosed aria-hidden="true" className="size-5" />
                        ) : (
                          <Eye aria-hidden="true" className="size-5" />
                        )}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <p
                        id="login-password-error"
                        className="mt-2 flex items-center gap-2 text-sm text-[#B42318]"
                      >
                        <CircleAlert
                          aria-hidden="true"
                          className="size-4 shrink-0"
                        />
                        {loginErrors.password}
                      </p>
                    )}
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

                  <button
                    type="submit"
                    className="mt-3 flex min-h-[3.25rem] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sage-700 px-4 font-bold text-white hover:bg-sage-800"
                  >
                    <img src="/paw.svg" alt="" className="size-5 shrink-0" />
                    <span>Log in</span>
                  </button>
                  <p role="status" className="mt-2 text-sm text-ink-soft">
                    {loginStatus}
                  </p>
                  <p className="flex flex-wrap items-center justify-center gap-x-2 text-sm text-ink-soft">
                    New to PetFolio?
                    <Link
                      to="/signup"
                      className="inline-flex min-h-11 items-center rounded-sm font-bold text-sage-700 underline underline-offset-4"
                    >
                      Create an account
                    </Link>
                  </p>
                </form>
              )}
              {isSignUp && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    setSignupStatus(
                      "This is a design preview. Sign up is not connected yet.",
                    );
                  }}
                  onChange={() => setSignupStatus("")}
                >
                  <fieldset className="mt-5 min-w-0">
                    <legend className="mb-3 text-base font-bold leading-tight text-ink">
                      I’m signing up as
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                      {[
                        {
                          value: "owner",
                          title: "Pet owner",
                          description: "Keep my pet's records",
                        },
                        {
                          value: "vet",
                          title: "Veterinarian",
                          description: "Work with shared records",
                          Icon: Stethoscope,
                        },
                      ].map(({ value, title, description, Icon }) => (
                        <label
                          key={value}
                          className="block min-w-0 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="signup-role"
                            value={value}
                            checked={signupRole === value}
                            onChange={() => setSignupRole(value)}
                            className="peer sr-only"
                          />

                          <span className="flex h-full min-h-[4.75rem] flex-col gap-1 rounded-2xl bg-sage-50 p-2.5 text-sage-700 ring-1 ring-inset ring-sage-700/30 peer-checked:bg-sage-700 peer-checked:text-white peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-sage-700 sm:p-3">
                            <span className="flex items-center justify-between">
                              {value === "owner" ? (
                                <span
                                  aria-hidden="true"
                                  className="size-4 shrink-0 bg-current"
                                  style={{
                                    mask: 'url("/paw.svg") center / contain no-repeat',
                                  }}
                                />
                              ) : (
                                <Icon aria-hidden="true" className="size-4" />
                              )}
                              {signupRole === value && (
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
                  <div className="mt-5">
                    <label
                      htmlFor="signup-name"
                      className="mb-2 block font-bold text-ink"
                    >
                      Full Name
                    </label>

                    <div className="relative">
                      <UserPen
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                      />
                      <input
                        id="signup-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        placeholder="Your full name"
                        required
                        className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-4 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                      />
                    </div>
                  </div>

                  <fieldset
                    hidden={signupRole !== "vet"}
                    disabled={signupRole !== "vet"}
                    className="mt-4 min-w-0 space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="signup-clinic"
                        className="mb-2 block font-bold text-ink"
                      >
                        Clinic name
                      </label>

                      <div className="relative">
                        <Hospital
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                        />
                        <input
                          id="signup-clinic"
                          name="clinicName"
                          type="text"
                          autoComplete="organization"
                          placeholder="Your clinic or practice"
                          required
                          className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-4 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                        />
                      </div>
                    </div>

                    {/* TODO: Confirm whether this field stays and how vet accounts are verified. */}
                    <div>
                      <label
                        htmlFor="signup-registration"
                        className="mb-2 block font-bold text-ink"
                      >
                        Professional registration no.{" "}
                        <span className="text-sm font-medium text-ink-soft">
                          (optional)
                        </span>
                      </label>

                      <div className="relative">
                        <IdCard
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                        />
                        <input
                          id="signup-registration"
                          name="registrationNumber"
                          type="text"
                          placeholder="Registration number"
                          className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-4 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                        />
                      </div>
                    </div>
                  </fieldset>

                  <div className="mt-4">
                    <label
                      htmlFor="signup-email"
                      className="mb-2 block font-bold text-ink"
                    >
                      {signupRole === "vet" ? "Work Email" : "Email"}
                    </label>

                    <div className="relative">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                      />
                      <input
                        id="signup-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="you@example.com"
                        required
                        className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-4 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="signup-password"
                      className="mb-2 block font-bold text-ink"
                    >
                      Password
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                      />
                      <input
                        id="signup-password"
                        name="password"
                        type={showSignupPassword ? "text" : "password"}
                        autoComplete="new-password"
                        aria-describedby="signup-password-hint"
                        placeholder="Create a password"
                        minLength={8}
                        className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-14 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                      />

                      <button
                        type="button"
                        aria-controls="signup-password"
                        aria-label={
                          showSignupPassword ? "Hide password" : "Show password"
                        }
                        onClick={() =>
                          setShowSignupPassword((visible) => !visible)
                        }
                        className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-xl text-sage-700 hover:bg-sage-100"
                      >
                        {showSignupPassword ? (
                          <EyeClosed aria-hidden="true" className="size-5" />
                        ) : (
                          <Eye aria-hidden="true" className="size-5" />
                        )}
                      </button>
                    </div>

                    <p
                      id="signup-password-hint"
                      className="mt-2 text-sm text-ink-soft"
                    >
                      Use at least 8 characters.
                    </p>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-4 min-[400px]:grid-cols-2">
                    <div className="min-w-0">
                      <label
                        htmlFor="signup-city"
                        className="mb-2 block font-bold text-ink"
                      >
                        City
                      </label>
                      <div className="relative">
                        <Building2
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                        />
                        <input
                          id="signup-city"
                          name="city"
                          type="text"
                          autoComplete="address-level1"
                          placeholder="Your city"
                          required
                          className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-3 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                        />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="signup-district"
                        className="mb-2 block font-bold text-ink"
                      >
                        District
                      </label>
                      <div className="relative">
                        <MapPin
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-sage-700"
                        />
                        <input
                          id="signup-district"
                          name="district"
                          type="text"
                          autoComplete="address-level2"
                          placeholder="Your district"
                          required
                          className="h-[3.25rem] w-full rounded-2xl bg-sage-50 pl-12 pr-3 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="mt-5 flex min-h-[3.25rem] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sage-700 px-4 font-bold text-white hover:bg-sage-800"
                  >
                    <img src="/paw.svg" alt="" className="size-5 shrink-0" />
                    <span>Create account</span>
                  </button>

                  <p role="status" className="mt-2 text-sm text-ink-soft">
                    {signupStatus}
                  </p>

                  <p className="flex flex-wrap items-center justify-center gap-x-2 text-sm text-ink-soft">
                    Already have an account?
                    <Link
                      to="/login"
                      className="inline-flex min-h-11 items-center rounded-sm font-bold text-sage-700 underline underline-offset-4"
                    >
                      Log in
                    </Link>
                  </p>
                </form>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
