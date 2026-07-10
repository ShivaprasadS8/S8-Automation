import ExecutionRow from "./ExecutionRow";

export default function ExecutionTable() {
  const rows = [
    {
      workflow: "New Lead → WhatsApp",
      status: "Success",
      time: "2 min ago",
    },
    {
      workflow: "Deal Closed",
      status: "Success",
      time: "10 min ago",
    },
    {
      workflow: "Daily Report",
      status: "Success",
      time: "1 hour ago",
    },
    {
      workflow: "AI Follow-up",
      status: "Failed",
      time: "2 hours ago",
    },
  ];

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">

      <h2 className="mb-6 text-2xl font-bold">
        Execution History
      </h2>

      <table className="w-full">

        <thead>

          <tr className="border-b border-white/10 text-left">

            <th className="p-4">Workflow</th>

            <th className="p-4">Status</th>
            
            <th className="p-4">Executed</th>

          </tr>

        </thead>

        <tbody>

          {rows.map((row) => (
            <ExecutionRow
              key={`${row.workflow}-${row.time}`}
              workflow={row.workflow}
              status={row.status}
              time={row.time}
            />
          ))}

        </tbody>

      </table>

    </div>
  );
}