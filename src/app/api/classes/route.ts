// Classes API endpoints
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '../../../lib/middleware'
import { dbHelpers } from '../../../lib/database'

// Generate UUID function
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// Generate class code
function generateClassCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// GET classes for educator or student
export async function GET(request: NextRequest) {
  return withAuth(request, async (req, user) => {
    try {
      const { searchParams } = new URL(request.url)
      const type = searchParams.get('type') || 'teaching' // 'teaching' or 'enrolled'

      let classes: any[]

      if (user.role === 'educator' || type === 'teaching') {
        // Get classes where user is the educator
        classes = dbHelpers.getClassesByEducator.all(user.id) as any[]
      } else {
        // Get classes where user is enrolled as student
        classes = dbHelpers.getStudentEnrollments.all(user.id) as any[]
      }

      return NextResponse.json({
        success: true,
        classes
      })

    } catch (error) {
      console.error('Get classes error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to fetch classes' },
        { status: 500 }
      )
    }
  })
}

// POST create new class
export async function POST(request: NextRequest) {
  return withAuth(request, async (req, user) => {
    try {
      // Only educators can create classes
      if (user.role !== 'educator' && user.role !== 'admin') {
        return NextResponse.json(
          { success: false, error: 'Only educators can create classes' },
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
        maxStudents = 50, 
        meetingSchedule 
      } = body

      // Validate required fields
      if (!name || !subject) {
        return NextResponse.json(
          { success: false, error: 'Class name and subject are required' },
          { status: 400 }
        )
      }

      // Validate name length
      if (name.length < 3 || name.length > 100) {
        return NextResponse.json(
          { success: false, error: 'Class name must be between 3 and 100 characters' },
          { status: 400 }
        )
      }

      const classId = generateUUID()
      let classCode = generateClassCode()
      
      // Ensure unique class code
      let attempts = 0
      while (dbHelpers.getClassByCode.get(classCode) && attempts < 10) {
        classCode = generateClassCode()
        attempts++
      }

      if (attempts >= 10) {
        return NextResponse.json(
          { success: false, error: 'Failed to generate unique class code' },
          { status: 500 }
        )
      }

      const scheduleJson = meetingSchedule ? JSON.stringify(meetingSchedule) : null

      dbHelpers.createClass.run(
        classId,
        name,
        description || '',
        subject,
        user.id,
        user.name,
        classCode,
        semester || '',
        academicYear || '',
        maxStudents,
        scheduleJson
      )

      const newClass = dbHelpers.getClassById.get(classId)

      return NextResponse.json({
        success: true,
        message: 'Class created successfully',
        class: newClass
      })

    } catch (error) {
      console.error('Create class error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to create class' },
        { status: 500 }
      )
    }
  })
}