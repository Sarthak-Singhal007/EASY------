import { NextRequest } from 'next/server'
import { dbHelpers } from '../../../lib/database'

// Get all active sessions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const classId = searchParams.get('class')
    
    let sessions: any[]
    
    if (classId) {
      // Get sessions for specific class
      sessions = dbHelpers.getSessionsByClass.all(classId) as any[]
    } else {
      // Get all active sessions
      sessions = dbHelpers.getActiveSessions.all() as any[]
    }
    
    // Add participant counts
    const sessionsWithCounts = sessions.map((session: any) => {
      const participants = dbHelpers.getSessionParticipants.all(session.id) as any[]
      return {
        ...session,
        participants: participants.map((p: any) => p.user_id),
        participantCount: participants.length
      }
    })

    return Response.json({
      success: true,
      sessions: sessionsWithCounts
    })
  } catch (error) {
    console.error('Error fetching sessions:', error)
    return Response.json(
      { success: false, error: 'Failed to fetch sessions' },
      { status: 500 }
    )
  }
}

// Create a new session (educators only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      description,
      educatorId,
      educatorName,
      subject,
      scheduledTime,
      duration,
      compressionLevel = 'medium',
      audioOnly = false,
      classId = null
    } = body

    // Validate required fields
    if (!title || !educatorId || !subject || !scheduledTime || !duration) {
      return Response.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    dbHelpers.createSession.run(
      sessionId,
      title,
      description || '',
      educatorId,
      educatorName,
      subject,
      scheduledTime,
      duration,
      compressionLevel,
      audioOnly ? 1 : 0,
      classId
    )

    const session = dbHelpers.getSessionById.get(sessionId) as any

    return Response.json({
      success: true,
      session: {
        ...session,
        participants: [],
        participantCount: 0
      }
    })
  } catch (error) {
    console.error('Error creating session:', error)
    return Response.json(
      { success: false, error: 'Failed to create session' },
      { status: 500 }
    )
  }
}