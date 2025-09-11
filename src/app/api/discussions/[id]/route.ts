// Individual discussion post API endpoints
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

interface Context {
  params: {
    id: string
  }
}

// GET single discussion post with replies
export async function GET(request: NextRequest, { params }: Context) {
  try {
    const postId = params.id

    // Get the post
    const post = dbHelpers.getDiscussionPostById.get(postId) as any
    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Discussion post not found' },
        { status: 404 }
      )
    }

    // Update view count
    dbHelpers.updatePostViewCount.run(postId)

    // Get replies
    const replies = dbHelpers.getDiscussionReplies.all(postId) as any[]

    return NextResponse.json({
      success: true,
      post: {
        ...post,
        view_count: post.view_count + 1
      },
      replies
    })

  } catch (error) {
    console.error('Get discussion post error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch discussion post' },
      { status: 500 }
    )
  }
}

// POST reply to discussion
export async function POST(request: NextRequest, { params }: Context) {
  return withAuth(request, async (req, user) => {
    try {
      const postId = params.id
      const body = await req.json()
      const { content, parentReplyId } = body

      // Validate required fields
      if (!content) {
        return NextResponse.json(
          { success: false, error: 'Reply content is required' },
          { status: 400 }
        )
      }

      // Validate content length
      if (content.length < 1 || content.length > 5000) {
        return NextResponse.json(
          { success: false, error: 'Reply content must be between 1 and 5000 characters' },
          { status: 400 }
        )
      }

      // Check if post exists
      const post = dbHelpers.getDiscussionPostById.get(postId)
      if (!post) {
        return NextResponse.json(
          { success: false, error: 'Discussion post not found' },
          { status: 404 }
        )
      }

      const replyId = generateUUID()

      // Create reply
      dbHelpers.createDiscussionReply.run(
        replyId,
        postId,
        content,
        user.id,
        user.name,
        parentReplyId || null
      )

      // Update post reply count
      dbHelpers.updatePostReplyCount.run(postId)

      const newReply = dbHelpers.getDiscussionReplies.all(postId).find((r: any) => r.id === replyId)

      return NextResponse.json({
        success: true,
        message: 'Reply posted successfully',
        reply: newReply
      })

    } catch (error) {
      console.error('Create reply error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to post reply' },
        { status: 500 }
      )
    }
  })
}