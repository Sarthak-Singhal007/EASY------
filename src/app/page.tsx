'use client'

import { Suspense, useEffect } from 'react'
import dynamic from 'next/dynamic'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Header from '../components/layout/Header'
import Hero from '../components/home/Hero'
import Features from '../components/home/Features'
import ConnectionStatus from '../components/ui/ConnectionStatus'
import LiveNotifications from '../components/ui/LiveNotifications'
import FloatingDemoButton from '../components/ui/FloatingDemoButton'
import ErrorMonitor from '../components/ui/ErrorMonitor'
import Link from 'next/link'
import { useApp } from './providers'

// Lazy load heavy components for better performance
const SessionList = dynamic(() => import('../components/sessions/SessionList'), {
  loading: () => <LoadingSpinner />,
  ssr: false
})

export default function HomePage() {
  const { isAuthenticated, user, redirectToDashboard } = useApp()

  // Auto-redirect authenticated users to their dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      const timer = setTimeout(() => {
        redirectToDashboard(user)
      }, 2000) // Give users 2 seconds to see the home page before redirecting
      
      return () => clearTimeout(timer)
    }
  }, [isAuthenticated, user, redirectToDashboard])

  // Global error handler
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error('Global error caught:', event.error)
      // You could also send this to an error reporting service
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason)
      event.preventDefault()
    }

    window.addEventListener('error', handleError)
    window.addEventListener('unhandledrejection', handleUnhandledRejection)

    return () => {
      window.removeEventListener('error', handleError)
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
    }
  }, [])

  return (
    <main className="min-h-screen">
      <Header />
      <ConnectionStatus />
      <LiveNotifications />
      <ErrorMonitor />
      
      {/* Welcome Message for Authenticated Users */}
      {isAuthenticated && user && (
        <section className="py-6 px-4 bg-green-50 border border-green-200">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-xl font-semibold text-green-900 mb-2">
              Welcome back, {user.name}! 👋
            </h2>
            <p className="text-green-800 mb-4">
              Redirecting you to your {user.role} dashboard in a moment...
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user.role === 'educator' ? (
                <Link href="/educator" className="btn-primary">
                  Go to Educator Dashboard
                </Link>
              ) : (
                <Link href="/student" className="btn-primary">
                  Go to Student Dashboard
                </Link>
              )}
              <Link href="/demo" className="btn-secondary">
                Try AI Demo Studio
              </Link>
            </div>
          </div>
        </section>
      )}
      
      {/* Hero Section - optimized for rural users */}
      <Hero />
      
      {/* Features Section */}
      <Features />
      
      {/* Active Sessions - Only show if authenticated */}
      {isAuthenticated && (
        <section className="py-8 px-4 max-w-7xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Active Sessions
            </h2>
            <p className="text-gray-600 text-responsive">
              Join live classes or access recorded sessions designed for low bandwidth
            </p>
          </div>
          
          <Suspense fallback={<LoadingSpinner />}>
            <SessionList />
          </Suspense>
        </section>
      )}
      
      {/* Call to Action for non-authenticated users */}
      {!isAuthenticated && (
        <section className="py-12 px-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Start Learning?
            </h2>
            <p className="text-xl mb-8 text-primary-100">
              Join thousands of students and educators in rural communities
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors">
                Get Started Free
              </Link>
              <Link href="/login" className="border border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white hover:bg-opacity-10 transition-colors">
                Sign In
              </Link>
            </div>
          </div>
        </section>
      )}
      
      {/* AI Demo Showcase for everyone */}
      <section className="py-12 px-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 text-white">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4 animate-bounce">🚀</div>
            <h2 className="text-4xl font-bold mb-4">
              Experience the Future of Rural Education!
            </h2>
            <p className="text-xl mb-8 text-blue-100">
              Try our AI-powered Interactive Learning Studio - designed specifically for low-bandwidth environments
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white bg-opacity-20 backdrop-blur-lg rounded-lg p-6">
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="text-lg font-bold mb-2">Smart AI Assistant</h3>
              <p className="text-sm text-blue-100">Real-time analysis and personalized learning suggestions</p>
            </div>
            <div className="bg-white bg-opacity-20 backdrop-blur-lg rounded-lg p-6">
              <div className="text-3xl mb-3">👥</div>
              <h3 className="text-lg font-bold mb-2">Live Collaboration</h3>
              <p className="text-sm text-blue-100">Multiple users drawing and learning together</p>
            </div>
            <div className="bg-white bg-opacity-20 backdrop-blur-lg rounded-lg p-6">
              <div className="text-3xl mb-3">📱</div>
              <h3 className="text-lg font-bold mb-2">Offline Ready</h3>
              <p className="text-sm text-blue-100">Works perfectly in areas with limited connectivity</p>
            </div>
          </div>
          
          <Link 
            href="/demo" 
            className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 px-8 py-4 rounded-lg font-bold text-lg hover:from-yellow-300 hover:to-orange-400 transition-all transform hover:scale-105 shadow-lg"
          >
            ✨ Try AI Demo Studio Now! ✨
          </Link>
          
          <p className="mt-4 text-sm text-blue-200">
            {isAuthenticated ? 'Click to experience the magic!' : 'No signup required - try it instantly!'}
          </p>
        </div>
      </section>
      
      {/* Quick Access Panel for Rural Users */}
      {isAuthenticated && (
        <section className="py-8 px-4 bg-white">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Quick Access
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <QuickAccessCard
                title="🚀 AI Demo Studio"
                icon="🤖"
                description="Experience next-gen learning"
                href="/demo"
                highlight={true}
              />
              <QuickAccessCard
                title="Download Materials"
                icon="📚"
                description="Access offline content"
                href="/downloads"
              />
              <QuickAccessCard
                title="Audio Classes"
                icon="🎧"
                description="Low bandwidth sessions"
                href="/audio-sessions"
              />
              <QuickAccessCard
                title="Discussion Board"
                icon="💬"
                description="Ask questions offline"
                href="/discussions"
              />
              <QuickAccessCard
                title="Help Guide"
                icon="❓"
                description="Get started quickly"
                href="/help"
              />
            </div>
          </div>
        </section>
      )}
      
      <FloatingDemoButton />
    </main>
  )
}

interface QuickAccessCardProps {
  title: string
  icon: string
  description: string
  href: string
  highlight?: boolean
}

function QuickAccessCard({ title, icon, description, href, highlight = false }: QuickAccessCardProps) {
  const handleClick = (e: React.MouseEvent) => {
    try {
      // For demo purposes, handle navigation gracefully
      if (href.includes('/demo')) {
        // Demo link is valid
        return
      }
      if (href.includes('/downloads') || href.includes('/audio-sessions') || href.includes('/help')) {
        e.preventDefault()
        alert('🚀 This feature is coming soon! Try our AI Demo Studio for now.')
        window.location.href = '/demo'
      }
    } catch (error) {
      console.error('Navigation error:', error)
      e.preventDefault()
    }
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className={`card hover:shadow-md transition-all duration-200 text-center group ${
        highlight 
          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transform hover:scale-105' 
          : ''
      }`}
    >
      <div className={`text-3xl mb-2 group-hover:scale-110 transition-transform duration-200 ${
        highlight ? 'animate-pulse' : ''
      }`}>
        {icon}
      </div>
      <h4 className={`font-medium text-sm mb-1 ${
        highlight ? 'text-white font-bold' : 'text-gray-900'
      }`}>{title}</h4>
      <p className={`text-xs ${
        highlight ? 'text-blue-100' : 'text-gray-600'
      }`}>{description}</p>
      {highlight && (
        <div className="mt-2 text-xs bg-white bg-opacity-20 rounded-full px-3 py-1">
          ✨ NEW!
        </div>
      )}
    </a>
  )
}