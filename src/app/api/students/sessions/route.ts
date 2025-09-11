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

    // Mock sessions data for student
    const mockSessions = [
      {
        id: 'session1',
        title: 'Introduction to Data Structures',
        description: 'We will cover arrays, linked lists, and basic operations',
        educatorId: 'edu1',
        educatorName: 'Dr. Smith',
        subject: 'Computer Science',
        scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        duration: 90,
        isLive: false,
        recordingUrl: '',
        materialsUrl: '',
        participants: [],
        maxParticipants: 50,
        compressionLevel: 'medium' as const,
        audioOnly: false
      },
      {
        id: 'session2',
        title: 'Calculus - Integration Techniques',
        description: 'Advanced integration methods and applications',
        educatorId: 'edu2',
        educatorName: 'Prof. Johnson',
        subject: 'Mathematics',
        scheduledTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        duration: 60,
        isLive: false,
        recordingUrl: '/recordings/session2.mp4',
        materialsUrl: '/materials/calc-integration.pdf',
        participants: [user.id, 'student2', 'student3'],
        maxParticipants: 40,
        compressionLevel: 'high' as const,
        audioOnly: true
      },
      {
        id: 'session3',
        title: 'Physics Lab - Wave Mechanics',
        description: 'Hands-on experiments with wave properties',
        educatorId: 'edu3',
        educatorName: 'Dr. Brown',
        subject: 'Physics',
        scheduledTime: new Date(), // Live now
        duration: 120,
        isLive: true,
        recordingUrl: '',
        materialsUrl: '/materials/wave-mechanics-guide.pdf',
        participants: [user.id, 'student1', 'student4', 'student5'],
        maxParticipants: 25,
        compressionLevel: 'low' as const,
        audioOnly: false
      }
    ]

    return NextResponse.json({
      success: true,
      sessions: mockSessions
    })
  } catch (error) {
    console.error('Student sessions error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}