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

    // Mock assignments data for student
    const mockAssignments = [
      {
        id: 'assign1',
        classId: 'class1',
        title: 'Programming Assignment 2',
        description: 'Implement sorting algorithms in your preferred language',
        type: 'homework' as const,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        maxMarks: 100,
        isPublished: true,
        submissions: [],
        createdAt: new Date()
      },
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
      },
      {
        id: 'assign3',
        classId: 'class2',
        title: 'Calculus Problem Set 5',
        description: 'Solve integration problems',
        type: 'homework' as const,
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (overdue)
        maxMarks: 75,
        isPublished: true,
        submissions: [
          {
            id: 'sub1',
            assignmentId: 'assign3',
            studentId: user.id,
            studentName: user.name,
            content: 'Submitted solutions',
            submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            marks: 68,
            feedback: 'Good work! Minor calculation error in problem 3.',
            status: 'graded' as const
          }
        ],
        createdAt: new Date()
      }
    ]

    return NextResponse.json({
      success: true,
      assignments: mockAssignments
    })
  } catch (error) {
    console.error('Student assignments error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}