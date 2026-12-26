export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type DemoState = 'normal' | 'loading' | 'empty' | 'error';

export interface Lesson {
  title: string;
  durationMins: number;
}

export interface Course {
  id: string;
  title: string;
  subject: string;
  batch: string; // the exam the student is preparing for, e.g. "HSC 2027"
  level: CourseLevel;
  instructor?: string;
  rating?: number;
  coverImage?: string;
  totalLessons: number;
  completedLessons: number;
  durationMins: number;
  nextLesson?: Lesson;
}

export interface QuizOption {
  text: string;
  /** Explains the mistake behind this option. Leave it out on the correct one. */
  mistake?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  figure?: { src: string; alt: string };
  options: QuizOption[];
  correctIndex: number;
  explanation: string;
  /** What to ask the tutor if the student gets this wrong. */
  tutorPrompt: string;
}

/** How a question went: right first time, right on the retry, or not solved. */
export type QuizOutcome = 'first-try' | 'second-try' | 'missed';

export interface Chapter {
  title: string;
  completedLessons: number;
  totalLessons: number;
}

export interface DayActivity {
  day: string;
  minutes: number;
}

export interface ProgressData {
  courseTitle: string;
  chapters: Chapter[];
  streakDays: number;
  dailyGoalMins: number;
  /** Oldest day first. The last entry is today. */
  lastSevenDays: DayActivity[];
}

/** The same explanation written three ways. Each string is one paragraph. */
export interface TutorAnswer {
  source: string;
  standard: string[];
  simpler: string[];
  bangla: string[];
}

export type AnswerVersion = 'standard' | 'simpler' | 'bangla';

/** A union: checking `role` tells TypeScript which other fields exist. */
export type ChatMessage =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'ai'; answer: TutorAnswer };

export type ChatStatus = 'idle' | 'thinking' | 'error';
