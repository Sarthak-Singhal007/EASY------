'use client'

import { useState, useEffect } from 'react'
import { Session } from '../../types'
import { useApp } from '../../app/providers'
import LoadingSpinner from '../ui/LoadingSpinner'
import Link from 'next/link'

export default function SessionList() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'live' | 'recorded'>('all')
  const { connectionStatus } = useApp()

  useEffect(() => {
    // Simulate API call - replace with actual API
    const fetchSessions = async () => {
      try {
        setLoading(true)
        // Mock data for demonstration
        const mockSessions: Session[] = [
          {
            id: '1',
            title: 'Introduction to Computer Science',
            description: 'Basic concepts of programming and algorithms for beginners',
            educatorId: 'edu1',
            educatorName: 'Dr. Priya Sharma',
            subject: 'Computer Science',
            scheduledTime: new Date(Date.now() + 3600000), // 1 hour from now
            duration: 60,
            isLive: true,
            participants: ['user1', 'user2'],
            maxParticipants: 50,
            compressionLevel: connectionStatus.quality === 'poor' ? 'high' : 'medium',
            audioOnly: connectionStatus.quality === 'poor'
          },
          {
            id: '2',
            title: 'Mathematics Fundamentals',
            description: 'Algebra and basic calculus for diploma students',
            educatorId: 'edu2',
            educatorName: 'Prof. Rajesh Kumar',
            subject: 'Mathematics',
            scheduledTime: new Date(Date.now() - 3600000), // 1 hour ago
            duration: 90,
            isLive: false,
            recordingUrl: '/recordings/math-fundamentals.mp3',
            participants: ['user1', 'user3', 'user4'],
            maxParticipants: 40,
            compressionLevel: 'high',
            audioOnly: true
          },
          {
            id: '3',
            title: 'English Communication Skills',
            description: 'Improve your spoken and written English for professional settings',
            educatorId: 'edu3',
            educatorName: 'Ms. Anita Singh',
            subject: 'English',
            scheduledTime: new Date(Date.now() + 7200000), // 2 hours from now
            duration: 45,
            isLive: false,
            participants: [],
            maxParticipants: 60,
            compressionLevel: 'medium',
            audioOnly: false
          }
        ]
        
        setSessions(mockSessions)
      } catch (error) {
        console.error('Failed to fetch sessions:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSessions()
  }, [connectionStatus.quality])

  const filteredSessions = sessions.filter(session => {
    if (filter === 'live') return session.isLive
    if (filter === 'recorded') return !session.isLive && session.recordingUrl
    return true
  })

  if (loading) {
    return <LoadingSpinner className="py-8" />
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <FilterTab 
          active={filter === 'all'} 
          onClick={() => setFilter('all')}
          text="All Sessions"
        />
        <FilterTab 
          active={filter === 'live'} 
          onClick={() => setFilter('live')}
          text="Live Now"
        />
        <FilterTab 
          active={filter === 'recorded'} 
          onClick={() => setFilter('recorded')}
          text="Recorded"
        />
      </div>

      {/* Sessions Grid */}
      {filteredSessions.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">📚</div>
          <h3 className="text-lg font-medium mb-2">No sessions found</h3>
          <p className="text-sm">Check back later for new sessions or browse recorded content.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map(session => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      )}

      {/* Connection-aware recommendation */}
      {connectionStatus.quality === 'poor' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
          <h4 className="font-medium text-yellow-800 mb-2">🔄 Connection Tip</h4>
          <p className="text-sm text-yellow-700">
            With your current connection, we recommend audio-only sessions or downloading content for offline viewing.
          </p>
        </div>
      )}
    </div>
  )
}

function FilterTab({ active, onClick, text }: { active: boolean; onClick: () => void; text: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
        active 
          ? 'bg-white text-primary-600 shadow-sm' 
          : 'text-gray-600 hover:text-gray-900'
      }`}
    >
      {text}
    </button>
  )
}

function SessionCard({ session }: { session: Session }) {
  const getTimeDisplay = () => {
    const now = new Date()
    const sessionTime = new Date(session.scheduledTime)
    
    if (session.isLive) {
      return (
        <div className="flex items-center space-x-1 text-green-600">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium">LIVE NOW</span>
        </div>
      )
    }
    
    if (sessionTime < now && session.recordingUrl) {
      return <span className="text-sm text-gray-500">Recorded • {session.duration} min</span>
    }
    
    const timeUntil = Math.ceil((sessionTime.getTime() - now.getTime()) / (1000 * 60))
    if (timeUntil > 0) {
      return <span className="text-sm text-blue-600">Starts in {timeUntil} minutes</span>
    }
    
    return <span className="text-sm text-gray-500">Scheduled</span>
  }

  const getBandwidthBadge = () => {
    if (session.audioOnly) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          🎧 Audio Only
        </span>
      )
    }
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        session.compressionLevel === 'high' 
          ? 'bg-blue-100 text-blue-800' 
          : 'bg-gray-100 text-gray-800'
      }`}>
        📹 {session.compressionLevel === 'high' ? 'Low-bandwidth' : 'Standard'} Video
      </span>
    )
  }

  return (
    <div className="card group hover:shadow-md transition-all duration-200">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {session.title}
            </h3>
            <p className="text-sm text-gray-600 mt-1">{session.educatorName}</p>
          </div>
          {getTimeDisplay()}
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2">{session.description}</p>

        {/* Metadata */}
        <div className="flex flex-wrap gap-2">
          <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
            {session.subject}
          </span>
          {getBandwidthBadge()}
        </div>

        {/* Participants */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>👥 {session.participants.length}/{session.maxParticipants} participants</span>
          <span>⏱️ {session.duration} min</span>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          {session.isLive ? (
            <Link href={`/session/${session.id}`} className="btn-primary w-full text-center block">
              Join Live Session
            </Link>
          ) : session.recordingUrl ? (
            <Link href={`/session/${session.id}/recording`} className="btn-secondary w-full text-center block">
              Watch Recording
            </Link>
          ) : (
            <Link href={`/session/${session.id}`} className="btn-secondary w-full text-center block">
              View Details
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}