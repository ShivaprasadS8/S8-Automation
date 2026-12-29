interface ExecutionRowProps {
  workflow: string;
  status: string;
  time: string;
}

export default function ExecutionRow({
  workflow,
  status,
  time,
}: ExecutionRowProps) {
  const normalized = status.toLowerCase();

  const statusStyle =
    normalized === "success"
      ? "bg-green-500/20 text-green-400"
      : normalized === "skipped"
      ? "bg-yellow-500/20 text-yellow-400"
      : normalized === "pending"
      ? "bg-cyan-500/20 text-cyan-400"
      : "bg-red-500/20 text-red-400";

  return (
    <tr className="border-b border-white/10 last:border-0">
      <td className="p-4 font-medium text-white">{workflow}</td>
      <td className="p-4">
        <span className={`rounded-full px-3 py-1 text-sm ${statusStyle}`}>
          {status}
        </span>
      </td>
      <td className="p-4 text-gray-400">{time}</td>
    </tr>
  );
}
