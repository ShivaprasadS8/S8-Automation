interface WorkflowNodeProps {
    title: string;
    type: "trigger" | "action" | "condition";
  }
  
  export default function WorkflowNode({
    title,
    type,
  }: WorkflowNodeProps) {
    const colors = {
      trigger: "border-green-500 bg-green-500/10",
      action: "border-blue-500 bg-blue-500/10",
      condition: "border-yellow-500 bg-yellow-500/10",
    };
  
    return (
      <div
        className={`rounded-2xl border-2 p-5 ${colors[type]} shadow-lg`}
      >
        <p className="mb-2 text-xs uppercase tracking-widest text-gray-400">
          {type}
        </p>
  
        <h3 className="text-lg font-bold">
          {title}
        </h3>
      </div>
    );
  }