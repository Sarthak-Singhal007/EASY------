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

    // Mock announcements data for student
    const mockAnnouncements = [
      {
        id: 'ann1',
        classId: 'class1',
        title: 'Mid-term Exam Schedule Released',
        content: 'The mid-term examinations will be conducted from March 15-20. Please check the detailed schedule on the class portal.',
        priority: 'high' as const,
        isPublished: true,
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdBy: 'educator1',
        createdByName: 'Dr. Smith',
        readBy: []
      },
      {
        id: 'ann2',
        classId: null, // Global announcement
        title: 'Network Maintenance scheduled',
        content: 'The campus network will undergo maintenance on Saturday 2-4 PM. Online classes may be affected.',
        priority: 'medium' as const,
        isPublished: true,
        publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdBy: 'admin1',
        createdByName: 'IT Admin',
        readBy: []
      },
      {
        id: 'ann3',
        classId: 'class3',
        title: 'Lab Session Rescheduled',
        content: 'Tomorrow\'s physics lab session has been moved from 2 PM to 4 PM due to equipment calibration.',
        priority: 'medium' as const,
        isPublished: true,
        publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        createdBy: 'educator3',
        createdByName: 'Dr. Brown',
        readBy: []
      }
    ]

    return NextResponse.json({
      success: true,
      announcements: mockAnnouncements
    })
  } catch (error) {
    console.error('Student announcements error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}