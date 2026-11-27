export type Grade = 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type MathTopic = "Cəbr" | "Həndəsə" | "Statistika" | "Ədədlər";

export type Difficulty = "Asan" | "Orta" | "Çətin";

export type TestCategory = "assigned" | "public" | "custom";

export type ActiveTab = "testler" | "sual-banki" | "test-yarat" | "qiymetlendirme" | "profilim";

export interface Question {
  id: string;
  grade: Grade;
  topic: MathTopic;
  subtopic: string;
  difficulty: Difficulty;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: "curated" | "ai";
  diagramType?: "right-triangle" | "parabola" | "linear-graph" | "circle-angle";
}

export interface TestPackage {
  id: string;
  title: string;
  description: string;
  category: TestCategory;
  grade: Grade;
  primaryTopic: MathTopic;
  difficulty: Difficulty;
  durationMinutes: number;
  maxPoints: number;
  teacherName?: string;
  deadlineLabel?: string;
  isUrgent?: boolean;
  averageScorePercent?: number;
  questionIds: string[];
  createdAt: string;
}

export interface TopicBreakdown {
  topic: MathTopic;
  correct: number;
  total: number;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  grade: Grade;
  completedAt: string;
  durationSeconds: number;
  answers: Record<string, number>;
  correctCount: number;
  totalCount: number;
  scorePoints: number;
  maxPoints: number;
  accuracyPercent: number;
  ratingDelta: number;
  topicBreakdown: TopicBreakdown[];
}

export interface UserProfile {
  name: string;
  grade: Grade;
  rating: number;
  lastRatingDelta: number;
  dailyCompleted: number;
  dailyGoal: number;
  streakDays: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
  targetTestId?: string;
}

export interface AppState {
  profile: UserProfile;
  questions: Question[];
  tests: TestPackage[];
  attempts: TestAttempt[];
  notifications: AppNotification[];
}
