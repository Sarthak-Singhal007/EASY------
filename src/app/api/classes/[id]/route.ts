// Individual class API endpoints
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '../../../../lib/middleware'
import { dbHelpers } from '../../../../lib/database'

interface Context {
  params: {
    id: string
  }
}

// GET single class details
export async function GET(request: NextRequest, { params }: Context) {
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

      // Check if user has access to this class
      const isEducator = classData.educator_id === user.id
      const enrollment = dbHelpers.checkEnrollment.get(classId, user.id) as any
      const isEnrolled = enrollment && enrollment.enrollment_status === 'active'

      if (!isEducator && !isEnrolled && user.role !== 'admin') {
        return NextResponse.json(
          { success: false, error: 'Access denied to this class' },
          { status: 403 }
        )
      }

      // Get additional data based on user role
      let additionalData: any = {}

      if (isEducator || user.role === 'admin') {
        // Educators get enrollment list and full details
        const enrollments = dbHelpers.getClassEnrollments.all(classId) as any[]
        additionalData.enrollments = enrollments
        additionalData.enrollmentCount = enrollments.length
      }

      // Get class materials and announcements for all members
      const materials = dbHelpers.getClassMaterials.all(classId) as any[]
      const announcements = dbHelpers.getClassAnnouncements.all(classId, 10, 0) as any[]
      const assignments = dbHelpers.getClassAssignments.all(classId) as any[]

      return NextResponse.json({
        success: true,
        class: {
          ...classData,
          meeting_schedule: classData.meeting_schedule ? JSON.parse(classData.meeting_schedule) : null,
          materials,
          announcements,
          assignments,
          userRole: isEducator ? 'educator' : 'student',
          isEnrolled,
          ...additionalData
        }
      })

    } catch (error) {
      console.error('Get class error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch class details' },
        { status: 500 }
      )
    }
  })
}

// PUT update class details
export async function PUT(request: NextRequest, { params }: Context) {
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

      // Check if user is the educator of this class
      if (classData.educator_id !== user.id && user.role !== 'admin') {
        return NextResponse.json(
          { success: false, error: 'Only the class educator can update class details' },
          { status: 403 }
        )
      }

      const body = await req.json()
      const { 
        name, 
        description, 
        subject, 
        semester, 
        academicYear, 
        maxStudents, 
        meetingSchedule 
      } = body

      // Validate required fields
      if (!name || !subject) {
        return NextResponse.json(
          { success: false, error: 'Class name and subject are required' },
          { status: 400 }
        )
      }

      const scheduleJson = meetingSchedule ? JSON.stringify(meetingSchedule) : null

      dbHelpers.updateClass.run(
        name,
        description || '',
        subject,
        semester || '',
        academicYear || '',
        maxStudents || 50,
        scheduleJson,
        classId
      )

      const updatedClass = dbHelpers.getClassById.get(classId)

      return NextResponse.json({
        success: true,
        message: 'Class updated successfully',
        class: updatedClass
      })

    } catch (error) {
      console.error('Update class error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to update class' },
        { status: 500 }
      )
    }
  })
}

// DELETE deactivate class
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

      // Check if user is the educator of this class
      if (classData.educator_id !== user.id && user.role !== 'admin') {
        return NextResponse.json(
          { success: false, error: 'Only the class educator can deactivate the class' },
          { status: 403 }
        )
      }

      dbHelpers.deactivateClass.run(classId)

      return NextResponse.json({
        success: true,
        message: 'Class deactivated successfully'
      })

    } catch (error) {
      console.error('Delete class error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to deactivate class' },
        { status: 500 }
      )
    }
  })
}