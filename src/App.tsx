import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { BookOpen, GraduationCap, Home, Image as ImageIcon, Shield } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { auth } from './firebase';
import {
  AcademyClass,
  AcademySettings,
  Announcement,
  AppSection,
  GalleryItem,
  Language,
  StudentSession,
} from './types';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CLASSES,
  DEFAULT_GALLERY,
  DEFAULT_SETTINGS,
  UI_COPY,
} from './data/academyData';
import { loadPublicShowcase } from './services/firestoreService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicShowcase } from './components/PublicShowcase';
import { StudentLmsPortal } from './components/StudentLmsPortal';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [section, setSection] = useState<AppSection>('home');

  const [settings, setSettings] = useState<AcademySettings>(DEFAULT_SETTINGS);
  const [classes, setClasses] = useState<AcademyClass[]>(DEFAULT_CLASSES);
  const [announcements, setAnnouncements] = useState<Announcement[]>(DEFAULT_ANNOUNCEMENTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [studentSession, setStudentSession] = useState<StudentSession | null>(null);

  const copy = UI_COPY[lang];
  const isUr = lang === 'ur';

  useEffect(() => {
    document.documentElement.dir = isUr ? 'rtl' : 'ltr';
    document.documentElement.lang = isUr ? 'ur' : 'en';
  }, [isUr]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const refreshPublicData = useCallback(async () => {
    const data = await loadPublicShowcase();
    setSettings(data.settings);
    setClasses(data.classes);
    setAnnouncements(data.announcements);
    setGallery(data.gallery);
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const navigateTo = useCallback((next: AppSection) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  const navItems: { id: AppSection; label: string; icon: typeof Home }[] = [
    { id: 'home', label: copy.navHome, icon: Home },
    { id: 'classes', label: copy.navClasses, icon: BookOpen },
    { id: 'gallery', label: copy.navGallery, icon: ImageIcon },
    { id: 'lms', label: copy.navLms, icon: GraduationCap },
    { id: 'admin', label: copy.navAdmin, icon: Shield },
  ];

  return (
    <ErrorBoundary>
      <div
        dir={isUr ? 'rtl' : 'ltr'}
        className="min-h-screen bg-slate-50 text-slate-900 flex flex-col pb-20 md:pb-0"
      >
        {/* TOP BAR CONTRACT: 3 clean single-line zones */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
            {/* Zone 1: Single-element Brand Wordmark */}
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="text-base sm:text-lg font-extrabold tracking-tight text-[#0B1D35] whitespace-nowrap shrink-0 truncate max-w-[220px] sm:max-w-none"
            >
              {isUr ? settings.nameUr : settings.nameEn}
            </button>

            {/* Zone 2: Desktop Single-Line Text Nav Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
            >
              {navItems.map((item) => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                      active
                        ? 'text-[#0B1D35] font-semibold border-teal-600'
                        : 'border-transparent hover:text-slate-950 hover:border-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Bilingual EN/اردو Toggle & Primary Action */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={isUr ? 'Switch language to English' : 'زبان اردو میں تبدیل کریں'}
                className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                {isUr ? 'English' : 'اردو'}
              </button>

              <button
                type="button"
                onClick={() => navigateTo(section === 'lms' ? 'admin' : 'lms')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                {section === 'lms' ? copy.adminCta : copy.portalCta}
              </button>
            </div>
          </div>
        </header>

        {/* MAIN VIEWPORT WITH SMOOTH COMPOSITOR-ONLY TRANSITIONS */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {(section === 'home' || section === 'classes' || section === 'gallery') && (
                <PublicShowcase
                  section={section}
                  lang={lang}
                  settings={settings}
                  classes={classes}
                  announcements={announcements}
                  gallery={gallery}
                  onNavigate={navigateTo}
                />
              )}

              {section === 'lms' && (
                <StudentLmsPortal
                  lang={lang}
                  session={studentSession}
                  onLogin={(s) => setStudentSession(s)}
                  onLogout={() => setStudentSession(null)}
                  onGoAdmin={() => navigateTo('admin')}
                />
              )}

              {section === 'admin' && (
                <AdminDashboard
                  lang={lang}
                  firebaseUser={firebaseUser}
                  authReady={authReady}
                  settings={settings}
                  classes={classes}
                  announcements={announcements}
                  gallery={gallery}
                  onRefreshPublic={refreshPublicData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* MOBILE APP FIXED BOTTOM TAB BAR (THUMB ZONE) */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
        >
          <div className="grid grid-cols-5 h-16">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                    active ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                  <span className="text-[10px] font-semibold tracking-tight truncate max-w-[68px]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </ErrorBoundary>
  );
}
