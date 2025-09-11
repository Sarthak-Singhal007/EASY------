'use client'

import Header from '../../components/layout/Header'
import ConnectionStatus from '../../components/ui/ConnectionStatus'
import Link from 'next/link'
import { useApp } from '../providers'

export default function DownloadsPage() {
  const { user, connectionStatus } = useApp()

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ConnectionStatus />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Download Center</h1>
          <p className="text-gray-600 mt-1">
            Download educational content for offline access - perfect for rural connectivity
          </p>
        </div>

        {/* Connection Status Warning */}
        {connectionStatus.quality === 'poor' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-yellow-800 mb-2">⚠️ Limited Connection Detected</h3>
            <p className="text-sm text-yellow-700">
              Your current connection may affect download speeds. Consider downloading during off-peak hours.
            </p>
          </div>
        )}

        {/* Download Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <DownloadCategory
            title="📹 Video Lectures"
            description="Compressed video content optimized for low bandwidth"
            items={[
              { name: "Computer Science Basics", size: "25 MB", type: "video" },
              { name: "Mathematics Fundamentals", size: "18 MB", type: "video" },
              { name: "English Communication", size: "22 MB", type: "video" }
            ]}
          />
          
          <DownloadCategory
            title="🎧 Audio Sessions"
            description="High-quality audio lectures for minimal data usage"
            items={[
              { name: "Physics Concepts", size: "8 MB", type: "audio" },
              { name: "History Overview", size: "12 MB", type: "audio" },
              { name: "Business Studies", size: "10 MB", type: "audio" }
            ]}
          />
          
          <DownloadCategory
            title="📚 Documents & Notes"
            description="Study materials, slides, and reference documents"
            items={[
              { name: "Course Syllabus", size: "2 MB", type: "pdf" },
              { name: "Practice Questions", size: "1.5 MB", type: "pdf" },
              { name: "Reference Materials", size: "3 MB", type: "pdf" }
            ]}
          />
        </div>

        {/* Offline Learning Guide */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            📱 Offline Learning Guide
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Download Tips:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Download during stable connection periods</li>
                <li>• Start with smaller files (audio/documents)</li>
                <li>• Use Wi-Fi when available to save mobile data</li>
                <li>• Check available storage before downloading</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Offline Study:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Organize downloads by subject/topic</li>
                <li>• Take notes while studying offline content</li>
                <li>• Sync progress when connection returns</li>
                <li>• Share downloaded content with classmates</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Authentication Required */}
        {!user && (
          <div className="mt-8 text-center bg-white border rounded-lg p-8">
            <div className="text-4xl mb-4">🔐</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Sign In Required
            </h3>
            <p className="text-gray-600 mb-6">
              Create an account to access our full library of downloadable educational content
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login" className="btn-primary">
                Sign In
              </Link>
              <Link href="/register" className="btn-secondary">
                Create Account
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface DownloadItem {
  name: string
  size: string
  type: 'video' | 'audio' | 'pdf'
}

interface DownloadCategoryProps {
  title: string
  description: string
  items: DownloadItem[]
}

function DownloadCategory({ title, description, items }: DownloadCategoryProps) {
  const { user } = useApp()

  const getTypeIcon = (type: DownloadItem['type']) => {
    switch (type) {
      case 'video': return '🎥'
      case 'audio': return '🔊'
      case 'pdf': return '📄'
      default: return '📁'
    }
  }

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-4">{description}</p>
      
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <span className="text-lg">{getTypeIcon(item.type)}</span>
              <div>
                <p className="text-sm font-medium text-gray-900">{item.name}</p>
                <p className="text-xs text-gray-500">{item.size}</p>
              </div>
            </div>
            {user ? (
              <button className="btn-primary text-xs">
                Download
              </button>
            ) : (
              <span className="text-xs text-gray-400">Sign in required</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}