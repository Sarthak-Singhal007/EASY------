// Get current user API endpoint
import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '../../../../lib/middleware'

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth.isAuthenticated) {
      return auth.response!
    }

    return NextResponse.json({
      success: true,
      user: {
        id: auth.user.id,
        email: auth.user.email,
        name: auth.user.name,
        role: auth.user.role,
        college: auth.user.college
      }
    })

  } catch (error) {
    console.error('Me API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}