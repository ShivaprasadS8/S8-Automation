"use client";

interface Props {
  onCreate?: () => void;
}

export default function AutomationHeader({
  onCreate,
}: Props) {
  return (
    <div className="mb-10 flex items-center justify-between">

      <div>

        <h1 className="text-4xl font-bold">
          ⚡ Automation
        </h1>

        <p className="mt-2 text-gray-400">
          Create intelligent workflows to automate your business.
        </p>

      </div>

      <button
        onClick={onCreate}
        className="rounded-2xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
      >
        + Create Workflow
      </button>

    </div>
  );
}