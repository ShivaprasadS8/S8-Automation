const stats = [
    {
      title: "Conversations",
      value: "24",
      icon: "💬",
    },
    {
      title: "Messages",
      value: "182",
      icon: "📨",
    },
    {
      title: "AI Tasks",
      value: "63",
      icon: "🤖",
    },
    {
      title: "Time Saved",
      value: "18 hrs",
      icon: "⏱️",
    },
  ];
  
  export default function AIStats() {
    return (
      <div className="mb-8">
  
        <h2 className="mb-5 text-2xl font-bold">
          AI Dashboard
        </h2>
  
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
  
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <div className="mb-4 text-4xl">
                {stat.icon}
              </div>
  
              <h3 className="text-3xl font-bold">
                {stat.value}
              </h3>
  
              <p className="mt-2 text-gray-400">
                {stat.title}
              </p>
            </div>
          ))}
  
        </div>
  
      </div>
    );
  }