'use client'

import { useApp } from '../../app/providers'
import { useEffect, useState } from 'react'

export default function ConnectionStatus() {
  const { connectionStatus, isOfflineMode, toggleOfflineMode } = useApp()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Show connection status for 3 seconds when status changes
    setIsVisible(true)
    const timer = setTimeout(() => setIsVisible(false), 3000)
    return () => clearTimeout(timer)
  }, [connectionStatus.quality, connectionStatus.isOnline])

  const getStatusColor = () => {
    if (isOfflineMode) return 'bg-blue-500'
    if (!connectionStatus.isOnline) return 'bg-red-500'
    
    switch (connectionStatus.quality) {
      case 'good': return 'bg-green-500'
      case 'fair': return 'bg-yellow-500'
      case 'poor': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusText = () => {
    if (isOfflineMode) return 'Offline Mode'
    if (!connectionStatus.isOnline) return 'No Connection'
    
    switch (connectionStatus.quality) {
      case 'good': return 'Good Connection'
      case 'fair': return 'Fair Connection'
      case 'poor': return 'Poor Connection'
      default: return 'Checking...'
    }
  }

  return (
    <>
      {/* Fixed connection indicator */}
      <div className="fixed top-4 right-4 z-50 flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
        {isVisible && (
          <span className="text-xs bg-white px-2 py-1 rounded shadow-md border">
            {getStatusText()}
          </span>
        )}
      </div>

      {/* Offline mode toggle for poor connections */}
      {connectionStatus.quality === 'poor' && (
        <div className="fixed bottom-4 right-4 z-50">
          <button
            onClick={toggleOfflineMode}
            className={`px-3 py-2 rounded-lg text-sm font-medium shadow-lg transition-colors ${
              isOfflineMode
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-white text-gray-700 hover:bg-gray-100 border'
            }`}
          >
            {isOfflineMode ? 'Exit Offline' : 'Go Offline'}
          </button>
        </div>
      )}

      {/* Connection quality info bar */}
      {connectionStatus.quality === 'poor' && !isOfflineMode && (
        <div className="fixed top-0 left-0 right-0 z-40 bg-yellow-50 border-b border-yellow-200 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
            <span className="text-yellow-800">
              📶 Slow connection detected. Consider switching to audio-only mode or going offline.
            </span>
            <button
              onClick={toggleOfflineMode}
              className="text-yellow-800 hover:text-yellow-900 font-medium"
            >
              Go Offline
            </button>
          </div>
        </div>
      )}
    </>
  )
}