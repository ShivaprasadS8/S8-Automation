
"use client";

interface Props {
  onNewChat: () => void;
  onHistory: () => void;
}

export default function AIHeader({ onNewChat, onHistory }: Props) {
  return (
    <header className="mb-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-r from-[#111e35] via-[#101b32] to-[#17172f] shadow-xl">
      <div className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 shadow-inner">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-8 w-8 text-blue-400"
            >
              <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42" />
              <circle cx="12" cy="12" r="5" />
              <path d="M10 12h4m-2-2v4" />
            </svg>
          </div>

          <div>
            <div className="mb-1 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                S8 Intelligence
              </h1>
              <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                AI Assistant
              </span>
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-slate-400">
              Your intelligent workspace for business insights,
              CRM assistance and automation.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onHistory}
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
          >
            <span className="mr-2">◷</span>
            History
          </button>

          <button
            onClick={onNewChat}
            className="rounded-xl border border-blue-400/20 bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 active:scale-[0.98]"
          >
            <span className="mr-2">＋</span>
            New conversation
          </button>
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" />
    </header>
  );
}
