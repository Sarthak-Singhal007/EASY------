// Join session API endpoint
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '../../../../../lib/middleware'
import { dbHelpers } from '../../../../../lib/database'

// POST - Join a session
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req, user) => {
    try {
      const sessionId = params.id

      // Get session details
      const session = dbHelpers.getSessionById.get(sessionId) as any
      if (!session) {
        return NextResponse.json(
          { success: false, error: 'Session not found' },
          { status: 404 }
        )
      }

      // Check if session is live or upcoming
      const now = new Date()
      const sessionTime = new Date(session.scheduled_time)
      const sessionEndTime = new Date(sessionTime.getTime() + session.duration * 60000)

      if (!session.is_live && sessionTime > now) {
        return NextResponse.json(
          { success: false, error: 'Session has not started yet' },
          { status: 400 }
        )
      }

      if (sessionEndTime < now && !session.recording_url) {
        return NextResponse.json(
          { success: false, error: 'Session has ended and no recording is available' },
          { status: 400 }
        )
      }

      // Check if session is at capacity
      const currentParticipants = dbHelpers.getSessionParticipants.all(sessionId) as any[]
      if (currentParticipants.length >= session.max_participants) {
        return NextResponse.json(
          { success: false, error: 'Session is at full capacity' },
          { status: 400 }
        )
      }

      // Add user to session
      dbHelpers.addSessionParticipant.run(sessionId, user.id)

      // Record analytics
      const analyticsId = `analytics_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      dbHelpers.recordSessionJoin.run(analyticsId, user.id, sessionId)

      // Update user connection status
      dbHelpers.updateUserConnectionStatus.run(1, 'good', user.id)

      const participants = dbHelpers.getSessionParticipants.all(sessionId) as any[]

      return NextResponse.json({
        success: true,
        message: 'Successfully joined session',
        session: {
          id: session.id,
          title: session.title,
          educator_name: session.educator_name,
          is_live: session.is_live,
          participants_count: participants.length,
          max_participants: session.max_participants
        }
      })

    } catch (error) {
      console.error('Join session error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to join session' },
        { status: 500 }
      )
    }
  })
}