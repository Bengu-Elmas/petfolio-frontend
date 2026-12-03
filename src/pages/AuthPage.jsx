import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  CircleAlert,
  Eye,
  EyeClosed,
  LockKeyhole,
  Mail,
  Check,
  PawPrint,
  Stethoscope,
  UserPen,
  Hospital,
  IdCard,
} from "lucide-react";

function tabClass({ isActive }) {
  const base = "grid min-h-11 place-items-center rounded-full px-3 font-bold";

  return `${base} ${isActive ? "bg-sage-700 text-white" : "text-sage-700"}`;
}

export default function AuthPage() {
  const { pathname } = useLocation();
  const isSignUp = pathname === "/signup";
  const [showPassword, setShowPassword] = useState(false);

  const [loginErrors, setLoginErrors] = useState({});
  const [loginStatus, setLoginStatus] = useState("");

  const [signupRole, setSignupRole] = useState("owner");
  const [showSignupPassword, setShowSignupPassword] = useState(false);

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
    <div className="min-h-dvh bg-page text-ink">
      <header className="bg-page">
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
      <main className="mx-auto grid max-w-[30rem] gap-6 px-[max(1rem,env(safe-area-inset-left))] pb-[max(2rem,env(safe-area-inset-bottom))] pr-[max(1rem,env(safe-area-inset-right))] pt-6 lg:max-w-6xl lg:grid-cols-2 lg:items-center lg:gap-12 lg:pt-20">
        <section aria-labelledby="auth-title">
          <h1
            id="auth-title"
            className="text-[2.1rem] font-bold leading-tight tracking-tight lg:text-5xl"
          >
            {isSignUp ? "Hello, new friend." : "Welcome back."}
            <span className="block text-sage-700">
              {isSignUp ? "Let's set up your pet." : "Your pets are waiting."}
            </span>
          </h1>

          <p className="mt-3 max-w-[32rem] leading-relaxed text-ink-soft lg:text-lg">
            {isSignUp
              ? "Create your account and keep your pet's health records in one place."
              : "Pet owners and veterinarians log in here to pick up where they left off."}
          </p>
        </section>

        <div className="relative mt-20 w-full max-w-[28rem] justify-self-center lg:mt-32">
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
              <h2 id="auth-card-title" className="text-2xl font-bold">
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
                    Log in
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
                <form onSubmit={(event) => event.preventDefault()}>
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
                          Icon: PawPrint,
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
                              <Icon aria-hidden="true" className="size-4" />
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
                      <input
                        id="signup-city"
                        name="city"
                        type="text"
                        autoComplete="address-level1"
                        placeholder="Your city"
                        required
                        className="h-[3.25rem] w-full rounded-2xl bg-sage-50 px-4 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="signup-district"
                        className="mb-2 block font-bold text-ink"
                      >
                        District
                      </label>
                      <input
                        id="signup-district"
                        name="district"
                        type="text"
                        autoComplete="address-level2"
                        placeholder="Your district"
                        required
                        className="h-[3.25rem] w-full rounded-2xl bg-sage-50 px-4 text-base text-ink ring-1 ring-inset ring-sage-700/35 placeholder:text-ink-soft focus:bg-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sage-700"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
