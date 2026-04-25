export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  learningLevel: LearningLevel;
  createdAt: string;
}

export interface LearningProgressItem {
  id: string;
  topic: string;
  subtopic?: string;
  status: ProgressStatus;
  score: number;
  interactions: number;
  updatedAt: string;
}

export interface QuizQuestion {
  id?: string;
  question: string;
  options: string[];
  correctIndex: number;
  userAnswer?: number;
  isCorrect?: boolean;
}

export interface QuizResult {
  id: string;
  topic: string;
  difficulty: QuizDifficulty;
  totalQ: number;
  correctQ: number;
  score: number;
  timeTaken: number;
  createdAt: string;
  questions?: QuizQuestion[];
}

export interface LearningStreak {
  currentStreak: number;
  longestStreak: number;
  lastActiveAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AIExplanationRequest {
  topic: string;
  level: LearningLevel;
  context?: string;
  previousMessages?: ChatMessage[];
}

export interface QuizGenerateRequest {
  topic: string;
  difficulty: QuizDifficulty;
  count: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface DashboardStats {
  totalTopics: number;
  completedTopics: number;
  averageScore: number;
  streak: LearningStreak;
  recentProgress: LearningProgressItem[];
  weakTopics: string[];
}
