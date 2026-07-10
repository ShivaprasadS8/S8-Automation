export default function WorkflowToolbar() {
    return (
      <div className="mb-8 flex flex-wrap gap-4">
  
        <button className="rounded-xl bg-blue-600 px-5 py-3 font-semibold">
          + Trigger
        </button>
  
        <button className="rounded-xl bg-green-600 px-5 py-3 font-semibold">
          + Action
        </button>
  
        <button className="rounded-xl bg-yellow-500 px-5 py-3 font-semibold text-black">
          + Condition
        </button>
  
        <button className="rounded-xl bg-purple-600 px-5 py-3 font-semibold">
          + Delay
        </button>
  
        <button className="rounded-xl bg-red-600 px-5 py-3 font-semibold">
          Clear
        </button>
  
      </div>
    );
  }