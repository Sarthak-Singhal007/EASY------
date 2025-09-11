'use client'

import Link from 'next/link'
import { useApp } from '../../app/providers'

export default function Hero() {
  const { connectionStatus } = useApp()

  return (
    <section className="bg-gradient-to-br from-primary-50 to-earth-50 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Main Heading */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Quality Education for
            <span className="text-primary-600 block">Rural Communities</span>
          </h1>
          
          {/* Subheading */}
          <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Connect with expert educators through our low-bandwidth virtual classroom 
            designed specifically for rural diploma colleges. Learn without limits.
          </p>

          {/* Connection-aware CTA */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {connectionStatus.quality === 'poor' ? (
              <>
                <Link href="/downloads" className="btn-primary text-lg px-8 py-3">
                  📱 Download Content
                </Link>
                <Link href="/audio-sessions" className="btn-secondary text-lg px-8 py-3">
                  🎧 Audio Classes
                </Link>
              </>
            ) : (
              <>
                <Link href="/sessions" className="btn-primary text-lg px-8 py-3">
                  🎓 Join Live Session
                </Link>
                <Link href="/register" className="btn-secondary text-lg px-8 py-3">
                  📝 Get Started
                </Link>
              </>
            )}
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500 mb-4">Trusted by rural colleges across the region</p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">500+</div>
                <div className="text-xs text-gray-600">Students</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">50+</div>
                <div className="text-xs text-gray-600">Educators</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">25+</div>
                <div className="text-xs text-gray-600">Colleges</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">95%</div>
                <div className="text-xs text-gray-600">Satisfaction</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}