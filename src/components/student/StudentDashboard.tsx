'use client'

import { useState, useEffect } from 'react'
import { Session, Class, TimetableSlot, StudentProgress, Assignment, Announcement } from '../../types'
import { useApp } from '../../app/providers'
import LoadingSpinner from '../ui/LoadingSpinner'
import Link from 'next/link'

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'timetable' | 'assignments' | 'sessions' | 'progress'>('overview')
  const [classes, setClasses] = useState<Class[]>([])
  const [timetable, setTimetable] = useState<TimetableSlot[]>([])
  const [progress, setProgress] = useState<StudentProgress[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [showJoinClassForm, setShowJoinClassForm] = useState(false)
  const { user, connectionStatus } = useApp()

  useEffect(() => {
    if (user?.role === 'student') {
      fetchStudentData()
    }
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchStudentData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('auth-token')
      
      // Fetch all student data in parallel
      const [classesRes, timetableRes, progressRes, assignmentsRes, announcementsRes, sessionsRes] = await Promise.all([
        fetch('/api/classes?type=enrolled', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/students/timetable', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/students/progress', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/students/assignments', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/students/announcements', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/students/sessions', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ])

      const [classesData, timetableData, progressData, assignmentsData, announcementsData, sessionsData] = await Promise.all([
        classesRes.json(),
        timetableRes.json(),
        progressRes.json(),
        assignmentsRes.json(),
        announcementsRes.json(),
        sessionsRes.json()
      ])
      
      if (classesData.success) setClasses(classesData.classes || [])
      if (timetableData.success) setTimetable(timetableData.timetable || [])
      if (progressData.success) setProgress(progressData.progress || [])
      if (assignmentsData.success) setAssignments(assignmentsData.assignments || [])
      if (announcementsData.success) setAnnouncements(announcementsData.announcements || [])
      if (sessionsData.success) setSessions(sessionsData.sessions || [])
    } catch (error) {
      console.error('Failed to fetch student data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">This area is only accessible to students.</p>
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
                <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user.name}</p>
              </div>
              
              {/* Connection & Quick Actions */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${
                    connectionStatus.quality === 'good' ? 'bg-green-500' :
                    connectionStatus.quality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'
                  }`} />
                  <span className="text-gray-600 capitalize">{connectionStatus.quality} connection</span>
                </div>
                
                <button
                  onClick={() => setShowJoinClassForm(true)}
                  className="btn-primary"
                >
                  + Join Class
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
              active={activeTab === 'assignments'}
              onClick={() => setActiveTab('assignments')}
              text="Assignments"
              icon="📝"
            />
            <TabButton
              active={activeTab === 'sessions'}
              onClick={() => setActiveTab('sessions')}
              text="Sessions"
              icon="🎥"
            />
            <TabButton
              active={activeTab === 'progress'}
              onClick={() => setActiveTab('progress')}
              text="Progress"
              icon="📈"
            />
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && <OverviewTab classes={classes} timetable={timetable} progress={progress} assignments={assignments} announcements={announcements} />}
        {activeTab === 'classes' && <ClassesTab classes={classes} onRefresh={fetchStudentData} />}
        {activeTab === 'timetable' && <TimetableTab timetable={timetable} />}
        {activeTab === 'assignments' && <AssignmentsTab assignments={assignments} onRefresh={fetchStudentData} />}
        {activeTab === 'sessions' && <SessionsTab sessions={sessions} onRefresh={fetchStudentData} />}
        {activeTab === 'progress' && <ProgressTab progress={progress} />}
      </div>

      {/* Join Class Modal */}
      {showJoinClassForm && (
        <JoinClassModal
          onClose={() => setShowJoinClassForm(false)}
          onSuccess={fetchStudentData}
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

function OverviewTab({ classes, timetable, progress, assignments, announcements }: {
  classes: Class[]
  timetable: TimetableSlot[]
  progress: StudentProgress[]
  assignments: Assignment[]
  announcements: Announcement[]
}) {
  const activeClasses = classes.filter(c => c.isActive)
  const todaysClasses = timetable.filter(slot => slot.dayOfWeek === new Date().getDay())
  const upcomingAssignments = assignments.filter(a => new Date(a.dueDate) > new Date()).slice(0, 3)
  const recentAnnouncements = announcements.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Enrolled Classes"
          value={activeClasses.length}
          icon="🎓"
          description="Active classes"
        />
        <StatCard
          title="Today's Classes"
          value={todaysClasses.length}
          icon="📅"
          description="Scheduled today"
        />
        <StatCard
          title="Pending Tasks"
          value={upcomingAssignments.length}
          icon="📝"
          description="Due soon"
        />
        <StatCard
          title="Average Score"
          value={Math.round(progress.reduce((sum, p) => sum + (p.assignmentScore + p.quizScore) / 2, 0) / progress.length || 0)}
          icon="📊"
          description="Across all classes"
        />
      </div>

      {/* Today's Schedule */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <span className="mr-2">📅</span>
            Today&apos;s Schedule
          </h3>
        </div>
        <div className="p-6">
          {todaysClasses.length > 0 ? (
            <div className="space-y-3">
              {todaysClasses.map((slot, index) => (
                <StudentTimetableSlotCard key={index} slot={slot} showJoinButton={true} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-4">🏖️</div>
              <h4 className="text-lg font-medium mb-2">No classes today</h4>
              <p className="text-sm">Enjoy your free day or catch up on assignments!</p>
            </div>
          )}
        </div>
      </div>

      {/* Dashboard Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Assignments */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Assignments</h3>
          </div>
          <div className="p-6">
            {upcomingAssignments.length > 0 ? (
              <div className="space-y-4">
                {upcomingAssignments.map(assignment => (
                  <AssignmentItem key={assignment.id} assignment={assignment} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-4">✅</div>
                <h4 className="text-lg font-medium mb-2">All caught up!</h4>
                <p className="text-sm">No upcoming assignments due.</p>
              </div>
            )}
          </div>
        </div>

        {/* Announcements */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Recent Announcements</h3>
          </div>
          <div className="p-6">
            {recentAnnouncements.length > 0 ? (
              <div className="space-y-4">
                {recentAnnouncements.map(announcement => (
                  <AnnouncementItem key={announcement.id} announcement={announcement} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-4">📢</div>
                <h4 className="text-lg font-medium mb-2">No new announcements</h4>
                <p className="text-sm">Stay tuned for updates from your educators.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rural Learning Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
          <span className="mr-2">💡</span>
          Rural Learning Tips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <TipCard
              title="Offline Learning"
              description="Download materials during good connectivity for offline study"
            />
            <TipCard
              title="Battery Management"
              description="Keep devices charged for scheduled classes and sessions"
            />
          </div>
          <div className="space-y-3">
            <TipCard
              title="Connectivity Preparation"
              description="Test connection before important sessions or exams"
            />
            <TipCard
              title="Study Schedule"
              description="Use off-peak hours for heavy downloads and uploads"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Additional Tab Components will be added in the next part...
function ClassesTab({ classes, onRefresh }: { classes: Class[]; onRefresh: () => void }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">My Enrolled Classes</h3>
        <p className="text-gray-600 mb-6">Access your class materials, sessions, and resources</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map(classItem => (
          <StudentClassCard key={classItem.id} classData={classItem} />
        ))}
      </div>

      {classes.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">🎓</div>
          <h3 className="text-lg font-medium mb-2">No classes enrolled</h3>
          <p className="text-sm">Join a class using the code provided by your educator.</p>
        </div>
      )}
    </div>
  )
}

// Helper Components
function StatCard({ title, value, icon, description }: {
  title: string
  value: number
  icon: string
  description: string
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center">
        <div className="text-2xl mr-3">{icon}</div>
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
    </div>
  )
}

function TipCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg-white rounded p-3 border border-blue-200">
      <h4 className="font-medium text-blue-900 text-sm">{title}</h4>
      <p className="text-blue-700 text-xs mt-1">{description}</p>
    </div>
  )
}

function StudentTimetableSlotCard({ slot, showJoinButton }: { slot: TimetableSlot; showJoinButton: boolean }) {
  return (
    <div className="bg-white rounded-lg border p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h4 className="font-medium text-gray-900">{slot.className}</h4>
            {slot.isLive && (
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                LIVE
              </span>
            )}
          </div>
          <p className="text-primary-600 text-sm mb-1">{slot.subject}</p>
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span>🕐 {slot.startTime} - {slot.endTime}</span>
            {slot.room && <span>📍 {slot.room}</span>}
            <span className="capitalize">{slot.sessionType}</span>
          </div>
        </div>
        {showJoinButton && slot.isLive && (
          <div className="ml-4">
            <button className="btn-primary text-xs">Join Now</button>
          </div>
        )}
      </div>
    </div>
  )
}

// More components will be continued...
function TimetableTab({ timetable }: { timetable: TimetableSlot[] }) {
  const [selectedDay, setSelectedDay] = useState(new Date().getDay())
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  
  const todaySlots = timetable.filter(slot => slot.dayOfWeek === selectedDay)
  const groupedByTime = todaySlots.reduce((acc, slot) => {
    const timeKey = `${slot.startTime}-${slot.endTime}`
    if (!acc[timeKey]) acc[timeKey] = []
    acc[timeKey].push(slot)
    return acc
  }, {} as Record<string, TimetableSlot[]>)

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Timetable</h3>
        
        <div className="flex flex-wrap gap-2">
          {days.map((day, index) => (
            <button
              key={day}
              onClick={() => setSelectedDay(index)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedDay === index
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h4 className="text-lg font-medium text-gray-900">
            {days[selectedDay]} Schedule
          </h4>
        </div>
        <div className="p-6">
          {Object.keys(groupedByTime).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(groupedByTime)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([timeSlot, slots]) => (
                  <div key={timeSlot} className="border-l-4 border-primary-500 pl-4">
                    <div className="text-sm font-medium text-primary-600 mb-2">
                      {timeSlot}
                    </div>
                    <div className="space-y-2">
                      {slots.map((slot, index) => (
                        <StudentTimetableSlotCard key={index} slot={slot} showJoinButton={true} />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-4">🏖️</div>
              <h4 className="text-lg font-medium mb-2">No classes scheduled</h4>
              <p className="text-sm">No classes scheduled for {days[selectedDay].toLowerCase()}.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function AssignmentsTab({ assignments, onRefresh }: { assignments: Assignment[]; onRefresh: () => void }) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all')

  const filteredAssignments = assignments.filter(assignment => {
    switch (filter) {
      case 'pending':
        return new Date(assignment.dueDate) > new Date() && !assignment.submissions.length
      case 'submitted':
        return assignment.submissions.some(s => s.status === 'submitted')
      case 'graded':
        return assignment.submissions.some(s => s.status === 'graded')
      default:
        return true
    }
  })

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Assignments</h3>
        
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
          <FilterTab active={filter === 'all'} onClick={() => setFilter('all')} text="All" />
          <FilterTab active={filter === 'pending'} onClick={() => setFilter('pending')} text="Pending" />
          <FilterTab active={filter === 'submitted'} onClick={() => setFilter('submitted')} text="Submitted" />
          <FilterTab active={filter === 'graded'} onClick={() => setFilter('graded')} text="Graded" />
        </div>
      </div>

      <div className="space-y-4">
        {filteredAssignments.map(assignment => (
          <AssignmentCard key={assignment.id} assignment={assignment} />
        ))}
      </div>

      {filteredAssignments.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">📝</div>
          <h3 className="text-lg font-medium mb-2">No assignments found</h3>
          <p className="text-sm">No assignments matching the selected filter.</p>
        </div>
      )}
    </div>
  )
}

function SessionsTab({ sessions, onRefresh }: { sessions: Session[]; onRefresh: () => void }) {
  const [filter, setFilter] = useState<'all' | 'live' | 'upcoming' | 'attended'>('all')
  const { user } = useApp()

  const filteredSessions = sessions.filter(session => {
    switch (filter) {
      case 'live':
        return session.isLive
      case 'upcoming':
        return new Date(session.scheduledTime) > new Date()
      case 'attended':
        return session.participants.includes(user?.id || '')
      default:
        return true
    }
  })

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sessions</h3>
        
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
          <FilterTab active={filter === 'all'} onClick={() => setFilter('all')} text="All" />
          <FilterTab active={filter === 'live'} onClick={() => setFilter('live')} text="Live" />
          <FilterTab active={filter === 'upcoming'} onClick={() => setFilter('upcoming')} text="Upcoming" />
          <FilterTab active={filter === 'attended'} onClick={() => setFilter('attended')} text="Attended" />
        </div>
      </div>

      <div className="space-y-4">
        {filteredSessions.map(session => (
          <StudentSessionCard key={session.id} session={session} />
        ))}
      </div>

      {filteredSessions.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">🎥</div>
          <h3 className="text-lg font-medium mb-2">No sessions found</h3>
          <p className="text-sm">No sessions matching the selected filter.</p>
        </div>
      )}
    </div>
  )
}

function ProgressTab({ progress }: { progress: StudentProgress[] }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Progress</h3>
        <p className="text-gray-600 mb-6">Track your performance across all enrolled classes</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {progress.map(prog => (
          <ProgressCard key={prog.classId} progress={prog} />
        ))}
      </div>

      {progress.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-lg font-medium mb-2">No progress data</h3>
          <p className="text-sm">Complete assignments and attend classes to see your progress.</p>
        </div>
      )}
    </div>
  )
}

// Additional helper components would continue here...
// Due to length constraints, I'll create them in separate parts

function FilterTab({ active, onClick, text }: {
  active: boolean
  onClick: () => void
  text: string
}) {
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

function StudentClassCard({ classData }: { classData: Class }) {
  return (
    <Link href={`/classes/${classData.id}`}>
      <div className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 text-lg mb-1">{classData.name}</h3>
            <p className="text-primary-600 font-medium text-sm mb-2">{classData.subject}</p>
            <p className="text-gray-600 text-sm mb-2">Educator: {classData.educatorName}</p>
            {classData.semester && (
              <p className="text-gray-500 text-sm">Semester: {classData.semester}</p>
            )}
          </div>
          {!classData.isActive && (
            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
              Inactive
            </span>
          )}
        </div>

        {classData.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{classData.description}</p>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">View Details</span>
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  )
}

function AssignmentItem({ assignment }: { assignment: Assignment }) {
  const isOverdue = new Date(assignment.dueDate) < new Date()
  const daysUntilDue = Math.ceil((new Date(assignment.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  
  return (
    <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
      <div className={`w-2 h-2 rounded-full mt-2 ${
        isOverdue ? 'bg-red-500' : daysUntilDue <= 2 ? 'bg-yellow-500' : 'bg-green-500'
      }`} />
      <div className="flex-1">
        <p className="font-medium text-gray-900 text-sm">{assignment.title}</p>
        <p className="text-gray-600 text-xs mb-1">{assignment.type}</p>
        <p className={`text-xs ${
          isOverdue ? 'text-red-600' : daysUntilDue <= 2 ? 'text-yellow-600' : 'text-gray-500'
        }`}>
          {isOverdue ? 'Overdue' : `Due in ${daysUntilDue} days`}
        </p>
      </div>
      <span className="text-xs text-gray-500">
        {new Date(assignment.dueDate).toLocaleDateString()}
      </span>
    </div>
  )
}

function AnnouncementItem({ announcement }: { announcement: Announcement }) {
  return (
    <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
      <div className={`w-2 h-2 rounded-full mt-2 ${
        announcement.priority === 'high' ? 'bg-red-500' :
        announcement.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
      }`} />
      <div className="flex-1">
        <p className="font-medium text-gray-900 text-sm">{announcement.title}</p>
        <p className="text-gray-600 text-xs line-clamp-2">{announcement.content}</p>
        <p className="text-gray-500 text-xs mt-1">
          By {announcement.createdByName} • {new Date(announcement.publishedAt || '').toLocaleDateString()}
        </p>
      </div>
    </div>
  )
}

function AssignmentCard({ assignment }: { assignment: Assignment }) {
  const { user } = useApp()
  const userSubmission = assignment.submissions.find(s => s.studentId === user?.id)
  const isOverdue = new Date(assignment.dueDate) < new Date()
  
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              assignment.type === 'exam' ? 'bg-red-100 text-red-800' :
              assignment.type === 'project' ? 'bg-blue-100 text-blue-800' :
              assignment.type === 'quiz' ? 'bg-green-100 text-green-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {assignment.type.toUpperCase()}
            </span>
            {userSubmission && (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                userSubmission.status === 'graded' ? 'bg-green-100 text-green-800' :
                userSubmission.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {userSubmission.status.toUpperCase()}
              </span>
            )}
          </div>
          <p className="text-gray-600 text-sm mb-3">{assignment.description}</p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>📅 Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
            <span>📊 Max Marks: {assignment.maxMarks}</span>
            {userSubmission?.marks !== undefined && (
              <span>🎯 Score: {userSubmission.marks}/{assignment.maxMarks}</span>
            )}
          </div>
        </div>
        <div className="ml-4">
          {!userSubmission ? (
            <button className={`btn-primary text-sm ${
              isOverdue ? 'opacity-50 cursor-not-allowed' : ''
            }`} disabled={isOverdue}>
              {isOverdue ? 'Overdue' : 'Submit'}
            </button>
          ) : (
            <button className="btn-secondary text-sm">View</button>
          )}
        </div>
      </div>
      
      {userSubmission?.feedback && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm font-medium text-blue-900 mb-1">Feedback:</p>
          <p className="text-sm text-blue-800">{userSubmission.feedback}</p>
        </div>
      )}
    </div>
  )
}

function StudentSessionCard({ session }: { session: Session }) {
  const { user } = useApp()
  const userParticipated = session.participants.includes(user?.id || '')
  
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="font-semibold text-gray-900">{session.title}</h3>
            {session.isLive && (
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                LIVE
              </span>
            )}
            {session.audioOnly && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                Audio Only
              </span>
            )}
            {userParticipated && (
              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                Attended
              </span>
            )}
          </div>
          <p className="text-gray-600 text-sm mb-3">{session.description}</p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>👨‍🏫 {session.educatorName}</span>
            <span>⏱️ {session.duration} min</span>
            <span>📅 {new Date(session.scheduledTime).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="ml-4">
          {session.isLive ? (
            <button className="btn-primary text-sm">Join Session</button>
          ) : session.recordingUrl ? (
            <button className="btn-secondary text-sm">View Recording</button>
          ) : (
            <span className="text-xs text-gray-500">Scheduled</span>
          )}
        </div>
      </div>
    </div>
  )
}

function ProgressCard({ progress }: { progress: StudentProgress }) {
  const getGradeColor = (grade: string) => {
    switch (grade.toUpperCase()) {
      case 'A': case 'A+': return 'text-green-600'
      case 'B': case 'B+': return 'text-blue-600'
      case 'C': case 'C+': return 'text-yellow-600'
      default: return 'text-red-600'
    }
  }
  
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg mb-1">{progress.className}</h3>
          <p className="text-primary-600 text-sm mb-2">{progress.subject}</p>
          <div className={`text-2xl font-bold ${getGradeColor(progress.overallGrade)} mb-2`}>
            {progress.overallGrade}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Attendance</p>
          <div className="flex items-center">
            <div className={`text-lg font-semibold ${
              progress.attendance >= 75 ? 'text-green-600' :
              progress.attendance >= 60 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {progress.attendance}%
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Assignment Avg</p>
          <div className="text-lg font-semibold text-gray-900">
            {progress.assignmentScore}%
          </div>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Quiz Avg</p>
          <div className="text-lg font-semibold text-gray-900">
            {progress.quizScore}%
          </div>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Missed Classes</p>
          <div className={`text-lg font-semibold ${
            progress.missedClasses <= 3 ? 'text-green-600' :
            progress.missedClasses <= 6 ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {progress.missedClasses}
          </div>
        </div>
      </div>

      {progress.upcomingDeadlines.length > 0 && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm font-medium text-yellow-900 mb-2">Upcoming Deadlines:</p>
          <div className="space-y-1">
            {progress.upcomingDeadlines.slice(0, 2).map(assignment => (
              <p key={assignment.id} className="text-sm text-yellow-800">
                {assignment.title} - {new Date(assignment.dueDate).toLocaleDateString()}
              </p>
            ))}
          </div>
        </div>
      )}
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