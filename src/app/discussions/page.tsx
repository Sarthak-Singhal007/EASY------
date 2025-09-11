'use client'

import { useState, useEffect } from 'react'
import { useApp } from '../providers'
import ProtectedRoute from '../../components/auth/ProtectedRoute'
import Header from '../../components/layout/Header'
import ConnectionStatus from '../../components/ui/ConnectionStatus'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Link from 'next/link'

interface DiscussionPost {
  id: string
  title: string
  content: string
  author_id: string
  author_name: string
  category: string
  tags?: string[]
  is_pinned: boolean
  view_count: number
  like_count: number
  reply_count: number
  created_at: string
  last_reply_at?: string
}

export default function DiscussionsPage() {
  return (
    <ProtectedRoute>
      <DiscussionsContent />
    </ProtectedRoute>
  )
}

function DiscussionsContent() {
  const [posts, setPosts] = useState<DiscussionPost[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const { user, connectionStatus, isAuthenticated } = useApp()

  const categories = [
    { id: 'all', name: 'All Discussions', icon: '💬' },
    { id: 'general', name: 'General', icon: '🗣️' },
    { id: 'homework', name: 'Homework Help', icon: '📚' },
    { id: 'technical', name: 'Technical Issues', icon: '⚙️' },
    { id: 'announcements', name: 'Announcements', icon: '📢' },
    { id: 'study-groups', name: 'Study Groups', icon: '👥' }
  ]

  useEffect(() => {
    if (isAuthenticated) {
      fetchDiscussions()
    }
  }, [category, isAuthenticated]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchDiscussions = async (pageNum = 1) => {
    try {
      setLoading(pageNum === 1)
      const token = localStorage.getItem('auth-token')
      
      const params = new URLSearchParams({
        category: category,
        page: pageNum.toString(),
        limit: '10'
      })

      const response = await fetch(`/api/discussions?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        if (pageNum === 1) {
          setPosts(data.posts)
        } else {
          setPosts(prev => [...prev, ...data.posts])
        }
        setHasMore(data.pagination.hasMore)
        setPage(pageNum)
      }
    } catch (error) {
      console.error('Failed to fetch discussions:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchDiscussions(page + 1)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)

    if (diffHours < 1) return 'Just now'
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ConnectionStatus />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Discussions</h1>
            <p className="text-gray-600">Connect with your classmates and educators</p>
          </div>
          
          <Link 
            href="/discussions/new" 
            className="btn-primary mt-4 sm:mt-0"
          >
            + New Discussion
          </Link>
        </div>

        {/* Connection Warning */}
        {connectionStatus.quality === 'poor' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              📶 Limited connection detected. Discussions are optimized for offline sync.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Categories Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Categories</h3>
              <div className="space-y-2">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      category === cat.id
                        ? 'bg-primary-100 text-primary-700 border border-primary-200'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="mr-2">{cat.icon}</span>
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* User Stats */}
            {user && (
              <div className="bg-white rounded-lg shadow-sm border p-4 mt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Your Activity</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Role:</span>
                    <span className="font-medium capitalize">{user.role}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">College:</span>
                    <span className="font-medium text-xs">{user.college}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Discussions List */}
          <div className="lg:col-span-3">
            {loading && page === 1 ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">💬</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No discussions yet</h3>
                <p className="text-gray-600 mb-4">Be the first to start a conversation in this category!</p>
                <Link href="/discussions/new" className="btn-primary">
                  Start Discussion
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map(post => (
                  <DiscussionCard key={post.id} post={post} />
                ))}

                {/* Load More */}
                {hasMore && (
                  <div className="text-center py-6">
                    <button
                      onClick={loadMore}
                      disabled={loading}
                      className="btn-secondary disabled:opacity-50"
                    >
                      {loading ? 'Loading...' : 'Load More'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function DiscussionCard({ post }: { post: DiscussionPost }) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)

    if (diffHours < 1) return 'Just now'
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <Link href={`/discussions/${post.id}`}>
      <div className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-start space-x-4">
          {/* Avatar */}
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-primary-600 font-medium text-sm">
              {post.author_name.charAt(0).toUpperCase()}
            </span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  {post.is_pinned && (
                    <span className="text-yellow-500 text-sm">📌</span>
                  )}
                  <h3 className="font-semibold text-gray-900 truncate">
                    {post.title}
                  </h3>
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                    {post.category}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                  {post.content.substring(0, 150)}...
                </p>

                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <span>By {post.author_name}</span>
                  <span>•</span>
                  <span>{formatDate(post.created_at)}</span>
                  <span>•</span>
                  <span>👀 {post.view_count}</span>
                  <span>•</span>
                  <span>❤️ {post.like_count}</span>
                  <span>•</span>
                  <span>💬 {post.reply_count}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}