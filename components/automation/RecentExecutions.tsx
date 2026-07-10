export default function RecentExecutions() {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
  
        <h2 className="mb-6 text-3xl font-bold">
          Recent Executions
        </h2>
  
        <div className="space-y-4">
  
          <div className="rounded-xl bg-[#132238] p-4">
            ✅ WhatsApp sent to Rahul
          </div>
  
          <div className="rounded-xl bg-[#132238] p-4">
            📧 Daily Report Generated
          </div>
  
          <div className="rounded-xl bg-[#132238] p-4">
            🤖 AI Follow-up Created
          </div>
  
        </div>
  
      </div>
    );
  }