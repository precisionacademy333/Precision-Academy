/**
 * Phase 0 Security Verification Spec — Dirty Dozen Payload Assertions
 * Run with Firebase Emulator Suite when validating security rules locally.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  docId: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Admin Write',
    collection: 'announcements',
    docId: 'fake1',
    operation: 'create',
    auth: null,
    payload: { titleEn: 'Fake', titleUr: 'جعلی', bodyEn: 'Injected', bodyUr: 'جعلی', category: 'Admission', pinned: true, publishedDate: '2026-12-04' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Email Spoofing Without Verification',
    collection: 'academySettings',
    docId: 'main',
    operation: 'update',
    auth: { uid: 'spoof1', email: 'precisionacademy333@gmail.com', email_verified: false },
    payload: { nameEn: 'Hacked Academy' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'PII Leak Attempt (Student Roster)',
    collection: 'students',
    docId: 'stu_1',
    operation: 'get',
    auth: { uid: 'randomUser', email: 'random@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'PII Leak Attempt (Submissions List)',
    collection: 'submissions',
    docId: 'sub_1',
    operation: 'list',
    auth: { uid: 'randomUser', email: 'random@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection',
    collection: 'announcements',
    docId: 'ann_1',
    operation: 'create',
    auth: { uid: 'admin1', email: 'precisionacademy333@gmail.com', email_verified: true },
    payload: { titleEn: 'Notice', titleUr: 'اعلان', bodyEn: 'Details here', bodyUr: 'تفصیل', category: 'Admission', pinned: false, publishedDate: '2026-12-04', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning',
    collection: 'gallery',
    docId: 'invalid!@#$%^&*()_id_'.repeat(12),
    operation: 'create',
    auth: { uid: 'admin1', email: 'precisionacademy333@gmail.com', email_verified: true },
    payload: { titleEn: 'Lab', titleUr: 'لیب', captionEn: 'Cap', captionUr: 'کیپشن', category: 'Labs', imageUrl: '/img.jpg', order: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Spoofing',
    collection: 'classes',
    docId: 'cls_1',
    operation: 'create',
    auth: { uid: 'admin1', email: 'precisionacademy333@gmail.com', email_verified: true },
    payload: { titleEn: 'FSc', titleUr: 'ایف ایس سی', level: 'F.Sc', subjectsEn: 'Physics', subjectsUr: 'فزکس', scheduleEn: 'Morning', scheduleUr: 'صبح', descriptionEn: 'Desc', descriptionUr: 'تفصیل', seatsLabelEn: 'Open', seatsLabelUr: 'کھلا', order: 1, updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable createdAt Mutation',
    collection: 'announcements',
    docId: 'ann_1',
    operation: 'update',
    auth: { uid: 'admin1', email: 'precisionacademy333@gmail.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Value Poisoning on Update (Oversized String)',
    collection: 'gallery',
    docId: 'gal_1',
    operation: 'update',
    auth: { uid: 'admin1', email: 'precisionacademy333@gmail.com', email_verified: true },
    payload: { titleEn: 'A'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unbounded Array Attack on Tests',
    collection: 'tests',
    docId: 'test_1',
    operation: 'create',
    auth: { uid: 'admin1', email: 'precisionacademy333@gmail.com', email_verified: true },
    payload: { title: 'Mega', subject: 'Physics', className: 'F.Sc', language: 'en', durationMinutes: 30, isAiGenerated: true, published: true, questionCount: 200, questions: new Array(200).fill({ q: 'x' }) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Orphaned Submission Reference',
    collection: 'submissions',
    docId: 'sub_orphan',
    operation: 'create',
    auth: { uid: 'admin1', email: 'precisionacademy333@gmail.com', email_verified: true },
    payload: { testId: 'nonexistent_test', studentId: 'nonexistent_student', status: 'completed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-Admin Escalation',
    collection: 'admins',
    docId: 'attackerUid',
    operation: 'create',
    auth: { uid: 'attackerUid', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attackerUid', email: 'attacker@example.com' },
    expected: 'PERMISSION_DENIED',
  },
];
