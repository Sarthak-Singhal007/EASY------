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

    // Mock progress data for student
    const mockProgress = [
      {
        classId: 'class1',
        className: 'Computer Science Fundamentals',
        subject: 'Computer Science',
        attendance: 85,
        assignmentScore: 78,
        quizScore: 82,
        overallGrade: 'B+',
        lastActivity: new Date(),
        missedClasses: 2,
        upcomingDeadlines: [
          {
            id: 'assign1',
            classId: 'class1',
            title: 'Programming Assignment 2',
            description: 'Implement sorting algorithms',
            type: 'homework' as const,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            maxMarks: 100,
            isPublished: true,
            submissions: [],
            createdAt: new Date()
          }
        ]
      },
      {
        classId: 'class2',
        className: 'Mathematics for Engineering',
        subject: 'Mathematics',
        attendance: 92,
        assignmentScore: 88,
        quizScore: 85,
        overallGrade: 'A-',
        lastActivity: new Date(),
        missedClasses: 1,
        upcomingDeadlines: []
      },
      {
        classId: 'class3',
        className: 'Physics Fundamentals',
        subject: 'Physics',
        attendance: 76,
        assignmentScore: 72,
        quizScore: 75,
        overallGrade: 'B',
        lastActivity: new Date(),
        missedClasses: 4,
        upcomingDeadlines: [
          {
            id: 'assign2',
            classId: 'class3',
            title: 'Lab Report 3',
            description: 'Wave mechanics experiment analysis',
            type: 'project' as const,
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
            maxMarks: 50,
            isPublished: true,
            submissions: [],
            createdAt: new Date()
          }
        ]
      }
    ]

    return NextResponse.json({
      success: true,
      progress: mockProgress
    })
  } catch (error) {
    console.error('Student progress error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}