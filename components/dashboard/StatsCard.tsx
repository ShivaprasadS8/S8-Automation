type StatsCardProps = {
    title: string;
    value: string;
    change: string;
  };
  
  export default function StatsCard({
    title,
    value,
    change,
  }: StatsCardProps) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-xl transition hover:scale-[1.02] hover:border-blue-500/40">
  
        <p className="text-gray-400">
          {title}
        </p>
  
        <h2 className="mt-4 text-4xl font-bold">
          {value}
        </h2>
  
        <p className="mt-3 text-green-400">
          {change}
        </p>
  
      </div>
    );
  }