// Registration API endpoint
import { NextRequest, NextResponse } from 'next/server'
import { registerUser } from '../../../../lib/auth'
import { checkRateLimit, getClientIP } from '../../../../lib/middleware'

export async function POST(request: NextRequest) {
  try {
    const clientIP = getClientIP(request)
    
    // Rate limiting
    if (!checkRateLimit(`register:${clientIP}`, 3, 10 * 60 * 1000)) { // 3 attempts per 10 minutes
      return NextResponse.json(
        { success: false, error: 'Too many registration attempts. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { email, name, password, role, college } = body

    // Validate required fields
    if (!email || !name || !password || !role || !college) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate role
    if (!['student', 'educator'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role specified' },
        { status: 400 }
      )
    }

    const result = await registerUser({
      email,
      name,
      password,
      role,
      college
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      user: {
        id: result.user!.id,
        email: result.user!.email,
        name: result.user!.name,
        role: result.user!.role,
        college: result.user!.college
      }
    })

  } catch (error) {
    console.error('Registration API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}