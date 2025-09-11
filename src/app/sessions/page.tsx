'use client'

import { Suspense } from 'react'
import Header from '../../components/layout/Header'
import ConnectionStatus from '../../components/ui/ConnectionStatus'
import SessionList from '../../components/sessions/SessionList'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Link from 'next/link'
import { useApp } from '../providers'

export default function SessionsPage() {
  const { user, isAuthenticated } = useApp()

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <ConnectionStatus />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="text-6xl mb-4">🎓</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Join Live Learning Sessions
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Sign in to access live and recorded educational sessions designed for rural communities
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login" className="btn-primary text-lg px-8 py-3">
                Sign In
              </Link>
              <Link href="/register" className="btn-secondary text-lg px-8 py-3">
                Create Account
              </Link>
            </div>
            
            <div className="mt-8">
              <Link href="/demo" className="text-primary-600 hover:text-primary-500 underline">
                Or try our AI Demo Studio without an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ConnectionStatus />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Learning Sessions</h1>
              <p className="text-gray-600 mt-1">
                Join live classes or access recorded content optimized for your connection
              </p>
            </div>
            
            {user?.role === 'educator' && (
              <div className="mt-4 sm:mt-0">
                <Link href="/educator/sessions/create" className="btn-primary">
                  + Create Session
                </Link>
              </div>
            )}
          </div>
          
          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <QuickActionCard
              title="Live Now"
              description="Join ongoing sessions"
              icon="🔴"
              href="/sessions?filter=live"
            />
            <QuickActionCard
              title="Recorded"
              description="Access past sessions"
              icon="📼"
              href="/sessions?filter=recorded"
            />
            <QuickActionCard
              title="Audio Only"
              description="Low bandwidth classes"
              icon="🎧"
              href="/sessions?filter=audio"
            />
          </div>
        </div>

        {/* Session List */}
        <Suspense fallback={<LoadingSpinner className="py-12" />}>
          <SessionList />
        </Suspense>

        {/* Help Section for Rural Users */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            📡 Session Tips for Rural Connectivity
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Before Joining:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Test your connection quality</li>
                <li>• Close other apps using internet</li>
                <li>• Choose a stable location with good signal</li>
                <li>• Have a backup power source ready</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-2">During Sessions:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Switch to audio-only if video lags</li>
                <li>• Use chat for questions to save bandwidth</li>
                <li>• Download materials for offline review</li>
                <li>• Mute when not speaking</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface QuickActionCardProps {
  title: string
  description: string
  icon: string
  href: string
}

function QuickActionCard({ title, description, icon, href }: QuickActionCardProps) {
  return (
    <Link href={href} className="group">
      <div className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow group-hover:border-primary-300">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">{icon}</div>
          <div>
            <h3 className="font-medium text-gray-900 group-hover:text-primary-600">
              {title}
            </h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>
      </div>
    </Link>
  )
}