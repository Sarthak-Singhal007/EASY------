'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function FloatingDemoButton() {
  const [isVisible, setIsVisible] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    try {
      // Show the button after a delay
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, 3000)

      return () => clearTimeout(timer)
    } catch (error) {
      console.error('Error setting up floating button:', error)
      // Show button immediately if there's an error
      setIsVisible(true)
    }
  }, [])

  if (!isVisible) return null

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Link 
        href="/demo"
        className="group relative block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Pulsing rings */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 opacity-30 animate-ping"></div>
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 opacity-20 animate-ping animation-delay-200"></div>
        
        {/* Main button */}
        <div className={`relative w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg transition-all duration-300 flex items-center justify-center ${
          isHovered ? 'scale-110 shadow-xl' : 'scale-100'
        }`}>
          <div className="text-2xl animate-bounce">🚀</div>
        </div>
        
        {/* Tooltip */}
        <div className={`absolute bottom-full right-0 mb-3 transition-all duration-300 ${
          isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}>
          <div className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shadow-lg">
            Try AI Demo Studio! ✨
            <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
          </div>
        </div>
        
        {/* Badge */}
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
          <span className="text-xs font-bold text-gray-900">NEW</span>
        </div>
      </Link>
    </div>
  )
}