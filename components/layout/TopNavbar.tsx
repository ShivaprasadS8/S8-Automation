export default function TopNavbar() {
    return (
      <header className="mb-8 flex items-center justify-between">
  
        <div>
          <h1 className="text-4xl font-bold">
            Dashboard Overview
          </h1>
  
          <p className="mt-2 text-gray-400">
            Monitor your business performance
          </p>
        </div>
  
        <div className="flex items-center gap-5">
  
          <input
            type="text"
            placeholder="Search..."
            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 outline-none"
          />
  
          <button className="rounded-2xl bg-white/5 p-4 hover:bg-white/10">
            🔔
          </button>
  
          <button className="rounded-2xl bg-white/5 p-4 hover:bg-white/10">
            ⚙️
          </button>
  
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
  
            <div className="h-12 w-12 rounded-full bg-blue-600"></div>
  
            <div>
              <p className="font-semibold">
                Admin
              </p>
  
              <p className="text-sm text-gray-400">
                S8 Automation
              </p>
            </div>
  
          </div>
  
        </div>
  
      </header>
    );
  }