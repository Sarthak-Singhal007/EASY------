import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const user = await verifyToken(token)

    if (!user || user.role !== 'educator') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Mock stats data for educator
    const mockStats = {
      totalClasses: 3,
      totalStudents: 85,
      activeStudents: 72,
      avgAttendance: 82,
      avgPerformance: 78,
      pendingAssignments: 5,
      upcomingSessions: 2,
      todaysClasses: [
        {
          id: '1',
          classId: 'class1',
          className: 'Computer Science Fundamentals',
          subject: 'Computer Science',
          educatorName: user.name,
          dayOfWeek: new Date().getDay(),
          startTime: '09:00',
          endTime: '10:30',
          room: 'Lab 1',
          sessionType: 'lecture' as const,
          isLive: false
        }
      ]
    }

    return NextResponse.json({
      success: true,
      stats: mockStats
    })
  } catch (error) {
    console.error('Educator stats error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}