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

    if (!user || user.role !== 'student') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Mock timetable data for student
    const mockTimetable = [
      {
        id: '1',
        classId: 'class1',
        className: 'Computer Science Fundamentals',
        subject: 'Computer Science',
        educatorName: 'Dr. Smith',
        dayOfWeek: 1, // Monday
        startTime: '09:00',
        endTime: '10:30',
        room: 'Lab 1',
        sessionType: 'lecture' as const,
        isLive: false
      },
      {
        id: '2',
        classId: 'class1',
        className: 'Computer Science Fundamentals',
        subject: 'Computer Science',
        educatorName: 'Dr. Smith',
        dayOfWeek: 3, // Wednesday
        startTime: '14:00',
        endTime: '15:30',
        room: 'Lab 2',
        sessionType: 'practical' as const,
        isLive: false
      },
      {
        id: '3',
        classId: 'class2',
        className: 'Mathematics for Engineering',
        subject: 'Mathematics',
        educatorName: 'Prof. Johnson',
        dayOfWeek: 2, // Tuesday
        startTime: '11:00',
        endTime: '12:30',
        room: 'Room 101',
        sessionType: 'tutorial' as const,
        isLive: false
      },
      {
        id: '4',
        classId: 'class3',
        className: 'Physics Fundamentals',
        subject: 'Physics',
        educatorName: 'Dr. Brown',
        dayOfWeek: 4, // Thursday
        startTime: '10:00',
        endTime: '11:30',
        room: 'Physics Lab',
        sessionType: 'practical' as const,
        isLive: false
      }
    ]

    return NextResponse.json({
      success: true,
      timetable: mockTimetable
    })
  } catch (error) {
    console.error('Student timetable error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}