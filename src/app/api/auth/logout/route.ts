// Logout API endpoint
import { NextRequest, NextResponse } from 'next/server'
import { logoutUser, extractTokenFromHeader } from '../../../../lib/auth'
import { clearAuthCookies } from '../../../../lib/middleware'

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No authentication token provided' },
        { status: 400 }
      )
    }

    const success = await logoutUser(token)

    const response = NextResponse.json({
      success,
      message: success ? 'Logout successful' : 'Logout failed'
    })

    // Clear authentication cookie
    clearAuthCookies(response)

    return response

  } catch (error) {
    console.error('Logout API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}