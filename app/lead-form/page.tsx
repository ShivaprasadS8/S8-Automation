"use client";

import { useRef, useState } from "react";
import {
  Turnstile,
  type TurnstileInstance,
} from "@marsidev/react-turnstile";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const projects = [
  "Luxury Villa",
  "Premium Apartment",
  "Farm House",
  "Commercial Property",
];

export default function LeadFormPage() {
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);
  const submissionIdRef = useRef<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    project: "",
  });

  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function updateField(
    field: keyof typeof formData,
    value: string
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
    submissionIdRef.current = null;
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!siteKey || !token || loading) {
      setError("Please complete the security verification.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    const submissionId =
      submissionIdRef.current ?? crypto.randomUUID();
    submissionIdRef.current = submissionId;

    try {
      const response = await fetch("/api/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          submissionId,
          turnstileToken: token,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(
          result.message || "Unable to submit your enquiry. Please try again."
        );
      }

      submissionIdRef.current = null;
      setSuccess(true);
      setFormData({
        name: "",
        phone: "",
        project: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setToken("");
      turnstileRef.current?.reset();
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b12] px-5 py-16 text-white">
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-amber-500/10 blur-[120px]" />

      <section className="relative w-full max-w-xl">
        <div className="mb-8 text-center">
          <div className="mb-5 inline-flex items-center rounded-full border border-amber-400/20 bg-amber-400/5 px-4 py-2 text-xs font-semibold tracking-[0.25em] text-amber-300">
            S8 AUTOMATION
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Let&apos;s find your
            <span className="block bg-gradient-to-r from-amber-200 via-amber-400 to-blue-300 bg-clip-text text-transparent">
              perfect property.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-400">
            Share your requirements. Our team will connect with you
            to understand what you are looking for.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-9">
          {success ? (
            <div className="py-10 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-2xl text-emerald-300">
                ✓
              </div>
              <h2 className="text-2xl font-semibold">
                Enquiry received
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Thank you for contacting S8. Your enquiry has been submitted.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="mt-7 rounded-xl border border-white/15 px-5 py-3 text-sm text-white transition hover:border-amber-300/50 hover:bg-white/5"
              >
                Submit another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-200">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-white/10 bg-[#101622] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10"
                />
              </div>

              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-200">
                  Phone number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={20}
                  value={formData.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="Enter your phone number"
                  className="w-full rounded-xl border border-white/10 bg-[#101622] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10"
                />
              </div>

              <div>
                <label htmlFor="project" className="mb-2 block text-sm font-medium text-slate-200">
                  Property interest
                </label>
                <select
                  id="project"
                  name="project"
                  required
                  value={formData.project}
                  onChange={(event) => updateField("project", event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#101622] px-4 py-3.5 text-sm text-white outline-none transition focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10"
                >
                  <option value="" disabled>
                    Select your interest
                  </option>
                  {projects.map((project) => (
                    <option key={project} value={project}>
                      {project}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#101622] p-4">
                <p className="mb-3 text-xs font-medium text-slate-400">
                  SECURITY VERIFICATION
                </p>

                {siteKey ? (
                  <Turnstile
                    ref={turnstileRef}
                    siteKey={siteKey}
                    options={{
                      action: "lead_form",
                      theme: "dark",
                      refreshExpired: "auto",
                    }}
                    onSuccess={(newToken) => {
                      setToken(newToken);
                      setError("");
                    }}
                    onExpire={() => setToken("")}
                    onError={() => {
                      setToken("");
                      setError("Security verification failed. Please try again.");
                    }}
                  />
                ) : (
                  <p className="text-sm text-red-300">
                    Security verification is not configured.
                  </p>
                )}
              </div>

              {error && (
                <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !token || !siteKey}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-amber-300 to-amber-500 px-5 py-4 text-sm font-bold text-[#111318] shadow-lg shadow-amber-500/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-amber-400/20 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                {loading ? "Submitting enquiry..." : "Submit enquiry"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>

              <p className="text-center text-xs leading-5 text-slate-500">
                Your information is submitted securely for enquiry handling.
              </p>
            </form>
          )}
        </div>

        <p className="mt-7 text-center text-xs tracking-wide text-slate-600">
          © {new Date().getFullYear()} S8 AUTOMATION. All rights reserved.
        </p>
      </section>
    </main>
  );
}
