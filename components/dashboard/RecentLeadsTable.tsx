export default function RecentLeadsTable() {
    return (
      <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-lg">
  
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-3xl font-bold">
            Recent Leads
          </h2>
  
          <button className="rounded-xl bg-blue-600 px-5 py-3 text-lg font-semibold hover:bg-blue-500">
            View All
          </button>
        </div>
  
        <div className="overflow-x-auto">
  
          <table className="text-left text-lg">
  
            <thead>
              <tr className="border-b border-white/10 text-gray-400">
  
                <th className="pb-5 pr-16 text-xl font-semibold">
                  Name
                </th>
  
                <th className="pb-5 pr-16 text-xl font-semibold">
                  Source
                </th>
  
                <th className="pb-5 pr-16 text-xl font-semibold">
                  Budget
                </th>
  
                <th className="pb-5 text-xl font-semibold">
                  Status
                </th>
  
              </tr>
            </thead>
  
            <tbody>
  
              <tr className="border-b border-white/10 hover:bg-white/5">
  
                <td className="py-6 pr-16 font-medium">
                  Rahul Sharma
                </td>
  
                <td className="pr-16">
                  Instagram
                </td>
  
                <td className="pr-16 font-medium">
                  ₹85L
                </td>
  
                <td>
                  <span className="rounded-full bg-red-500/20 px-4 py-2 text-red-400">
                    Hot 🔥
                  </span>
                </td>
  
              </tr>
  
              <tr className="border-b border-white/10 hover:bg-white/5">
  
                <td className="py-6 pr-16 font-medium">
                  Priya Reddy
                </td>
  
                <td className="pr-16">
                  Facebook Ads
                </td>
  
                <td className="pr-16 font-medium">
                  ₹1.2Cr
                </td>
  
                <td>
                  <span className="rounded-full bg-yellow-500/20 px-4 py-2 text-yellow-400">
                    Warm
                  </span>
                </td>
  
              </tr>
  
              <tr className="hover:bg-white/5">
  
                <td className="py-6 pr-16 font-medium">
                  Arjun Kumar
                </td>
  
                <td className="pr-16">
                  Google Ads
                </td>
  
                <td className="pr-16 font-medium">
                  ₹65L
                </td>
  
                <td>
                  <span className="rounded-full bg-green-500/20 px-4 py-2 text-green-400">
                    New
                  </span>
                </td>
  
              </tr>
  
            </tbody>
  
          </table>
  
        </div>
  
      </div>
    );
  }