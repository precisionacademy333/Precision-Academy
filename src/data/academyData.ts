import { AcademyClass, AcademySettings, Announcement, GalleryItem, Language } from '../types';

export const BUILTIN_IMAGES = {
  hero: '/src/assets/images/hero_science_academy_1796446880415.jpg',
  physicsLab: '/src/assets/images/gallery_physics_lab_1796446880086.jpg',
  chemistryLab: '/src/assets/images/gallery_chemistry_lab_1796446879611.jpg',
  biologyLab: '/src/assets/images/gallery_biology_lab_1796446879709.jpg',
  lectureHall: '/src/assets/images/gallery_lecture_hall_1796446879949.jpg',
} as const;

export const CLASS_OPTIONS = [
  'All Classes',
  '9th Science (Matric)',
  '10th Science (Matric)',
  'F.Sc Pre-Medical',
  'F.Sc Pre-Engineering',
  'ICS Computer Science',
  'MDCAT / ECAT Prep',
] as const;

export const DEFAULT_SETTINGS: AcademySettings = {
  nameEn: 'Precision Science Academy',
  nameUr: 'پریسیژن سائنس اکیڈمی',
  taglineEn: 'Rigorous Conceptual Science Education & Digital Examination Excellence',
  taglineUr: 'تصوراتی سائنس تعلیم اور جدید ڈیجیٹل امتحانی نظام کا معتبر مرکز',
  introEn:
    'Precision Science Academy prepares Matric, F.Sc, ICS, and Entry Test scholars through laboratory-backed conceptual teaching, structured study notes, recorded video lectures, and single-attempt AI-powered MCQ assessments designed for board distinctions and medical or engineering merit.',
  introUr:
    'پریسیژن سائنس اکیڈمی میٹرک، ایف ایس سی، آئی سی ایس اور انٹری ٹیسٹ کے طلبہ کو جدید لیبارٹری تعلیم، معیاری ڈیجیٹل نوٹس، ریکارڈڈ ویڈیو لیکچرز اور اے آئی پر مبنی یک-بارہ ایم سی کیوز امتحانات کے ذریعے نمایاں پوزیشنز کے لیے تیار کرتی ہے۔',
  phone: '+92 300 4518920',
  email: 'precisionacademy333@gmail.com',
  addressEn: 'Main Science Campus, Academic Block B, Satellite Town',
  addressUr: 'مین سائنس کیمپس، اکیڈمک بلاک بی، سیٹلائٹ ٹاؤن',
  establishedYear: '2014',
  heroImageUrl: BUILTIN_IMAGES.hero,
};

export const DEFAULT_CLASSES: AcademyClass[] = [
  {
    id: 'cls_matric_9',
    titleEn: '9th Science (Matric)',
    titleUr: 'نہم سائنس (میٹرک)',
    level: 'Matric',
    subjectsEn: 'Physics · Chemistry · Biology / Computer · Mathematics',
    subjectsUr: 'فزکس · کیمسٹری · بائیولوجی / کمپیوٹر · ریاضی',
    scheduleEn: 'Mon – Sat · 3:30 PM – 6:30 PM',
    scheduleUr: 'پیر تا ہفتہ · دوپہر 3:30 تا شام 6:30',
    descriptionEn:
      'Strong conceptual foundation across all core science boards with weekly chapter-wise MCQ tests and digital formula handouts.',
    descriptionUr:
      'میٹرک بورڈ کے تمام سائنس مضامین کی مضبوط بنیاد، ہفتہ وار باب وار ایم سی کیوز ٹیسٹ اور جامع ڈیجیٹل نوٹس کے ساتھ۔',
    seatsLabelEn: 'Admissions Open',
    seatsLabelUr: 'داخلے جاری ہیں',
    order: 1,
  },
  {
    id: 'cls_matric_10',
    titleEn: '10th Science (Matric)',
    titleUr: 'دہم سائنس (میٹرک)',
    level: 'Matric',
    subjectsEn: 'Physics · Chemistry · Biology / Computer · Mathematics',
    subjectsUr: 'فزکس · کیمسٹری · بائیولوجی / کمپیوٹر · ریاضی',
    scheduleEn: 'Mon – Sat · 3:30 PM – 7:00 PM',
    scheduleUr: 'پیر تا ہفتہ · دوپہر 3:30 تا شام 7:00',
    descriptionEn:
      'Board-focused full syllabus mastery with past paper analytics, practical lab sessions, and timed single-attempt mock exams.',
    descriptionUr:
      'بورڈ امتحانات کی مکمل تیاری، سابقہ پیپرز کا تجزیہ، عملی لیب سیشنز اور ٹائمر کے ساتھ آن لائن ماک ٹیسٹ۔',
    seatsLabelEn: 'Limited Seats',
    seatsLabelUr: 'محدود نشستیں',
    order: 2,
  },
  {
    id: 'cls_fsc_med',
    titleEn: 'F.Sc Pre-Medical',
    titleUr: 'ایف ایس سی پری میڈیکل',
    level: 'F.Sc',
    subjectsEn: 'Biology · Chemistry · Physics · English',
    subjectsUr: 'بائیولوجی · کیمسٹری · فزکس · انگلش',
    scheduleEn: 'Mon – Sat · 4:00 PM – 7:30 PM',
    scheduleUr: 'پیر تا ہفتہ · شام 4:00 تا 7:30',
    descriptionEn:
      'Intensive Part I & Part II preparation engineered for top medical college admissions with microscopy labs and MDCAT alignment.',
    descriptionUr:
      'میڈیکل کالج میں داخلے کے لیے پارٹ ون اور پارٹ ٹو کی خصوصی تیاری، جدید بائیو لیب اور ایم ڈی کیٹ ہم آہنگی کے ساتھ۔',
    seatsLabelEn: 'Admissions Open',
    seatsLabelUr: 'داخلے جاری ہیں',
    order: 3,
  },
  {
    id: 'cls_fsc_eng',
    titleEn: 'F.Sc Pre-Engineering',
    titleUr: 'ایف ایس سی پری انجینئرنگ',
    level: 'F.Sc',
    subjectsEn: 'Mathematics · Physics · Chemistry · English',
    subjectsUr: 'ریاضی · فزکس · کیمسٹری · انگلش',
    scheduleEn: 'Mon – Sat · 4:00 PM – 7:30 PM',
    scheduleUr: 'پیر تا ہفتہ · شام 4:00 تا 7:30',
    descriptionEn:
      'Deep analytical problem-solving in Calculus, Mechanics, Electromagnetism, and Inorganic/Organic Chemistry for engineering excellence.',
    descriptionUr:
      'کیلکولس، مکینکس، الیکٹرومیگنیٹزم اور کیمسٹری میں گہری تجزیاتی مہارت تاکہ نمایاں انجینئرنگ یونیورسٹیز میں کامیابی یقینی ہو۔',
    seatsLabelEn: 'Admissions Open',
    seatsLabelUr: 'داخلے جاری ہیں',
    order: 4,
  },
  {
    id: 'cls_ics',
    titleEn: 'ICS Computer Science',
    titleUr: 'آئی سی ایس کمپیوٹر سائنس',
    level: 'ICS',
    subjectsEn: 'Computer Science · Mathematics · Physics / Statistics',
    subjectsUr: 'کمپیوٹر سائنس · ریاضی · فزکس / شماریات',
    scheduleEn: 'Mon – Sat · 4:00 PM – 7:00 PM',
    scheduleUr: 'پیر تا ہفتہ · شام 4:00 تا 7:00',
    descriptionEn:
      'Programming logic, C/C++ fundamentals, database architecture, and mathematical rigor paired with recorded coding walkthroughs.',
    descriptionUr:
      'پروگرامنگ لاجک، ڈیٹا بیس ڈیزائن اور ریاضیاتی مہارتیں، ریکارڈڈ لیکچرز اور عملی مشقوں کے ساتھ۔',
    seatsLabelEn: 'Admissions Open',
    seatsLabelUr: 'داخلے جاری ہیں',
    order: 5,
  },
  {
    id: 'cls_entry',
    titleEn: 'MDCAT / ECAT Entry Test',
    titleUr: 'ایم ڈی کیٹ / ای کیٹ انٹری ٹیسٹ',
    level: 'Entry Test',
    subjectsEn: 'Full-Length AI MCQ Drills · Timed Diagnostics · Past Papers',
    subjectsUr: 'اے آئی ایم سی کیوز پریکٹس · ٹائمر ٹیسٹ · ماضی کے پیپرز',
    scheduleEn: 'Daily Drills · Morning & Evening Batches',
    scheduleUr: 'روزانہ ٹیسٹ سیشن · صبح و شام بیچز',
    descriptionEn:
      'High-speed single-attempt MCQ simulations generated directly from official syllabus chapters with instant accuracy breakdowns.',
    descriptionUr:
      'نصاب کے اہم ابواب سے تیار کردہ اے آئی ایم سی کیوز امتحانات، فوری رزلٹ اور ہر سوال کی مکمل وضاحت کے ساتھ۔',
    seatsLabelEn: 'New Batch Starting',
    seatsLabelUr: 'نیا بیچ شروع ہو رہا ہے',
    order: 6,
  },
];

export const DEFAULT_FEATURES = [
  {
    index: '01',
    titleEn: 'AI-Powered PDF to MCQ Testing',
    titleUr: 'پی ڈی ایف سے اے آئی ایم سی کیوز ٹیسٹ',
    descEn:
      'Teachers upload chapter PDFs and instantly generate calibrated, single-attempt MCQ assessments with instant grading and answer explanations.',
    descUr:
      'اساتذہ کسی بھی باب کی پی ڈی ایف اپ لوڈ کر کے فوری طور پر معیاری ایم سی کیوز ٹیسٹ تیار کر سکتے ہیں جن کا رزلٹ فوراً سامنے آتا ہے۔',
  },
  {
    index: '02',
    titleEn: 'Strict Single-Attempt Exam Integrity',
    titleUr: 'شفاف یک-بارہ (سنگل اٹیمپٹ) امتحانی نظام',
    descEn:
      'Every student logs in with academy-issued credentials and completes each assessment exactly once—preventing retakes and ensuring authentic board readiness.',
    descUr:
      'ہر طالب علم اپنے مخصوص لاگ ان سے ٹیسٹ صرف ایک بار حل کر سکتا ہے تاکہ امتحانی شفافیت اور حقیقی کارکردگی برقرار رہے۔',
  },
  {
    index: '03',
    titleEn: 'In-Portal HD Video Lectures',
    titleUr: 'ایل ایم ایس کے اندر ویڈیو لیکچرز',
    descEn:
      'Students revise complex physics derivations, organic mechanisms, and biology diagrams anytime inside the built-in distraction-free video player.',
    descUr:
      'طلبہ فزکس، کیمسٹری اور بائیولوجی کے مشکل موضوعات کے ریکارڈڈ ویڈیو لیکچرز کسی بھی وقت پورٹل کے اندر دیکھ سکتے ہیں۔',
  },
  {
    index: '04',
    titleEn: 'Curated Digital Notes & Handouts',
    titleUr: 'منظم ڈیجیٹل نوٹس اور پی ڈی ایف ہینڈ آؤٹس',
    descEn:
      'Class-specific formula sheets, chapter summaries, and downloadable PDF notes organized neatly by subject for zero-clutter exam revision.',
    descUr:
      'ہر کلاس اور مضمون کے مطابق ترتیب دیے گئے فارمولا شیٹس، خلاصے اور ڈاؤن لوڈ کے قابل پی ڈی ایف نوٹس۔',
  },
  {
    index: '05',
    titleEn: 'Modern Practical Science Labs',
    titleUr: 'جدید عملی سائنس لیبارٹریز',
    descEn:
      'Dedicated Physics optics benches, analytical Chemistry titration labs, and compound microscopy studios turn textbook theory into lived discovery.',
    descUr:
      'فزکس آپٹکس، کیمسٹری ٹائٹریشن اور بائیولوجی مائیکروسکوپی لیبز کتابی علم کو عملی تجربے میں بدلتی ہیں۔',
  },
  {
    index: '06',
    titleEn: 'Mobile-App & Bilingual Experience',
    titleUr: 'موبائل ایپ ویو اور دو لسانی سہولت',
    descEn:
      'Switch seamlessly between English and Urdu at the top bar—crafted for full desktop workstations and native thumb-first mobile navigation.',
    descUr:
      'اوپر موجود بٹن سے فوری طور پر انگلش اور اردو کے درمیان سوئچ کریں، ڈیسک ٹاپ اور موبائل ایپ دونوں پر ہموار تجربہ۔',
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal_campus_main',
    titleEn: 'Main Science Research Wing',
    titleUr: 'مین سائنس ریسرچ ونگ',
    captionEn: 'Sunlit collaborative laboratory atrium equipped for Physics and Chemistry demonstrations.',
    captionUr: 'فزکس اور کیمسٹری کے عملی تجربات کے لیے روشن اور جدید لیبارٹری ہال۔',
    category: 'Campus',
    imageUrl: BUILTIN_IMAGES.hero,
    order: 1,
  },
  {
    id: 'gal_physics',
    titleEn: 'Precision Optics & Mechanics Lab',
    titleUr: 'پریسیژن آپٹکس اور مکینکس لیب',
    captionEn: 'Students calibrating prism refraction, laser benches, and digital oscilloscopes.',
    captionUr: 'طلبہ پرزم ریفریکشن، لیزر بینچ اور ڈیجیٹل اوسیلو سکوپ پر تجربات کرتے ہوئے۔',
    category: 'Labs',
    imageUrl: BUILTIN_IMAGES.physicsLab,
    order: 2,
  },
  {
    id: 'gal_chemistry',
    titleEn: 'Analytical Chemistry Studio',
    titleUr: 'اینالیٹیکل کیمسٹری اسٹوڈیو',
    captionEn: 'Volumetric titration benches, molecular geometry kits, and safe fume-hood apparatus.',
    captionUr: 'ٹائٹریشن بینچز، مالیکیولر ماڈلز اور محفوظ کیمیائی آلات۔',
    category: 'Labs',
    imageUrl: BUILTIN_IMAGES.chemistryLab,
    order: 3,
  },
  {
    id: 'gal_biology',
    titleEn: 'Biology & Pre-Medical Microscopy Lab',
    titleUr: 'بائیولوجی اور پری میڈیکل مائیکروسکوپی لیب',
    captionEn: 'Compound microscopes, histological slides, and anatomical models for F.Sc Pre-Medical.',
    captionUr: 'ایف ایس سی پری میڈیکل طلبہ کے لیے مائیکروسکوپس، سلائیڈز اور اناٹومی ماڈلز۔',
    category: 'Labs',
    imageUrl: BUILTIN_IMAGES.biologyLab,
    order: 4,
  },
  {
    id: 'gal_lecture',
    titleEn: 'Interactive Seminar & Lecture Hall',
    titleUr: 'انٹرایکٹو سیمینار اور لیکچر ہال',
    captionEn: 'Acoustically balanced lecture theatre for conceptual derivations and exam workshops.',
    captionUr: 'تصوراتی لیکچرز اور امتحانی ورکشاپس کے لیے پرسکون اور کشادہ لیکچر ہال۔',
    category: 'Lectures',
    imageUrl: BUILTIN_IMAGES.lectureHall,
    order: 5,
  },
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_admissions_2026',
    titleEn: 'Spring & Annual Session Admissions Open for Matric, F.Sc & ICS',
    titleUr: 'میٹرک، ایف ایس سی اور آئی سی ایس کے نئے سیشن کے داخلے شروع',
    bodyEn:
      'Registrations are open for 9th, 10th, F.Sc Pre-Medical, F.Sc Pre-Engineering, and ICS batches. Enrolled students receive personal LMS login credentials for notes, video lectures, and weekly AI MCQ tests.',
    bodyUr:
      'نہم، دہم، ایف ایس سی پری میڈیکل، پری انجینئرنگ اور آئی سی ایس کے داخلے جاری ہیں۔ تمام داخل طلبہ کو نوٹس، ویڈیو لیکچرز اور ہفتہ وار اے آئی ٹیسٹ کے لیے ذاتی ایل ایم ایس لاگ ان فراہم کیا جائے گا۔',
    category: 'Admission',
    pinned: true,
    publishedDate: '2026-12-01',
  },
  {
    id: 'ann_weekly_ai_mcq',
    titleEn: 'Weekly Single-Attempt AI MCQ Assessment Schedule Released',
    titleUr: 'ہفتہ وار سنگل اٹیمپٹ اے آئی ایم سی کیوز ٹیسٹ شیڈول جاری',
    bodyEn:
      'All students must sign in to the LMS portal every Friday before 8:00 PM to complete their chapter-wise MCQ assessment. Remember: each test allows strictly one attempt with instant graded results.',
    bodyUr:
      'تمام طلبہ ہر جمعہ رات 8 بجے سے پہلے اپنے ایل ایم ایس پورٹل میں لاگ ان ہو کر ہفتہ وار ٹیسٹ مکمل کریں۔ یاد رہے کہ ہر ٹیسٹ صرف ایک بار حل کیا جا سکتا ہے۔',
    category: 'Examination',
    pinned: false,
    publishedDate: '2026-11-28',
  },
  {
    id: 'ann_board_distinction',
    titleEn: '98.4% Overall Board Pass Rate & 14 District Merit Distinctions',
    titleUr: 'بورڈ امتحانات میں 98.4% کامیابی اور 14 نمایاں پوزیشنز',
    bodyEn:
      'Congratulations to our F.Sc and Matric scholars for achieving top A+ grades across Physics, Chemistry, Biology, and Mathematics in the annual board examinations.',
    bodyUr:
      'سالانہ بورڈ امتحانات میں فزکس، کیمسٹری، بائیولوجی اور ریاضی میں اے پلس گریڈز حاصل کرنے والے تمام طلبہ اور اساتذہ کو دلی مبارکباد۔',
    category: 'Achievement',
    pinned: false,
    publishedDate: '2026-11-20',
  },
];

export const UI_COPY: Record<
  Language,
  {
    navHome: string;
    navClasses: string;
    navGallery: string;
    navLms: string;
    navAdmin: string;
    portalCta: string;
    adminCta: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    stat1Val: string;
    stat1Label: string;
    stat2Val: string;
    stat2Label: string;
    stat3Val: string;
    stat3Label: string;
    stat4Val: string;
    stat4Label: string;
    featuresTitle: string;
    featuresSub: string;
    announcementsTitle: string;
    announcementsSub: string;
    pinnedLabel: string;
    classesTitle: string;
    classesSub: string;
    galleryTitle: string;
    gallerySub: string;
    viewAllClasses: string;
    viewFullGallery: string;
    allFilter: string;
    contactTitle: string;
    studentPortalTitle: string;
    studentPortalSub: string;
    adminPortalTitle: string;
    adminPortalSub: string;
    emailLabel: string;
    passwordLabel: string;
    signInBtn: string;
    signOutBtn: string;
    googleAdminBtn: string;
    tabNotes: string;
    tabLectures: string;
    tabTests: string;
    tabResults: string;
    singleAttemptNotice: string;
    startTest: string;
    attemptedLocked: string;
    viewResult: string;
    submitTest: string;
    timeRemaining: string;
    scoreLabel: string;
    passedLabel: string;
    needsReviewLabel: string;
    noItemsYet: string;
    downloadPdf: string;
    watchLecture: string;
    backToList: string;
    adminOverview: string;
    adminAcademyInfo: string;
    adminAnnouncements: string;
    adminGallery: string;
    adminStudents: string;
    adminNotes: string;
    adminLectures: string;
    adminAiTests: string;
    adminResults: string;
    livePreview: string;
    saveChanges: string;
    publishNow: string;
    generateAiTest: string;
    createStudent: string;
    resetPassword: string;
    copyCredentials: string;
    copied: string;
  }
> = {
  en: {
    navHome: 'Overview',
    navClasses: 'Classes',
    navGallery: 'Gallery',
    navLms: 'Student LMS',
    navAdmin: 'Admin',
    portalCta: 'LMS Portal',
    adminCta: 'Admin Desk',
    heroPrimaryCta: 'Open Student LMS',
    heroSecondaryCta: 'Explore Classes',
    stat1Val: '12+ Years',
    stat1Label: 'Conceptual Science Teaching',
    stat2Val: '98.4%',
    stat2Label: 'Annual Board Pass Rate (2025)',
    stat3Val: '6 Tracks',
    stat3Label: 'Matric, F.Sc, ICS & Entry Tests',
    stat4Val: '1-Attempt',
    stat4Label: 'AI-Graded MCQ Exam Integrity',
    featuresTitle: 'Why Scholars Choose Precision Science Academy',
    featuresSub:
      'Every classroom lecture, laboratory practical, digital handout, and AI-generated assessment works together in one disciplined academic ecosystem.',
    announcementsTitle: 'Academy Notices & Announcements',
    announcementsSub: 'Official schedules, admission updates, and exam alerts published directly by the academy desk.',
    pinnedLabel: 'Pinned Notice',
    classesTitle: 'Academic Programs & Classes',
    classesSub: 'Structured syllabi, evening & morning schedules, and integrated digital LMS access for every track.',
    galleryTitle: 'Campus & Laboratory Gallery',
    gallerySub: 'Explore our Physics, Chemistry, Biology labs and lecture halls—managed live from the admin dashboard.',
    viewAllClasses: 'View all classes',
    viewFullGallery: 'Open full gallery',
    allFilter: 'All',
    contactTitle: 'Campus Contact & Hours',
    studentPortalTitle: 'Student LMS Portal',
    studentPortalSub: 'Sign in with the email and password issued by Precision Science Academy to access notes, lectures, and single-attempt MCQ tests.',
    adminPortalTitle: 'Academy Admin Dashboard',
    adminPortalSub: 'Sign in with your verified administrator Google account to manage academy info, gallery photos, student credentials, notes, lectures, and AI PDF tests.',
    emailLabel: 'Student Email',
    passwordLabel: 'Academy Password',
    signInBtn: 'Sign In to LMS',
    signOutBtn: 'Sign Out',
    googleAdminBtn: 'Sign in with Google (Admin)',
    tabNotes: 'Study Notes',
    tabLectures: 'Video Lectures',
    tabTests: 'MCQ Tests',
    tabResults: 'My Results',
    singleAttemptNotice: 'Single-Attempt Policy: Each test can only be submitted once. Retakes are automatically locked.',
    startTest: 'Start Test',
    attemptedLocked: 'Attempt Completed',
    viewResult: 'View Graded Result',
    submitTest: 'Submit Final Answers',
    timeRemaining: 'Time Remaining',
    scoreLabel: 'Final Score',
    passedLabel: 'Passed',
    needsReviewLabel: 'Needs Review',
    noItemsYet: 'No items published for your class yet.',
    downloadPdf: 'Open Attachment',
    watchLecture: 'Watch Lecture',
    backToList: 'Back',
    adminOverview: 'Overview',
    adminAcademyInfo: 'Academy Info',
    adminAnnouncements: 'Announcements',
    adminGallery: 'Gallery',
    adminStudents: 'Students & Logins',
    adminNotes: 'Study Notes',
    adminLectures: 'Video Lectures',
    adminAiTests: 'AI PDF Tests',
    adminResults: 'Student Results',
    livePreview: 'Live Website Preview',
    saveChanges: 'Save & Publish',
    publishNow: 'Publish Notice',
    generateAiTest: 'Generate MCQ Test with AI',
    createStudent: 'Create Student & Generate Password',
    resetPassword: 'Reset Password',
    copyCredentials: 'Copy Login Details',
    copied: 'Copied',
  },
  ur: {
    navHome: 'تعارف',
    navClasses: 'کلاسز',
    navGallery: 'گیلری',
    navLms: 'اسٹوڈنٹ ایل ایم ایس',
    navAdmin: 'ایڈمن',
    portalCta: 'ایل ایم ایس پورٹل',
    adminCta: 'ایڈمن ڈیش بورڈ',
    heroPrimaryCta: 'اسٹوڈنٹ ایل ایم ایس کھولیں',
    heroSecondaryCta: 'کلاسز دیکھیں',
    stat1Val: '12+ سال',
    stat1Label: 'معیاری سائنس تعلیم کا تجربہ',
    stat2Val: '98.4%',
    stat2Label: 'سالانہ بورڈ کامیابی کا تناسب',
    stat3Val: '6 پروگرامز',
    stat3Label: 'میٹرک، ایف ایس سی، آئی سی ایس اور انٹری ٹیسٹ',
    stat4Val: 'یک-بارہ ٹیسٹ',
    stat4Label: 'اے آئی ایم سی کیوز امتحانی شفافیت',
    featuresTitle: 'پریسیژن سائنس اکیڈمی کی نمایاں خصوصیات',
    featuresSub:
      'کلاس روم لیکچرز، جدید لیبارٹریز، ڈیجیٹل نوٹس اور اے آئی سے تیار کردہ امتحانات ایک منظم تعلیمی نظام میں یکجا ہیں۔',
    announcementsTitle: 'اکیڈمی اعلانات اور نوٹس بورڈ',
    announcementsSub: 'داخلوں، امتحانی شیڈول اور نمایاں کامیابیوں کی تازہ ترین تفصیلات۔',
    pinnedLabel: 'اہم اعلان',
    classesTitle: 'تعلیمی پروگرامز اور کلاسز',
    classesSub: 'ہر کلاس کے لیے منظم نصاب، اوقات کار اور مکمل ڈیجیٹل ایل ایم ایس سہولت۔',
    galleryTitle: 'کیمپس اور لیبارٹری گیلری',
    gallerySub: 'ہماری فزکس، کیمسٹری، بائیولوجی لیبز اور لیکچر ہالز کی تصاویر — ایڈمن ڈیش بورڈ سے براہ راست تبدیل کی جا سکتی ہیں۔',
    viewAllClasses: 'تمام کلاسز دیکھیں',
    viewFullGallery: 'مکمل گیلری دیکھیں',
    allFilter: 'سب',
    contactTitle: 'رابطہ اور کیمپس پتہ',
    studentPortalTitle: 'اسٹوڈنٹ ایل ایم ایس پورٹل',
    studentPortalSub: 'اکیڈمی کی جانب سے جاری کردہ ای میل اور پاسورڈ کے ذریعے لاگ ان کریں تاکہ نوٹس، لیکچرز اور یک-بارہ ایم سی کیوز ٹیسٹ تک رسائی حاصل کر سکیں۔',
    adminPortalTitle: 'اکیڈمی ایڈمن ڈیش بورڈ',
    adminPortalSub: 'اپنے تصدیق شدہ ایڈمن گوگل اکاؤنٹ سے لاگ ان کریں اور اکیڈمی معلومات، گیلری، اسٹوڈنٹ لاگ ان، نوٹس، ویڈیو لیکچرز اور اے آئی ٹیسٹ منظم کریں۔',
    emailLabel: 'اسٹوڈنٹ ای میل',
    passwordLabel: 'اکیڈمی پاسورڈ',
    signInBtn: 'ایل ایم ایس میں لاگ ان کریں',
    signOutBtn: 'لاگ آؤٹ',
    googleAdminBtn: 'گوگل کے ذریعے ایڈمن لاگ ان',
    tabNotes: 'اسٹڈی نوٹس',
    tabLectures: 'ویڈیو لیکچرز',
    tabTests: 'ایم سی کیوز ٹیسٹ',
    tabResults: 'میرے رزلٹس',
    singleAttemptNotice: 'یک-بارہ پالیسی: ہر ٹیسٹ صرف ایک مرتبہ حل کیا جا سکتا ہے، دوسری بار کوشش ممکن نہیں۔',
    startTest: 'ٹیسٹ شروع کریں',
    attemptedLocked: 'ٹیسٹ مکمل ہو چکا ہے',
    viewResult: 'مکمل رزلٹ دیکھیں',
    submitTest: 'جوابات جمع کروائیں',
    timeRemaining: 'باقی وقت',
    scoreLabel: 'حاصل کردہ نمبر',
    passedLabel: 'کامیاب',
    needsReviewLabel: 'مزید محنت درکار',
    noItemsYet: 'آپ کی کلاس کے لیے ابھی کوئی مواد شائع نہیں ہوا۔',
    downloadPdf: 'فائل کھولیں',
    watchLecture: 'لیکچر دیکھیں',
    backToList: 'واپس جائیں',
    adminOverview: 'خلاصہ',
    adminAcademyInfo: 'اکیڈمی معلومات',
    adminAnnouncements: 'اعلانات',
    adminGallery: 'گیلری مینجر',
    adminStudents: 'اسٹوڈنٹس اور پاسورڈز',
    adminNotes: 'نوٹس بھیجیں',
    adminLectures: 'ویڈیو لیکچرز',
    adminAiTests: 'اے آئی پی ڈی ایف ٹیسٹ',
    adminResults: 'اسٹوڈنٹ رزلٹس',
    livePreview: 'ویب سائٹ کا لائیو لے آؤٹ',
    saveChanges: 'محفوظ اور شائع کریں',
    publishNow: 'اعلان شائع کریں',
    generateAiTest: 'اے آئی سے ایم سی کیوز ٹیسٹ بنائیں',
    createStudent: 'اسٹوڈنٹ بنائیں اور پاسورڈ جنریٹ کریں',
    resetPassword: 'پاسورڈ ریسیٹ کریں',
    copyCredentials: 'لاگ ان تفصیل کاپی کریں',
    copied: 'کاپی ہو گیا',
  },
};

export function getEmbeddableVideoInfo(rawUrl: string): { kind: 'youtube' | 'video' | 'link'; src: string } {
  const url = rawUrl.trim();
  if (!url) return { kind: 'link', src: '' };
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_\-]{6,20}$/.test(v)) {
        return { kind: 'youtube', src: `https://www.youtube.com/embed/${v}` };
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return { kind: 'youtube', src: url };
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^[a-zA-Z0-9_\-]{6,20}$/.test(id)) {
        return { kind: 'youtube', src: `https://www.youtube.com/embed/${id}` };
      }
    }
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname)) {
      return { kind: 'video', src: url };
    }
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { kind: 'link', src: url };
    }
  } catch {
    // ignore malformed URL
  }
  return { kind: 'link', src: '' };
}
