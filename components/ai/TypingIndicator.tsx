export default function TypingIndicator() {
    return (
      <div className="mb-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-[#132238] p-4 w-fit">
  
        <div className="text-3xl">
          🤖
        </div>
  
        <div>
          <p className="font-semibold">
            S8 AI is thinking...
          </p>
  
          <div className="mt-2 flex gap-2">
            <div className="h-2 w-2 animate-bounce rounded-full bg-blue-400"></div>
            <div className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:0.2s]"></div>
            <div className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:0.4s]"></div>
          </div>
        </div>
  
      </div>
    );
  }