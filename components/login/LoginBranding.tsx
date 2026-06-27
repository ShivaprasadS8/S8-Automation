import { Logo } from "@/components/brand/Logo";

const trustPoints = [
  "Enterprise-grade security",
  "Real-time lead tracking",
  "Built for real estate teams",
] as const;

function DashboardPreview() {
  return (
    <div
      className="pointer-events-none relative mt-12 hidden lg:block"
      aria-hidden="true"
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-2xl shadow-black/30 backdrop-blur-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-2 w-24 rounded-full bg-white/20" />
            <div className="h-2 w-16 rounded-full bg-white/10" />
          </div>
          <div className="flex gap-1.5">
            <div className="h-2 w-2 rounded-full bg-red-400/40" />
            <div className="h-2 w-2 rounded-full bg-amber-400/40" />
            <div className="h-2 w-2 rounded-full bg-emerald-400/40" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Active Leads", value: "248", trend: "+12%" },
            { label: "Pipeline", value: "$4.2M", trend: "+8%" },
            { label: "Close Rate", value: "34%", trend: "+3%" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/5 bg-white/[0.04] p-3"
            >
              <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
                {stat.label}
              </p>
              <p className="mt-1 text-lg font-semibold text-white/90">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-emerald-400/80">
                {stat.trend}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2">
          {[85, 62, 48, 71].map((width, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-7 w-7 shrink-0 rounded-lg bg-brand-accent/20" />
              <div className="flex-1 space-y-1.5">
                <div
                  className="h-2 rounded-full bg-white/15"
                  style={{ width: `${width}%` }}
                />
                <div className="h-1.5 w-1/3 rounded-full bg-white/8" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute -inset-4 -z-10 rounded-3xl bg-brand-accent/10 blur-3xl" />
    </div>
  );
}

export function LoginBranding() {
  return (
    <div className="relative flex min-h-[40vh] flex-col justify-between px-6 py-10 sm:px-8 sm:py-12 lg:min-h-screen lg:px-12 lg:py-16 xl:px-20">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(37,99,235,0.18)_0%,_transparent_55%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(96,165,250,0.08)_0%,_transparent_50%)]"
        aria-hidden="true"
      />

      <div className="relative">
        <Logo size="lg" />
      </div>

      <div className="relative my-10 lg:my-0 lg:max-w-lg">
        <p className="text-sm font-medium uppercase tracking-widest text-brand-light">
          Real Estate CRM
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Welcome Back
        </h1>
        <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
          Access your CRM dashboard and manage leads efficiently.
        </p>

        <ul className="mt-10 space-y-4">
          {trustPoints.map((point) => (
            <li
              key={point}
              className="flex items-center gap-3 text-sm text-white/60"
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-accent/20 text-brand-light"
                aria-hidden="true"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m4.5 12.75 6 6 9-13.5"
                  />
                </svg>
              </span>
              {point}
            </li>
          ))}
        </ul>

        <DashboardPreview />
      </div>

      <div className="relative hidden text-sm text-white/40 lg:block">
        <p>
          &copy; {new Date().getFullYear()} S8 Automation. All rights reserved.
        </p>
      </div>
    </div>
  );
}
