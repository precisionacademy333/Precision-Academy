import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import {
  AcademyClass,
  AcademySettings,
  Announcement,
  AppSection,
  GalleryItem,
  Language,
} from '../types';
import { DEFAULT_FEATURES, UI_COPY } from '../data/academyData';
import { SafeImage } from './SafeImage';

interface PublicShowcaseProps {
  section: 'home' | 'classes' | 'gallery';
  lang: Language;
  settings: AcademySettings;
  classes: AcademyClass[];
  announcements: Announcement[];
  gallery: GalleryItem[];
  onNavigate: (section: AppSection) => void;
}

export function PublicShowcase({
  section,
  lang,
  settings,
  classes,
  announcements,
  gallery,
  onNavigate,
}: PublicShowcaseProps) {
  const copy = UI_COPY[lang];
  const isUr = lang === 'ur';
  const ArrowIcon = isUr ? ArrowLeft : ArrowRight;

  const [classFilter, setClassFilter] = useState<string>('All');
  const [galleryFilter, setGalleryFilter] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filteredClasses =
    classFilter === 'All' ? classes : classes.filter((c) => c.level === classFilter);

  const filteredGallery =
    galleryFilter === 'All' ? gallery : gallery.filter((g) => g.category === galleryFilter);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filteredGallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filteredGallery.length) % filteredGallery.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filteredGallery.length]);

  if (section === 'classes') {
    const levels = ['All', 'Matric', 'F.Sc', 'ICS', 'Entry Test'];
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-medium text-teal-700">
              {isUr ? settings.nameUr : settings.nameEn}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {copy.classesTitle}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{copy.classesSub}</p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto shrink-0">
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setClassFilter(lvl)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  classFilter === lvl
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl === 'All' ? copy.allFilter : lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClasses.map((cls, idx) => (
            <article
              key={cls.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6 hover:border-teal-600/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums text-teal-700 font-semibold">
                    0{idx + 1} · {cls.level}
                  </span>
                  <span className="font-medium text-slate-700">
                    {isUr ? cls.seatsLabelUr : cls.seatsLabelEn}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {isUr ? cls.titleUr : cls.titleEn}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isUr ? cls.descriptionUr : cls.descriptionEn}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs">
                <p className="text-slate-800 font-medium leading-relaxed">
                  {isUr ? cls.subjectsUr : cls.subjectsEn}
                </p>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-slate-500">
                    {isUr ? cls.scheduleUr : cls.scheduleEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('lms')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0 min-h-[36px]"
                  >
                    <span>{copy.navLms}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'gallery') {
    const categories = ['All', 'Labs', 'Campus', 'Lectures', 'Events'];
    const activeLightboxItem = lightboxIdx !== null ? filteredGallery[lightboxIdx] : null;

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-medium text-teal-700">
              {isUr ? settings.nameUr : settings.nameEn}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {copy.galleryTitle}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{copy.gallerySub}</p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto shrink-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setGalleryFilter(cat);
                  setLightboxIdx(null);
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  galleryFilter === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'All' ? copy.allFilter : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGallery.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group text-start bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-teal-600/40 transition-colors focus-visible:outline-2 focus-visible:outline-teal-600"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <SafeImage
                  src={item.imageUrl}
                  alt={isUr ? item.titleUr : item.titleEn}
                  fallbackTitle={isUr ? item.titleUr : item.titleEn}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="text-xs text-slate-500">
                  <span>{item.category}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {isUr ? item.titleUr : item.titleEn}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                  {isUr ? item.captionUr : item.captionEn}
                </p>
              </div>
            </button>
          ))}
        </div>

        {activeLightboxItem && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="relative max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close image"
                className="absolute top-3 end-3 z-10 w-11 h-11 rounded-full bg-slate-950/75 text-white flex items-center justify-center hover:bg-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="aspect-[16/10] bg-slate-950">
                <SafeImage
                  src={activeLightboxItem.imageUrl}
                  alt={isUr ? activeLightboxItem.titleUr : activeLightboxItem.titleEn}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-5 flex items-center justify-between gap-4 bg-slate-900 text-white">
                <div className="space-y-1">
                  <p className="text-xs text-teal-400">{activeLightboxItem.category}</p>
                  <h3 className="text-lg font-semibold">
                    {isUr ? activeLightboxItem.titleUr : activeLightboxItem.titleEn}
                  </h3>
                  <p className="text-sm text-slate-300">
                    {isUr ? activeLightboxItem.captionUr : activeLightboxItem.captionEn}
                  </p>
                </div>
                {filteredGallery.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (prev) =>
                            prev === null
                              ? 0
                              : (prev - 1 + filteredGallery.length) % filteredGallery.length,
                        )
                      }
                      aria-label="Previous photo"
                      className="w-11 h-11 rounded-xl border border-slate-700 flex items-center justify-center hover:bg-slate-800"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((prev) =>
                          prev === null ? 0 : (prev + 1) % filteredGallery.length,
                        )
                      }
                      aria-label="Next photo"
                      className="w-11 h-11 rounded-xl border border-slate-700 flex items-center justify-center hover:bg-slate-800"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // HOME OVERVIEW SECTION
  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* LAYER 1: EDITORIAL SPLIT HERO + FULL-WIDTH 4-COLUMN PROOF STRIP */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-14 sm:pb-16 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-xs font-medium text-teal-700 flex items-center gap-2">
                <span>{isUr ? `قیام ${settings.establishedYear}` : `Est. ${settings.establishedYear}`}</span>
                <span aria-hidden="true">·</span>
                <span>{isUr ? 'مکمل ڈیجیٹل ایل ایم ایس اور سائنس کیمپس' : 'Official Academy & Digital LMS'}</span>
              </div>

              <h1
                className={`text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 [text-wrap:balance] ${
                  isUr ? 'leading-[1.45]' : 'leading-[1.12]'
                }`}
              >
                {isUr ? settings.nameUr : settings.nameEn}
              </h1>

              <p className="text-lg font-medium text-slate-800 leading-relaxed">
                {isUr ? settings.taglineUr : settings.taglineEn}
              </p>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                {isUr ? settings.introUr : settings.introEn}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('lms')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0B1D35] hover:bg-teal-700 rounded-xl transition-colors whitespace-nowrap min-h-[48px]"
                >
                  <span>{copy.heroPrimaryCta}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('classes')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap min-h-[48px]"
                >
                  <span>{copy.heroSecondaryCta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                <SafeImage
                  src={settings.heroImageUrl}
                  alt={isUr ? settings.nameUr : settings.nameEn}
                  fallbackTitle={isUr ? settings.nameUr : settings.nameEn}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-6">
                  <div className="text-white space-y-1">
                    <p className="text-xs font-medium text-teal-300">
                      {isUr ? settings.addressUr : settings.addressEn}
                    </p>
                    <p className="text-sm font-semibold">
                      {isUr
                        ? 'جدید سائنس لیبز، ریکارڈڈ لیکچرز اور اے آئی امتحانی نظام'
                        : 'Conceptual Science Labs, Video Lectures & Single-Attempt AI Exams'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Quantitative Proof Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200">
            {[
              { val: copy.stat1Val, label: copy.stat1Label },
              { val: copy.stat2Val, label: copy.stat2Label },
              { val: copy.stat3Val, label: copy.stat3Label },
              { val: copy.stat4Val, label: copy.stat4Label },
            ].map((st) => (
              <div key={st.label} className="space-y-1">
                <div className="text-2xl sm:text-3xl font-bold text-[#0B1D35] font-mono tabular-nums">
                  {st.val}
                </div>
                <div className="text-xs sm:text-sm text-slate-600 leading-snug">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LAYER 2: LIVE ANNOUNCEMENTS & NOTICES BOARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {copy.announcementsTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">{copy.announcementsSub}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {announcements.slice(0, 6).map((item) => (
            <article
              key={item.id}
              className={`rounded-2xl p-6 border flex flex-col justify-between gap-4 transition-colors ${
                item.pinned
                  ? 'bg-[#0B1D35] text-white border-[#0B1D35]'
                  : 'bg-white text-slate-900 border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div
                  className={`flex items-center gap-2 text-xs ${
                    item.pinned ? 'text-teal-300' : 'text-slate-500'
                  }`}
                >
                  <span className="font-semibold">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{item.publishedDate}</span>
                  {item.pinned && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300 font-semibold">{copy.pinnedLabel}</span>
                    </>
                  )}
                </div>
                <h3 className="text-lg font-bold leading-snug">
                  {isUr ? item.titleUr : item.titleEn}
                </h3>
                <p
                  className={`text-sm leading-relaxed ${
                    item.pinned ? 'text-slate-200' : 'text-slate-600'
                  }`}
                >
                  {isUr ? item.bodyUr : item.bodyEn}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* LAYER 3: BILINGUAL ACADEMY SPECIALTIES / FEATURES */}
      <section className="bg-white border-y border-slate-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {copy.featuresTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">{copy.featuresSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {DEFAULT_FEATURES.map((feat) => (
              <div key={feat.index} className="space-y-2.5 pt-5 border-t border-slate-200">
                <div className="text-xs font-mono font-semibold text-teal-700 tabular-nums">
                  {feat.index}.
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {isUr ? feat.titleUr : feat.titleEn}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isUr ? feat.descUr : feat.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LAYER 4: FEATURED CLASSES PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {copy.classesTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">{copy.classesSub}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('classes')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>{copy.viewAllClasses}</span>
            <ArrowIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.slice(0, 3).map((cls) => (
            <article
              key={cls.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="font-semibold text-teal-700">{cls.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isUr ? cls.seatsLabelUr : cls.seatsLabelEn}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {isUr ? cls.titleUr : cls.titleEn}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isUr ? cls.descriptionUr : cls.descriptionEn}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                <p className="text-slate-800 font-medium">{isUr ? cls.subjectsUr : cls.subjectsEn}</p>
                <p>{isUr ? cls.scheduleUr : cls.scheduleEn}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* LAYER 5: GALLERY PREVIEW STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {copy.galleryTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">{copy.gallerySub}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>{copy.viewFullGallery}</span>
            <ArrowIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {gallery.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate('gallery')}
              className="group text-start bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-teal-600/40 transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                <SafeImage
                  src={item.imageUrl}
                  alt={isUr ? item.titleUr : item.titleEn}
                  fallbackTitle={isUr ? item.titleUr : item.titleEn}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-4 space-y-1">
                <div className="text-xs text-slate-500">{item.category}</div>
                <div className="text-sm font-bold text-slate-900 truncate">
                  {isUr ? item.titleUr : item.titleEn}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* LAYER 6: CLEAN INSTITUTIONAL FOOTER */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">
              {isUr ? settings.nameUr : settings.nameEn}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isUr ? settings.taglineUr : settings.taglineEn}
            </p>
          </div>
          <div className="space-y-2.5 text-sm text-slate-600">
            <h4 className="font-semibold text-slate-900">{copy.contactTitle}</h4>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-teal-700 shrink-0" />
              <span className="font-mono tabular-nums" dir="ltr">
                {settings.phone}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-teal-700 shrink-0" />
              <span dir="ltr">{settings.email}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
              <span>{isUr ? settings.addressUr : settings.addressEn}</span>
            </p>
          </div>
          <div className="flex flex-col sm:items-end justify-between gap-4">
            <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={() => onNavigate('classes')}
                className="hover:text-slate-900"
              >
                {copy.navClasses}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="hover:text-slate-900"
              >
                {copy.navGallery}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lms')}
                className="hover:text-slate-900"
              >
                {copy.navLms}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="hover:text-slate-900"
              >
                {copy.adminCta}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} {isUr ? settings.nameUr : settings.nameEn}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
