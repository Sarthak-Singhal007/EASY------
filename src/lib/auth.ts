// Authentication utilities for EASYकक्षा
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { dbHelpers } from './database'

// Generate UUID function
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = '7d'
const SESSION_EXPIRES_HOURS = 24 * 7 // 7 days

export interface AuthUser {
  id: string
  email: string
  name: string
  role: 'student' | 'educator' | 'admin'
  college: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  name: string
  password: string
  role: 'student' | 'educator'
  college: string
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

// Verify password
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Generate JWT token
export function generateToken(user: AuthUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

// Verify JWT token
export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return {
      id: decoded.id,
      email: decoded.email,
      name: '', // Will be filled from database
      role: decoded.role,
      college: '' // Will be filled from database
    }
  } catch (error) {
    return null
  }
}

// Hash token for storage
export function hashToken(token: string): string {
  return bcrypt.hashSync(token, 10)
}

// Register new user
export async function registerUser(userData: RegisterData): Promise<{ success: boolean; user?: AuthUser; error?: string }> {
  try {
    // Check if user already exists
    const existingUser = dbHelpers.getUserByEmail.get(userData.email) as any
    if (existingUser) {
      return { success: false, error: 'Email already registered' }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(userData.email)) {
      return { success: false, error: 'Invalid email format' }
    }

    // Validate password strength
    if (userData.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long' }
    }

    // Hash password
    const hashedPassword = await hashPassword(userData.password)
    const userId = generateUUID()

    // Create user
    dbHelpers.createUser.run(
      userId,
      userData.email.toLowerCase(),
      userData.name,
      hashedPassword,
      userData.role,
      userData.college
    )

    const user: AuthUser = {
      id: userId,
      email: userData.email.toLowerCase(),
      name: userData.name,
      role: userData.role,
      college: userData.college
    }

    return { success: true, user }
  } catch (error) {
    console.error('Registration error:', error)
    return { success: false, error: 'Registration failed. Please try again.' }
  }
}

// Login user
export async function loginUser(credentials: LoginCredentials): Promise<{ success: boolean; user?: AuthUser; token?: string; error?: string }> {
  try {
    // Get user with password hash
    const dbUser = dbHelpers.getUserByEmailForAuth.get(credentials.email.toLowerCase()) as any
    if (!dbUser) {
      return { success: false, error: 'Invalid email or password' }
    }

    // Verify password
    const isValidPassword = await verifyPassword(credentials.password, dbUser.password_hash)
    if (!isValidPassword) {
      return { success: false, error: 'Invalid email or password' }
    }

    const user: AuthUser = {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
      college: dbUser.college
    }

    // Generate token
    const token = generateToken(user)

    // Create session
    await createUserSession(user.id, token, {
      userAgent: '', // Will be filled from request
      ipAddress: '' // Will be filled from request
    })

    // Update user online status
    dbHelpers.updateUserConnectionStatus.run(1, 'good', user.id)

    return { success: true, user, token }
  } catch (error) {
    console.error('Login error:', error)
    return { success: false, error: 'Login failed. Please try again.' }
  }
}

// Create user session
export async function createUserSession(
  userId: string, 
  token: string, 
  sessionInfo: { userAgent: string; ipAddress: string }
): Promise<void> {
  const sessionId = generateUUID()
  const tokenHash = hashToken(token)
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + SESSION_EXPIRES_HOURS)

  dbHelpers.createUserSession.run(
    sessionId,
    userId,
    tokenHash,
    sessionInfo.userAgent,
    sessionInfo.ipAddress,
    expiresAt.toISOString()
  )
}

// Validate session
export async function validateSession(token: string): Promise<AuthUser | null> {
  try {
    const tokenHash = hashToken(token)
    const session = dbHelpers.getValidSession.get(tokenHash) as any
    
    if (!session) {
      return null
    }

    // Update last accessed time
    dbHelpers.updateSessionAccess.run(tokenHash)

    return {
      id: session.user_id,
      email: session.email,
      name: session.name,
      role: session.role,
      college: session.college
    }
  } catch (error) {
    console.error('Session validation error:', error)
    return null
  }
}

// Logout user
export async function logoutUser(token: string): Promise<boolean> {
  try {
    const tokenHash = hashToken(token)
    dbHelpers.invalidateSession.run(tokenHash)
    return true
  } catch (error) {
    console.error('Logout error:', error)
    return false
  }
}

// Logout all sessions for user
export async function logoutAllSessions(userId: string): Promise<boolean> {
  try {
    dbHelpers.invalidateAllUserSessions.run(userId)
    return true
  } catch (error) {
    console.error('Logout all sessions error:', error)
    return false
  }
}

// Validate role permissions
export function hasPermission(userRole: string, requiredRole: string): boolean {
  const roleHierarchy = {
    admin: 3,
    educator: 2,
    student: 1
  }

  const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0
  const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0

  return userLevel >= requiredLevel
}

// Extract token from Authorization header
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  return authHeader.substring(7)
}

// Generate secure random string for tokens
export function generateSecureToken(): string {
  return generateUUID() + '-' + Date.now().toString(36)
}