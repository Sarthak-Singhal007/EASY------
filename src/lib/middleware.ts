// Authentication middleware for protecting routes
import { NextRequest, NextResponse } from 'next/server'
import { validateSession, extractTokenFromHeader, hasPermission } from './auth'

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string
    email: string
    name: string
    role: string
    college: string
  }
}

// Middleware to authenticate requests
export async function authenticateRequest(request: NextRequest): Promise<{
  isAuthenticated: boolean
  user?: any
  response?: NextResponse
}> {
  try {
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)

    if (!token) {
      return {
        isAuthenticated: false,
        response: NextResponse.json(
          { success: false, error: 'Authentication required' },
          { status: 401 }
        )
      }
    }

    const user = await validateSession(token)
    if (!user) {
      return {
        isAuthenticated: false,
        response: NextResponse.json(
          { success: false, error: 'Invalid or expired token' },
          { status: 401 }
        )
      }
    }

    return {
      isAuthenticated: true,
      user
    }
  } catch (error) {
    console.error('Authentication error:', error)
    return {
      isAuthenticated: false,
      response: NextResponse.json(
        { success: false, error: 'Authentication failed' },
        { status: 500 }
      )
    }
  }
}

// Middleware to check role permissions
export function requireRole(allowedRoles: string[]) {
  return (user: any) => {
    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      )
    }
    return null
  }
}

// Middleware to check educator permissions
export function requireEducator(user: any) {
  return requireRole(['educator', 'admin'])(user)
}

// Middleware to check admin permissions
export function requireAdmin(user: any) {
  return requireRole(['admin'])(user)
}

// Protected route wrapper
export async function withAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: any) => Promise<NextResponse>,
  options: {
    roles?: string[]
    requireVerified?: boolean
  } = {}
): Promise<NextResponse> {
  const auth = await authenticateRequest(request)
  
  if (!auth.isAuthenticated) {
    return auth.response!
  }

  // Check role permissions if specified
  if (options.roles && options.roles.length > 0) {
    if (!options.roles.includes(auth.user.role)) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      )
    }
  }

  return handler(request, auth.user)
}

// Extract user from cookies (for client-side auth)
export function getUserFromCookies(request: NextRequest): string | null {
  const authCookie = request.cookies.get('auth-token')
  return authCookie?.value || null
}

// Set authentication cookies
export function setAuthCookies(response: NextResponse, token: string): void {
  response.cookies.set('auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/'
  })
}

// Clear authentication cookies
export function clearAuthCookies(response: NextResponse): void {
  response.cookies.delete('auth-token')
}

// Rate limiting for authentication endpoints
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(
  identifier: string, 
  maxAttempts: number = 5, 
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): boolean {
  const now = Date.now()
  const windowStart = now - windowMs

  // Clean old entries
  rateLimitMap.forEach((value, key) => {
    if (value.resetTime < windowStart) {
      rateLimitMap.delete(key)
    }
  })

  const current = rateLimitMap.get(identifier)
  
  if (!current) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now })
    return true
  }

  if (current.resetTime < windowStart) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now })
    return true
  }

  if (current.count >= maxAttempts) {
    return false
  }

  current.count++
  return true
}

// Get client IP address
export function getClientIP(request: NextRequest): string {
  const xForwardedFor = request.headers.get('x-forwarded-for')
  const xRealIP = request.headers.get('x-real-ip')
  
  if (xForwardedFor) {
    return xForwardedFor.split(',')[0].trim()
  }
  
  if (xRealIP) {
    return xRealIP
  }
  
  return request.ip || 'unknown'
}