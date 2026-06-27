"use client";

import { FormEvent, useId, useState } from "react";
import { Logo } from "@/components/brand/Logo";

type FieldErrors = {
  email?: string;
  password?: string;
};

function validateEmail(email: string): string | undefined {
  if (!email.trim()) {
    return "Email address is required.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Please enter a valid email address.";
  }
  return undefined;
}

function validatePassword(password: string): string | undefined {
  if (!password) {
    return "Password is required.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  return undefined;
}

export function LoginForm() {
  const formId = useId();
  const emailId = `${formId}-email`;
  const passwordId = `${formId}-password`;
  const rememberId = `${formId}-remember`;
  const emailErrorId = `${formId}-email-error`;
  const passwordErrorId = `${formId}-password-error`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>(
    { email: false, password: false },
  );

  const handleBlur = (field: "email" | "password") => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (field === "email") {
      setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    } else {
      setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    setTouched({ email: true, password: true });
    setErrors({ email: emailError, password: passwordError });

    if (emailError || passwordError) {
      return;
    }

    setIsLoading(true);

    window.setTimeout(() => {
      setIsLoading(false);
    }, 1800);
  };

  const emailHasError = touched.email && Boolean(errors.email);
  const passwordHasError = touched.password && Boolean(errors.password);

  return (
    <div className="flex w-full flex-1 items-center justify-center px-6 py-8 sm:px-8 sm:py-12 lg:px-12 xl:px-20">
      <div className="relative w-full max-w-md">
        <div
          className="pointer-events-none absolute -inset-px rounded-[1.125rem] bg-gradient-to-b from-white/10 via-white/5 to-transparent opacity-60"
          aria-hidden="true"
        />

        <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/25 backdrop-blur-xl sm:p-10">
          <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-6 lg:hidden">
              <Logo size="md" href={false} />
            </div>

            <p className="text-sm font-medium uppercase tracking-widest text-brand-light">
              Sign in
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Welcome Back
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Access your CRM dashboard and manage leads efficiently.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
            aria-label="Login form"
            aria-busy={isLoading}
          >
            <div>
              <label
                htmlFor={emailId}
                className="mb-2 block text-sm font-medium text-white/90"
              >
                Email Address
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (touched.email) {
                    setErrors((prev) => ({
                      ...prev,
                      email: validateEmail(event.target.value),
                    }));
                  }
                }}
                onBlur={() => handleBlur("email")}
                aria-invalid={emailHasError}
                aria-describedby={emailHasError ? emailErrorId : undefined}
                className={`w-full rounded-xl border bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-white/40 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-navy ${
                  emailHasError
                    ? "border-red-400/60 focus:border-red-400/60 focus:ring-red-400/30"
                    : "border-white/10 hover:border-white/20 focus:border-brand-light/50 focus:ring-brand-accent/40"
                }`}
                placeholder="you@company.com"
              />
              {emailHasError && (
                <p
                  id={emailErrorId}
                  role="alert"
                  className="mt-2 text-sm text-red-400"
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-4">
                <label
                  htmlFor={passwordId}
                  className="block text-sm font-medium text-white/90"
                >
                  Password
                </label>
                <a
                  href="#"
                  className="text-sm font-medium text-brand-light transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light"
                  onClick={(event) => event.preventDefault()}
                >
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (touched.password) {
                      setErrors((prev) => ({
                        ...prev,
                        password: validatePassword(event.target.value),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur("password")}
                  aria-invalid={passwordHasError}
                  aria-describedby={
                    passwordHasError ? passwordErrorId : undefined
                  }
                  className={`w-full rounded-xl border bg-white/[0.06] px-4 py-3 pr-12 text-sm text-white placeholder:text-white/40 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-navy ${
                    passwordHasError
                      ? "border-red-400/60 focus:border-red-400/60 focus:ring-red-400/30"
                      : "border-white/10 hover:border-white/20 focus:border-brand-light/50 focus:ring-brand-accent/40"
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                    </svg>
                  )}
                </button>
              </div>
              {passwordHasError && (
                <p
                  id={passwordErrorId}
                  role="alert"
                  className="mt-2 text-sm text-red-400"
                >
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input
                id={rememberId}
                name="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-white/5 text-brand-accent transition-colors focus:ring-2 focus:ring-brand-accent/40 focus:ring-offset-2 focus:ring-offset-brand-navy"
              />
              <label
                htmlFor={rememberId}
                className="cursor-pointer select-none text-sm text-white/70"
              >
                Remember Me
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-brand-accent px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-accent/25 transition-all duration-200 hover:bg-brand-light hover:shadow-brand-light/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light disabled:cursor-not-allowed disabled:opacity-80 sm:text-base"
            >
              {isLoading ? (
                <>
                  <svg
                    className="h-5 w-5 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                  <svg
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                    />
                  </svg>
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs leading-relaxed text-white/40">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
