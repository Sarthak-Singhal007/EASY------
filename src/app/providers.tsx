'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { ConnectionStatus, User } from '../types'

interface AppContextType {
  user: User | null
  setUser: (user: User | null) => void
  connectionStatus: ConnectionStatus
  isOfflineMode: boolean
  toggleOfflineMode: () => void
  isAuthenticated: boolean
  logout: () => void
  redirectToDashboard: (user: User) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isOnline: typeof window !== 'undefined' ? navigator.onLine : true,
    quality: 'good',
    bandwidth: 1000,
    latency: 50,
    lastChecked: new Date()
  })
  const [isOfflineMode, setIsOfflineMode] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  // Function to redirect user to appropriate dashboard
  const redirectToDashboard = (user: User) => {
    const publicPaths = ['/', '/login', '/register', '/demo', '/help']
    const currentPath = pathname
    
    // Only redirect if user is on a public path or wrong dashboard
    if (publicPaths.includes(currentPath) || 
        (user.role === 'educator' && !currentPath.startsWith('/educator')) ||
        (user.role === 'student' && !currentPath.startsWith('/student'))) {
      
      if (user.role === 'educator') {
        router.push('/educator')
      } else if (user.role === 'student') {
        router.push('/student')
      } else {
        router.push('/')
      }
    }
  }

  // Check for existing auth token on mount
  useEffect(() => {
    const checkAuthToken = async () => {
      const token = localStorage.getItem('auth-token')
      if (token) {
        try {
          const response = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
          
          if (response.ok) {
            const data = await response.json()
            if (data.success) {
              setUser(data.user)
              // Auto-redirect to dashboard if user is authenticated
              setTimeout(() => redirectToDashboard(data.user), 100)
            } else {
              localStorage.removeItem('auth-token')
            }
          } else {
            localStorage.removeItem('auth-token')
          }
        } catch (error) {
          console.error('Auth check error:', error)
          localStorage.removeItem('auth-token')
        }
      }
    }

    checkAuthToken()
  }, [])

  // Monitor connection status
  useEffect(() => {
    const updateConnectionStatus = () => {
      setConnectionStatus(prev => ({
        ...prev,
        isOnline: navigator.onLine,
        lastChecked: new Date()
      }))
    }

    const measureConnectionQuality = async () => {
      if (!navigator.onLine) {
        setConnectionStatus(prev => ({
          ...prev,
          quality: 'poor',
          bandwidth: 0
        }))
        return
      }

      try {
        const start = performance.now()
        await fetch('/api/ping', { cache: 'no-cache' })
        const latency = performance.now() - start

        let quality: 'good' | 'fair' | 'poor' = 'good'
        if (latency > 1000) quality = 'poor'
        else if (latency > 500) quality = 'fair'

        setConnectionStatus(prev => ({
          ...prev,
          latency,
          quality,
          lastChecked: new Date()
        }))
      } catch (error) {
        setConnectionStatus(prev => ({
          ...prev,
          quality: 'poor',
          lastChecked: new Date()
        }))
      }
    }

    window.addEventListener('online', updateConnectionStatus)
    window.addEventListener('offline', updateConnectionStatus)

    // Check connection quality every 30 seconds
    const interval = setInterval(measureConnectionQuality, 30000)
    measureConnectionQuality() // Initial check

    return () => {
      window.removeEventListener('online', updateConnectionStatus)
      window.removeEventListener('offline', updateConnectionStatus)
      clearInterval(interval)
    }
  }, [])

  const logout = async () => {
    const token = localStorage.getItem('auth-token')
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      } catch (error) {
        console.error('Logout error:', error)
      }
    }
    
    localStorage.removeItem('auth-token')
    setUser(null)
    router.push('/') // Redirect to home after logout
  }

  const toggleOfflineMode = () => {
    setIsOfflineMode(!isOfflineMode)
  }

  const value = {
    user,
    setUser,
    connectionStatus,
    isOfflineMode,
    toggleOfflineMode,
    isAuthenticated: !!user,
    logout,
    redirectToDashboard
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within a Providers component')
  }
  return context
}