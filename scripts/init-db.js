// Use next.js build to access the TypeScript modules
const path = require('path')
const Database = require('better-sqlite3')
const fs = require('fs')

// Database setup
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'rural_classroom.db')

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const db = new Database(DB_PATH)

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL')
db.pragma('synchronous = NORMAL')
db.pragma('cache_size = 1000000')
db.pragma('temp_store = MEMORY')

// Initialize database schema
function initializeDatabase() {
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

  // Classes table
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
      meeting_schedule TEXT,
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

  // User sessions for authentication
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

  // Create essential indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
    CREATE INDEX IF NOT EXISTS idx_classes_educator ON classes (educator_id);
    CREATE INDEX IF NOT EXISTS idx_classes_code ON classes (class_code);
    CREATE INDEX IF NOT EXISTS idx_class_enrollments_class ON class_enrollments (class_id);
    CREATE INDEX IF NOT EXISTS idx_class_enrollments_student ON class_enrollments (student_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_educator ON sessions (educator_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_scheduled ON sessions (scheduled_time);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions (user_id);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions (token_hash);
  `)

  console.log('Database initialized successfully')
  db.close()
}

console.log('Initializing EASYकक्षा database...')

try {
  initializeDatabase()
  console.log('✅ Database initialized successfully!')
  console.log('')
  console.log('🎓 EASYकक्षा is ready to use!')
  console.log('')
  console.log('Next steps:')
  console.log('1. Run: npm run dev')
  console.log('2. Open: http://localhost:3000')
  console.log('3. Create your first educator account')
  console.log('')
  console.log('📚 For rural college deployment, see: DEPLOYMENT_GUIDE.md')
} catch (error) {
  console.error('❌ Database initialization failed:', error.message)
  process.exit(1)
}