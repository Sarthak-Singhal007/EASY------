'use client'

import ProtectedRoute from '../../components/ProtectedRoute'
import StudentDashboard from '../../components/student/StudentDashboard'

export default function StudentPage() {
  return (
    <ProtectedRoute allowedRoles={['student']} requireAuth={true}>
      <StudentDashboard />
    </ProtectedRoute>
  )
}