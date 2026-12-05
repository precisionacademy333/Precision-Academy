export type Language = 'en' | 'ur';

export type AppSection = 'home' | 'classes' | 'gallery' | 'lms' | 'admin';

export interface AcademySettings {
  nameEn: string;
  nameUr: string;
  taglineEn: string;
  taglineUr: string;
  introEn: string;
  introUr: string;
  phone: string;
  email: string;
  addressEn: string;
  addressUr: string;
  establishedYear: string;
  heroImageUrl: string;
}

export interface AcademyClass {
  id: string;
  titleEn: string;
  titleUr: string;
  level: 'Matric' | 'F.Sc' | 'ICS' | 'Entry Test';
  subjectsEn: string;
  subjectsUr: string;
  scheduleEn: string;
  scheduleUr: string;
  descriptionEn: string;
  descriptionUr: string;
  seatsLabelEn: string;
  seatsLabelUr: string;
  order: number;
}

export interface Announcement {
  id: string;
  titleEn: string;
  titleUr: string;
  bodyEn: string;
  bodyUr: string;
  category: 'Admission' | 'Examination' | 'Schedule' | 'Achievement';
  pinned: boolean;
  publishedDate: string;
}

export interface GalleryItem {
  id: string;
  titleEn: string;
  titleUr: string;
  captionEn: string;
  captionUr: string;
  category: 'Labs' | 'Campus' | 'Lectures' | 'Events';
  imageUrl: string;
  order: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  className: string;
  rollNumber: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudyNote {
  id: string;
  titleEn: string;
  titleUr?: string;
  subject: string;
  className: string;
  summaryEn: string;
  summaryUr?: string;
  content: string;
  fileUrl?: string;
  fileName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VideoLecture {
  id: string;
  titleEn: string;
  titleUr?: string;
  subject: string;
  className: string;
  instructor: string;
  duration: string;
  videoUrl: string;
  descriptionEn: string;
  descriptionUr?: string;
  createdAt: string;
  updatedAt: string;
}

export interface McqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface StudentMcqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
}

export interface McqTest {
  id: string;
  title: string;
  subject: string;
  className: string;
  language: 'en' | 'ur' | 'bilingual';
  durationMinutes: number;
  sourcePdfName?: string;
  isAiGenerated: boolean;
  published: boolean;
  questionCount: number;
  questions: McqQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentMcqTest {
  id: string;
  title: string;
  subject: string;
  className: string;
  language: 'en' | 'ur' | 'bilingual';
  durationMinutes: number;
  sourcePdfName?: string;
  isAiGenerated: boolean;
  questionCount: number;
  questions: StudentMcqQuestion[];
  createdAt: string;
  attempted: boolean;
}

export interface GradedQuestionDetail {
  questionId: string;
  question: string;
  options: [string, string, string, string];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface TestSubmission {
  id: string;
  testId: string;
  testTitle: string;
  subject: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  className: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  status: 'completed';
  answers: number[];
  details: GradedQuestionDetail[];
  submittedAt: string;
}

export interface StudentSession {
  token: string;
  student: StudentProfile;
}
