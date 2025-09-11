// Types for the EASYकक्षा rural virtual classroom application

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'educator' | 'admin';
  college: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: Date;
  connectionQuality: 'good' | 'fair' | 'poor' | 'offline';
}

export interface Session {
  id: string;
  title: string;
  description: string;
  educatorId: string;
  educatorName: string;
  subject: string;
  scheduledTime: Date;
  duration: number; // in minutes
  isLive: boolean;
  recordingUrl?: string;
  materialsUrl?: string;
  participants: string[];
  maxParticipants: number;
  compressionLevel: 'high' | 'medium' | 'low';
  audioOnly: boolean;
}

export interface Message {
  id: string;
  sessionId: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  type: 'text' | 'poll' | 'quiz' | 'announcement';
}

export interface Quiz {
  id: string;
  sessionId: string;
  title: string;
  questions: QuizQuestion[];
  timeLimit?: number; // in seconds
  isActive: boolean;
  results: QuizResult[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface QuizResult {
  userId: string;
  userName: string;
  answers: number[];
  score: number;
  submittedAt: Date;
}

export interface Poll {
  id: string;
  sessionId: string;
  question: string;
  options: string[];
  votes: { [optionIndex: number]: string[] }; // option index -> user IDs
  isActive: boolean;
  createdAt: Date;
}

export interface DownloadableContent {
  id: string;
  sessionId: string;
  title: string;
  type: 'video' | 'audio' | 'document' | 'slides';
  url: string;
  size: number; // in bytes
  compressionLevel: string;
  downloadCount: number;
  isAvailable: boolean;
}

export interface ConnectionStatus {
  isOnline: boolean;
  quality: 'good' | 'fair' | 'poor';
  bandwidth: number; // in kbps
  latency: number; // in ms
  lastChecked: Date;
}

export interface Analytics {
  userId: string;
  sessionId: string;
  joinTime: Date;
  leaveTime?: Date;
  participationScore: number;
  questionsAsked: number;
  quizzesTaken: number;
  averageScore: number;
  connectionIssues: number;
}

export interface College {
  id: string;
  name: string;
  location: string;
  contactPerson: string;
  email: string;
  phone: string;
  students: number;
  educators: number;
  infrastructureLevel: 'basic' | 'moderate' | 'good';
  averageBandwidth: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  isRead: boolean;
  createdAt: Date;
  actionUrl?: string;
}

export interface AudioSettings {
  bitrate: number;
  sampleRate: number;
  compression: 'low' | 'medium' | 'high';
  enableNoiseReduction: boolean;
  autoGainControl: boolean;
}

export interface VideoSettings {
  resolution: '240p' | '360p' | '480p' | '720p';
  frameRate: number;
  compression: 'low' | 'medium' | 'high';
  adaptiveQuality: boolean;
}

export interface OfflineContent {
  id: string;
  sessionId: string;
  content: any;
  downloadedAt: Date;
  expiresAt?: Date;
  size: number;
  isAvailable: boolean;
}

// Enhanced types for dashboard functionality
export interface Class {
  id: string;
  name: string;
  description: string;
  subject: string;
  educatorId: string;
  educatorName: string;
  classCode: string;
  semester?: string;
  academicYear?: string;
  maxStudents: number;
  enrollmentCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface TimetableSlot {
  id: string;
  className: string;
  subject: string;
  dayOfWeek: number; // 0-6 (Sunday to Saturday)
  startTime: string;
  endTime: string;
  room?: string;
  sessionType: 'lecture' | 'practical' | 'tutorial' | 'exam';
  isLive?: boolean;
}

export interface EducatorStats {
  totalStudents: number;
  totalClasses: number;
  totalSessions: number;
  avgAttendance: number;
  todaysClasses: TimetableSlot[];
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  classId: string;
  className: string;
  type: 'assignment' | 'quiz' | 'project' | 'exam';
  dueDate: string;
  maxMarks: number;
  submissions: AssignmentSubmission[];
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  status: 'draft' | 'submitted' | 'graded';
  submittedAt?: string;
  marks?: number;
  feedback?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  classId?: string;
  className?: string;
  priority: 'low' | 'medium' | 'high';
  createdBy: string;
  createdByName: string;
  publishedAt?: string;
  createdAt: string;
}

export interface StudentProgress {
  classId: string;
  className: string;
  subject: string;
  attendance: number; // percentage
  assignmentScore: number; // average percentage
  quizScore: number; // average percentage
  overallGrade: string;
  missedClasses: number;
  upcomingDeadlines: Assignment[];
}