'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useApp } from '../../providers'
import ProtectedRoute from '../../../components/auth/ProtectedRoute'
import Header from '../../../components/layout/Header'
import ConnectionStatus from '../../../components/ui/ConnectionStatus'
import LoadingSpinner from '../../../components/ui/LoadingSpinner'
import Link from 'next/link'

interface ClassDetail {
  id: string
  name: string
  description: string
  subject: string
  educator_id: string
  educator_name: string
  class_code: string
  semester: string
  academic_year: string
  max_students: number
  is_active: boolean
  created_at: string
  enrollmentCount: number
  enrolled_students?: Array<{
    id: string
    username: string
    email: string
    enrolled_at: string
  }>
  isEnrolled?: boolean
}

export default function ClassDetailPage() {
  return (
    <ProtectedRoute>
      <ClassDetailContent />
    </ProtectedRoute>
  )
}

function ClassDetailContent() {
  const params = useParams()
  const router = useRouter()
  const { user, connectionStatus } = useApp()
  const [classDetail, setClassDetail] = useState<ClassDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [isLeaving, setIsLeaving] = useState(false)
  const [showStudents, setShowStudents] = useState(false)

  const classId = params.id as string
  const isEducator = user?.role === 'educator'

  useEffect(() => {
    if (classId) {
      fetchClassDetail()
    }
  }, [classId])

  const fetchClassDetail = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('auth-token')
      
      const response = await fetch(`/api/classes/${classId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        setClassDetail(data.class)
      } else {
        console.error('Failed to fetch class details:', data.error)
      }
    } catch (error) {
      console.error('Failed to fetch class details:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLeaveClass = async () => {
    if (!confirm('Are you sure you want to leave this class?')) return

    try {
      setIsLeaving(true)
      const token = localStorage.getItem('auth-token')
      
      const response = await fetch(`/api/classes/${classId}/enroll`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        router.push('/classes')
      } else {
        alert(data.error || 'Failed to leave class')
      }
    } catch (error) {
      console.error('Failed to leave class:', error)
      alert('Network error. Please try again.')
    } finally {
      setIsLeaving(false)
    }
  }

  const handleDeactivateClass = async () => {
    if (!confirm('Are you sure you want to deactivate this class? Students will no longer be able to access it.')) return

    try {
      const token = localStorage.getItem('auth-token')
      
      const response = await fetch(`/api/classes/${classId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        fetchClassDetail() // Refresh to show updated status
      } else {
        alert(data.error || 'Failed to deactivate class')
      }
    } catch (error) {
      console.error('Failed to deactivate class:', error)
      alert('Network error. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <ConnectionStatus />
        <div className="flex justify-center items-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  if (!classDetail) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <ConnectionStatus />
        <div className="max-w-4xl mx-auto px-4 py-24 text-center">
          <div className="text-4xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Class Not Found</h1>
          <p className="text-gray-600 mb-8">
            The class you&apos;re looking for doesn&apos;t exist or you don&apos;t have access to it.
          </p>
          <Link href="/classes" className="btn-primary">
            Back to Classes
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ConnectionStatus />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {classDetail.name}
                </h1>
                {!classDetail.is_active && (
                  <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                    Inactive
                  </span>
                )}
              </div>
              <p className="text-primary-600 font-medium text-lg mb-2">
                {classDetail.subject}
              </p>
              <p className="text-gray-600">
                {classDetail.description || 'No description provided'}
              </p>
            </div>
            
            <div className="flex space-x-3 mt-4 sm:mt-0">
              {isEducator && user?.id === classDetail.educator_id ? (
                <>
                  <button
                    onClick={() => setShowStudents(!showStudents)}
                    className="btn-secondary"
                  >
                    {showStudents ? 'Hide' : 'View'} Students
                  </button>
                  <button
                    onClick={handleDeactivateClass}
                    className="btn-danger"
                    disabled={!classDetail.is_active}
                  >
                    Deactivate Class
                  </button>
                </>
              ) : (
                <button
                  onClick={handleLeaveClass}
                  className="btn-danger"
                  disabled={isLeaving}
                >
                  {isLeaving ? 'Leaving...' : 'Leave Class'}
                </button>
              )}
            </div>
          </div>

          {/* Class Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Class Code</p>
              <p className="font-mono font-bold text-lg">{classDetail.class_code}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Enrollment</p>
              <p className="font-semibold">
                {classDetail.enrollmentCount}/{classDetail.max_students}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Semester</p>
              <p className="font-semibold">{classDetail.semester || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Academic Year</p>
              <p className="font-semibold">{classDetail.academic_year || 'Not specified'}</p>
            </div>
          </div>
        </div>

        {/* Connection Warning */}
        {connectionStatus.quality === 'poor' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              📶 Limited connection detected. Some features may work in offline mode.
            </p>
          </div>
        )}

        {/* Students List for Educators */}
        {isEducator && user?.id === classDetail.educator_id && showStudents && (
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Enrolled Students ({classDetail.enrollmentCount})
            </h2>
            {classDetail.enrolled_students && classDetail.enrolled_students.length > 0 ? (
              <div className="space-y-3">
                {classDetail.enrolled_students.map(student => (
                  <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{student.username}</p>
                      <p className="text-sm text-gray-600">{student.email}</p>
                    </div>
                    <div className="text-sm text-gray-500">
                      Joined {new Date(student.enrolled_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No students enrolled yet.</p>
            )}
          </div>
        )}

        {/* Class Actions/Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Live Sessions */}
          <ActionCard
            title="Live Sessions"
            description="Join or schedule live classes"
            icon="📹"
            href={`/sessions?class=${classId}`}
            disabled={!classDetail.is_active}
          />

          {/* Discussions */}
          <ActionCard
            title="Discussions"
            description="Participate in class discussions"
            icon="💬"
            href={`/discussions?class=${classId}`}
            disabled={!classDetail.is_active}
          />

          {/* Materials */}
          <ActionCard
            title="Course Materials"
            description="Access course resources and downloads"
            icon="📚"
            href={`/materials?class=${classId}`}
            disabled={!classDetail.is_active}
          />

          {/* Assignments (for educators) */}
          {isEducator && user?.id === classDetail.educator_id && (
            <ActionCard
              title="Assignments"
              description="Create and grade assignments"
              icon="📝"
              href={`/assignments?class=${classId}`}
              disabled={!classDetail.is_active}
            />
          )}

          {/* Announcements */}
          <ActionCard
            title="Announcements"
            description={isEducator ? "Post class announcements" : "View class announcements"}
            icon="📢"
            href={`/announcements?class=${classId}`}
            disabled={!classDetail.is_active}
          />

          {/* Analytics (for educators) */}
          {isEducator && user?.id === classDetail.educator_id && (
            <ActionCard
              title="Analytics"
              description="View class performance metrics"
              icon="📊"
              href={`/analytics?class=${classId}`}
              disabled={!classDetail.is_active}
            />
          )}
        </div>

        {/* Back to Classes */}
        <div className="mt-8">
          <Link href="/classes" className="btn-secondary">
            ← Back to Classes
          </Link>
        </div>
      </div>
    </div>
  )
}

function ActionCard({ 
  title, 
  description, 
  icon, 
  href, 
  disabled = false 
}: { 
  title: string
  description: string
  icon: string
  href: string
  disabled?: boolean 
}) {
  const CardContent = (
    <div className={`bg-white rounded-lg shadow-sm border p-6 transition-all ${
      disabled 
        ? 'opacity-50 cursor-not-allowed' 
        : 'hover:shadow-md cursor-pointer hover:border-primary-200'
    }`}>
      <div className="flex items-start space-x-4">
        <div className="text-2xl">{icon}</div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
          {disabled && (
            <p className="text-xs text-red-600 mt-2">Available when class is active</p>
          )}
        </div>
        {!disabled && (
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        )}
      </div>
    </div>
  )

  return disabled ? CardContent : <Link href={href}>{CardContent}</Link>
}