// Class join by code API endpoint
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '../../../../lib/middleware'
import { dbHelpers } from '../../../../lib/database'

// Generate UUID function
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// POST join class by code
export async function POST(request: NextRequest) {
  return withAuth(request, async (req, user) => {
    try {
      const body = await req.json()
      const { classCode } = body

      // Validate class code
      if (!classCode || classCode.length !== 6) {
        return NextResponse.json(
          { success: false, error: 'Please enter a valid 6-character class code' },
          { status: 400 }
        )
      }

      // Find class by code
      const classData = dbHelpers.getClassByCode.get(classCode.toUpperCase()) as any
      if (!classData) {
        return NextResponse.json(
          { success: false, error: 'Invalid class code. Please check and try again.' },
          { status: 404 }
        )
      }

      // Check if class is active
      if (!classData.is_active) {
        return NextResponse.json(
          { success: false, error: 'This class is no longer active' },
          { status: 400 }
        )
      }

      // Students can only join classes, educators are automatically part of their classes
      if (user.role !== 'student') {
        return NextResponse.json(
          { success: false, error: 'Only students can join classes using class codes' },
          { status: 403 }
        )
      }

      // Check if already enrolled
      const existingEnrollment = dbHelpers.checkEnrollment.get(classData.id, user.id) as any
      if (existingEnrollment) {
        if (existingEnrollment.enrollment_status === 'active') {
          return NextResponse.json({
            success: true,
            message: 'You are already enrolled in this class',
            class: {
              id: classData.id,
              name: classData.name,
              subject: classData.subject,
              educator_name: classData.educator_name,
              class_code: classData.class_code
            },
            alreadyEnrolled: true
          })
        } else {
          // Reactivate enrollment if previously dropped
          dbHelpers.updateEnrollmentStatus.run('active', classData.id, user.id)
          
          return NextResponse.json({
            success: true,
            message: 'Welcome back! You have been re-enrolled in this class',
            class: {
              id: classData.id,
              name: classData.name,
              subject: classData.subject,
              educator_name: classData.educator_name,
              class_code: classData.class_code
            }
          })
        }
      }

      // Check if class is at capacity
      const currentEnrollments = dbHelpers.getClassEnrollments.all(classData.id) as any[]
      if (currentEnrollments.length >= classData.max_students) {
        return NextResponse.json(
          { success: false, error: 'This class is at full capacity. Please contact your educator.' },
          { status: 400 }
        )
      }

      // Enroll student
      const enrollmentId = generateUUID()
      dbHelpers.enrollStudent.run(enrollmentId, classData.id, user.id, user.name)

      return NextResponse.json({
        success: true,
        message: `Successfully joined ${classData.name}!`,
        class: {
          id: classData.id,
          name: classData.name,
          subject: classData.subject,
          educator_name: classData.educator_name,
          class_code: classData.class_code,
          description: classData.description
        }
      })

    } catch (error) {
      console.error('Join class by code error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to join class. Please try again.' },
        { status: 500 }
      )
    }
  })
}