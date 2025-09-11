export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center p-8">
        <div className="relative">
          {/* Animated logo */}
          <div className="w-16 h-16 bg-primary-600 rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white font-bold text-2xl">🎓</span>
          </div>
          
          {/* Loading rings */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
            <div className="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2 mt-8">
          Loading EASYकक्षा...
        </h2>
        <p className="text-gray-600 mb-4">
          Preparing your virtual classroom experience
        </p>
        
        {/* Loading progress indicators */}
        <div className="space-y-2">
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce"></div>
            <span>Optimizing for your connection...</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce animation-delay-200"></div>
            <span>Loading AI features...</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce animation-delay-400"></div>
            <span>Preparing collaborative tools...</span>
          </div>
        </div>
        
        <div className="mt-8 p-4 bg-blue-50 rounded-lg max-w-sm mx-auto">
          <p className="text-xs text-blue-800">
            💡 <strong>Did you know?</strong> EASYकक्षा works great even on slow connections!
          </p>
        </div>
      </div>
    </div>
  )
}