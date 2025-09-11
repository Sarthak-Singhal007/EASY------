'use client'

import ProtectedRoute from '../../components/ProtectedRoute'
import EducatorDashboard from '../../components/educator/EducatorDashboard'

export default function EducatorPage() {
  return (
    <ProtectedRoute allowedRoles={['educator']} requireAuth={true}>
      <EducatorDashboard />
    </ProtectedRoute>
  )
}