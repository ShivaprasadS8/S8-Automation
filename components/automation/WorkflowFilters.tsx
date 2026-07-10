export default function WorkflowFilters() {
    return (
      <div className="mb-8 flex gap-4">
  
        <input
          placeholder="Search workflow..."
          className="flex-1 rounded-xl bg-[#132238] p-4 outline-none"
        />
  
        <select className="rounded-xl bg-[#132238] px-5">
          <option>All</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
  
      </div>
    );
  }