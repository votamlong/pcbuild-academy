export type PcLevelId = 'basic-parts' | 'cpu-board' | 'psu-gpu' | 'build-match' | 'bios-debug';

export type PcLabType = 'pc-builder-3d' | 'troubleshoot' | 'psu-compat';

export interface PcLevelInfo {
  id: PcLevelId;
  order: number;
  badge: string;
  title: string;
  audience: string;
  subtitle: string;
  color: string;
  outcomes: string[];
  recommendedLab: PcLabType;
}

export interface PcCodeSnippet {
  language: 'bios' | 'powershell' | 'spec';
  label: string;
  filename: string;
  code: string;
  lineNotes: { lines: string; explanation: string }[];
}

export interface PcQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PcLessonSection {
  heading: string;
  body?: string;
  bullets?: string[];
  analogy?: string;
}

export interface PcLesson {
  id: string;
  levelId: PcLevelId;
  order: number;
  title: string;
  durationMinutes: number;
  xpReward: number;
  summary: string;
  keyTakeaways: string[];
  sections: PcLessonSection[];
  realWorldExample: string;
  codeSnippets?: PcCodeSnippet[];
  interactiveLab?: PcLabType;
  quizzes: PcQuizQuestion[];
}

export interface PcUserProfile {
  id: number;
  username: string;
  fullName: string;
  role: 'student' | 'teacher';
  targetLevel: PcLevelId;
  xp: number;
  completedLessons: string[];
  quizScores: Record<string, { score: number; total: number }>;
  labsCompleted: string[];
}
