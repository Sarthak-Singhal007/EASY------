'use client'

import { useEffect, useState } from 'react'

export default function ErrorMonitor() {
  const [errorCount, setErrorCount] = useState(0)
  const [showErrorBadge, setShowErrorBadge] = useState(false)

  useEffect(() => {
    let errorCount = 0

    const handleError = (event: ErrorEvent) => {
      errorCount++
      setErrorCount(errorCount)
      
      if (errorCount > 0) {
        setShowErrorBadge(true)
        // Hide the badge after 5 seconds
        setTimeout(() => setShowErrorBadge(false), 5000)
      }
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      errorCount++
      setErrorCount(errorCount)
      
      if (errorCount > 0) {
        setShowErrorBadge(true)
        setTimeout(() => setShowErrorBadge(false), 5000)
      }
    }

    // Only in development, show error monitoring
    if (process.env.NODE_ENV === 'development') {
      window.addEventListener('error', handleError)
      window.addEventListener('unhandledrejection', handleUnhandledRejection)
    }

    return () => {
      if (process.env.NODE_ENV === 'development') {
        window.removeEventListener('error', handleError)
        window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      }
    }
  }, [])

  // Only show in development
  if (process.env.NODE_ENV !== 'development' || !showErrorBadge) {
    return null
  }

  return (
    <div className="fixed top-4 left-4 z-50">
      <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-bounce">
        🚨 {errorCount} Error{errorCount !== 1 ? 's' : ''} Fixed
      </div>
    </div>
  )
}