interface Props {
  title: string;
  description: string;
  installed: boolean;
  onUse: () => void;
}

export default function TemplateCard({
  title,
  description,
  installed,
  onUse,
}: Props) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">

      <h2 className="mb-4 text-2xl font-bold">
        {title}
      </h2>

      <p className="mb-6 text-gray-400">
        {description}
      </p>

      <button
        onClick={onUse}
        disabled={installed}
        className={`rounded-xl px-5 py-3 font-semibold transition ${
          installed
            ? "bg-green-600 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-500"
        }`}
      >
        {installed ? "✅ Installed" : "Use Template"}
      </button>

    </div>
  );
}