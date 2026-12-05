import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AcademyClass,
  AcademySettings,
  Announcement,
  GalleryItem,
  McqTest,
  StudentProfile,
  StudyNote,
  VideoLecture,
} from '../types';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CLASSES,
  DEFAULT_GALLERY,
  DEFAULT_SETTINGS,
} from '../data/academyData';

export interface PublicShowcaseData {
  settings: AcademySettings;
  classes: AcademyClass[];
  announcements: Announcement[];
  gallery: GalleryItem[];
}

export async function loadPublicShowcase(): Promise<PublicShowcaseData> {
  let settings = DEFAULT_SETTINGS;
  let classes = DEFAULT_CLASSES;
  let announcements = DEFAULT_ANNOUNCEMENTS;
  let gallery = DEFAULT_GALLERY;

  try {
    const settingsSnap = await getDoc(doc(db, 'academySettings', 'main'));
    if (settingsSnap.exists()) {
      const d = settingsSnap.data();
      settings = {
        nameEn: String(d.nameEn || DEFAULT_SETTINGS.nameEn),
        nameUr: String(d.nameUr || DEFAULT_SETTINGS.nameUr),
        taglineEn: String(d.taglineEn || DEFAULT_SETTINGS.taglineEn),
        taglineUr: String(d.taglineUr || DEFAULT_SETTINGS.taglineUr),
        introEn: String(d.introEn || DEFAULT_SETTINGS.introEn),
        introUr: String(d.introUr || DEFAULT_SETTINGS.introUr),
        phone: String(d.phone ?? DEFAULT_SETTINGS.phone),
        email: String(d.email ?? DEFAULT_SETTINGS.email),
        addressEn: String(d.addressEn ?? DEFAULT_SETTINGS.addressEn),
        addressUr: String(d.addressUr ?? DEFAULT_SETTINGS.addressUr),
        establishedYear: String(d.establishedYear ?? DEFAULT_SETTINGS.establishedYear),
        heroImageUrl: String(d.heroImageUrl || DEFAULT_SETTINGS.heroImageUrl),
      };
    }
  } catch (err) {
    console.warn('Using default academy settings:', err);
  }

  try {
    const q = query(collection(db, 'classes'), orderBy('order', 'asc'), limit(30));
    const snap = await getDocs(q);
    if (!snap.empty) {
      classes = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          titleEn: String(d.titleEn || ''),
          titleUr: String(d.titleUr || ''),
          level: (d.level as AcademyClass['level']) || 'F.Sc',
          subjectsEn: String(d.subjectsEn || ''),
          subjectsUr: String(d.subjectsUr || ''),
          scheduleEn: String(d.scheduleEn || ''),
          scheduleUr: String(d.scheduleUr || ''),
          descriptionEn: String(d.descriptionEn || ''),
          descriptionUr: String(d.descriptionUr || ''),
          seatsLabelEn: String(d.seatsLabelEn || ''),
          seatsLabelUr: String(d.seatsLabelUr || ''),
          order: Number(d.order || 0),
        };
      });
    }
  } catch (err) {
    console.warn('Using default classes:', err);
  }

  try {
    const q = query(collection(db, 'announcements'), orderBy('publishedDate', 'desc'), limit(25));
    const snap = await getDocs(q);
    if (!snap.empty) {
      announcements = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          titleEn: String(d.titleEn || ''),
          titleUr: String(d.titleUr || ''),
          bodyEn: String(d.bodyEn || ''),
          bodyUr: String(d.bodyUr || ''),
          category: (d.category as Announcement['category']) || 'Admission',
          pinned: Boolean(d.pinned),
          publishedDate: String(d.publishedDate || ''),
        };
      });
      announcements.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedDate.localeCompare(a.publishedDate));
    }
  } catch (err) {
    console.warn('Using default announcements:', err);
  }

  try {
    const q = query(collection(db, 'gallery'), orderBy('order', 'asc'), limit(40));
    const snap = await getDocs(q);
    if (!snap.empty) {
      gallery = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          titleEn: String(d.titleEn || ''),
          titleUr: String(d.titleUr || ''),
          captionEn: String(d.captionEn || ''),
          captionUr: String(d.captionUr || ''),
          category: (d.category as GalleryItem['category']) || 'Labs',
          imageUrl: String(d.imageUrl || ''),
          order: Number(d.order || 0),
        };
      });
    }
  } catch (err) {
    console.warn('Using default gallery:', err);
  }

  return { settings, classes, announcements, gallery };
}

export async function saveAcademySettingsToFirestore(settings: AcademySettings): Promise<void> {
  const path = 'academySettings/main';
  try {
    await setDoc(doc(db, 'academySettings', 'main'), {
      nameEn: settings.nameEn.trim().slice(0, 120),
      nameUr: settings.nameUr.trim().slice(0, 140),
      taglineEn: settings.taglineEn.trim().slice(0, 240),
      taglineUr: settings.taglineUr.trim().slice(0, 280),
      introEn: settings.introEn.trim().slice(0, 2000),
      introUr: settings.introUr.trim().slice(0, 2400),
      phone: settings.phone.trim().slice(0, 40),
      email: settings.email.trim().slice(0, 160),
      addressEn: settings.addressEn.trim().slice(0, 240),
      addressUr: settings.addressUr.trim().slice(0, 280),
      establishedYear: settings.establishedYear.trim().slice(0, 10),
      heroImageUrl: settings.heroImageUrl.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAnnouncementToFirestore(item: Announcement): Promise<void> {
  const safeId = item.id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  const path = `announcements/${safeId}`;
  try {
    await setDoc(doc(db, 'announcements', safeId), {
      titleEn: item.titleEn.trim().slice(0, 160),
      titleUr: item.titleUr.trim().slice(0, 200),
      bodyEn: item.bodyEn.trim().slice(0, 1500),
      bodyUr: item.bodyUr.trim().slice(0, 1800),
      category: item.category,
      pinned: Boolean(item.pinned),
      publishedDate: item.publishedDate.trim().slice(0, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAnnouncementFromFirestore(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  const path = `announcements/${safeId}`;
  try {
    await deleteDoc(doc(db, 'announcements', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryItemToFirestore(item: GalleryItem, isUpdate = false): Promise<void> {
  const safeId = item.id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  const path = `gallery/${safeId}`;
  try {
    const ref = doc(db, 'gallery', safeId);
    if (isUpdate) {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await setDoc(
          ref,
          {
            titleEn: item.titleEn.trim().slice(0, 120),
            titleUr: item.titleUr.trim().slice(0, 140),
            captionEn: item.captionEn.trim().slice(0, 300),
            captionUr: item.captionUr.trim().slice(0, 360),
            category: item.category,
            imageUrl: item.imageUrl.trim().slice(0, 800),
            order: Math.max(0, Math.min(1000, Number(item.order) || 0)),
            createdAt: existingSnap.data().createdAt,
            updatedAt: serverTimestamp(),
          },
          { merge: false },
        );
        return;
      }
    }
    await setDoc(ref, {
      titleEn: item.titleEn.trim().slice(0, 120),
      titleUr: item.titleUr.trim().slice(0, 140),
      captionEn: item.captionEn.trim().slice(0, 300),
      captionUr: item.captionUr.trim().slice(0, 360),
      category: item.category,
      imageUrl: item.imageUrl.trim().slice(0, 800),
      order: Math.max(0, Math.min(1000, Number(item.order) || 0)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteGalleryItemFromFirestore(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  const path = `gallery/${safeId}`;
  try {
    await deleteDoc(doc(db, 'gallery', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveClassToFirestore(item: AcademyClass): Promise<void> {
  const safeId = item.id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  const path = `classes/${safeId}`;
  try {
    await setDoc(doc(db, 'classes', safeId), {
      titleEn: item.titleEn.trim().slice(0, 120),
      titleUr: item.titleUr.trim().slice(0, 140),
      level: item.level,
      subjectsEn: item.subjectsEn.trim().slice(0, 240),
      subjectsUr: item.subjectsUr.trim().slice(0, 280),
      scheduleEn: item.scheduleEn.trim().slice(0, 120),
      scheduleUr: item.scheduleUr.trim().slice(0, 140),
      descriptionEn: item.descriptionEn.trim().slice(0, 800),
      descriptionUr: item.descriptionUr.trim().slice(0, 1000),
      seatsLabelEn: item.seatsLabelEn.trim().slice(0, 80),
      seatsLabelUr: item.seatsLabelUr.trim().slice(0, 100),
      order: Math.max(0, Math.min(1000, Number(item.order) || 0)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteClassFromFirestore(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  const path = `classes/${safeId}`;
  try {
    await deleteDoc(doc(db, 'classes', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Mirror Admin LMS records into Firestore for cloud backup
export async function syncStudentRecordToFirestore(student: StudentProfile): Promise<void> {
  const safeId = student.id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  try {
    await setDoc(doc(db, 'students', safeId), {
      name: student.name.slice(0, 120),
      email: student.email.slice(0, 200),
      className: student.className.slice(0, 80),
      rollNumber: student.rollNumber.slice(0, 40),
      active: Boolean(student.active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore student archive notice:', err);
  }
}

export async function syncNoteToFirestore(note: StudyNote): Promise<void> {
  const safeId = note.id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  try {
    const payload: Record<string, unknown> = {
      titleEn: note.titleEn.slice(0, 160),
      subject: note.subject.slice(0, 80),
      className: note.className.slice(0, 80),
      summaryEn: note.summaryEn.slice(0, 1000),
      content: note.content.slice(0, 20000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (note.titleUr) payload.titleUr = note.titleUr.slice(0, 200);
    if (note.summaryUr) payload.summaryUr = note.summaryUr.slice(0, 1200);
    if (note.fileUrl) payload.fileUrl = note.fileUrl.slice(0, 800);
    if (note.fileName) payload.fileName = note.fileName.slice(0, 160);
    await setDoc(doc(db, 'notes', safeId), payload);
  } catch (err) {
    console.warn('Firestore note archive notice:', err);
  }
}

export async function syncLectureToFirestore(lecture: VideoLecture): Promise<void> {
  const safeId = lecture.id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  try {
    const payload: Record<string, unknown> = {
      titleEn: lecture.titleEn.slice(0, 160),
      subject: lecture.subject.slice(0, 80),
      className: lecture.className.slice(0, 80),
      instructor: lecture.instructor.slice(0, 100),
      duration: lecture.duration.slice(0, 32),
      videoUrl: lecture.videoUrl.slice(0, 800),
      descriptionEn: lecture.descriptionEn.slice(0, 1200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (lecture.titleUr) payload.titleUr = lecture.titleUr.slice(0, 200);
    if (lecture.descriptionUr) payload.descriptionUr = lecture.descriptionUr.slice(0, 1400);
    await setDoc(doc(db, 'lectures', safeId), payload);
  } catch (err) {
    console.warn('Firestore lecture archive notice:', err);
  }
}

export async function syncTestToFirestore(test: McqTest): Promise<void> {
  const safeId = test.id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  try {
    const payload: Record<string, unknown> = {
      title: test.title.slice(0, 160),
      subject: test.subject.slice(0, 80),
      className: test.className.slice(0, 80),
      language: test.language,
      durationMinutes: test.durationMinutes,
      isAiGenerated: test.isAiGenerated,
      published: test.published,
      questionCount: test.questions.length,
      questions: test.questions.slice(0, 60),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (test.sourcePdfName) payload.sourcePdfName = test.sourcePdfName.slice(0, 200);
    await setDoc(doc(db, 'tests', safeId), payload);
  } catch (err) {
    console.warn('Firestore test archive notice:', err);
  }
}
