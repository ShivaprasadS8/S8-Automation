export default function PipelineBoard() {
  return (
    <div className="mt-10">

      <h2 className="mb-6 text-2xl font-bold text-white">
        Sales Pipeline
      </h2>

      <div className="grid gap-5 md:grid-cols-5">

        <div className="rounded-3xl bg-[#0d1b2a] p-5">
          <h3 className="mb-4 font-bold text-blue-400">
            New Leads
          </h3>

          <div className="space-y-3">
            <div className="rounded-xl bg-white/5 p-3">
              Rahul Sharma
            </div>

            <div className="rounded-xl bg-white/5 p-3">
              Priya Reddy
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-[#0d1b2a] p-5">
          <h3 className="mb-4 font-bold text-yellow-400">
            Contacted
          </h3>

          <div className="rounded-xl bg-white/5 p-3">
            Arjun Kumar
          </div>
        </div>

        <div className="rounded-3xl bg-[#0d1b2a] p-5">
          <h3 className="mb-4 font-bold text-purple-400">
            Site Visit
          </h3>

          <div className="rounded-xl bg-white/5 p-3">
            Vikram Singh
          </div>
        </div>

        <div className="rounded-3xl bg-[#0d1b2a] p-5">
          <h3 className="mb-4 font-bold text-orange-400">
            Negotiation
          </h3>

          <div className="rounded-xl bg-white/5 p-3">
            Sneha Patel
          </div>
        </div>

        <div className="rounded-3xl bg-[#0d1b2a] p-5">
          <h3 className="mb-4 font-bold text-green-400">
            Booked
          </h3>

          <div className="rounded-xl bg-white/5 p-3">
            Kiran Rao
          </div>
        </div>

      </div>

    </div>
  );
}