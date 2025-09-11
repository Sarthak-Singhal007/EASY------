// Leave session API endpoint
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '../../../../../lib/middleware'
import { dbHelpers } from '../../../../../lib/database'

// POST - Leave a session
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req, user) => {
    try {
      const sessionId = params.id
      const body = await req.json()
      const { participationScore = 0 } = body

      // Check if session exists
      const session = dbHelpers.getSessionById.get(sessionId) as any
      if (!session) {
        return NextResponse.json(
          { success: false, error: 'Session not found' },
          { status: 404 }
        )
      }

      // Remove user from session
      dbHelpers.removeSessionParticipant.run(sessionId, user.id)

      // Record analytics
      dbHelpers.recordSessionLeave.run(user.id, sessionId)
      if (participationScore > 0) {
        dbHelpers.updateParticipationScore.run(participationScore, user.id, sessionId)
      }

      const participants = dbHelpers.getSessionParticipants.all(sessionId) as any[]

      return NextResponse.json({
        success: true,
        message: 'Successfully left session',
        participantCount: participants.length
      })

    } catch (error) {
      console.error('Leave session error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to leave session' },
        { status: 500 }
      )
    }
  })
}