import { NextRequest } from 'next/server'
import { dbHelpers } from '../../../../lib/database'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sessionId = params.id
    const session = dbHelpers.getSessionById.get(sessionId) as any

    if (!session) {
      return Response.json(
        { success: false, error: 'Session not found' },
        { status: 404 }
      )
    }

    const participants = dbHelpers.getSessionParticipants.all(sessionId) as any[]
    const messages = dbHelpers.getSessionMessages.all(sessionId, 50) as any[]

    return Response.json({
      success: true,
      session: {
        ...session,
        participants: participants.map((p: any) => ({
          id: p.user_id,
          name: p.name,
          avatar: p.avatar,
          joinedAt: p.joined_at,
          participationScore: p.participation_score
        })),
        participantCount: participants.length,
        recentMessages: messages.reverse() // Show oldest first
      }
    })
  } catch (error) {
    console.error('Error fetching session:', error)
    return Response.json(
      { success: false, error: 'Failed to fetch session' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sessionId = params.id
    const body = await request.json()
    const { isLive, recordingUrl } = body

    if (isLive !== undefined) {
      dbHelpers.updateSessionLiveStatus.run(isLive ? 1 : 0, sessionId)
    }

    const session = dbHelpers.getSessionById.get(sessionId) as any

    return Response.json({
      success: true,
      session
    })
  } catch (error) {
    console.error('Error updating session:', error)
    return Response.json(
      { success: false, error: 'Failed to update session' },
      { status: 500 }
    )
  }
}