// Class enrollment API endpoints
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '../../../../../lib/middleware'
import { dbHelpers } from '../../../../../lib/database'

// Generate UUID function
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

interface Context {
  params: {
    id: string
  }
}

// POST enroll in class
export async function POST(request: NextRequest, { params }: Context) {
  return withAuth(request, async (req, user) => {
    try {
      const classId = params.id
      const body = await req.json()
      const { classCode } = body

      let classData: any

      // If classCode is provided, find class by code, otherwise use classId
      if (classCode) {
        classData = dbHelpers.getClassByCode.get(classCode) as any
        if (!classData) {
          return NextResponse.json(
            { success: false, error: 'Invalid class code' },
            { status: 404 }
          )
        }
      } else {
        classData = dbHelpers.getClassById.get(classId) as any
        if (!classData) {
          return NextResponse.json(
            { success: false, error: 'Class not found' },
            { status: 404 }
          )
        }
      }

      const actualClassId = classData.id

      // Check if class is active
      if (!classData.is_active) {
        return NextResponse.json(
          { success: false, error: 'This class is no longer active' },
          { status: 400 }
        )
      }

      // Students can only enroll in classes
      if (user.role !== 'student') {
        return NextResponse.json(
          { success: false, error: 'Only students can enroll in classes' },
          { status: 403 }
        )
      }

      // Check if already enrolled
      const existingEnrollment = dbHelpers.checkEnrollment.get(actualClassId, user.id) as any
      if (existingEnrollment) {
        if (existingEnrollment.enrollment_status === 'active') {
          return NextResponse.json(
            { success: false, error: 'You are already enrolled in this class' },
            { status: 400 }
          )
        } else {
          // Reactivate enrollment if previously dropped
          dbHelpers.updateEnrollmentStatus.run('active', actualClassId, user.id)
          
          return NextResponse.json({
            success: true,
            message: 'Successfully re-enrolled in class',
            class: classData
          })
        }
      }

      // Check if class is at capacity
      const currentEnrollments = dbHelpers.getClassEnrollments.all(actualClassId) as any[]
      if (currentEnrollments.length >= classData.max_students) {
        return NextResponse.json(
          { success: false, error: 'Class is at full capacity' },
          { status: 400 }
        )
      }

      // Enroll student
      const enrollmentId = generateUUID()
      dbHelpers.enrollStudent.run(enrollmentId, actualClassId, user.id, user.name)

      return NextResponse.json({
        success: true,
        message: 'Successfully enrolled in class',
        class: {
          id: classData.id,
          name: classData.name,
          subject: classData.subject,
          educator_name: classData.educator_name,
          class_code: classData.class_code
        }
      })

    } catch (error) {
      console.error('Enroll in class error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to enroll in class' },
        { status: 500 }
      )
    }
  })
}

// DELETE leave class
export async function DELETE(request: NextRequest, { params }: Context) {
  return withAuth(request, async (req, user) => {
    try {
      const classId = params.id

      // Get class details
      const classData = dbHelpers.getClassById.get(classId) as any
      if (!classData) {
        return NextResponse.json(
          { success: false, error: 'Class not found' },
          { status: 404 }
        )
      }

      // Check if user is enrolled
      const enrollment = dbHelpers.checkEnrollment.get(classId, user.id) as any
      if (!enrollment || enrollment.enrollment_status !== 'active') {
        return NextResponse.json(
          { success: false, error: 'You are not enrolled in this class' },
          { status: 400 }
        )
      }

      // Update enrollment status to dropped
      dbHelpers.updateEnrollmentStatus.run('dropped', classId, user.id)

      return NextResponse.json({
        success: true,
        message: 'Successfully left the class'
      })

    } catch (error) {
      console.error('Leave class error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to leave class' },
        { status: 500 }
      )
    }
  })
}