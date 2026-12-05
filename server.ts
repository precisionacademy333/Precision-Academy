import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'lms-store.json');
const FIREBASE_CONFIG_PATH = path.resolve(ROOT_DIR, 'firebase-applet-config.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Load Firebase Web API key from firebase-applet-config.json for server-side ID token verification
let FIREBASE_WEB_API_KEY = '';
try {
  if (fs.existsSync(FIREBASE_CONFIG_PATH)) {
    const raw = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf-8')) as { apiKey?: string };
    FIREBASE_WEB_API_KEY = raw.apiKey || '';
  }
} catch {
  FIREBASE_WEB_API_KEY = '';
}

const BOOTSTRAP_ADMIN_EMAIL = 'precisionacademy333@gmail.com';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface StoredStudent {
  id: string;
  name: string;
  email: string;
  className: string;
  rollNumber: string;
  active: boolean;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

interface StoredNote {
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

interface StoredLecture {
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

interface StoredMcqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

interface StoredTest {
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
  questions: StoredMcqQuestion[];
  createdAt: string;
  updatedAt: string;
}

interface StoredSubmission {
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
  details: {
    questionId: string;
    question: string;
    options: [string, string, string, string];
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[];
  submittedAt: string;
}

interface LmsStore {
  students: StoredStudent[];
  notes: StoredNote[];
  lectures: StoredLecture[];
  tests: StoredTest[];
  submissions: StoredSubmission[];
}

function createInitialStore(): LmsStore {
  const now = new Date().toISOString();
  return {
    students: [],
    notes: [
      {
        id: 'note_physics_kinematics',
        titleEn: 'Equations of Motion & Graphical Kinematics',
        titleUr: 'حرکت کی مساوات اور گرافیکل کائنی میٹکس',
        subject: 'Physics',
        className: 'F.Sc Pre-Engineering',
        summaryEn: 'Complete derivation of the three equations of motion, velocity-time slope proofs, and projectile range formulas.',
        summaryUr: 'حرکت کی تینوں مساوات کے مکمل ثبوت، ولاسٹی-ٹائم گراف اور پروجیکٹائل رینج کے فارمولے۔',
        content:
          '1. First Equation of Motion: vf = vi + at\nDerived directly from the definition of uniform acceleration a = (vf - vi) / t.\n\n2. Second Equation of Motion: S = vi*t + 1/2 a*t^2\nRepresented geometrically by the total area under the velocity-time graph (rectangle + triangle).\n\n3. Third Equation of Motion: 2aS = vf^2 - vi^2\nEliminates time t by multiplying average velocity (vi + vf)/2 with t = (vf - vi)/a.\n\nKey Board Exam Tip: Always verify consistent SI units (meters, seconds) before substituting numerical values.',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'note_bio_cell_respiration',
        titleEn: 'Cellular Respiration & ATP Yield Pathways',
        titleUr: 'سیلولر ریسپائریشن اور اے ٹی پی کی پیداوار',
        subject: 'Biology',
        className: 'F.Sc Pre-Medical',
        summaryEn: 'Step-by-step comparison of Glycolysis, Krebs Cycle, and Oxidative Phosphorylation for F.Sc & MDCAT.',
        summaryUr: 'گلائیکولائسز، کریبز سائیکل اور آکسیڈیٹو فاسفوریلیشن کا مرحلہ وار تقابلی خلاصہ۔',
        content:
          'Glycolysis occurs in the cytosol (anaerobic): 1 Glucose -> 2 Pyruvate + 2 Net ATP + 2 NADH.\n\nPyruvate Oxidation & Krebs Cycle occur in the mitochondrial matrix: produces CO2, NADH, FADH2, and 2 ATP.\n\nElectron Transport Chain (inner mitochondrial membrane): chemiosmosis drives ATP synthase, yielding ~32-34 ATP per glucose molecule.',
        createdAt: now,
        updatedAt: now,
      },
    ],
    lectures: [
      {
        id: 'lec_physics_optics',
        titleEn: 'Wave Optics, Interference & Young’s Double Slit Experiment',
        titleUr: 'ویو آپٹکس، تداخل اور ینگ کا ڈبل سلٹ تجربہ',
        subject: 'Physics',
        className: 'All Classes',
        instructor: 'Prof. Tariq Mahmood (M.Phil Physics)',
        duration: '28 min',
        videoUrl: 'https://www.youtube.com/watch?v=Iuv6hY6zsd0',
        descriptionEn: 'Visual explanation of coherent light sources, constructive and destructive interference fringes, and fringe spacing calculations.',
        descriptionUr: 'ہم آہنگ روشنی کے ذرائع، تعمیری و تخریبی تداخل اور فرنج اسپیسنگ کے حساب کی مکمل وضاحت۔',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'lec_chem_bonding',
        titleEn: 'Chemical Bonding, Hybridization & Molecular Geometry',
        titleUr: 'کیمیائی بانڈنگ، ہائبرڈائزیشن اور مالیکیولر جیومیٹری',
        subject: 'Chemistry',
        className: 'All Classes',
        instructor: 'Dr. Sadia Farooq (Ph.D Chemistry)',
        duration: '34 min',
        videoUrl: 'https://www.youtube.com/watch?v=QXT4OVM4vXI',
        descriptionEn: 'Mastering VSEPR theory, sp3/sp2/sp hybridization, and bond angle prediction for board and entry examinations.',
        descriptionUr: 'وی ایس ای پی آر تھیوری، ہائبرڈائزیشن اور بانڈ اینگلز کی پیش گوئی کا مکمل لیکچر۔',
        createdAt: now,
        updatedAt: now,
      },
    ],
    tests: [
      {
        id: 'test_foundation_science_01',
        title: 'Precision Science Diagnostic MCQ Assessment',
        subject: 'General Science & Physics',
        className: 'All Classes',
        language: 'en',
        durationMinutes: 15,
        sourcePdfName: 'Precision_Foundations_Module1.pdf',
        isAiGenerated: true,
        published: true,
        questionCount: 5,
        questions: [
          {
            id: 'q1',
            question: 'What is the SI unit of electrical resistance?',
            options: ['Volt (V)', 'Ampere (A)', 'Ohm (Ω)', 'Watt (W)'],
            correctIndex: 2,
            explanation: 'Electrical resistance is measured in Ohms (Ω), defined as 1 Volt per Ampere.',
          },
          {
            id: 'q2',
            question: 'Which organelle is primarily responsible for ATP synthesis during aerobic respiration?',
            options: ['Golgi Apparatus', 'Mitochondrion', 'Lysosome', 'Ribosome'],
            correctIndex: 1,
            explanation: 'Mitochondria house the Krebs cycle and electron transport chain that generate the majority of cellular ATP.',
          },
          {
            id: 'q3',
            question: 'If an object moves with uniform velocity, its acceleration is:',
            options: ['Increasing linearly', 'Constant and positive', 'Zero', 'Equal to 9.8 m/s²'],
            correctIndex: 2,
            explanation: 'Acceleration is the rate of change of velocity; constant velocity means zero change and zero acceleration.',
          },
          {
            id: 'q4',
            question: 'What is the pH of a neutral aqueous solution at 25°C?',
            options: ['0', '5.5', '7.0', '14.0'],
            correctIndex: 2,
            explanation: 'At 25°C, pure water has equal [H+] and [OH-] concentrations of 10^-7 M, giving pH = 7.0.',
          },
          {
            id: 'q5',
            question: 'According to Newton’s Second Law, force is equal to the rate of change of:',
            options: ['Displacement', 'Momentum', 'Kinetic Energy', 'Power'],
            correctIndex: 1,
            explanation: 'F = dp/dt; for constant mass, this simplifies to F = ma.',
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
    ],
    submissions: [],
  };
}

function loadStore(): LmsStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createInitialStore();
      saveStore(initial);
      return initial;
    }
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8')) as Partial<LmsStore>;
    return {
      students: Array.isArray(parsed.students) ? parsed.students : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      lectures: Array.isArray(parsed.lectures) ? parsed.lectures : [],
      tests: Array.isArray(parsed.tests) ? parsed.tests : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
    };
  } catch {
    return createInitialStore();
  }
}

function saveStore(store: LmsStore): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store: LmsStore = loadStore();

// Cryptographic password hashing using scrypt
function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function generateReadablePassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len: number) => {
    const bytes = crypto.randomBytes(len);
    let out = '';
    for (let i = 0; i < len; i++) {
      out += chars[bytes[i] % chars.length];
    }
    return out;
  };
  return `PSA-${part(4)}-${part(3)}`;
}

// HMAC-signed Bearer token for student sessions (kept in client memory)
function signStudentToken(student: StoredStudent): string {
  const payload = {
    sid: student.id,
    email: student.email,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyStudentToken(token: string): { sid: string; email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      sid?: string;
      email?: string;
      exp?: number;
    };
    if (!payload.sid || !payload.email || !payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return { sid: payload.sid, email: payload.email };
  } catch {
    return null;
  }
}

// Verified Firebase Admin ID Token cache (short TTL to minimize external calls)
const adminTokenCache = new Map<string, { email: string; uid: string; expiresAt: number }>();

async function verifyFirebaseAdminToken(idToken: string): Promise<{ email: string; uid: string } | null> {
  if (!idToken || !FIREBASE_WEB_API_KEY) return null;
  const tokenHash = crypto.createHash('sha256').update(idToken).digest('hex');
  const cached = adminTokenCache.get(tokenHash);
  if (cached && cached.expiresAt > Date.now()) {
    return { email: cached.email, uid: cached.uid };
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.email || !user.emailVerified || !user.localId) return null;
    if (user.email.toLowerCase() !== BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
      return null;
    }
    adminTokenCache.set(tokenHash, {
      email: user.email,
      uid: user.localId,
      expiresAt: Date.now() + 1000 * 60 * 3,
    });
    return { email: user.email, uid: user.localId };
  } catch {
    return null;
  }
}

function getBearerToken(req: Request): string {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice(7).trim();
}

interface AuthedAdminRequest extends Request {
  adminUser?: { email: string; uid: string };
}

interface AuthedStudentRequest extends Request {
  student?: StoredStudent;
}

async function requireAdmin(req: AuthedAdminRequest, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const verified = await verifyFirebaseAdminToken(token);
  if (!verified) {
    res.status(403).json({ error: 'Unauthorized: verified academy administrator required.' });
    return;
  }
  req.adminUser = verified;
  next();
}

function requireStudent(req: AuthedStudentRequest, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Student login required.' });
    return;
  }
  const payload = verifyStudentToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  const student = store.students.find((s) => s.id === payload.sid && s.active);
  if (!student) {
    res.status(403).json({ error: 'Student account is inactive or no longer exists.' });
    return;
  }
  req.student = student;
  next();
}

function sanitizeStudent(s: StoredStudent) {
  return {
    id: s.id,
    name: s.name,
    email: s.email,
    className: s.className,
    rollNumber: s.rollNumber,
    active: s.active,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

function isSafeHttpOrLocalUrl(urlStr: string): boolean {
  const trimmed = urlStr.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const uploadPdf = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

function classMatches(itemClass: string, studentClass: string): boolean {
  const normItem = itemClass.trim().toLowerCase();
  const normStudent = studentClass.trim().toLowerCase();
  return normItem === 'all classes' || normItem === 'all' || normItem === normStudent;
}

const app = express();
app.use(express.json({ limit: '5mb' }));

// Safely serve uploaded gallery images and study PDFs with nosniff
app.get('/uploads/:filename', (req, res) => {
  const rawName = String(req.params.filename || '');
  if (!/^[a-zA-Z0-9_\-]+\.(jpg|jpeg|png|webp|pdf)$/.test(rawName)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, rawName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(resolved);
});

// ============================================================================
// STUDENT AUTH & LMS ROUTES
// ============================================================================

app.post('/api/student/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Please enter both email and password.' });
    return;
  }

  const student = store.students.find((s) => s.email.toLowerCase() === email);
  if (!student || !verifyPassword(password, student.passwordSalt, student.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password. Ask your academy administrator for your credentials.' });
    return;
  }

  if (!student.active) {
    res.status(403).json({ error: 'Your student account is currently suspended. Contact Precision Science Academy.' });
    return;
  }

  const token = signStudentToken(student);
  res.json({
    token,
    student: sanitizeStudent(student),
  });
});

app.get('/api/student/dashboard', requireStudent, (req: AuthedStudentRequest, res) => {
  const student = req.student!;
  const mySubmissions = store.submissions
    .filter((sub) => sub.studentId === student.id)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const attemptedTestIds = new Set(mySubmissions.map((s) => s.testId));

  const notes = store.notes
    .filter((n) => classMatches(n.className, student.className))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const lectures = store.lectures
    .filter((l) => classMatches(l.className, student.className))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // Strip correctIndex & explanation from tests served to students!
  const tests = store.tests
    .filter((t) => t.published && classMatches(t.className, student.className))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((t) => ({
      id: t.id,
      title: t.title,
      subject: t.subject,
      className: t.className,
      language: t.language,
      durationMinutes: t.durationMinutes,
      sourcePdfName: t.sourcePdfName,
      isAiGenerated: t.isAiGenerated,
      questionCount: t.questions.length,
      questions: t.questions.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
      })),
      createdAt: t.createdAt,
      attempted: attemptedTestIds.has(t.id),
    }));

  res.json({
    student: sanitizeStudent(student),
    notes,
    lectures,
    tests,
    submissions: mySubmissions,
  });
});

app.post('/api/student/tests/:testId/submit', requireStudent, (req: AuthedStudentRequest, res) => {
  const student = req.student!;
  const testId = String(req.params.testId || '');
  const test = store.tests.find((t) => t.id === testId && t.published);

  if (!test) {
    res.status(404).json({ error: 'Test not found or not published.' });
    return;
  }

  if (!classMatches(test.className, student.className)) {
    res.status(403).json({ error: 'This test is not assigned to your class.' });
    return;
  }

  // Strict Single-Attempt Enforcement
  const existingAttempt = store.submissions.find(
    (s) => s.testId === test.id && s.studentId === student.id,
  );
  if (existingAttempt) {
    res.status(409).json({
      error: 'You have already attempted this test. Only one attempt is permitted.',
      submission: existingAttempt,
    });
    return;
  }

  const rawAnswers = req.body?.answers;
  if (!Array.isArray(rawAnswers) || rawAnswers.length !== test.questions.length) {
    res.status(400).json({ error: 'Invalid answers payload.' });
    return;
  }

  const normalizedAnswers: number[] = rawAnswers.map((v) => {
    const num = Number(v);
    return Number.isInteger(num) && num >= -1 && num <= 3 ? num : -1;
  });

  let score = 0;
  const details = test.questions.map((q, idx) => {
    const selectedIndex = normalizedAnswers[idx];
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      question: q.question,
      options: q.options,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const totalQuestions = test.questions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const passed = percentage >= 50;

  const submission: StoredSubmission = {
    id: `sub_${test.id}_${student.id}`.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120),
    testId: test.id,
    testTitle: test.title,
    subject: test.subject,
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    className: student.className,
    score,
    totalQuestions,
    percentage,
    passed,
    status: 'completed',
    answers: normalizedAnswers,
    details,
    submittedAt: new Date().toISOString(),
  };

  store.submissions.unshift(submission);
  saveStore(store);

  res.status(201).json({ submission });
});

// ============================================================================
// ADMIN LMS MANAGEMENT & AI PDF-TO-MCQ ROUTES
// ============================================================================

app.get('/api/admin/lms-state', requireAdmin, (_req, res) => {
  res.json({
    students: store.students.map(sanitizeStudent),
    notes: store.notes,
    lectures: store.lectures,
    tests: store.tests,
    submissions: store.submissions,
  });
});

// Admin uploads gallery photo or PDF note attachment
app.post('/api/admin/upload-media', requireAdmin, uploadMedia.single('file'), (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'No file provided.' });
    return;
  }

  const mimeToExt: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
  };

  const ext = mimeToExt[file.mimetype];
  if (!ext) {
    res.status(400).json({ error: 'Only JPG, PNG, WebP images and PDF files are supported.' });
    return;
  }

  if (ext === 'pdf' && file.buffer.subarray(0, 4).toString('ascii') !== '%PDF') {
    res.status(400).json({ error: 'Invalid PDF file header.' });
    return;
  }

  const filename = `media_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }

  fs.writeFileSync(targetPath, file.buffer);
  res.json({
    url: `/uploads/${filename}`,
    fileName: file.originalname.slice(0, 140),
  });
});

// Admin creates a student account & generates password
app.post('/api/admin/students', requireAdmin, (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 200) : '';
  const className = typeof req.body?.className === 'string' ? req.body.className.trim().slice(0, 80) : '';
  const customPassword = typeof req.body?.password === 'string' ? req.body.password.trim().slice(0, 64) : '';
  const rollNumber =
    typeof req.body?.rollNumber === 'string' && req.body.rollNumber.trim()
      ? req.body.rollNumber.trim().slice(0, 40)
      : `PSA-${Math.floor(1000 + Math.random() * 9000)}`;

  if (name.length < 2 || !email.includes('@') || className.length < 2) {
    res.status(400).json({ error: 'Valid student name, email, and class are required.' });
    return;
  }

  if (store.students.some((s) => s.email.toLowerCase() === email)) {
    res.status(409).json({ error: 'A student with this email already exists.' });
    return;
  }

  const plainPassword = customPassword.length >= 6 ? customPassword : generateReadablePassword();
  const { salt, hash } = hashPassword(plainPassword);
  const now = new Date().toISOString();

  const newStudent: StoredStudent = {
    id: `stu_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    name,
    email,
    className,
    rollNumber,
    active: true,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: now,
    updatedAt: now,
  };

  store.students.unshift(newStudent);
  saveStore(store);

  res.status(201).json({
    student: sanitizeStudent(newStudent),
    generatedPassword: plainPassword,
  });
});

// Admin resets a student's password
app.post('/api/admin/students/:id/reset-password', requireAdmin, (req, res) => {
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  const customPassword = typeof req.body?.password === 'string' ? req.body.password.trim().slice(0, 64) : '';
  const newPassword = customPassword.length >= 6 ? customPassword : generateReadablePassword();
  const { salt, hash } = hashPassword(newPassword);

  student.passwordSalt = salt;
  student.passwordHash = hash;
  student.updatedAt = new Date().toISOString();
  saveStore(store);

  res.json({
    student: sanitizeStudent(student),
    generatedPassword: newPassword,
  });
});

app.patch('/api/admin/students/:id', requireAdmin, (req, res) => {
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  if (typeof req.body?.active === 'boolean') student.active = req.body.active;
  if (typeof req.body?.className === 'string' && req.body.className.trim().length >= 2) {
    student.className = req.body.className.trim().slice(0, 80);
  }
  if (typeof req.body?.name === 'string' && req.body.name.trim().length >= 2) {
    student.name = req.body.name.trim().slice(0, 120);
  }
  student.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ student: sanitizeStudent(student) });
});

app.delete('/api/admin/students/:id', requireAdmin, (req, res) => {
  const before = store.students.length;
  store.students = store.students.filter((s) => s.id !== req.params.id);
  if (store.students.length === before) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  saveStore(store);
  res.json({ ok: true });
});

// Admin manages Notes
app.post('/api/admin/notes', requireAdmin, (req, res) => {
  const titleEn = typeof req.body?.titleEn === 'string' ? req.body.titleEn.trim().slice(0, 160) : '';
  const titleUr = typeof req.body?.titleUr === 'string' ? req.body.titleUr.trim().slice(0, 200) : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 80) : '';
  const className = typeof req.body?.className === 'string' ? req.body.className.trim().slice(0, 80) : 'All Classes';
  const summaryEn = typeof req.body?.summaryEn === 'string' ? req.body.summaryEn.trim().slice(0, 1000) : '';
  const summaryUr = typeof req.body?.summaryUr === 'string' ? req.body.summaryUr.trim().slice(0, 1200) : '';
  const content = typeof req.body?.content === 'string' ? req.body.content.trim().slice(0, 20000) : '';
  const fileUrl = typeof req.body?.fileUrl === 'string' ? req.body.fileUrl.trim().slice(0, 800) : '';
  const fileName = typeof req.body?.fileName === 'string' ? req.body.fileName.trim().slice(0, 160) : '';

  if (titleEn.length < 2 || subject.length < 2 || !isSafeHttpOrLocalUrl(fileUrl)) {
    res.status(400).json({ error: 'Valid note title, subject, and safe attachment URL are required.' });
    return;
  }

  const now = new Date().toISOString();
  const note: StoredNote = {
    id: `note_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    titleEn,
    titleUr: titleUr || undefined,
    subject,
    className,
    summaryEn,
    summaryUr: summaryUr || undefined,
    content,
    fileUrl: fileUrl || undefined,
    fileName: fileName || undefined,
    createdAt: now,
    updatedAt: now,
  };

  store.notes.unshift(note);
  saveStore(store);
  res.status(201).json({ note });
});

app.delete('/api/admin/notes/:id', requireAdmin, (req, res) => {
  store.notes = store.notes.filter((n) => n.id !== req.params.id);
  saveStore(store);
  res.json({ ok: true });
});

// Admin manages Video Lectures
app.post('/api/admin/lectures', requireAdmin, (req, res) => {
  const titleEn = typeof req.body?.titleEn === 'string' ? req.body.titleEn.trim().slice(0, 160) : '';
  const titleUr = typeof req.body?.titleUr === 'string' ? req.body.titleUr.trim().slice(0, 200) : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 80) : '';
  const className = typeof req.body?.className === 'string' ? req.body.className.trim().slice(0, 80) : 'All Classes';
  const instructor = typeof req.body?.instructor === 'string' ? req.body.instructor.trim().slice(0, 100) : 'Academy Faculty';
  const duration = typeof req.body?.duration === 'string' ? req.body.duration.trim().slice(0, 32) : '25 min';
  const videoUrl = typeof req.body?.videoUrl === 'string' ? req.body.videoUrl.trim().slice(0, 800) : '';
  const descriptionEn = typeof req.body?.descriptionEn === 'string' ? req.body.descriptionEn.trim().slice(0, 1200) : '';
  const descriptionUr = typeof req.body?.descriptionUr === 'string' ? req.body.descriptionUr.trim().slice(0, 1400) : '';

  if (titleEn.length < 2 || subject.length < 2 || videoUrl.length < 5 || !isSafeHttpOrLocalUrl(videoUrl)) {
    res.status(400).json({ error: 'Valid lecture title, subject, and safe video URL are required.' });
    return;
  }

  const now = new Date().toISOString();
  const lecture: StoredLecture = {
    id: `lec_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    titleEn,
    titleUr: titleUr || undefined,
    subject,
    className,
    instructor,
    duration,
    videoUrl,
    descriptionEn,
    descriptionUr: descriptionUr || undefined,
    createdAt: now,
    updatedAt: now,
  };

  store.lectures.unshift(lecture);
  saveStore(store);
  res.status(201).json({ lecture });
});

app.delete('/api/admin/lectures/:id', requireAdmin, (req, res) => {
  store.lectures = store.lectures.filter((l) => l.id !== req.params.id);
  saveStore(store);
  res.json({ ok: true });
});

// Admin AI PDF-to-MCQ Generator using Gemini (gemini-4-hydrogen)
app.post('/api/admin/ai/generate-test', requireAdmin, uploadPdf.single('pdf'), async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: 'Gemini API key is not configured on the server.' });
    return;
  }

  const pdfFile = req.file;
  const sourceText = typeof req.body?.sourceText === 'string' ? req.body.sourceText.trim().slice(0, 30000) : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 80) : 'Science';
  const className = typeof req.body?.className === 'string' ? req.body.className.trim().slice(0, 80) : 'All Classes';
  const languageRaw = typeof req.body?.language === 'string' ? req.body.language : 'en';
  const language: 'en' | 'ur' | 'bilingual' =
    languageRaw === 'ur' || languageRaw === 'bilingual' ? languageRaw : 'en';
  const difficulty = typeof req.body?.difficulty === 'string' ? req.body.difficulty : 'mixed';
  const requestedCount = Math.min(30, Math.max(3, Number(req.body?.questionCount) || 10));

  if (!pdfFile && sourceText.length < 30) {
    res.status(400).json({ error: 'Please upload a PDF file or provide at least 30 characters of study material.' });
    return;
  }

  if (pdfFile) {
    if (pdfFile.mimetype !== 'application/pdf' || pdfFile.buffer.subarray(0, 4).toString('ascii') !== '%PDF') {
      res.status(400).json({ error: 'Uploaded file must be a valid PDF document.' });
      return;
    }
  }

  const languageInstruction =
    language === 'ur'
      ? 'Write every question, all 4 options, and every explanation in clear, formal academic Urdu script.'
      : language === 'bilingual'
        ? 'Write every question and explanation cleanly in English followed by its Urdu translation in parentheses, and keep all 4 options concise and bilingual.'
        : 'Write every question, all 4 options, and every explanation in clear, crisp academic English.';

  const promptText = `You are a senior science examiner at Precision Science Academy.
Analyze the provided ${pdfFile ? 'PDF document' : 'study material'} carefully and generate exactly ${requestedCount} high-quality Multiple Choice Questions (MCQs) strictly grounded in the source material.
Target Subject: ${subject}
Target Class: ${className}
Difficulty Level: ${difficulty}
Language Rule: ${languageInstruction}

Requirements:
- Each MCQ must have exactly 4 distinct options (index 0, 1, 2, 3).
- Exactly ONE option must be unambiguously correct (correctIndex: 0, 1, 2, or 3).
- Include a concise, educational 1-2 sentence explanation for the correct answer.
- Also provide a clean suggestedTitle for the test.`;

  try {
    const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];
    if (pdfFile) {
      parts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: pdfFile.buffer.toString('base64'),
        },
      });
    }
    if (sourceText) {
      parts.push({ text: `Additional Study Material:\n${sourceText}` });
    }
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedTitle: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['suggestedTitle', 'questions'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'AI returned an empty response. Please try again with a clearer PDF.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      suggestedTitle?: string;
      questions?: Array<{
        question?: string;
        options?: string[];
        correctIndex?: number;
        explanation?: string;
      }>;
    };

    const sanitizedQuestions: StoredMcqQuestion[] = (parsed.questions || [])
      .filter((q) => q && typeof q.question === 'string' && Array.isArray(q.options) && q.options.length >= 4)
      .slice(0, 60)
      .map((q, idx) => ({
        id: `q_${idx + 1}_${crypto.randomBytes(2).toString('hex')}`,
        question: String(q.question).trim(),
        options: [
          String(q.options![0] ?? '').trim(),
          String(q.options![1] ?? '').trim(),
          String(q.options![2] ?? '').trim(),
          String(q.options![3] ?? '').trim(),
        ],
        correctIndex:
          Number.isInteger(q.correctIndex) && q.correctIndex! >= 0 && q.correctIndex! <= 3
            ? q.correctIndex!
            : 0,
        explanation: String(q.explanation ?? 'Verified from source PDF.').trim(),
      }));

    if (sanitizedQuestions.length === 0) {
      res.status(502).json({ error: 'Could not extract valid MCQs from the provided PDF.' });
      return;
    }

    res.json({
      suggestedTitle: (parsed.suggestedTitle || `${subject} AI MCQ Assessment`).slice(0, 150),
      sourcePdfName: pdfFile?.originalname?.slice(0, 180) || 'Text Study Notes',
      questions: sanitizedQuestions,
    });
  } catch (err) {
    console.error('Gemini PDF-to-MCQ error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to generate MCQ test from PDF.';
    res.status(500).json({ error: msg });
  }
});

// Admin publishes an MCQ test (AI-generated or manual)
app.post('/api/admin/tests', requireAdmin, (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 160) : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 80) : '';
  const className = typeof req.body?.className === 'string' ? req.body.className.trim().slice(0, 80) : 'All Classes';
  const languageRaw = typeof req.body?.language === 'string' ? req.body.language : 'en';
  const language: 'en' | 'ur' | 'bilingual' =
    languageRaw === 'ur' || languageRaw === 'bilingual' ? languageRaw : 'en';
  const durationMinutes = Math.min(240, Math.max(1, Number(req.body?.durationMinutes) || 15));
  const sourcePdfName = typeof req.body?.sourcePdfName === 'string' ? req.body.sourcePdfName.trim().slice(0, 200) : '';
  const isAiGenerated = Boolean(req.body?.isAiGenerated);
  const published = req.body?.published !== false;
  const rawQuestions: unknown[] = Array.isArray(req.body?.questions) ? req.body.questions : [];

  const questions: StoredMcqQuestion[] = rawQuestions
    .slice(0, 60)
    .filter(
      (q: unknown): q is StoredMcqQuestion =>
        Boolean(q) &&
        typeof (q as StoredMcqQuestion).question === 'string' &&
        Array.isArray((q as StoredMcqQuestion).options) &&
        (q as StoredMcqQuestion).options.length === 4,
    )
    .map((q: StoredMcqQuestion, idx: number): StoredMcqQuestion => ({
      id: q.id || `q_${idx + 1}`,
      question: q.question.trim().slice(0, 600),
      options: [
        String(q.options[0]).trim().slice(0, 240),
        String(q.options[1]).trim().slice(0, 240),
        String(q.options[2]).trim().slice(0, 240),
        String(q.options[3]).trim().slice(0, 240),
      ],
      correctIndex: Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0,
      explanation: String(q.explanation || '').trim().slice(0, 500),
    }));

  if (title.length < 2 || subject.length < 2 || questions.length === 0) {
    res.status(400).json({ error: 'Test requires a title, subject, and at least one MCQ question.' });
    return;
  }

  const now = new Date().toISOString();
  const newTest: StoredTest = {
    id: `test_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    title,
    subject,
    className,
    language,
    durationMinutes,
    sourcePdfName: sourcePdfName || undefined,
    isAiGenerated,
    published,
    questionCount: questions.length,
    questions,
    createdAt: now,
    updatedAt: now,
  };

  store.tests.unshift(newTest);
  saveStore(store);
  res.status(201).json({ test: newTest });
});

app.patch('/api/admin/tests/:id', requireAdmin, (req, res) => {
  const test = store.tests.find((t) => t.id === req.params.id);
  if (!test) {
    res.status(404).json({ error: 'Test not found.' });
    return;
  }
  if (typeof req.body?.published === 'boolean') test.published = req.body.published;
  test.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ test });
});

app.delete('/api/admin/tests/:id', requireAdmin, (req, res) => {
  store.tests = store.tests.filter((t) => t.id !== req.params.id);
  saveStore(store);
  res.json({ ok: true });
});

// ============================================================================
// VITE DEV MIDDLEWARE / STATIC PRODUCTION SERVING
// ============================================================================

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Precision Science Academy server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
