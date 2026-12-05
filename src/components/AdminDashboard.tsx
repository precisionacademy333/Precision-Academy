import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  FileUp,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import {
  AcademyClass,
  AcademySettings,
  Announcement,
  GalleryItem,
  Language,
  McqQuestion,
  McqTest,
  StudentProfile,
  StudyNote,
  TestSubmission,
  VideoLecture,
} from '../types';
import { BUILTIN_IMAGES, CLASS_OPTIONS, UI_COPY } from '../data/academyData';
import {
  deleteAnnouncementFromFirestore,
  deleteClassFromFirestore,
  deleteGalleryItemFromFirestore,
  saveAcademySettingsToFirestore,
  saveAnnouncementToFirestore,
  saveClassToFirestore,
  saveGalleryItemToFirestore,
  syncLectureToFirestore,
  syncNoteToFirestore,
  syncStudentRecordToFirestore,
  syncTestToFirestore,
} from '../services/firestoreService';
import { SafeImage } from './SafeImage';

const ADMIN_EMAIL = 'precisionacademy333@gmail.com';

interface AdminDashboardProps {
  lang: Language;
  firebaseUser: User | null;
  authReady: boolean;
  settings: AcademySettings;
  classes: AcademyClass[];
  announcements: Announcement[];
  gallery: GalleryItem[];
  onRefreshPublic: () => Promise<void>;
}

type AdminTab =
  | 'overview'
  | 'academy'
  | 'announcements'
  | 'gallery'
  | 'students'
  | 'notes'
  | 'lectures'
  | 'ai-tests'
  | 'results';

export function AdminDashboard({
  lang,
  firebaseUser,
  authReady,
  settings,
  classes,
  announcements,
  gallery,
  onRefreshPublic,
}: AdminDashboardProps) {
  const copy = UI_COPY[lang];
  const isUr = lang === 'ur';

  const isAuthorizedAdmin = Boolean(
    firebaseUser?.emailVerified &&
      firebaseUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  const [tab, setTab] = useState<AdminTab>('overview');
  const [authError, setAuthError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Server LMS state
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [lectures, setLectures] = useState<VideoLecture[]>([]);
  const [tests, setTests] = useState<McqTest[]>([]);
  const [submissions, setSubmissions] = useState<TestSubmission[]>([]);

  // Academy Settings Editor
  const [settingsForm, setSettingsForm] = useState<AcademySettings>(settings);
  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // New Class Editor
  const [classForm, setClassForm] = useState({
    titleEn: '',
    titleUr: '',
    level: 'F.Sc' as AcademyClass['level'],
    subjectsEn: '',
    subjectsUr: '',
    scheduleEn: '',
    scheduleUr: '',
    descriptionEn: '',
    descriptionUr: '',
    seatsLabelEn: 'Admissions Open',
    seatsLabelUr: 'داخلے جاری ہیں',
  });

  // Announcements Editor
  const [annForm, setAnnForm] = useState({
    titleEn: '',
    titleUr: '',
    bodyEn: '',
    bodyUr: '',
    category: 'Admission' as Announcement['category'],
    pinned: false,
  });

  // Gallery Editor
  const [galleryForm, setGalleryForm] = useState({
    id: '',
    titleEn: '',
    titleUr: '',
    captionEn: '',
    captionUr: '',
    category: 'Labs' as GalleryItem['category'],
    imageUrl: BUILTIN_IMAGES.physicsLab as string,
  });

  // Student Creation & Credential Modal
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    className: 'F.Sc Pre-Medical',
    rollNumber: '',
    customPassword: '',
  });
  const [issuedCredential, setIssuedCredential] = useState<{
    name: string;
    email: string;
    password: string;
    className: string;
  } | null>(null);
  const [copiedCred, setCopiedCred] = useState(false);

  // Study Notes Editor
  const [noteForm, setNoteForm] = useState({
    titleEn: '',
    titleUr: '',
    subject: 'Physics',
    className: 'All Classes',
    summaryEn: '',
    summaryUr: '',
    content: '',
    fileUrl: '',
    fileName: '',
  });

  // Video Lecture Editor
  const [lectureForm, setLectureForm] = useState({
    titleEn: '',
    titleUr: '',
    subject: 'Physics',
    className: 'All Classes',
    instructor: 'Prof. Tariq Mahmood',
    duration: '30 min',
    videoUrl: '',
    descriptionEn: '',
    descriptionUr: '',
  });

  // AI PDF-to-MCQ Generator State
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [aiSourceText, setAiSourceText] = useState('');
  const [aiSubject, setAiSubject] = useState('Physics');
  const [aiClass, setAiClass] = useState('All Classes');
  const [aiCount, setAiCount] = useState(10);
  const [aiLanguage, setAiLanguage] = useState<'en' | 'ur' | 'bilingual'>('en');
  const [aiDifficulty, setAiDifficulty] = useState<'easy' | 'medium' | 'hard' | 'mixed'>('mixed');
  const [aiDuration, setAiDuration] = useState(15);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftPdfName, setDraftPdfName] = useState('');
  const [draftQuestions, setDraftQuestions] = useState<McqQuestion[]>([]);

  const getAdminHeaders = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Not signed in.');
    const idToken = await auth.currentUser.getIdToken();
    return { Authorization: `Bearer ${idToken}` };
  }, []);

  const flashSuccess = (msg: string) => {
    setErrorMsg('');
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 4500);
  };

  const loadLmsState = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/admin/lms-state', { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load LMS data.');
      setStudents(data.students || []);
      setNotes(data.notes || []);
      setLectures(data.lectures || []);
      setTests(data.tests || []);
      setSubmissions(data.submissions || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load LMS state.');
    }
  }, [isAuthorizedAdmin, getAdminHeaders]);

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadLmsState();
    }
  }, [isAuthorizedAdmin, loadLmsState]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  };

  const handleMediaUpload = async (file: File): Promise<{ url: string; fileName: string } | null> => {
    setBusy(true);
    setErrorMsg('');
    try {
      const headers = await getAdminHeaders();
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload-media', {
        method: 'POST',
        headers,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'File upload failed.');
      return { url: data.url, fileName: data.fileName };
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  // Save Academy Settings
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      await saveAcademySettingsToFirestore(settingsForm);
      await onRefreshPublic();
      flashSuccess(isUr ? 'اکیڈمی معلومات محفوظ اور شائع ہو گئیں۔' : 'Academy info saved and published live.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save academy info.');
    } finally {
      setBusy(false);
    }
  };

  // Add Class
  const handleAddClass = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const newClass: AcademyClass = {
        id: `cls_${Date.now()}`,
        ...classForm,
        titleUr: classForm.titleUr.trim() || classForm.titleEn.trim(),
        subjectsUr: classForm.subjectsUr.trim() || classForm.subjectsEn.trim(),
        scheduleUr: classForm.scheduleUr.trim() || classForm.scheduleEn.trim(),
        descriptionUr: classForm.descriptionUr.trim() || classForm.descriptionEn.trim(),
        order: classes.length + 1,
      };
      await saveClassToFirestore(newClass);
      await onRefreshPublic();
      setClassForm({
        titleEn: '',
        titleUr: '',
        level: 'F.Sc',
        subjectsEn: '',
        subjectsUr: '',
        scheduleEn: '',
        scheduleUr: '',
        descriptionEn: '',
        descriptionUr: '',
        seatsLabelEn: 'Admissions Open',
        seatsLabelUr: 'داخلے جاری ہیں',
      });
      flashSuccess(isUr ? 'نئی کلاس شامل کر دی گئی۔' : 'New class published to website.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save class.');
    } finally {
      setBusy(false);
    }
  };

  // Publish Announcement
  const handlePublishAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const item: Announcement = {
        id: `ann_${Date.now()}`,
        titleEn: annForm.titleEn.trim(),
        titleUr: annForm.titleUr.trim() || annForm.titleEn.trim(),
        bodyEn: annForm.bodyEn.trim(),
        bodyUr: annForm.bodyUr.trim() || annForm.bodyEn.trim(),
        category: annForm.category,
        pinned: annForm.pinned,
        publishedDate: new Date().toISOString().slice(0, 10),
      };
      await saveAnnouncementToFirestore(item);
      await onRefreshPublic();
      setAnnForm({
        titleEn: '',
        titleUr: '',
        bodyEn: '',
        bodyUr: '',
        category: 'Admission',
        pinned: false,
      });
      flashSuccess(isUr ? 'اعلان ویب سائٹ پر شائع ہو گیا۔' : 'Announcement published live on the website.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish announcement.');
    } finally {
      setBusy(false);
    }
  };

  // Save / Update Gallery Item
  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const isEdit = Boolean(galleryForm.id);
      const item: GalleryItem = {
        id: galleryForm.id || `gal_${Date.now()}`,
        titleEn: galleryForm.titleEn.trim(),
        titleUr: galleryForm.titleUr.trim() || galleryForm.titleEn.trim(),
        captionEn: galleryForm.captionEn.trim(),
        captionUr: galleryForm.captionUr.trim() || galleryForm.captionEn.trim(),
        category: galleryForm.category,
        imageUrl: galleryForm.imageUrl.trim(),
        order: isEdit
          ? gallery.find((g) => g.id === galleryForm.id)?.order ?? gallery.length + 1
          : gallery.length + 1,
      };
      await saveGalleryItemToFirestore(item, isEdit);
      await onRefreshPublic();
      setGalleryForm({
        id: '',
        titleEn: '',
        titleUr: '',
        captionEn: '',
        captionUr: '',
        category: 'Labs',
        imageUrl: BUILTIN_IMAGES.physicsLab,
      });
      flashSuccess(
        isEdit
          ? isUr
            ? 'گیلری تصویر اپڈیٹ ہو گئی۔'
            : 'Gallery photo updated.'
          : isUr
            ? 'نئی تصویر گیلری میں شامل ہو گئی۔'
            : 'New photo added to gallery.',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update gallery.');
    } finally {
      setBusy(false);
    }
  };

  // Create Student & Generate Password
  const handleCreateStudent = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: studentForm.name,
          email: studentForm.email,
          className: studentForm.className,
          rollNumber: studentForm.rollNumber,
          password: studentForm.customPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create student.');
      setIssuedCredential({
        name: data.student.name,
        email: data.student.email,
        password: data.generatedPassword,
        className: data.student.className,
      });
      setCopiedCred(false);
      await syncStudentRecordToFirestore(data.student);
      setStudentForm({
        name: '',
        email: '',
        className: studentForm.className,
        rollNumber: '',
        customPassword: '',
      });
      await loadLmsState();
      flashSuccess(isUr ? 'اسٹوڈنٹ لاگ ان تیار ہو گیا۔' : 'Student account created with generated password.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create student.');
    } finally {
      setBusy(false);
    }
  };

  // Reset Student Password
  const handleResetPassword = async (stu: StudentProfile) => {
    setBusy(true);
    setErrorMsg('');
    try {
      const headers = await getAdminHeaders();
      const res = await fetch(`/api/admin/students/${encodeURIComponent(stu.id)}/reset-password`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reset password.');
      setIssuedCredential({
        name: stu.name,
        email: stu.email,
        password: data.generatedPassword,
        className: stu.className,
      });
      setCopiedCred(false);
      flashSuccess(isUr ? 'نیا پاسورڈ جنریٹ ہو گیا۔' : 'New password generated for student.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setBusy(false);
    }
  };

  // Create Study Note
  const handleCreateNote = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/admin/notes', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(noteForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish note.');
      await syncNoteToFirestore(data.note);
      setNoteForm({
        titleEn: '',
        titleUr: '',
        subject: 'Physics',
        className: 'All Classes',
        summaryEn: '',
        summaryUr: '',
        content: '',
        fileUrl: '',
        fileName: '',
      });
      await loadLmsState();
      flashSuccess(isUr ? 'اسٹڈی نوٹس طلبہ کو بھیج دیے گئے۔' : 'Study notes sent to student LMS.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send note.');
    } finally {
      setBusy(false);
    }
  };

  // Create Video Lecture
  const handleCreateLecture = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/admin/lectures', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(lectureForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish lecture.');
      await syncLectureToFirestore(data.lecture);
      setLectureForm({
        titleEn: '',
        titleUr: '',
        subject: 'Physics',
        className: 'All Classes',
        instructor: lectureForm.instructor,
        duration: '30 min',
        videoUrl: '',
        descriptionEn: '',
        descriptionUr: '',
      });
      await loadLmsState();
      flashSuccess(isUr ? 'ویڈیو لیکچر ایل ایم ایس پر شائع ہو گیا۔' : 'Video lecture published to LMS.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish lecture.');
    } finally {
      setBusy(false);
    }
  };

  // AI Generate MCQ Test from PDF
  const handleGenerateAiTest = async (e: FormEvent) => {
    e.preventDefault();
    if (!pdfFile && aiSourceText.trim().length < 30) {
      setErrorMsg(
        isUr
          ? 'براہ کرم پی ڈی ایف فائل اپ لوڈ کریں یا کم از کم 30 حروف کا مواد لکھیں۔'
          : 'Please upload a PDF document or paste at least 30 characters of study material.',
      );
      return;
    }

    setAiGenerating(true);
    setErrorMsg('');
    try {
      const headers = await getAdminHeaders();
      const fd = new FormData();
      if (pdfFile) fd.append('pdf', pdfFile);
      fd.append('sourceText', aiSourceText);
      fd.append('subject', aiSubject);
      fd.append('className', aiClass);
      fd.append('questionCount', String(aiCount));
      fd.append('language', aiLanguage);
      fd.append('difficulty', aiDifficulty);

      const res = await fetch('/api/admin/ai/generate-test', {
        method: 'POST',
        headers,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI test generation failed.');

      setDraftTitle(data.suggestedTitle || `${aiSubject} AI MCQ Test`);
      setDraftPdfName(data.sourcePdfName || '');
      setDraftQuestions(data.questions || []);
      flashSuccess(
        isUr
          ? `${data.questions.length} ایم سی کیوز تیار ہو گئے! جائزہ لے کر شائع کریں۔`
          : `Generated ${data.questions.length} MCQs from your document! Review and publish below.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AI generation failed.');
    } finally {
      setAiGenerating(false);
    }
  };

  // Publish Reviewed Draft MCQ Test
  const handlePublishAiTest = async () => {
    if (!draftTitle.trim() || draftQuestions.length === 0) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const headers = await getAdminHeaders();
      const res = await fetch('/api/admin/tests', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draftTitle,
          subject: aiSubject,
          className: aiClass,
          language: aiLanguage,
          durationMinutes: aiDuration,
          sourcePdfName: draftPdfName,
          isAiGenerated: true,
          published: true,
          questions: draftQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not publish test.');
      await syncTestToFirestore(data.test);
      setDraftQuestions([]);
      setDraftTitle('');
      setDraftPdfName('');
      setPdfFile(null);
      setAiSourceText('');
      await loadLmsState();
      flashSuccess(
        isUr
          ? 'ٹیسٹ کامیابی سے شائع ہو گیا! طلبہ اسے ایک بار حل کر سکتے ہیں۔'
          : 'Single-attempt MCQ test published live to the Student LMS!',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish test.');
    } finally {
      setBusy(false);
    }
  };

  // AUTH GATE
  if (!authReady) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center text-sm text-slate-500">
        {isUr ? 'تصدیق کی جا رہی ہے...' : 'Checking administrator session...'}
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-teal-700">
              {isUr ? 'پریسیژن سائنس اکیڈمی' : 'Precision Science Academy'}
            </p>
            <h1 className="text-2xl font-bold text-slate-900">{copy.adminPortalTitle}</h1>
            <p className="text-sm text-slate-600 leading-relaxed">{copy.adminPortalSub}</p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            className="w-full h-12 px-5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl transition-colors flex items-center justify-center gap-2.5"
          >
            <KeyRound className="w-4 h-4" />
            <span>{copy.googleAdminBtn}</span>
          </button>

          <p className="text-xs text-slate-500 leading-relaxed">
            {isUr
              ? `مجاز ایڈمن ای میل: ${ADMIN_EMAIL}`
              : `Authorized administrator account: ${ADMIN_EMAIL}`}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-red-700 font-bold">
            <ShieldAlert className="w-5 h-5" />
            <span>{isUr ? 'ایڈمن رسائی مجاز نہیں' : 'Administrator Access Restricted'}</span>
          </div>
          <p className="text-sm text-slate-600">
            {isUr
              ? `آپ ${firebaseUser.email} سے لاگ ان ہیں۔ ایڈمن ڈیش بورڈ صرف ${ADMIN_EMAIL} کے لیے مخصوص ہے۔`
              : `Signed in as ${firebaseUser.email}. Admin controls are restricted to ${ADMIN_EMAIL}.`}
          </p>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-xl"
          >
            {copy.signOutBtn}
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: copy.adminOverview, icon: LayoutDashboard },
    { id: 'ai-tests', label: copy.adminAiTests, icon: Sparkles },
    { id: 'students', label: copy.adminStudents, icon: Users },
    { id: 'notes', label: copy.adminNotes, icon: BookOpen },
    { id: 'lectures', label: copy.adminLectures, icon: Video },
    { id: 'results', label: copy.adminResults, icon: BarChart3 },
    { id: 'academy', label: copy.adminAcademyInfo, icon: Building2 },
    { id: 'announcements', label: copy.adminAnnouncements, icon: Megaphone },
    { id: 'gallery', label: copy.adminGallery, icon: ImageIcon },
  ];

  const avgAllScore =
    submissions.length > 0
      ? Math.round(submissions.reduce((s, r) => s + r.percentage, 0) / submissions.length)
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar / Mobile Horizontal Tab Strip */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-3 lg:sticky lg:top-20 space-y-3">
          <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-teal-700">
                {isUr ? 'ایڈمن کنٹرول' : 'Admin Desk'}
              </div>
              <div className="text-xs text-slate-500 truncate" dir="ltr">
                {firebaseUser.email}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              title={copy.signOutBtn}
              className="w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 flex items-center justify-center shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                    active
                      ? 'bg-[#0B1D35] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="lg:col-span-9 space-y-6">
          {statusMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>{statusMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{copy.adminPortalTitle}</h1>
                  <p className="text-sm text-slate-600 mt-1">
                    {isUr
                      ? 'یہاں سے آپ اکیڈمی کی ویب سائٹ، گیلری، اسٹوڈنٹ لاگ ان، نوٹس، لیکچرز اور اے آئی ٹیسٹ کنٹرول کر سکتے ہیں۔'
                      : 'Manage Precision Science Academy showcase, photo gallery, student passwords, notes, lectures, and AI PDF-to-MCQ tests.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                  {[
                    { label: copy.adminStudents, value: String(students.length) },
                    { label: copy.adminAiTests, value: String(tests.length) },
                    { label: copy.adminResults, value: String(submissions.length) },
                    { label: isUr ? 'اوسط ٹیسٹ اسکور' : 'Avg Exam Score', value: avgAllScore !== null ? `${avgAllScore}%` : '—' },
                    { label: copy.adminNotes, value: String(notes.length) },
                    { label: copy.adminLectures, value: String(lectures.length) },
                  ].map((kpi) => (
                    <div key={kpi.label} className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="text-xs text-slate-500">{kpi.label}</div>
                      <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
                        {kpi.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setTab('ai-tests')}
                  className="text-start bg-[#0B1D35] text-white rounded-2xl p-6 hover:bg-teal-900 transition-colors space-y-2"
                >
                  <Sparkles className="w-5 h-5 text-teal-300" />
                  <div className="text-base font-bold">{copy.generateAiTest}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isUr
                      ? 'پی ڈی ایف اپ لوڈ کریں اور اے آئی سے فوری ایم سی کیوز ٹیسٹ تیار کر کے کلاس کو بھیجیں۔'
                      : 'Upload any chapter PDF and let Gemini generate a ready-to-publish single-attempt MCQ exam.'}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('students')}
                  className="text-start bg-white border border-slate-200 rounded-2xl p-6 hover:border-teal-600/50 transition-colors space-y-2"
                >
                  <Users className="w-5 h-5 text-teal-700" />
                  <div className="text-base font-bold text-slate-900">{copy.createStudent}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isUr
                      ? 'طلبہ کے ای میل لاگ ان بنائیں، پاسورڈ جنریٹ کریں اور کسی بھی وقت ریسیٹ کریں۔'
                      : 'Generate student emails and academy passwords, copy credentials, or reset passwords anytime.'}
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* 2. AI PDF-TO-MCQ GENERATOR */}
          {tab === 'ai-tests' && (
            <div className="space-y-6">
              <form
                onSubmit={handleGenerateAiTest}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
              >
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900">{copy.adminAiTests}</h2>
                  <p className="text-sm text-slate-600">
                    {isUr
                      ? 'کسی بھی باب کی پی ڈی ایف فائل اپ لوڈ کریں، اے آئی اس میں سے ایم سی کیوز ٹیسٹ بنا دے گا جسے آپ ریویو کر کے طلبہ کے لیے شائع کر سکیں گے۔'
                      : 'Upload a syllabus or chapter PDF (up to 15 MB) to automatically generate structured single-attempt MCQs with answer keys and explanations.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'مضمون' : 'Subject'}
                    </label>
                    <input
                      type="text"
                      required
                      value={aiSubject}
                      onChange={(e) => setAiSubject(e.target.value)}
                      className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'کلاس' : 'Target Class'}
                    </label>
                    <select
                      value={aiClass}
                      onChange={(e) => setAiClass(e.target.value)}
                      className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {CLASS_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'ٹیسٹ کی زبان' : 'Test Language'}
                    </label>
                    <select
                      value={aiLanguage}
                      onChange={(e) => setAiLanguage(e.target.value as 'en' | 'ur' | 'bilingual')}
                      className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="en">English</option>
                      <option value="ur">Urdu (اردو)</option>
                      <option value="bilingual">Bilingual (EN + UR)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'سوالات کی تعداد' : 'Number of MCQs'}
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={30}
                      value={aiCount}
                      onChange={(e) => setAiCount(Number(e.target.value))}
                      className="w-full h-11 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'دورانیہ (منٹ)' : 'Duration (Minutes)'}
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={180}
                      value={aiDuration}
                      onChange={(e) => setAiDuration(Number(e.target.value))}
                      className="w-full h-11 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'معیار' : 'Difficulty'}
                    </label>
                    <select
                      value={aiDifficulty}
                      onChange={(e) =>
                        setAiDifficulty(e.target.value as 'easy' | 'medium' | 'hard' | 'mixed')
                      }
                      className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="mixed">Mixed Board Level</option>
                      <option value="easy">Conceptual / Foundational</option>
                      <option value="medium">Standard Board</option>
                      <option value="hard">MDCAT / ECAT Rigorous</option>
                    </select>
                  </div>
                </div>

                {/* PDF Upload Zone */}
                <div className="p-5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <FileUp className="w-6 h-6 text-teal-700 shrink-0" />
                    <div className="text-xs sm:text-sm">
                      <div className="font-semibold text-slate-900">
                        {pdfFile
                          ? pdfFile.name
                          : isUr
                            ? 'پی ڈی ایف فائل منتخب کریں (زیادہ سے زیادہ 15MB)'
                            : 'Upload Chapter / Notes PDF (Max 15 MB)'}
                      </div>
                      <div className="text-slate-500">
                        {isUr
                          ? 'اے آئی براہ راست پی ڈی ایف پڑھ کر ایم سی کیوز تیار کرے گا'
                          : 'Gemini reads your PDF pages directly to craft accurate MCQs'}
                      </div>
                    </div>
                  </div>
                  <label className="px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl cursor-pointer whitespace-nowrap min-h-[42px] flex items-center">
                    <span>{pdfFile ? (isUr ? 'فائل بدلیں' : 'Change PDF') : (isUr ? 'پی ڈی ایف چنیں' : 'Select PDF')}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        setPdfFile(e.target.files?.[0] || null);
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    {isUr
                      ? 'یا اضافی ٹیکسٹ / نوٹس پیسٹ کریں (اختیاری)'
                      : 'Or paste study text / additional instructions (optional)'}
                  </label>
                  <textarea
                    rows={3}
                    value={aiSourceText}
                    onChange={(e) => setAiSourceText(e.target.value)}
                    placeholder={
                      isUr
                        ? 'اگر پی ڈی ایف کے بجائے نوٹس کا ٹیکسٹ دینا چاہیں تو یہاں پیسٹ کریں...'
                        : 'Optional: paste chapter text here if generating without a PDF file...'
                    }
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  disabled={aiGenerating}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 disabled:opacity-60 rounded-xl min-h-[46px]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {aiGenerating
                      ? isUr
                        ? 'اے آئی پی ڈی ایف پڑھ کر ٹیسٹ بنا رہا ہے...'
                        : 'Analyzing PDF & Generating MCQs...'
                      : copy.generateAiTest}
                  </span>
                </button>
              </form>

              {/* Draft Review & Publish Panel */}
              {draftQuestions.length > 0 && (
                <div className="bg-white border-2 border-teal-600/40 rounded-2xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="space-y-1 flex-1">
                      <div className="text-xs font-semibold text-teal-700">
                        {isUr ? 'اے آئی ڈرافٹ کا جائزہ اور ترمیم' : 'Review & Edit AI-Generated Test'}
                      </div>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="w-full text-lg font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handlePublishAiTest()}
                      className="px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl whitespace-nowrap min-h-[46px]"
                    >
                      {isUr ? 'ٹیسٹ کلاس کے لیے شائع کریں' : 'Publish Single-Attempt Test'}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draftQuestions.map((q, qIdx) => (
                      <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-mono font-bold text-teal-700 pt-2">
                            Q{qIdx + 1}
                          </span>
                          <input
                            type="text"
                            value={q.question}
                            onChange={(e) => {
                              const next = [...draftQuestions];
                              next[qIdx] = { ...next[qIdx], question: e.target.value };
                              setDraftQuestions(next);
                            }}
                            className="flex-1 text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg px-3 py-2"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraftQuestions(draftQuestions.filter((_, i) => i !== qIdx))
                            }
                            aria-label="Remove question"
                            className="p-2 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct_${q.id}`}
                                checked={q.correctIndex === oIdx}
                                onChange={() => {
                                  const next = [...draftQuestions];
                                  next[qIdx] = { ...next[qIdx], correctIndex: oIdx };
                                  setDraftQuestions(next);
                                }}
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const next = [...draftQuestions];
                                  const opts = [...next[qIdx].options] as [string, string, string, string];
                                  opts[oIdx] = e.target.value;
                                  next[qIdx] = { ...next[qIdx], options: opts };
                                  setDraftQuestions(next);
                                }}
                                className={`flex-1 text-xs px-2.5 py-2 rounded-lg border ${
                                  q.correctIndex === oIdx
                                    ? 'bg-emerald-50 border-emerald-300 font-semibold'
                                    : 'bg-white border-slate-200'
                                }`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Published Tests List */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  {isUr ? 'شائع شدہ ایم سی کیوز ٹیسٹ' : 'Published MCQ Assessments'} ({tests.length})
                </h3>
                <div className="divide-y divide-slate-100">
                  {tests.map((t) => (
                    <div key={t.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-sm text-slate-900">{t.title}</div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span>{t.subject}</span>
                          <span>·</span>
                          <span>{t.className}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">{t.questionCount} MCQs</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">{t.durationMinutes} min</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const headers = await getAdminHeaders();
                          await fetch(`/api/admin/tests/${encodeURIComponent(t.id)}`, {
                            method: 'DELETE',
                            headers,
                          });
                          await loadLmsState();
                          flashSuccess(isUr ? 'ٹیسٹ حذف کر دیا گیا۔' : 'Test deleted.');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900 self-start sm:self-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isUr ? 'حذف کریں' : 'Delete'}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. STUDENT ACCOUNTS & PASSWORD GENERATOR / RESET */}
          {tab === 'students' && (
            <div className="space-y-6">
              {issuedCredential && (
                <div className="bg-[#0B1D35] text-white rounded-2xl p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-teal-300">
                        {isUr ? 'اسٹوڈنٹ لاگ ان تفصیلات تیار ہیں' : 'Student Login Credentials Issued'}
                      </div>
                      <h3 className="text-lg font-bold">{issuedCredential.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIssuedCredential(null)}
                      className="text-xs text-slate-300 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-900/70 p-4 rounded-xl font-mono text-xs" dir="ltr">
                    <div>
                      <span className="text-slate-400 block">Email</span>
                      <span className="text-white font-semibold">{issuedCredential.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Password</span>
                      <span className="text-teal-300 font-bold text-sm">{issuedCredential.password}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-300">
                      {isUr
                        ? 'سکیورٹی کے لیے یہ پاسورڈ صرف ایک بار دکھایا جا رہا ہے — کاپی کر کے طالب علم کو بھیج دیں۔'
                        : 'For security, this plaintext password is displayed once. Copy and share it with the student.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const text = `Precision Science Academy LMS Login\nStudent: ${issuedCredential.name}\nClass: ${issuedCredential.className}\nEmail: ${issuedCredential.email}\nPassword: ${issuedCredential.password}`;
                        void navigator.clipboard?.writeText(text);
                        setCopiedCred(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white rounded-xl"
                    >
                      {copiedCred ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCred ? copy.copied : copy.copyCredentials}</span>
                    </button>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleCreateStudent}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">{copy.createStudent}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'طالب علم کا نام' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.name}
                      onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                      placeholder="Hamza Ahmed"
                      className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'ای میل ایڈریس' : 'Student Email'}
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={studentForm.email}
                      onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                      placeholder="hamza@precision.edu"
                      className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'کلاس' : 'Enrolled Class'}
                    </label>
                    <select
                      value={studentForm.className}
                      onChange={(e) => setStudentForm({ ...studentForm, className: e.target.value })}
                      className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {CLASS_OPTIONS.filter((c) => c !== 'All Classes').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {isUr ? 'رول نمبر (اختیاری)' : 'Roll Number (optional)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={studentForm.rollNumber}
                      onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })}
                      placeholder="Auto-generated e.g. PSA-2041"
                      className="w-full h-11 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    {isUr
                      ? 'اپنا پاسورڈ رکھیں (خالی چھوڑیں تو خودکار مضبوط پاسورڈ بنے گا)'
                      : 'Custom Password (leave blank to auto-generate a secure password)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={studentForm.customPassword}
                    onChange={(e) => setStudentForm({ ...studentForm, customPassword: e.target.value })}
                    placeholder="Leave blank for auto-generated PSA-XXXX-XXX"
                    className="w-full h-11 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl min-h-[44px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>{copy.createStudent}</span>
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    {isUr ? 'رجسٹرڈ طلبہ' : 'Registered Students'} ({students.length})
                  </h3>
                </div>
                {students.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    {isUr
                      ? 'ابھی کوئی اسٹوڈنٹ اکاؤنٹ نہیں بنایا گیا۔ اوپر فارم سے پہلا اسٹوڈنٹ بنائیں۔'
                      : 'No student accounts yet. Create your first student above to generate login credentials.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-3 px-4 text-start font-semibold">Student</th>
                          <th className="py-3 px-4 text-start font-semibold">Class</th>
                          <th className="py-3 px-4 text-start font-semibold">Roll #</th>
                          <th className="py-3 px-4 text-end font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {students.map((stu) => (
                          <tr key={stu.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900">{stu.name}</div>
                              <div className="text-xs text-slate-500" dir="ltr">
                                {stu.email}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-700">{stu.className}</td>
                            <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-700">
                              {stu.rollNumber}
                            </td>
                            <td className="py-3 px-4 text-end">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleResetPassword(stu)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg whitespace-nowrap"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                  <span>{copy.resetPassword}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const headers = await getAdminHeaders();
                                    await fetch(`/api/admin/students/${encodeURIComponent(stu.id)}`, {
                                      method: 'DELETE',
                                      headers,
                                    });
                                    await loadLmsState();
                                    flashSuccess(isUr ? 'اسٹوڈنٹ حذف کر دیا گیا۔' : 'Student removed.');
                                  }}
                                  aria-label="Delete student"
                                  className="p-2 text-slate-400 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. STUDY NOTES MANAGER */}
          {tab === 'notes' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateNote}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">{copy.adminNotes}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={noteForm.titleEn}
                    onChange={(e) => setNoteForm({ ...noteForm, titleEn: e.target.value })}
                    placeholder="Note Title (English)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={noteForm.titleUr}
                    onChange={(e) => setNoteForm({ ...noteForm, titleUr: e.target.value })}
                    placeholder="نوٹس کا عنوان (اردو)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    value={noteForm.subject}
                    onChange={(e) => setNoteForm({ ...noteForm, subject: e.target.value })}
                    placeholder="Subject (e.g. Physics)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <select
                    value={noteForm.className}
                    onChange={(e) => setNoteForm({ ...noteForm, className: e.target.value })}
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {CLASS_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={noteForm.summaryEn}
                  onChange={(e) => setNoteForm({ ...noteForm, summaryEn: e.target.value })}
                  placeholder="Short summary for students"
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <textarea
                  rows={5}
                  value={noteForm.content}
                  onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                  placeholder="Full chapter notes, formulas, and key exam pointers..."
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer">
                    <FileUp className="w-4 h-4" />
                    <span>
                      {noteForm.fileName
                        ? noteForm.fileName
                        : isUr
                          ? 'پی ڈی ایف فائل منسلک کریں (اختیاری)'
                          : 'Attach PDF Handout (optional)'}
                    </span>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const uploaded = await handleMediaUpload(file);
                        if (uploaded) {
                          setNoteForm((prev) => ({
                            ...prev,
                            fileUrl: uploaded.url,
                            fileName: uploaded.fileName,
                          }));
                        }
                      }}
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl min-h-[44px]"
                  >
                    {isUr ? 'نوٹس شائع کریں' : 'Publish Study Note'}
                  </button>
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-slate-900">
                  {isUr ? 'موجودہ نوٹس' : 'Published Notes'} ({notes.length})
                </h3>
                <div className="divide-y divide-slate-100">
                  {notes.map((n) => (
                    <div key={n.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{n.titleEn}</div>
                        <div className="text-xs text-slate-500">
                          {n.subject} · {n.className}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const headers = await getAdminHeaders();
                          await fetch(`/api/admin/notes/${encodeURIComponent(n.id)}`, {
                            method: 'DELETE',
                            headers,
                          });
                          await loadLmsState();
                        }}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. VIDEO LECTURES MANAGER */}
          {tab === 'lectures' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateLecture}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">{copy.adminLectures}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={lectureForm.titleEn}
                    onChange={(e) => setLectureForm({ ...lectureForm, titleEn: e.target.value })}
                    placeholder="Lecture Title (English)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={lectureForm.titleUr}
                    onChange={(e) => setLectureForm({ ...lectureForm, titleUr: e.target.value })}
                    placeholder="لیکچر کا عنوان (اردو)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    value={lectureForm.subject}
                    onChange={(e) => setLectureForm({ ...lectureForm, subject: e.target.value })}
                    placeholder="Subject"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <select
                    value={lectureForm.className}
                    onChange={(e) => setLectureForm({ ...lectureForm, className: e.target.value })}
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {CLASS_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={lectureForm.instructor}
                    onChange={(e) => setLectureForm({ ...lectureForm, instructor: e.target.value })}
                    placeholder="Instructor Name"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    value={lectureForm.duration}
                    onChange={(e) => setLectureForm({ ...lectureForm, duration: e.target.value })}
                    placeholder="Duration e.g. 32 min"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <input
                  type="url"
                  required
                  dir="ltr"
                  value={lectureForm.videoUrl}
                  onChange={(e) => setLectureForm({ ...lectureForm, videoUrl: e.target.value })}
                  placeholder="YouTube URL (https://www.youtube.com/watch?v=...) or direct MP4 URL"
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <textarea
                  rows={3}
                  value={lectureForm.descriptionEn}
                  onChange={(e) => setLectureForm({ ...lectureForm, descriptionEn: e.target.value })}
                  placeholder="Key topics covered in this lecture..."
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl min-h-[44px]"
                >
                  {isUr ? 'ویڈیو لیکچر شائع کریں' : 'Publish Video Lecture'}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-slate-900">
                  {isUr ? 'شائع شدہ لیکچرز' : 'Published Lectures'} ({lectures.length})
                </h3>
                <div className="divide-y divide-slate-100">
                  {lectures.map((l) => (
                    <div key={l.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{l.titleEn}</div>
                        <div className="text-xs text-slate-500">
                          {l.subject} · {l.className} · {l.duration}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const headers = await getAdminHeaders();
                          await fetch(`/api/admin/lectures/${encodeURIComponent(l.id)}`, {
                            method: 'DELETE',
                            headers,
                          });
                          await loadLmsState();
                        }}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. STUDENT TEST RESULTS */}
          {tab === 'results' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">
                  {copy.adminResults} ({submissions.length})
                </h2>
              </div>
              {submissions.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  {isUr
                    ? 'ابھی تک کسی طالب علم نے ٹیسٹ جمع نہیں کروایا۔'
                    : 'No student test submissions recorded yet.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                      <tr>
                        <th className="py-3 px-4 text-start font-semibold">Student</th>
                        <th className="py-3 px-4 text-start font-semibold">Test</th>
                        <th className="py-3 px-4 text-end font-semibold">Score</th>
                        <th className="py-3 px-4 text-start font-semibold">Outcome</th>
                        <th className="py-3 px-4 text-end font-semibold">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {submissions.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{sub.studentName}</div>
                            <div className="text-xs text-slate-500">{sub.className}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-700">{sub.testTitle}</td>
                          <td className="py-3 px-4 text-end font-mono tabular-nums font-semibold">
                            {sub.score}/{sub.totalQuestions} ({sub.percentage}%)
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                sub.passed ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {sub.passed ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5" />
                              )}
                              <span>{sub.passed ? copy.passedLabel : copy.needsReviewLabel}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-end text-xs font-mono text-slate-500">
                            {new Date(sub.submittedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 7. ACADEMY INFO & LIVE WEBSITE LAYOUT PREVIEW */}
          {tab === 'academy' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveSettings}
                  className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
                >
                  <h2 className="text-lg font-bold text-slate-900">{copy.adminAcademyInfo}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={settingsForm.nameEn}
                      onChange={(e) => setSettingsForm({ ...settingsForm, nameEn: e.target.value })}
                      placeholder="Academy Name (English)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      required
                      dir="rtl"
                      value={settingsForm.nameUr}
                      onChange={(e) => setSettingsForm({ ...settingsForm, nameUr: e.target.value })}
                      placeholder="اکیڈمی کا نام (اردو)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      required
                      value={settingsForm.taglineEn}
                      onChange={(e) => setSettingsForm({ ...settingsForm, taglineEn: e.target.value })}
                      placeholder="Tagline (English)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      required
                      dir="rtl"
                      value={settingsForm.taglineUr}
                      onChange={(e) => setSettingsForm({ ...settingsForm, taglineUr: e.target.value })}
                      placeholder="ٹیگ لائن (اردو)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={settingsForm.introEn}
                    onChange={(e) => setSettingsForm({ ...settingsForm, introEn: e.target.value })}
                    placeholder="Academy Introduction (English)"
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <textarea
                    rows={3}
                    required
                    dir="rtl"
                    value={settingsForm.introUr}
                    onChange={(e) => setSettingsForm({ ...settingsForm, introUr: e.target.value })}
                    placeholder="اکیڈمی کا تعارف (اردو)"
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      placeholder="Phone"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="email"
                      dir="ltr"
                      value={settingsForm.email}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      placeholder="Email"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsForm.establishedYear}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, establishedYear: e.target.value })
                      }
                      placeholder="Est. Year"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={settingsForm.addressEn}
                      onChange={(e) => setSettingsForm({ ...settingsForm, addressEn: e.target.value })}
                      placeholder="Address (English)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={settingsForm.addressUr}
                      onChange={(e) => setSettingsForm({ ...settingsForm, addressUr: e.target.value })}
                      placeholder="پتہ (اردو)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl min-h-[44px]"
                  >
                    {copy.saveChanges}
                  </button>
                </form>

                {/* LIVE WEBSITE LAYOUT PREVIEW */}
                <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="text-xs font-semibold text-teal-700">{copy.livePreview}</div>
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <div className="aspect-[16/9] bg-slate-900">
                      <SafeImage
                        src={settingsForm.heroImageUrl}
                        alt={settingsForm.nameEn}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="text-[11px] font-mono text-teal-700">
                        Est. {settingsForm.establishedYear}
                      </div>
                      <h3 className="text-lg font-bold text-slate-950">
                        {isUr ? settingsForm.nameUr : settingsForm.nameEn}
                      </h3>
                      <p className="text-xs font-medium text-slate-800">
                        {isUr ? settingsForm.taglineUr : settingsForm.taglineEn}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
                        {isUr ? settingsForm.introUr : settingsForm.introEn}
                      </p>
                      <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                        {settingsForm.phone} · {isUr ? settingsForm.addressUr : settingsForm.addressEn}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Manage Classes Section */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-bold text-slate-900">
                  {isUr ? 'کلاسز اور پروگرامز مینجر' : 'Manage Academy Classes'}
                </h3>
                <form onSubmit={handleAddClass} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={classForm.titleEn}
                    onChange={(e) => setClassForm({ ...classForm, titleEn: e.target.value })}
                    placeholder="Class Title (EN)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={classForm.titleUr}
                    onChange={(e) => setClassForm({ ...classForm, titleUr: e.target.value })}
                    placeholder="کلاس کا نام (اردو)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <select
                    value={classForm.level}
                    onChange={(e) =>
                      setClassForm({ ...classForm, level: e.target.value as AcademyClass['level'] })
                    }
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Matric">Matric</option>
                    <option value="F.Sc">F.Sc</option>
                    <option value="ICS">ICS</option>
                    <option value="Entry Test">Entry Test</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={classForm.subjectsEn}
                    onChange={(e) => setClassForm({ ...classForm, subjectsEn: e.target.value })}
                    placeholder="Subjects (Physics · Chemistry...)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    value={classForm.scheduleEn}
                    onChange={(e) => setClassForm({ ...classForm, scheduleEn: e.target.value })}
                    placeholder="Timing (Mon-Sat 4pm-7pm)"
                    className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="h-11 px-4 text-xs font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl"
                  >
                    {isUr ? 'کلاس شامل کریں' : 'Add Class'}
                  </button>
                </form>

                <div className="divide-y divide-slate-100">
                  {classes.map((cls) => (
                    <div key={cls.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {cls.titleEn} <span className="text-slate-400">·</span> {cls.level}
                        </div>
                        <div className="text-xs text-slate-500">{cls.scheduleEn}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteClassFromFirestore(cls.id);
                          await onRefreshPublic();
                        }}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 8. ANNOUNCEMENTS PUBLISHER + LIVE PREVIEW */}
          {tab === 'announcements' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <form
                  onSubmit={handlePublishAnnouncement}
                  className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
                >
                  <h2 className="text-lg font-bold text-slate-900">{copy.adminAnnouncements}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={annForm.titleEn}
                      onChange={(e) => setAnnForm({ ...annForm, titleEn: e.target.value })}
                      placeholder="Notice Headline (English)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={annForm.titleUr}
                      onChange={(e) => setAnnForm({ ...annForm, titleUr: e.target.value })}
                      placeholder="اعلان کی سرخی (اردو)"
                      className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={annForm.bodyEn}
                    onChange={(e) => setAnnForm({ ...annForm, bodyEn: e.target.value })}
                    placeholder="Announcement details (English)..."
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <textarea
                    rows={3}
                    dir="rtl"
                    value={annForm.bodyUr}
                    onChange={(e) => setAnnForm({ ...annForm, bodyUr: e.target.value })}
                    placeholder="اعلان کی تفصیل (اردو)..."
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <select
                        value={annForm.category}
                        onChange={(e) =>
                          setAnnForm({
                            ...annForm,
                            category: e.target.value as Announcement['category'],
                          })
                        }
                        className="h-10 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        <option value="Admission">Admission</option>
                        <option value="Examination">Examination</option>
                        <option value="Schedule">Schedule</option>
                        <option value="Achievement">Achievement</option>
                      </select>
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={annForm.pinned}
                          onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                        />
                        <span>{copy.pinnedLabel}</span>
                      </label>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl min-h-[44px]"
                    >
                      {copy.publishNow}
                    </button>
                  </div>
                </form>

                {/* Live Notice Layout Preview */}
                <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="text-xs font-semibold text-teal-700">{copy.livePreview}</div>
                  <div
                    className={`rounded-2xl p-5 border space-y-2.5 ${
                      annForm.pinned
                        ? 'bg-[#0B1D35] text-white border-[#0B1D35]'
                        : 'bg-slate-50 text-slate-900 border-slate-200'
                    }`}
                  >
                    <div className={`text-xs ${annForm.pinned ? 'text-teal-300' : 'text-slate-500'}`}>
                      {annForm.category} · {new Date().toISOString().slice(0, 10)}
                      {annForm.pinned ? ` · ${copy.pinnedLabel}` : ''}
                    </div>
                    <h3 className="text-base font-bold">
                      {(isUr ? annForm.titleUr || annForm.titleEn : annForm.titleEn) ||
                        (isUr ? 'آپ کے اعلان کا عنوان یہاں نظر آئے گا' : 'Your notice headline previews here')}
                    </h3>
                    <p className={`text-xs leading-relaxed ${annForm.pinned ? 'text-slate-200' : 'text-slate-600'}`}>
                      {(isUr ? annForm.bodyUr || annForm.bodyEn : annForm.bodyEn) ||
                        (isUr
                          ? 'اعلان شائع کرنے سے پہلے اس کا ویب سائٹ لے آؤٹ یہاں دیکھیں۔'
                          : 'Live card layout preview before publishing to Precision Science Academy visitors.')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-slate-900">
                  {isUr ? 'شائع شدہ اعلانات' : 'Active Announcements'} ({announcements.length})
                </h3>
                <div className="divide-y divide-slate-100">
                  {announcements.map((a) => (
                    <div key={a.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {isUr ? a.titleUr : a.titleEn}
                        </div>
                        <div className="text-xs text-slate-500">
                          {a.category} · {a.publishedDate}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteAnnouncementFromFirestore(a.id);
                          await onRefreshPublic();
                        }}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 9. PHOTO GALLERY MANAGER */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveGallery}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-slate-900">
                    {galleryForm.id
                      ? isUr
                        ? 'تصویر تبدیل / ترمیم کریں'
                        : 'Edit / Replace Gallery Photo'
                      : isUr
                        ? 'گیلری میں نئی تصویر شامل کریں'
                        : 'Add Photo to Campus Gallery'}
                  </h2>
                  {galleryForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryForm({
                          id: '',
                          titleEn: '',
                          titleUr: '',
                          captionEn: '',
                          captionUr: '',
                          category: 'Labs',
                          imageUrl: BUILTIN_IMAGES.physicsLab,
                        })
                      }
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  <div className="md:col-span-7 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={galleryForm.titleEn}
                        onChange={(e) => setGalleryForm({ ...galleryForm, titleEn: e.target.value })}
                        placeholder="Photo Title (English)"
                        className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={galleryForm.titleUr}
                        onChange={(e) => setGalleryForm({ ...galleryForm, titleUr: e.target.value })}
                        placeholder="تصویر کا عنوان (اردو)"
                        className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={galleryForm.captionEn}
                        onChange={(e) => setGalleryForm({ ...galleryForm, captionEn: e.target.value })}
                        placeholder="Caption (English)"
                        className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={galleryForm.captionUr}
                        onChange={(e) => setGalleryForm({ ...galleryForm, captionUr: e.target.value })}
                        placeholder="تفصیل (اردو)"
                        className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={galleryForm.category}
                        onChange={(e) =>
                          setGalleryForm({
                            ...galleryForm,
                            category: e.target.value as GalleryItem['category'],
                          })
                        }
                        className="h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        <option value="Labs">Labs</option>
                        <option value="Campus">Campus</option>
                        <option value="Lectures">Lectures</option>
                        <option value="Events">Events</option>
                      </select>

                      <label className="h-11 px-3 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl flex items-center justify-center gap-2 cursor-pointer">
                        <FileUp className="w-4 h-4" />
                        <span>{isUr ? 'نئی تصویر اپ لوڈ کریں' : 'Upload Photo File'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const uploaded = await handleMediaUpload(file);
                            if (uploaded) {
                              setGalleryForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={galleryForm.imageUrl}
                      onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                      placeholder="Image URL or uploaded path"
                      className="w-full h-11 px-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl min-h-[44px]"
                    >
                      {copy.saveChanges}
                    </button>
                  </div>

                  <div className="md:col-span-5">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                      <SafeImage
                        src={galleryForm.imageUrl}
                        alt={galleryForm.titleEn || 'Gallery preview'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3] bg-slate-900">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.titleEn}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-3">
                      <div>
                        <div className="text-xs text-slate-500">{item.category}</div>
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {isUr ? item.titleUr : item.titleEn}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryForm({
                              id: item.id,
                              titleEn: item.titleEn,
                              titleUr: item.titleUr,
                              captionEn: item.captionEn,
                              captionUr: item.captionUr,
                              category: item.category,
                              imageUrl: item.imageUrl,
                            })
                          }
                          className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                        >
                          {isUr ? 'تبدیل / ترمیم' : 'Replace / Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteGalleryItemFromFirestore(item.id);
                            await onRefreshPublic();
                            flashSuccess(isUr ? 'تصویر گیلری سے ہٹا دی گئی۔' : 'Photo removed from gallery.');
                          }}
                          className="text-xs font-semibold text-red-700 hover:text-red-900"
                        >
                          {isUr ? 'حذف کریں' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
