'use client'

import { useState, useEffect } from 'react'
import { Session, Quiz, Poll, Analytics, Class, TimetableSlot, EducatorStats, Assignment, Announcement } from '../../types'
import { useApp } from '../../app/providers'
import LoadingSpinner from '../ui/LoadingSpinner'

export default function EducatorDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'timetable' | 'sessions' | 'content' | 'analytics'>('overview')
  const [sessions, setSessions] = useState<Session[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [timetable, setTimetable] = useState<TimetableSlot[]>([])
  const [stats, setStats] = useState<EducatorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [showNewSessionForm, setShowNewSessionForm] = useState(false)
  const [showNewClassForm, setShowNewClassForm] = useState(false)
  const { user, connectionStatus } = useApp()

  useEffect(() => {
    if (user?.role === 'educator') {
      fetchDashboardData()
    }
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('auth-token')
      
      // Mock data for now
      setSessions([])
      setClasses([])
      setTimetable([])
      setStats(null)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'educator') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">This area is only accessible to educators.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Educator Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user.name}</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${
                    connectionStatus.quality === 'good' ? 'bg-green-500' :
                    connectionStatus.quality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'
                  }`} />
                  <span className="text-gray-600 capitalize">{connectionStatus.quality} connection</span>
                </div>
                
                <button
                  onClick={() => setShowNewClassForm(true)}
                  className="btn-secondary mr-2"
                >
                  + New Class
                </button>
                <button
                  onClick={() => setShowNewSessionForm(true)}
                  className="btn-primary"
                >
                  + New Session
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <TabButton
              active={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              text="Overview"
              icon="📊"
            />
            <TabButton
              active={activeTab === 'classes'}
              onClick={() => setActiveTab('classes')}
              text="My Classes"
              icon="🎓"
            />
            <TabButton
              active={activeTab === 'timetable'}
              onClick={() => setActiveTab('timetable')}
              text="Timetable"
              icon="📅"
            />
            <TabButton
              active={activeTab === 'sessions'}
              onClick={() => setActiveTab('sessions')}
              text="Sessions"
              icon="🎥"
            />
            <TabButton
              active={activeTab === 'content'}
              onClick={() => setActiveTab('content')}
              text="Content"
              icon="📚"
            />
            <TabButton
              active={activeTab === 'analytics'}
              onClick={() => setActiveTab('analytics')}
              text="Analytics"
              icon="📈"
            />
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && <OverviewTab sessions={sessions} classes={classes} stats={stats} />}
        {activeTab === 'classes' && <ClassesTab classes={classes} onRefresh={fetchDashboardData} />}
        {activeTab === 'timetable' && <TimetableTab timetable={timetable} classes={classes} />}
        {activeTab === 'sessions' && <SessionsTab sessions={sessions} onRefresh={fetchDashboardData} />}
        {activeTab === 'content' && <ContentTab classes={classes} />}
        {activeTab === 'analytics' && <AnalyticsTab sessions={sessions} classes={classes} stats={stats} />}
      </div>

      {/* Modals */}
      {showNewSessionForm && (
        <NewSessionModal
          onClose={() => setShowNewSessionForm(false)}
          onSuccess={fetchDashboardData}
          connectionQuality={connectionStatus.quality}
          classes={classes}
        />
      )}

      {showNewClassForm && (
        <NewClassModal
          onClose={() => setShowNewClassForm(false)}
          onSuccess={fetchDashboardData}
        />
      )}
    </div>
  )
}

function TabButton({ active, onClick, text, icon }: {
  active: boolean
  onClick: () => void
  text: string
  icon: string
}) {
  return (
    <button
      onClick={onClick}
      className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
        active
          ? 'border-primary-500 text-primary-600'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      <span className="mr-2">{icon}</span>
      {text}
    </button>
  )
}

// Tab Components - Placeholder implementations
function OverviewTab({ sessions, classes, stats }: { 
  sessions: Session[]; 
  classes: Class[];
  stats: EducatorStats | null;
}) {
  return (
    <div className="space-y-6">
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">🎓</div>
        <h3 className="text-lg font-medium mb-2">Educator Overview</h3>
        <p className="text-sm">Your teaching dashboard overview.</p>
      </div>
    </div>
  )
}

function ClassesTab({ classes, onRefresh }: { classes: Class[]; onRefresh: () => void }) {
  return (
    <div className="space-y-6">
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">🎓</div>
        <h3 className="text-lg font-medium mb-2">Class Management</h3>
        <p className="text-sm">Create and manage your classes.</p>
      </div>
    </div>
  )
}

function TimetableTab({ timetable, classes }: { timetable: TimetableSlot[]; classes: Class[] }) {
  return (
    <div className="space-y-6">
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">📅</div>
        <h3 className="text-lg font-medium mb-2">Weekly Timetable</h3>
        <p className="text-sm">View your teaching schedule.</p>
      </div>
    </div>
  )
}

function SessionsTab({ sessions, onRefresh }: { sessions: Session[]; onRefresh: () => void }) {
  return (
    <div className="space-y-6">
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">🎥</div>
        <h3 className="text-lg font-medium mb-2">Live Sessions</h3>
        <p className="text-sm">Manage your teaching sessions.</p>
      </div>
    </div>
  )
}

function ContentTab({ classes }: { classes: Class[] }) {
  return (
    <div className="space-y-6">
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">📚</div>
        <h3 className="text-lg font-medium mb-2">Content Management</h3>
        <p className="text-sm">Upload and organize educational materials.</p>
      </div>
    </div>
  )
}

function AnalyticsTab({ sessions, classes, stats }: {
  sessions: Session[]
  classes: Class[]
  stats: EducatorStats | null
}) {
  return (
    <div className="space-y-6">
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">📈</div>
        <h3 className="text-lg font-medium mb-2">Teaching Analytics</h3>
        <p className="text-sm">Track your teaching performance.</p>
      </div>
    </div>
  )
}

// Modal Components - Basic implementations
function NewSessionModal({ onClose, onSuccess, connectionQuality, classes }: {
  onClose: () => void
  onSuccess: () => void
  connectionQuality: string
  classes: Class[]
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Create New Session</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              ×
            </button>
          </div>
          <p className="text-gray-600 mb-4">Session creation feature will be implemented.</p>
          <button onClick={onClose} className="btn-primary w-full">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

function NewClassModal({ onClose, onSuccess }: {
  onClose: () => void
  onSuccess: () => void
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Create New Class</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              ×
            </button>
          </div>
          <p className="text-gray-600 mb-4">Class creation feature will be implemented.</p>
          <button onClick={onClose} className="btn-primary w-full">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}