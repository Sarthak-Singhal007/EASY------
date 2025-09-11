// Discussion posts API endpoints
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

// GET discussions with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    let posts: any[]

    if (category && category !== 'all') {
      posts = dbHelpers.getDiscussionPostsByCategory.all(category, limit, offset) as any[]
    } else {
      posts = dbHelpers.getDiscussionPosts.all(limit, offset) as any[]
    }

    return NextResponse.json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    })

  } catch (error) {
    console.error('Get discussions error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch discussions' },
      { status: 500 }
    )
  }
}

// POST new discussion
export async function POST(request: NextRequest) {
  return withAuth(request, async (req, user) => {
    try {
      const body = await req.json()
      const { title, content, category, tags } = body

      // Validate required fields
      if (!title || !content || !category) {
        return NextResponse.json(
          { success: false, error: 'Title, content, and category are required' },
          { status: 400 }
        )
      }

      // Validate title length
      if (title.length < 5 || title.length > 200) {
        return NextResponse.json(
          { success: false, error: 'Title must be between 5 and 200 characters' },
          { status: 400 }
        )
      }

      // Validate content length
      if (content.length < 10 || content.length > 10000) {
        return NextResponse.json(
          { success: false, error: 'Content must be between 10 and 10000 characters' },
          { status: 400 }
        )
      }

      const postId = generateUUID()
      const tagsJson = tags ? JSON.stringify(tags) : null

      dbHelpers.createDiscussionPost.run(
        postId,
        title,
        content,
        user.id,
        user.name,
        category,
        tagsJson
      )

      const newPost = dbHelpers.getDiscussionPostById.get(postId)

      return NextResponse.json({
        success: true,
        message: 'Discussion post created successfully',
        post: newPost
      })

    } catch (error) {
      console.error('Create discussion error:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to create discussion post' },
        { status: 500 }
      )
    }
  })
}