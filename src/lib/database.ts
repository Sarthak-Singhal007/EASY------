// SQLite database setup optimized for rural deployment
import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'rural_classroom.db')

// Ensure data directory exists
import fs from 'fs'
const dataDir = path.dirname(DB_PATH)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

export const db = new Database(DB_PATH)

// Enable WAL mode for better performance with rural networks
db.pragma('journal_mode = WAL')
db.pragma('synchronous = NORMAL')
db.pragma('cache_size = 1000000')
db.pragma('temp_store = MEMORY')

// Initialize database schema
export function initializeDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT CHECK(role IN ('student', 'educator', 'admin')) NOT NULL,
      college TEXT NOT NULL,
      avatar TEXT,
      is_online BOOLEAN DEFAULT FALSE,
      last_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
      connection_quality TEXT DEFAULT 'good',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Colleges table
  db.exec(`
    CREATE TABLE IF NOT EXISTS colleges (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      students_count INTEGER DEFAULT 0,
      educators_count INTEGER DEFAULT 0,
      infrastructure_level TEXT CHECK(infrastructure_level IN ('basic', 'moderate', 'good')) DEFAULT 'basic',
      average_bandwidth INTEGER DEFAULT 100,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      educator_id TEXT NOT NULL,
      educator_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      scheduled_time DATETIME NOT NULL,
      duration INTEGER NOT NULL,
      is_live BOOLEAN DEFAULT FALSE,
      recording_url TEXT,
      materials_url TEXT,
      max_participants INTEGER DEFAULT 50,
      compression_level TEXT DEFAULT 'medium',
      audio_only BOOLEAN DEFAULT FALSE,
      class_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (educator_id) REFERENCES users (id),
      FOREIGN KEY (class_id) REFERENCES classes (id)
    )
  `)

  // Session participants
  db.exec(`
    CREATE TABLE IF NOT EXISTS session_participants (
      session_id TEXT,
      user_id TEXT,
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      left_at DATETIME,
      participation_score REAL DEFAULT 0,
      PRIMARY KEY (session_id, user_id),
      FOREIGN KEY (session_id) REFERENCES sessions (id),
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `)

  // Messages table for chat/discussion
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      content TEXT NOT NULL,
      message_type TEXT CHECK(message_type IN ('text', 'poll', 'quiz', 'announcement')) DEFAULT 'text',
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions (id),
      FOREIGN KEY (sender_id) REFERENCES users (id)
    )
  `)

  // Quizzes table
  db.exec(`
    CREATE TABLE IF NOT EXISTS quizzes (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      title TEXT NOT NULL,
      time_limit INTEGER,
      is_active BOOLEAN DEFAULT TRUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions (id)
    )
  `)

  // Quiz questions
  db.exec(`
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id TEXT PRIMARY KEY,
      quiz_id TEXT NOT NULL,
      question TEXT NOT NULL,
      options TEXT NOT NULL, -- JSON array
      correct_answer INTEGER NOT NULL,
      explanation TEXT,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (quiz_id) REFERENCES quizzes (id)
    )
  `)

  // Quiz results
  db.exec(`
    CREATE TABLE IF NOT EXISTS quiz_results (
      id TEXT PRIMARY KEY,
      quiz_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      answers TEXT NOT NULL, -- JSON array
      score REAL NOT NULL,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (quiz_id) REFERENCES quizzes (id),
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `)

  // Polls table
  db.exec(`
    CREATE TABLE IF NOT EXISTS polls (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      question TEXT NOT NULL,
      options TEXT NOT NULL, -- JSON array
      votes TEXT DEFAULT '{}', -- JSON object
      is_active BOOLEAN DEFAULT TRUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions (id)
    )
  `)

  // Downloadable content
  db.exec(`
    CREATE TABLE IF NOT EXISTS downloadable_content (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content_type TEXT CHECK(content_type IN ('video', 'audio', 'document', 'slides')) NOT NULL,
      url TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      compression_level TEXT DEFAULT 'medium',
      download_count INTEGER DEFAULT 0,
      is_available BOOLEAN DEFAULT TRUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions (id)
    )
  `)

  // Analytics table
  db.exec(`
    CREATE TABLE IF NOT EXISTS analytics (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      join_time DATETIME NOT NULL,
      leave_time DATETIME,
      participation_score REAL DEFAULT 0,
      questions_asked INTEGER DEFAULT 0,
      quizzes_taken INTEGER DEFAULT 0,
      average_score REAL DEFAULT 0,
      connection_issues INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id),
      FOREIGN KEY (session_id) REFERENCES sessions (id)
    )
  `)

  // Offline sync queue for rural networks
  db.exec(`
    CREATE TABLE IF NOT EXISTS offline_sync_queue (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      data TEXT NOT NULL, -- JSON data
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      synced_at DATETIME,
      is_synced BOOLEAN DEFAULT FALSE,
      retry_count INTEGER DEFAULT 0
    )
  `)

  // Notifications
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      notification_type TEXT CHECK(notification_type IN ('info', 'warning', 'success', 'error')) DEFAULT 'info',
      is_read BOOLEAN DEFAULT FALSE,
      action_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `)

  // Discussion board posts
  db.exec(`
    CREATE TABLE IF NOT EXISTS discussion_posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      author_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      category TEXT NOT NULL,
      tags TEXT, -- JSON array
      is_pinned BOOLEAN DEFAULT FALSE,
      is_locked BOOLEAN DEFAULT FALSE,
      view_count INTEGER DEFAULT 0,
      like_count INTEGER DEFAULT 0,
      reply_count INTEGER DEFAULT 0,
      last_reply_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (author_id) REFERENCES users (id)
    )
  `)

  // Discussion replies
  db.exec(`
    CREATE TABLE IF NOT EXISTS discussion_replies (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      content TEXT NOT NULL,
      author_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      parent_reply_id TEXT, -- For nested replies
      is_solution BOOLEAN DEFAULT FALSE,
      like_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES discussion_posts (id),
      FOREIGN KEY (author_id) REFERENCES users (id),
      FOREIGN KEY (parent_reply_id) REFERENCES discussion_replies (id)
    )
  `)

  // Discussion likes (for posts and replies)
  db.exec(`
    CREATE TABLE IF NOT EXISTS discussion_likes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_id TEXT NOT NULL, -- post_id or reply_id
      target_type TEXT CHECK(target_type IN ('post', 'reply')) NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id),
      UNIQUE(user_id, target_id, target_type)
    )
  `)

  // User sessions (for tracking active logins)
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      device_info TEXT,
      ip_address TEXT,
      expires_at DATETIME NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `)

  // Password reset tokens
  db.exec(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      used BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `)

  // Classes/Courses table
  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      subject TEXT NOT NULL,
      educator_id TEXT NOT NULL,
      educator_name TEXT NOT NULL,
      class_code TEXT UNIQUE NOT NULL,
      semester TEXT,
      academic_year TEXT,
      max_students INTEGER DEFAULT 50,
      is_active BOOLEAN DEFAULT TRUE,
      meeting_schedule TEXT, -- JSON for schedule info
      syllabus_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (educator_id) REFERENCES users (id)
    )
  `)

  // Class enrollments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS class_enrollments (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      student_name TEXT NOT NULL,
      enrollment_status TEXT CHECK(enrollment_status IN ('pending', 'active', 'dropped', 'completed')) DEFAULT 'active',
      enrollment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      completion_date DATETIME,
      final_grade TEXT,
      attendance_percentage REAL DEFAULT 0,
      FOREIGN KEY (class_id) REFERENCES classes (id),
      FOREIGN KEY (student_id) REFERENCES users (id),
      UNIQUE(class_id, student_id)
    )
  `)

  // Class announcements table
  db.exec(`
    CREATE TABLE IF NOT EXISTS class_announcements (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      author_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      priority TEXT CHECK(priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
      is_pinned BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes (id),
      FOREIGN KEY (author_id) REFERENCES users (id)
    )
  `)

  // Class materials table
  db.exec(`
    CREATE TABLE IF NOT EXISTS class_materials (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      material_type TEXT CHECK(material_type IN ('document', 'video', 'audio', 'link', 'assignment')) NOT NULL,
      file_url TEXT,
      file_size INTEGER,
      uploaded_by TEXT NOT NULL,
      is_downloadable BOOLEAN DEFAULT TRUE,
      download_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes (id),
      FOREIGN KEY (uploaded_by) REFERENCES users (id)
    )
  `)

  // Class assignments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS class_assignments (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      due_date DATETIME,
      max_points INTEGER DEFAULT 100,
      assignment_type TEXT CHECK(assignment_type IN ('homework', 'project', 'quiz', 'exam')) DEFAULT 'homework',
      is_published BOOLEAN DEFAULT FALSE,
      created_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes (id),
      FOREIGN KEY (created_by) REFERENCES users (id)
    )
  `)

  // Assignment submissions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS assignment_submissions (
      id TEXT PRIMARY KEY,
      assignment_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      student_name TEXT NOT NULL,
      submission_text TEXT,
      file_url TEXT,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      grade REAL,
      feedback TEXT,
      graded_by TEXT,
      graded_at DATETIME,
      FOREIGN KEY (assignment_id) REFERENCES class_assignments (id),
      FOREIGN KEY (student_id) REFERENCES users (id),
      FOREIGN KEY (graded_by) REFERENCES users (id),
      UNIQUE(assignment_id, student_id)
    )
  `)

  // Create indexes for performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
    CREATE INDEX IF NOT EXISTS idx_sessions_educator ON sessions (educator_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_scheduled ON sessions (scheduled_time);
    CREATE INDEX IF NOT EXISTS idx_sessions_class ON sessions (class_id);
    CREATE INDEX IF NOT EXISTS idx_messages_session ON messages (session_id);
    CREATE INDEX IF NOT EXISTS idx_analytics_user ON analytics (user_id);
    CREATE INDEX IF NOT EXISTS idx_analytics_session ON analytics (session_id);
    CREATE INDEX IF NOT EXISTS idx_offline_sync_user ON offline_sync_queue (user_id);
    CREATE INDEX IF NOT EXISTS idx_offline_sync_unsynced ON offline_sync_queue (is_synced);
    CREATE INDEX IF NOT EXISTS idx_discussion_posts_category ON discussion_posts (category);
    CREATE INDEX IF NOT EXISTS idx_discussion_posts_author ON discussion_posts (author_id);
    CREATE INDEX IF NOT EXISTS idx_discussion_replies_post ON discussion_replies (post_id);
    CREATE INDEX IF NOT EXISTS idx_discussion_replies_author ON discussion_replies (author_id);
    CREATE INDEX IF NOT EXISTS idx_discussion_likes_target ON discussion_likes (target_id, target_type);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions (user_id);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions (token_hash);
    CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens (user_id);
    CREATE INDEX IF NOT EXISTS idx_classes_educator ON classes (educator_id);
    CREATE INDEX IF NOT EXISTS idx_classes_code ON classes (class_code);
    CREATE INDEX IF NOT EXISTS idx_class_enrollments_class ON class_enrollments (class_id);
    CREATE INDEX IF NOT EXISTS idx_class_enrollments_student ON class_enrollments (student_id);
    CREATE INDEX IF NOT EXISTS idx_class_announcements_class ON class_announcements (class_id);
    CREATE INDEX IF NOT EXISTS idx_class_materials_class ON class_materials (class_id);
    CREATE INDEX IF NOT EXISTS idx_class_assignments_class ON class_assignments (class_id);
    CREATE INDEX IF NOT EXISTS idx_assignment_submissions_assignment ON assignment_submissions (assignment_id);
    CREATE INDEX IF NOT EXISTS idx_assignment_submissions_student ON assignment_submissions (student_id);
  `)

  console.log('Database initialized successfully')
}

// Initialize database on module load
try {
  initializeDatabase()
  console.log('Database tables initialized successfully')
} catch (error) {
  console.error('Failed to initialize database tables:', error)
}

// Database helper functions
export const dbHelpers = {
  // Initialize database first
  init: () => {
    try {
      initializeDatabase()
      return true
    } catch (error) {
      console.error('Database initialization failed:', error)
      return false
    }
  },

  // User operations
  createUser: db.prepare(`
    INSERT INTO users (id, email, name, password_hash, role, college)
    VALUES (?, ?, ?, ?, ?, ?)
  `),

  getUserByEmail: db.prepare(`
    SELECT * FROM users WHERE email = ?
  `),

  getUserById: db.prepare(`
    SELECT * FROM users WHERE id = ?
  `),

  updateUserConnectionStatus: db.prepare(`
    UPDATE users SET is_online = ?, connection_quality = ?, last_seen = CURRENT_TIMESTAMP
    WHERE id = ?
  `),

  // Session operations
  createSession: db.prepare(`
    INSERT INTO sessions (id, title, description, educator_id, educator_name, subject, scheduled_time, duration, compression_level, audio_only, class_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),

  getActiveSessions: db.prepare(`
    SELECT * FROM sessions 
    WHERE is_live = TRUE OR scheduled_time > datetime('now', '-2 hours')
    ORDER BY scheduled_time ASC
  `),

  getSessionsByClass: db.prepare(`
    SELECT * FROM sessions 
    WHERE class_id = ? AND (is_live = TRUE OR scheduled_time > datetime('now', '-2 hours'))
    ORDER BY scheduled_time ASC
  `),

  getSessionById: db.prepare(`
    SELECT * FROM sessions WHERE id = ?
  `),

  updateSessionLiveStatus: db.prepare(`
    UPDATE sessions SET is_live = ? WHERE id = ?
  `),

  // Participant operations
  addSessionParticipant: db.prepare(`
    INSERT OR REPLACE INTO session_participants (session_id, user_id, joined_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
  `),

  removeSessionParticipant: db.prepare(`
    UPDATE session_participants SET left_at = CURRENT_TIMESTAMP
    WHERE session_id = ? AND user_id = ? AND left_at IS NULL
  `),

  getSessionParticipants: db.prepare(`
    SELECT sp.*, u.name, u.avatar FROM session_participants sp
    JOIN users u ON sp.user_id = u.id
    WHERE sp.session_id = ? AND sp.left_at IS NULL
  `),

  // Message operations
  createMessage: db.prepare(`
    INSERT INTO messages (id, session_id, sender_id, sender_name, content, message_type)
    VALUES (?, ?, ?, ?, ?, ?)
  `),

  getSessionMessages: db.prepare(`
    SELECT * FROM messages 
    WHERE session_id = ? 
    ORDER BY timestamp DESC 
    LIMIT ?
  `),

  // Analytics operations
  recordSessionJoin: db.prepare(`
    INSERT INTO analytics (id, user_id, session_id, join_time)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
  `),

  recordSessionLeave: db.prepare(`
    UPDATE analytics SET leave_time = CURRENT_TIMESTAMP
    WHERE user_id = ? AND session_id = ? AND leave_time IS NULL
  `),

  updateParticipationScore: db.prepare(`
    UPDATE analytics SET participation_score = ?
    WHERE user_id = ? AND session_id = ?
  `),

  // Offline sync operations
  addToSyncQueue: db.prepare(`
    INSERT INTO offline_sync_queue (id, user_id, action_type, data)
    VALUES (?, ?, ?, ?)
  `),

  getUnsyncedItems: db.prepare(`
    SELECT * FROM offline_sync_queue 
    WHERE is_synced = FALSE AND retry_count < 5
    ORDER BY created_at ASC
  `),

  markAsSynced: db.prepare(`
    UPDATE offline_sync_queue SET is_synced = TRUE, synced_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),

  incrementRetryCount: db.prepare(`
    UPDATE offline_sync_queue SET retry_count = retry_count + 1
    WHERE id = ?
  `),

  // Authentication operations
  getUserByEmailForAuth: db.prepare(`
    SELECT id, email, name, password_hash, role, college, is_online, created_at
    FROM users WHERE email = ?
  `),

  createUserSession: db.prepare(`
    INSERT INTO user_sessions (id, user_id, token_hash, device_info, ip_address, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `),

  getValidSession: db.prepare(`
    SELECT us.*, u.email, u.name, u.role, u.college
    FROM user_sessions us
    JOIN users u ON us.user_id = u.id
    WHERE us.token_hash = ? AND us.is_active = TRUE AND us.expires_at > datetime('now')
  `),

  invalidateSession: db.prepare(`
    UPDATE user_sessions SET is_active = FALSE WHERE token_hash = ?
  `),

  invalidateAllUserSessions: db.prepare(`
    UPDATE user_sessions SET is_active = FALSE WHERE user_id = ?
  `),

  updateSessionAccess: db.prepare(`
    UPDATE user_sessions SET last_accessed = CURRENT_TIMESTAMP WHERE token_hash = ?
  `),

  // Discussion operations
  createDiscussionPost: db.prepare(`
    INSERT INTO discussion_posts (id, title, content, author_id, author_name, category, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),

  getDiscussionPosts: db.prepare(`
    SELECT * FROM discussion_posts 
    ORDER BY is_pinned DESC, last_reply_at DESC, created_at DESC 
    LIMIT ? OFFSET ?
  `),

  getDiscussionPostsByCategory: db.prepare(`
    SELECT * FROM discussion_posts 
    WHERE category = ?
    ORDER BY is_pinned DESC, last_reply_at DESC, created_at DESC 
    LIMIT ? OFFSET ?
  `),

  getDiscussionPostById: db.prepare(`
    SELECT * FROM discussion_posts WHERE id = ?
  `),

  updatePostViewCount: db.prepare(`
    UPDATE discussion_posts SET view_count = view_count + 1 WHERE id = ?
  `),

  createDiscussionReply: db.prepare(`
    INSERT INTO discussion_replies (id, post_id, content, author_id, author_name, parent_reply_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `),

  getDiscussionReplies: db.prepare(`
    SELECT * FROM discussion_replies 
    WHERE post_id = ? 
    ORDER BY created_at ASC
  `),

  updatePostReplyCount: db.prepare(`
    UPDATE discussion_posts 
    SET reply_count = reply_count + 1, last_reply_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `),

  toggleDiscussionLike: db.prepare(`
    INSERT OR REPLACE INTO discussion_likes (id, user_id, target_id, target_type)
    VALUES (?, ?, ?, ?)
  `),

  removeDiscussionLike: db.prepare(`
    DELETE FROM discussion_likes WHERE user_id = ? AND target_id = ? AND target_type = ?
  `),

  checkUserLike: db.prepare(`
    SELECT id FROM discussion_likes WHERE user_id = ? AND target_id = ? AND target_type = ?
  `),

  updateLikeCount: db.prepare(`
    UPDATE discussion_posts SET like_count = (
      SELECT COUNT(*) FROM discussion_likes WHERE target_id = ? AND target_type = 'post'
    ) WHERE id = ?
  `),

  updateReplyLikeCount: db.prepare(`
    UPDATE discussion_replies SET like_count = (
      SELECT COUNT(*) FROM discussion_likes WHERE target_id = ? AND target_type = 'reply'
    ) WHERE id = ?
  `),

  // Class operations
  createClass: db.prepare(`
    INSERT INTO classes (id, name, description, subject, educator_id, educator_name, class_code, semester, academic_year, max_students, meeting_schedule)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),

  getClassesByEducator: db.prepare(`
    SELECT * FROM classes WHERE educator_id = ? ORDER BY created_at DESC
  `),

  getClassById: db.prepare(`
    SELECT * FROM classes WHERE id = ?
  `),

  getClassByCode: db.prepare(`
    SELECT * FROM classes WHERE class_code = ?
  `),

  updateClass: db.prepare(`
    UPDATE classes SET name = ?, description = ?, subject = ?, semester = ?, academic_year = ?, max_students = ?, meeting_schedule = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),

  deactivateClass: db.prepare(`
    UPDATE classes SET is_active = FALSE WHERE id = ?
  `),

  // Class enrollment operations
  enrollStudent: db.prepare(`
    INSERT INTO class_enrollments (id, class_id, student_id, student_name)
    VALUES (?, ?, ?, ?)
  `),

  getClassEnrollments: db.prepare(`
    SELECT ce.*, u.email FROM class_enrollments ce
    JOIN users u ON ce.student_id = u.id
    WHERE ce.class_id = ? AND ce.enrollment_status = 'active'
    ORDER BY ce.enrollment_date ASC
  `),

  getStudentEnrollments: db.prepare(`
    SELECT ce.*, c.name as class_name, c.subject, c.educator_name FROM class_enrollments ce
    JOIN classes c ON ce.class_id = c.id
    WHERE ce.student_id = ? AND ce.enrollment_status = 'active'
    ORDER BY ce.enrollment_date DESC
  `),

  checkEnrollment: db.prepare(`
    SELECT * FROM class_enrollments WHERE class_id = ? AND student_id = ?
  `),

  updateEnrollmentStatus: db.prepare(`
    UPDATE class_enrollments SET enrollment_status = ? WHERE class_id = ? AND student_id = ?
  `),

  // Class announcement operations
  createAnnouncement: db.prepare(`
    INSERT INTO class_announcements (id, class_id, title, content, author_id, author_name, priority, is_pinned)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),

  getClassAnnouncements: db.prepare(`
    SELECT * FROM class_announcements
    WHERE class_id = ?
    ORDER BY is_pinned DESC, created_at DESC
    LIMIT ? OFFSET ?
  `),

  // Class material operations
  addClassMaterial: db.prepare(`
    INSERT INTO class_materials (id, class_id, title, description, material_type, file_url, file_size, uploaded_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),

  getClassMaterials: db.prepare(`
    SELECT * FROM class_materials
    WHERE class_id = ?
    ORDER BY created_at DESC
  `),

  updateMaterialDownloadCount: db.prepare(`
    UPDATE class_materials SET download_count = download_count + 1 WHERE id = ?
  `),

  // Assignment operations
  createAssignment: db.prepare(`
    INSERT INTO class_assignments (id, class_id, title, description, due_date, max_points, assignment_type, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),

  getClassAssignments: db.prepare(`
    SELECT * FROM class_assignments
    WHERE class_id = ? AND is_published = TRUE
    ORDER BY due_date ASC
  `),

  publishAssignment: db.prepare(`
    UPDATE class_assignments SET is_published = TRUE WHERE id = ?
  `),

  submitAssignment: db.prepare(`
    INSERT OR REPLACE INTO assignment_submissions (id, assignment_id, student_id, student_name, submission_text, file_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `),

  getAssignmentSubmissions: db.prepare(`
    SELECT * FROM assignment_submissions
    WHERE assignment_id = ?
    ORDER BY submitted_at DESC
  `),

  gradeSubmission: db.prepare(`
    UPDATE assignment_submissions SET grade = ?, feedback = ?, graded_by = ?, graded_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `)
}