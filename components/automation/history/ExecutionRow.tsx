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
    return (
      <tr className="border-b border-white/10">
  
        <td className="p-4">{workflow}</td>
  
        <td className="p-4">
          <span
            className={`rounded-full px-3 py-1 text-sm ${
              status === "Success"
                ? "bg-green-500/20 text-green-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {status}
          </span>
        </td>
  
        <td className="p-4 text-gray-400">
          {time}
        </td>
  
      </tr>
    );
  }