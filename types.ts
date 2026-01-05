export type MathTopic = 'All' | 'Logic' | 'Geometry' | 'Arithmetic' | 'Combinatorics' | 'Word Problem';

export type GradeLevel = 'grades-3-4' | 'grades-5-6';

export interface GradeLevelConfig {
  id: GradeLevel;
  label: string;
  description: string;
  ageRange: string;
}

export const GRADE_LEVELS: GradeLevelConfig[] = [
  {
    id: 'grades-3-4',
    label: 'Grades 3-4',
    description: 'Math Kangaroo & MOEMS Level',
    ageRange: '8-10 years'
  },
  {
    id: 'grades-5-6',
    label: 'Grades 5-6',
    description: 'AMC 8 & IMC Level',
    ageRange: '10-12 years'
  }
];

export interface UserActivity {
  email: string;
  name: string;
  picture?: string;
  gradeLevel: GradeLevel;
  sessionsCompleted: number;
  questionsAttempted: number;
  correctAnswers: number;
  lastActive: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string; // Should match one of the options
  explanation: string;
  topic: MathTopic;
  difficulty: 'Medium' | 'Hard' | 'Challenging';
}

export interface PracticeSet {
  id: number;
  title: string;
  description: string;
  isLocked: boolean;
  highScore?: number;
  starsEarned?: number;
  totalQuestions: number;
  questions?: Question[]; // Optional because we might generate them on demand
}

export interface QuizConfig {
  isTimed: boolean;
  topic: MathTopic;
  gradeLevel: GradeLevel;
  timeLimitSeconds?: number;
}

export enum AppState {
  DASHBOARD = 'DASHBOARD',
  PRACTICE = 'PRACTICE',
  SUMMARY = 'SUMMARY',
  ADMIN = 'ADMIN',
}

export interface User {
  name: string;
  email: string;
  picture: string;
}