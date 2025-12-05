export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-white">
      <div className="text-center">
        {/* Simple spinner with gold color */}
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-amber-500 mb-4"></div>
        
        {/* Loading text */}
        <p className="text-lg font-medium text-emerald-800">
          Loading...
        </p>
        
        {/* Subtle dots */}
        <div className="flex justify-center mt-2 space-x-1">
          <div className="w-1 h-1 bg-emerald-600 rounded-full animate-ping" style={{ animationDelay: '0s' }}></div>
          <div className="w-1 h-1 bg-emerald-600 rounded-full animate-ping" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-1 h-1 bg-emerald-600 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
}