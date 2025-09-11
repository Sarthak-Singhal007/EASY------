'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '../app/providers'
import LoadingSpinner from './ui/LoadingSpinner'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: ('student' | 'educator' | 'admin')[]
  requireAuth?: boolean
}

export default function ProtectedRoute({ 
  children, 
  allowedRoles = [], 
  requireAuth = true 
}: ProtectedRouteProps) {
  const { user, isAuthenticated } = useApp()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Give some time for auth check to complete
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isLoading) {
      // If authentication is required but user is not authenticated
      if (requireAuth && !isAuthenticated) {
        router.push('/login')
        return
      }

      // If user is authenticated but doesn&apos;t have the required role
      if (isAuthenticated && user && allowedRoles.length > 0) {
        if (!allowedRoles.includes(user.role)) {
          // Redirect to appropriate dashboard based on user role
          if (user.role === 'educator') {
            router.push('/educator')
          } else if (user.role === 'student') {
            router.push('/student')
          } else {
            router.push('/')
          }
          return
        }
      }
    }
  }, [isAuthenticated, user, requireAuth, allowedRoles, router, isLoading])

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mb-4" />
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // If auth is required but user is not authenticated, don&apos;t render anything
  // (router.push will handle redirection)
  if (requireAuth && !isAuthenticated) {
    return null
  }

  // If user doesn&apos;t have required role, don&apos;t render anything
  // (router.push will handle redirection)
  if (isAuthenticated && user && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-6">
            You don&apos;t have permission to access this page. Redirecting you to your dashboard...
          </p>
          <LoadingSpinner size="sm" />
        </div>
      </div>
    )
  }

  // Render the protected content
  return <>{children}</>
}