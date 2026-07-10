"use client";

interface ConditionBuilderProps {
  field: string;
  operator: string;
  value: string;
  onFieldChange: (value: string) => void;
  onOperatorChange: (value: string) => void;
  onValueChange: (value: string) => void;
}

const fields = [
  "Lead Budget",
  "Lead Source",
  "Property Type",
  "City",
  "Assigned Agent",
  "Deal Value",
  "Customer Status",
];

const operators = [
  "=",
  "≠",
  ">",
  "<",
  ">=",
  "<=",
  "Contains",
  "Starts With",
  "Ends With",
];

export default function ConditionBuilder({
  field,
  operator,
  value,
  onFieldChange,
  onOperatorChange,
  onValueChange,
}: ConditionBuilderProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">

      <h2 className="mb-5 text-xl font-bold">
        📌 Condition
      </h2>

      <div className="grid gap-4">

        <select
          value={field}
          onChange={(e) => onFieldChange(e.target.value)}
          className="rounded-xl bg-[#132238] p-4 text-white outline-none"
        >
          <option value="">Select Field</option>

          {fields.map((item) => (
            <option
              key={item}
              value={item}
            >
              {item}
            </option>
          ))}
        </select>

        <select
          value={operator}
          onChange={(e) => onOperatorChange(e.target.value)}
          className="rounded-xl bg-[#132238] p-4 text-white outline-none"
        >
          <option value="">Select Operator</option>

          {operators.map((item) => (
            <option
              key={item}
              value={item}
            >
              {item}
            </option>
          ))}
        </select>

        <input
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder="Enter Value"
          className="rounded-xl bg-[#132238] p-4 text-white outline-none"
        />

      </div>

      {field && operator && value && (
        <div className="mt-6 rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-4">

          <p className="text-sm text-gray-400">
            Current Condition
          </p>

          <p className="mt-2 text-lg font-semibold text-cyan-400">
            {field} {operator} {value}
          </p>

        </div>
      )}

    </div>
  );
}