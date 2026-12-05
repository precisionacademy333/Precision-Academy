import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  LogOut,
  PlayCircle,
  ShieldCheck,
  Video,
  XCircle,
} from 'lucide-react';
import {
  Language,
  StudentMcqTest,
  StudentSession,
  StudyNote,
  TestSubmission,
  VideoLecture,
} from '../types';
import { getEmbeddableVideoInfo, UI_COPY } from '../data/academyData';

interface StudentLmsPortalProps {
  lang: Language;
  session: StudentSession | null;
  onLogin: (session: StudentSession) => void;
  onLogout: () => void;
  onGoAdmin: () => void;
}

type LmsTab = 'tests' | 'notes' | 'lectures' | 'results';

export function StudentLmsPortal({
  lang,
  session,
  onLogin,
  onLogout,
  onGoAdmin,
}: StudentLmsPortalProps) {
  const copy = UI_COPY[lang];
  const isUr = lang === 'ur';

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard data state
  const [tab, setTab] = useState<LmsTab>('tests');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [lectures, setLectures] = useState<VideoLecture[]>([]);
  const [tests, setTests] = useState<StudentMcqTest[]>([]);
  const [submissions, setSubmissions] = useState<TestSubmission[]>([]);

  // Active reader / player / test runner / result detail states
  const [selectedNote, setSelectedNote] = useState<StudyNote | null>(null);
  const [selectedLecture, setSelectedLecture] = useState<VideoLecture | null>(null);
  const [activeTest, setActiveTest] = useState<StudentMcqTest | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submittingTest, setSubmittingTest] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<TestSubmission | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!session) return;
    setLoadingData(true);
    setDataError('');
    try {
      const res = await fetch('/api/student/dashboard', {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.status === 401 || res.status === 403) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load LMS data.');
      setNotes(data.notes || []);
      setLectures(data.lectures || []);
      setTests(data.tests || []);
      setSubmissions(data.submissions || []);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load portal data.');
    } finally {
      setLoadingData(false);
    }
  }, [session, onLogout]);

  useEffect(() => {
    if (session) {
      void loadDashboard();
    }
  }, [session, loadDashboard]);

  const handleStudentSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid credentials.');
        return;
      }
      onLogin({ token: data.token, student: data.student });
      setPassword('');
    } catch {
      setAuthError('Network error while signing in. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const startTestAttempt = (test: StudentMcqTest) => {
    if (test.attempted) return;
    setSubmitError('');
    setActiveTest(test);
    setAnswers(new Array(test.questions.length).fill(-1));
    setCurrentQIdx(0);
    setSecondsLeft(Math.max(60, test.durationMinutes * 60));
  };

  const handleFinalSubmit = useCallback(async () => {
    if (!session || !activeTest || submittingTest) return;
    setSubmittingTest(true);
    setSubmitError('');
    try {
      const res = await fetch(`/api/student/tests/${encodeURIComponent(activeTest.id)}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.status === 409 && data.submission) {
        setActiveTest(null);
        setSelectedSubmission(data.submission);
        setTab('results');
        await loadDashboard();
        return;
      }
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit test.');
        return;
      }
      const submission: TestSubmission = data.submission;
      setActiveTest(null);
      setSelectedSubmission(submission);
      setTab('results');
      await loadDashboard();
    } catch {
      setSubmitError('Network error submitting answers. Please retry immediately.');
    } finally {
      setSubmittingTest(false);
    }
  }, [session, activeTest, submittingTest, answers, loadDashboard]);

  // Live countdown timer for active single-attempt MCQ test
  useEffect(() => {
    if (!activeTest) return;
    if (secondsLeft <= 0) {
      void handleFinalSubmit();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTest, secondsLeft, handleFinalSubmit]);

  const avgScore = useMemo(() => {
    if (submissions.length === 0) return null;
    const total = submissions.reduce((acc, s) => acc + s.percentage, 0);
    return Math.round(total / submissions.length);
  }, [submissions]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // UNAUTHENTICATED STUDENT LOGIN SCREEN
  if (!session) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-teal-700">
              {isUr ? 'پریسیژن سائنس اکیڈمی' : 'Precision Science Academy'}
            </p>
            <h1 className="text-2xl font-bold text-slate-900">{copy.studentPortalTitle}</h1>
            <p className="text-sm text-slate-600 leading-relaxed">{copy.studentPortalSub}</p>
          </div>

          <form onSubmit={handleStudentSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="student-email" className="block text-xs font-semibold text-slate-700">
                {copy.emailLabel}
              </label>
              <input
                id="student-email"
                type="email"
                required
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@precisionacademy.edu"
                className="w-full h-12 px-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="student-password" className="block text-xs font-semibold text-slate-700">
                {copy.passwordLabel}
              </label>
              <input
                id="student-password"
                type="password"
                required
                autoComplete="current-password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="PSA-XXXX-XXX"
                className="w-full h-12 px-3.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
              />
            </div>

            {authError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-12 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 disabled:opacity-60 rounded-xl transition-colors"
            >
              {authLoading ? (isUr ? 'تصدیق ہو رہی ہے...' : 'Signing in...') : copy.signInBtn}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-3 text-xs text-slate-500">
            <p className="leading-relaxed">
              {isUr
                ? 'لاگ ان تفصیلات یا پاسورڈ ریسیٹ کے لیے اکیڈمی ایڈمن سے رابطہ کریں۔'
                : 'Need a student account or password reset? Contact your academy administrator.'}
            </p>
            <button
              type="button"
              onClick={onGoAdmin}
              className="text-teal-700 font-semibold hover:text-teal-900 min-h-[36px]"
            >
              {isUr ? 'کیا آپ ایڈمن / استاد ہیں؟ ایڈمن ڈیش بورڈ کھولیں' : 'Are you the Academy Admin? Open Admin Dashboard'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE SINGLE-ATTEMPT MCQ TEST RUNNER
  if (activeTest) {
    const q = activeTest.questions[currentQIdx];
    const answeredCount = answers.filter((a) => a >= 0).length;
    const optionLetters = ['A', 'B', 'C', 'D'];

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="bg-[#0B1D35] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-teal-300 flex items-center gap-2">
              <span>{activeTest.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{activeTest.className}</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold">{activeTest.title}</h1>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-end">
              <div className="text-[11px] text-slate-300">{copy.timeRemaining}</div>
              <div
                className={`text-xl font-mono font-bold tabular-nums flex items-center gap-1.5 ${
                  secondsLeft < 120 ? 'text-amber-300' : 'text-white'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Question Progress & Navigator */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-mono tabular-nums">
              {isUr
                ? `سوال ${currentQIdx + 1} از ${activeTest.questions.length}`
                : `Question ${currentQIdx + 1} of ${activeTest.questions.length}`}
            </span>
            <span className="font-mono tabular-nums font-semibold text-teal-700">
              {isUr
                ? `حل شدہ: ${answeredCount}/${activeTest.questions.length}`
                : `Answered: ${answeredCount}/${activeTest.questions.length}`}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeTest.questions.map((item, idx) => {
              const isCurrent = idx === currentQIdx;
              const isAnswered = answers[idx] >= 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentQIdx(idx)}
                  className={`w-9 h-9 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors ${
                    isCurrent
                      ? 'bg-[#0B1D35] text-white'
                      : isAnswered
                        ? 'bg-teal-50 text-teal-800 border border-teal-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Current Question Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
            <span className="font-mono text-teal-700 me-2 tabular-nums">Q{currentQIdx + 1}.</span>
            {q.question}
          </h2>

          <div className="space-y-3">
            {q.options.map((opt, optIdx) => {
              const selected = answers[currentQIdx] === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => {
                    const next = [...answers];
                    next[currentQIdx] = optIdx;
                    setAnswers(next);
                  }}
                  className={`w-full text-start p-4 rounded-xl border transition-colors flex items-center gap-3.5 min-h-[54px] ${
                    selected
                      ? 'bg-teal-50/80 border-teal-600 text-slate-950'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                      selected ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {optionLetters[optIdx]}
                  </span>
                  <span className="text-sm sm:text-base leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          {submitError && (
            <div className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentQIdx === 0}
              onClick={() => setCurrentQIdx((prev) => Math.max(0, prev - 1))}
              className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl min-h-[44px]"
            >
              {isUr ? 'پچھلا سوال' : 'Previous'}
            </button>

            <div className="flex items-center gap-3">
              {currentQIdx < activeTest.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentQIdx((prev) => Math.min(activeTest.questions.length - 1, prev + 1))
                  }
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-slate-800 rounded-xl min-h-[44px]"
                >
                  {isUr ? 'اگلا سوال' : 'Next Question'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submittingTest}
                  onClick={() => void handleFinalSubmit()}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-xl min-h-[44px]"
                >
                  {submittingTest
                    ? isUr
                      ? 'جمع کروایا جا رہا ہے...'
                      : 'Grading...'
                    : copy.submitTest}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED STUDENT WORKSPACE
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Student Profile Header & KPI Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span className="font-mono font-semibold text-teal-700">{session.student.rollNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{session.student.className}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">{session.student.email}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isUr ? `خوش آمدید، ${session.student.name}` : `Welcome, ${session.student.name}`}
            </h1>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <LogOut className="w-4 h-4" />
            <span>{copy.signOutBtn}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5 border-t border-slate-100">
          <div className="space-y-0.5">
            <div className="text-xs text-slate-500">{copy.tabTests}</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">{tests.length}</div>
          </div>
          <div className="space-y-0.5">
            <div className="text-xs text-slate-500">{copy.tabResults}</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">{submissions.length}</div>
          </div>
          <div className="space-y-0.5">
            <div className="text-xs text-slate-500">{isUr ? 'اوسط فیصد' : 'Average Score'}</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-teal-700">
              {avgScore !== null ? `${avgScore}%` : '—'}
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-xs text-slate-500">{isUr ? 'نوٹس اور لیکچرز' : 'Notes & Lectures'}</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {notes.length + lectures.length}
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Navigation Bar */}
      <div className="flex items-center gap-1 p-1.5 bg-slate-200/70 rounded-xl overflow-x-auto">
        {(
          [
            { id: 'tests', label: copy.tabTests, icon: ShieldCheck },
            { id: 'notes', label: copy.tabNotes, icon: BookOpen },
            { id: 'lectures', label: copy.tabLectures, icon: Video },
            { id: 'results', label: copy.tabResults, icon: CheckCircle2 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSelectedNote(null);
                setSelectedLecture(null);
                setSelectedSubmission(null);
              }}
              className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[44px] ${
                active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {dataError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{dataError}</span>
        </div>
      )}

      {loadingData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 bg-white border border-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* TAB 1: SINGLE-ATTEMPT MCQ TESTS */}
          {tab === 'tests' && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs sm:text-sm text-slate-700">
                <Lock className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>{copy.singleAttemptNotice}</span>
              </div>

              {tests.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                  {copy.noItemsYet}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {tests.map((test) => {
                    const matchedSub = submissions.find((s) => s.testId === test.id);
                    return (
                      <article
                        key={test.id}
                        className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
                      >
                        <div className="space-y-2">
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-teal-700">{test.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {test.questionCount} MCQs
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{test.durationMinutes} min</span>
                            {test.isAiGenerated && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{isUr ? 'اے آئی جنریٹڈ' : 'AI Generated'}</span>
                              </>
                            )}
                          </div>
                          <h2 className="text-lg font-bold text-slate-900">{test.title}</h2>
                          {test.sourcePdfName && (
                            <p className="text-xs text-slate-500 truncate">
                              {isUr ? 'ماخذ پی ڈی ایف: ' : 'Source: '}
                              {test.sourcePdfName}
                            </p>
                          )}
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                          {test.attempted ? (
                            <>
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                                <Lock className="w-3.5 h-3.5 text-slate-500" />
                                <span>{copy.attemptedLocked}</span>
                                {matchedSub && (
                                  <span className="font-mono tabular-nums text-teal-700 ms-1">
                                    ({matchedSub.score}/{matchedSub.totalQuestions} · {matchedSub.percentage}%)
                                  </span>
                                )}
                              </div>
                              {matchedSub && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSubmission(matchedSub);
                                    setTab('results');
                                  }}
                                  className="px-4 py-2 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl whitespace-nowrap min-h-[40px]"
                                >
                                  {copy.viewResult}
                                </button>
                              )}
                            </>
                          ) : (
                            <>
                              <span className="text-xs text-slate-500">
                                {isUr ? 'صرف 1 کوشش کی اجازت ہے' : '1 attempt allowed'}
                              </span>
                              <button
                                type="button"
                                onClick={() => startTestAttempt(test)}
                                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl whitespace-nowrap min-h-[44px]"
                              >
                                {copy.startTest}
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: STUDY NOTES */}
          {tab === 'notes' && (
            <div className="space-y-5">
              {selectedNote ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
                  <button
                    type="button"
                    onClick={() => setSelectedNote(null)}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 min-h-[36px]"
                  >
                    ← {copy.backToList}
                  </button>
                  <div className="space-y-2 border-b border-slate-100 pb-4">
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-semibold text-teal-700">{selectedNote.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedNote.className}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      {isUr && selectedNote.titleUr ? selectedNote.titleUr : selectedNote.titleEn}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {isUr && selectedNote.summaryUr ? selectedNote.summaryUr : selectedNote.summaryEn}
                    </p>
                  </div>
                  <div className="whitespace-pre-wrap text-sm sm:text-base text-slate-800 leading-relaxed font-sans">
                    {selectedNote.content}
                  </div>
                  {selectedNote.fileUrl && (
                    <div className="pt-4 border-t border-slate-100">
                      <a
                        href={selectedNote.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl"
                      >
                        <FileText className="w-4 h-4" />
                        <span>{selectedNote.fileName || copy.downloadPdf}</span>
                      </a>
                    </div>
                  )}
                </div>
              ) : notes.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                  {copy.noItemsYet}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {notes.map((note) => (
                    <article
                      key={note.id}
                      className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="text-xs text-slate-500 flex items-center gap-2">
                          <span className="font-semibold text-teal-700">{note.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span>{note.className}</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {isUr && note.titleUr ? note.titleUr : note.titleEn}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {isUr && note.summaryUr ? note.summaryUr : note.summaryEn}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedNote(note)}
                          className="text-xs font-semibold text-teal-700 hover:text-teal-900 min-h-[40px]"
                        >
                          {isUr ? 'مکمل نوٹس پڑھیں' : 'Read Full Notes'}
                        </button>
                        {note.fileUrl && (
                          <a
                            href={note.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 min-h-[40px]"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{copy.downloadPdf}</span>
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VIDEO LECTURES (IN-PORTAL PLAYER) */}
          {tab === 'lectures' && (
            <div className="space-y-6">
              {selectedLecture && (() => {
                const videoInfo = getEmbeddableVideoInfo(selectedLecture.videoUrl);
                return (
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="aspect-video w-full bg-slate-950">
                      {videoInfo.kind === 'youtube' ? (
                        <iframe
                          src={videoInfo.src}
                          title={selectedLecture.titleEn}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : videoInfo.kind === 'video' ? (
                        <video controls className="w-full h-full" src={videoInfo.src} />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
                          <PlayCircle className="w-12 h-12 text-teal-400" />
                          <p className="text-sm text-slate-300">
                            {isUr ? 'اس لیکچر کو براہ راست کھولیں' : 'Open external lecture stream'}
                          </p>
                          {videoInfo.src && (
                            <a
                              href={videoInfo.src}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-500 rounded-lg"
                            >
                              {copy.watchLecture}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="p-6 space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-teal-700">{selectedLecture.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span>{selectedLecture.instructor}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{selectedLecture.duration}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedLecture(null)}
                          className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                        >
                          {copy.backToList}
                        </button>
                      </div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {isUr && selectedLecture.titleUr
                          ? selectedLecture.titleUr
                          : selectedLecture.titleEn}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {isUr && selectedLecture.descriptionUr
                          ? selectedLecture.descriptionUr
                          : selectedLecture.descriptionEn}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {lectures.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                  {copy.noItemsYet}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {lectures.map((lec) => (
                    <article
                      key={lec.id}
                      className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-teal-700">{lec.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{lec.duration}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lec.instructor}</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {isUr && lec.titleUr ? lec.titleUr : lec.titleEn}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                          {isUr && lec.descriptionUr ? lec.descriptionUr : lec.descriptionEn}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setSelectedLecture(lec)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl min-h-[42px]"
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>{copy.watchLecture}</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: GRADED RESULTS & BREAKDOWN */}
          {tab === 'results' && (
            <div className="space-y-6">
              {selectedSubmission ? (
                <div className="space-y-5">
                  <button
                    type="button"
                    onClick={() => setSelectedSubmission(null)}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 min-h-[36px]"
                  >
                    ← {copy.backToList}
                  </button>

                  <div className="bg-[#0B1D35] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="space-y-1.5">
                      <div className="text-xs text-teal-300 flex items-center gap-2">
                        <span>{selectedSubmission.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">
                          {new Date(selectedSubmission.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold">{selectedSubmission.testTitle}</h2>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold pt-1">
                        {selectedSubmission.passed ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span className="text-emerald-300">{copy.passedLabel}</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-amber-400" />
                            <span className="text-amber-300">{copy.needsReviewLabel}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div>
                        <div className="text-xs text-slate-300">{copy.scoreLabel}</div>
                        <div className="text-3xl font-mono font-bold tabular-nums">
                          {selectedSubmission.score}/{selectedSubmission.totalQuestions}
                        </div>
                      </div>
                      <div className="h-12 w-px bg-slate-700" />
                      <div>
                        <div className="text-xs text-slate-300">%</div>
                        <div className="text-3xl font-mono font-bold tabular-nums text-teal-300">
                          {selectedSubmission.percentage}%
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {selectedSubmission.details.map((item, idx) => (
                      <div
                        key={item.questionId}
                        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                            <span className="font-mono text-slate-500 me-2">Q{idx + 1}.</span>
                            {item.question}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                              item.isCorrect ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {item.isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{isUr ? 'درست' : 'Correct'}</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4" />
                                <span>{isUr ? 'غلط' : 'Incorrect'}</span>
                              </>
                            )}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {item.options.map((opt, oIdx) => {
                            const isCorrectOpt = oIdx === item.correctIndex;
                            const isSelectedOpt = oIdx === item.selectedIndex;
                            return (
                              <div
                                key={oIdx}
                                className={`p-3 rounded-xl border ${
                                  isCorrectOpt
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                                    : isSelectedOpt
                                      ? 'bg-red-50 border-red-300 text-red-900'
                                      : 'bg-slate-50 border-slate-100 text-slate-600'
                                }`}
                              >
                                <span className="font-mono me-1.5">{['A', 'B', 'C', 'D'][oIdx]}.</span>
                                {opt}
                              </div>
                            );
                          })}
                        </div>

                        {item.explanation && (
                          <p className="text-xs text-slate-600 leading-relaxed pt-1">
                            <strong className="text-slate-800">
                              {isUr ? 'وضاحت: ' : 'Explanation: '}
                            </strong>
                            {item.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : submissions.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                  {isUr
                    ? 'آپ نے ابھی تک کوئی ایم سی کیوز ٹیسٹ حل نہیں کیا۔'
                    : 'You have not completed any MCQ tests yet.'}
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-3.5 px-5 text-start font-semibold">
                            {isUr ? 'ٹیسٹ' : 'Assessment'}
                          </th>
                          <th className="py-3.5 px-4 text-start font-semibold">
                            {isUr ? 'مضمون' : 'Subject'}
                          </th>
                          <th className="py-3.5 px-4 text-end font-semibold">{copy.scoreLabel}</th>
                          <th className="py-3.5 px-4 text-start font-semibold">
                            {isUr ? 'نتیجہ' : 'Outcome'}
                          </th>
                          <th className="py-3.5 px-5 text-end font-semibold">
                            {isUr ? 'تفصیل' : 'Action'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {submissions.map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-5 font-semibold text-slate-900">
                              {sub.testTitle}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">{sub.subject}</td>
                            <td className="py-3.5 px-4 text-end font-mono tabular-nums font-semibold text-slate-900">
                              {sub.score}/{sub.totalQuestions} ({sub.percentage}%)
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                  sub.passed ? 'text-emerald-700' : 'text-amber-700'
                                }`}
                              >
                                {sub.passed ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <AlertCircle className="w-3.5 h-3.5" />
                                )}
                                <span>{sub.passed ? copy.passedLabel : copy.needsReviewLabel}</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-end">
                              <button
                                type="button"
                                onClick={() => setSelectedSubmission(sub)}
                                className="text-xs font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap"
                              >
                                {copy.viewResult}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
