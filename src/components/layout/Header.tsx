'use client'

import { useState } from 'react'
import { useApp } from '../../app/providers'
import Link from 'next/link'

export default function Header() {
  const { user, connectionStatus } = useApp()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">🎓</span>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-gray-900">EASYकक्षा</h1>
                <p className="text-xs text-gray-500 -mt-1">Virtual Learning</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <NavLink href="/demo" text="🚀 AI Demo" highlight={true} />
            <NavLink href="/sessions" text="Sessions" />
            <NavLink href="/classes" text="Classes" />
            <NavLink href="/downloads" text="Downloads" />
            <NavLink href="/discussions" text="Discussions" />
            {user?.role === 'educator' && (
              <NavLink href="/educator" text="Teaching" />
            )}
            {user?.role === 'student' && (
              <NavLink href="/student" text="Dashboard" />
            )}
            <NavLink href="/help" text="Help" />
          </nav>

          {/* User Menu and Mobile Toggle */}
          <div className="flex items-center space-x-3">
            {/* Connection Quality Indicator */}
            <div className="hidden sm:flex items-center space-x-2 text-xs">
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus.quality === 'good' ? 'bg-green-500' :
                connectionStatus.quality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'
              }`} />
              <span className="text-gray-600 capitalize">{connectionStatus.quality}</span>
            </div>

            {/* User Avatar or Login */}
            {user ? (
              <UserMenu user={user} />
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/login" className="btn-secondary text-sm">
                  Login
                </Link>
                <Link href="/register" className="btn-primary text-sm">
                  Join
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t bg-white py-4">
            <nav className="space-y-2">
              <MobileNavLink href="/demo" text="🚀 AI Demo Studio" highlight={true} />
              <MobileNavLink href="/sessions" text="Sessions" />
              <MobileNavLink href="/classes" text="Classes" />
              <MobileNavLink href="/downloads" text="Downloads" />
              <MobileNavLink href="/discussions" text="Discussions" />
              {user?.role === 'educator' && (
                <MobileNavLink href="/educator" text="Teaching Dashboard" />
              )}
              {user?.role === 'student' && (
                <MobileNavLink href="/student" text="Student Dashboard" />
              )}
              <MobileNavLink href="/help" text="Help & Support" />
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

function NavLink({ href, text, highlight = false }: { href: string; text: string; highlight?: boolean }) {
  return (
    <Link 
      href={href}
      className={`font-medium text-sm transition-all ${
        highlight 
          ? 'text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 animate-pulse font-bold' 
          : 'text-gray-700 hover:text-primary-600'
      }`}
    >
      {text}
    </Link>
  )
}

function MobileNavLink({ href, text, highlight = false }: { href: string; text: string; highlight?: boolean }) {
  return (
    <Link 
      href={href}
      className={`block py-2 font-medium transition-all ${
        highlight 
          ? 'text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600 border-l-2 border-purple-500 pl-4 font-bold' 
          : 'text-gray-700 hover:text-primary-600 border-l-2 border-transparent hover:border-primary-600 pl-4'
      }`}
    >
      {text}
    </Link>
  )
}

function UserMenu({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false)
  const { logout } = useApp()

  const handleLogout = async () => {
    await logout()
    setIsOpen(false)
    // Redirect will be handled by the providers
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100"
      >
        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
          <span className="text-primary-600 font-medium text-sm">
            {user.name?.charAt(0).toUpperCase()}
          </span>
        </div>
        <span className="hidden sm:block text-sm text-gray-700">{user.name}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2 z-50">
          <Link href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
            Profile
          </Link>
          <Link href="/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
            Settings
          </Link>
          <hr className="my-2" />
          <button 
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  )
}