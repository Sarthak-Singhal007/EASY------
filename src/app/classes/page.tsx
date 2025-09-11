'use client'

import { useState, useEffect } from 'react'
import { useApp } from '../providers'
import ProtectedRoute from '../../components/auth/ProtectedRoute'
import Header from '../../components/layout/Header'
import ConnectionStatus from '../../components/ui/ConnectionStatus'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Link from 'next/link'

interface Class {
  id: string
  name: string
  description: string
  subject: string
  educator_name: string
  class_code: string
  semester: string
  academic_year: string
  max_students: number
  is_active: boolean
  created_at: string
  enrollmentCount?: number
}

export default function ClassesPage() {
  return (
    <ProtectedRoute>
      <ClassesContent />
    </ProtectedRoute>
  )
}

function ClassesContent() {
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showJoinForm, setShowJoinForm] = useState(false)
  const { user, connectionStatus, isAuthenticated } = useApp()

  useEffect(() => {
    if (isAuthenticated) {
      fetchClasses()
    }
  }, [isAuthenticated])

  const fetchClasses = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('auth-token')
      
      const type = user?.role === 'educator' ? 'teaching' : 'enrolled'
      const response = await fetch(`/api/classes?type=${type}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        setClasses(data.classes)
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClassCreated = () => {
    setShowCreateForm(false)
    fetchClasses()
  }

  const handleClassJoined = () => {
    setShowJoinForm(false)
    fetchClasses()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ConnectionStatus />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {user?.role === 'educator' ? 'My Classes' : 'Enrolled Classes'}
            </h1>
            <p className="text-gray-600">
              {user?.role === 'educator' 
                ? 'Manage your classes and connect with students' 
                : 'Access your enrolled classes and course materials'
              }
            </p>
          </div>
          
          <div className="flex space-x-3 mt-4 sm:mt-0">
            {user?.role === 'student' && (
              <button
                onClick={() => setShowJoinForm(true)}
                className="btn-secondary"
              >
                + Join Class
              </button>
            )}
            {user?.role === 'educator' && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="btn-primary"
              >
                + Create Class
              </button>
            )}
          </div>
        </div>

        {/* Connection Warning */}
        {connectionStatus.quality === 'poor' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              📶 Limited connection detected. Class data is optimized for offline sync.
            </p>
          </div>
        )}

        {/* Classes Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : classes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🎓</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {user?.role === 'educator' ? 'No classes created yet' : 'No classes joined yet'}
            </h3>
            <p className="text-gray-600 mb-4">
              {user?.role === 'educator' 
                ? 'Create your first class to start teaching students in rural areas'
                : 'Join a class using a class code provided by your educator'
              }
            </p>
            {user?.role === 'educator' ? (
              <button
                onClick={() => setShowCreateForm(true)}
                className="btn-primary"
              >
                Create Your First Class
              </button>
            ) : (
              <button
                onClick={() => setShowJoinForm(true)}
                className="btn-primary"
              >
                Join a Class
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map(classItem => (
              <ClassCard 
                key={classItem.id} 
                classData={classItem} 
                userRole={user?.role || 'student'} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Class Modal */}
      {showCreateForm && (
        <CreateClassModal
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleClassCreated}
        />
      )}

      {/* Join Class Modal */}
      {showJoinForm && (
        <JoinClassModal
          onClose={() => setShowJoinForm(false)}
          onSuccess={handleClassJoined}
        />
      )}
    </div>
  )
}

function ClassCard({ classData, userRole }: { classData: Class; userRole: string }) {
  const isEducator = userRole === 'educator'

  return (
    <Link href={`/classes/${classData.id}`}>
      <div className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold text-gray-900 text-lg">
                {classData.name}
              </h3>
              {!classData.is_active && (
                <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                  Inactive
                </span>
              )}
            </div>
            <p className="text-primary-600 font-medium text-sm mb-1">
              {classData.subject}
            </p>
            {isEducator && (
              <p className="text-gray-500 text-sm">
                Code: <span className="font-mono font-bold">{classData.class_code}</span>
              </p>
            )}
          </div>
        </div>

        {classData.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {classData.description}
          </p>
        )}

        <div className="space-y-2">
          {isEducator ? (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Students:</span>
                <span className="font-medium">
                  {classData.enrollmentCount || 0}/{classData.max_students}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Created:</span>
                <span className="font-medium">
                  {new Date(classData.created_at).toLocaleDateString()}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Educator:</span>
                <span className="font-medium">{classData.educator_name}</span>
              </div>
              {classData.semester && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Semester:</span>
                  <span className="font-medium">{classData.semester}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {isEducator ? 'Manage Class' : 'View Details'}
            </span>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  )
}

function CreateClassModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    subject: '',
    semester: '',
    academicYear: '',
    maxStudents: 50
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('auth-token')
      const response = await fetch('/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.success) {
        onSuccess()
      } else {
        setError(data.error || 'Failed to create class')
      }
    } catch (error) {
      console.error('Create class error:', error)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'maxStudents' ? parseInt(value) || 50 : value
    }))
  }

  const subjects = [
    'Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'English', 'Hindi', 'History', 'Geography', 'Economics',
    'Mechanical Engineering', 'Electrical Engineering', 'Civil Engineering',
    'Electronics', 'Automobile', 'Business Studies', 'Accounting'
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Create New Class</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Class Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="e.g., Computer Science Fundamentals"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                Subject *
              </label>
              <select
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="form-input"
                disabled={isLoading}
              >
                <option value="">Select a subject</option>
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="form-input"
                placeholder="Brief description of the class..."
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="semester" className="block text-sm font-medium text-gray-700 mb-1">
                  Semester
                </label>
                <input
                  type="text"
                  id="semester"
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="e.g., Fall 2024"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-1">
                  Academic Year
                </label>
                <input
                  type="text"
                  id="academicYear"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="e.g., 2024-25"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="maxStudents" className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Students
              </label>
              <input
                type="number"
                id="maxStudents"
                name="maxStudents"
                value={formData.maxStudents}
                onChange={handleChange}
                min="1"
                max="100"
                className="form-input"
                disabled={isLoading}
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
                disabled={isLoading}
              >
                {isLoading ? 'Creating...' : 'Create Class'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function JoinClassModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [classCode, setClassCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('auth-token')
      const response = await fetch('/api/classes/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ classCode: classCode.toUpperCase() })
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(data.message)
        setTimeout(() => {
          onSuccess()
        }, 1500)
      } else {
        setError(data.error || 'Failed to join class')
      }
    } catch (error) {
      console.error('Join class error:', error)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Join Class</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm text-green-800">{success}</p>
              </div>
            )}

            <div>
              <label htmlFor="classCode" className="block text-sm font-medium text-gray-700 mb-1">
                Class Code
              </label>
              <input
                type="text"
                id="classCode"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                required
                maxLength={6}
                className="form-input text-center text-lg font-mono tracking-wider"
                placeholder="ABCD12"
                disabled={isLoading}
                style={{ textTransform: 'uppercase' }}
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter the 6-character code provided by your educator
              </p>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
                disabled={isLoading || classCode.length !== 6}
              >
                {isLoading ? 'Joining...' : 'Join Class'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}