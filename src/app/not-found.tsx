import Link from 'next/link'
import Header from '../components/layout/Header'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-center p-8 max-w-md mx-auto">
          <div className="text-6xl mb-6">🎓</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            Looks like you&apos;ve wandered off the educational path! Don&apos;t worry, we&apos;ll get you back to learning.
          </p>
          
          <div className="space-y-4">
            <Link 
              href="/demo"
              className="block w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all transform hover:scale-105"
            >
              🚀 Try AI Demo Studio
            </Link>
            
            <Link 
              href="/"
              className="block w-full bg-gray-200 text-gray-900 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              🏠 Back to Home
            </Link>
            
            <Link 
              href="/classes"
              className="block w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              📚 View Classes
            </Link>
          </div>
          
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Quick tip:</strong> Use the navigation menu above to explore all features of EASYकक्षा!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}