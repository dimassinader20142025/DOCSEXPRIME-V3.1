import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Article, Language, RubricId } from '../types';

export const BLUEPRINT_LIMITS = {
  ID_MAX: 128,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 254,
  ARTICLE_TITLE_MAX: 240,
  NOTE_TITLE_MAX: 200,
  NOTE_CONTENT_MAX: 10000,
  DRIVE_FILE_ID_MAX: 256,
  FILE_NAME_MAX: 256,
  MIME_TYPE_MAX: 150,
  WEB_VIEW_LINK_MAX: 512,
} as const;

export type NoteCategory = 'personal' | 'consultation' | 'summary';
export type NoteStatus = 'draft' | 'synced' | 'archived';
export type DriveExportSourceType = 'note' | 'article' | 'qa_export' | 'clinical_guide';

export interface BookmarkRecord {
  id: string;
  userId: string;
  articleId: string;
  articleTitle: string;
  rubricId: RubricId;
  createdAt?: Timestamp;
}

export interface ClinicalNoteRecord {
  id: string;
  userId: string;
  title: string;
  content: string;
  category: NoteCategory;
  language: Language;
  status: NoteStatus;
  driveFileId?: string;
  driveWebViewLink?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DriveExportLogRecord {
  id: string;
  userId: string;
  driveFileId: string;
  fileName: string;
  mimeType: string;
  sourceType: DriveExportSourceType;
  webViewLink?: string;
  createdAt?: Timestamp;
}

function clampString(value: string, maxLen: number, fallback = '-'): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export function toValidFirestoreId(raw: string, prefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, BLUEPRINT_LIMITS.ID_MAX);
  if (cleaned && BLUEPRINT_LIMITS.ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}_${Date.now()}`;
}

export function generateSafeId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return toValidFirestoreId(`${prefix}_${Date.now()}_${randomPart}`, prefix);
}

export async function ensureUserWorkspace(
  user: User,
  preferredLanguage: Language
): Promise<void> {
  if (!user.emailVerified) {
    throw new Error('Verified Google email is required for cloud sync.');
  }

  const uid = toValidFirestoreId(user.uid, 'user');
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/profile`;
  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'profile');

  const displayName = clampString(
    user.displayName || user.email?.split('@')[0] || 'Utilisateur',
    BLUEPRINT_LIMITS.DISPLAY_NAME_MAX,
    'Utilisateur'
  );
  const email = clampString(user.email || 'user@example.com', BLUEPRINT_LIMITS.EMAIL_MAX);

  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let privateSnap;
  try {
    privateSnap = await getDoc(privateRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  try {
    if (!userSnap.exists() && !privateSnap.exists()) {
      const batch = writeBatch(db);
      batch.set(userRef, {
        uid,
        displayName,
        preferredLanguage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(privateRef, {
        uid,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return;
    }

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName,
        preferredLanguage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        preferredLanguage,
        updatedAt: serverTimestamp(),
      });
    }

    if (!privateSnap.exists()) {
      await setDoc(privateRef, {
        uid,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (privateSnap.data()?.email !== email) {
      await updateDoc(privateRef, {
        email,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeBookmarks(
  uid: string,
  onData: (items: BookmarkRecord[]) => void
): Unsubscribe {
  const path = `users/${uid}/bookmarks`;
  const q = query(collection(db, path), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: BookmarkRecord[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<BookmarkRecord, 'id'>),
      }));
      items.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function toggleArticleBookmark(
  uid: string,
  article: Article,
  language: Language,
  currentlyBookmarked: boolean
): Promise<boolean> {
  const safeArticleId = toValidFirestoreId(article.id, 'article');
  const bookmarkPath = `users/${uid}/bookmarks/${safeArticleId}`;
  const bookmarkRef = doc(db, 'users', uid, 'bookmarks', safeArticleId);

  if (currentlyBookmarked) {
    try {
      await deleteDoc(bookmarkRef);
      return false;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, bookmarkPath);
    }
  } else {
    try {
      await setDoc(bookmarkRef, {
        userId: uid,
        articleId: safeArticleId,
        articleTitle: clampString(
          article.title[language] || article.title.fr,
          BLUEPRINT_LIMITS.ARTICLE_TITLE_MAX,
          safeArticleId
        ),
        rubricId: article.rubricId,
        createdAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, bookmarkPath);
    }
  }
}

export function subscribeNotes(
  uid: string,
  onData: (items: ClinicalNoteRecord[]) => void
): Unsubscribe {
  const path = `users/${uid}/notes`;
  const q = query(collection(db, path), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ClinicalNoteRecord[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<ClinicalNoteRecord, 'id'>),
      }));
      items.sort((a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createClinicalNote(
  uid: string,
  input: {
    title: string;
    content: string;
    category: NoteCategory;
    language: Language;
  }
): Promise<string> {
  const noteId = generateSafeId('note');
  const notePath = `users/${uid}/notes/${noteId}`;
  const noteRef = doc(db, 'users', uid, 'notes', noteId);

  try {
    await setDoc(noteRef, {
      userId: uid,
      title: clampString(input.title, BLUEPRINT_LIMITS.NOTE_TITLE_MAX, 'Note sans titre'),
      content: clampString(input.content, BLUEPRINT_LIMITS.NOTE_CONTENT_MAX, '-'),
      category: input.category,
      language: input.language,
      status: 'draft',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return noteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, notePath);
  }
}

export async function updateClinicalNoteContent(
  uid: string,
  noteId: string,
  input: {
    title: string;
    content: string;
    category: NoteCategory;
    language: Language;
  }
): Promise<void> {
  const safeNoteId = toValidFirestoreId(noteId, 'note');
  const notePath = `users/${uid}/notes/${safeNoteId}`;
  const noteRef = doc(db, 'users', uid, 'notes', safeNoteId);

  try {
    await updateDoc(noteRef, {
      title: clampString(input.title, BLUEPRINT_LIMITS.NOTE_TITLE_MAX, 'Note sans titre'),
      content: clampString(input.content, BLUEPRINT_LIMITS.NOTE_CONTENT_MAX, '-'),
      category: input.category,
      language: input.language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, notePath);
  }
}

export async function markNoteSyncedToDrive(
  uid: string,
  noteId: string,
  driveFile: { id: string; webViewLink?: string }
): Promise<void> {
  const safeNoteId = toValidFirestoreId(noteId, 'note');
  const notePath = `users/${uid}/notes/${safeNoteId}`;
  const noteRef = doc(db, 'users', uid, 'notes', safeNoteId);

  const payload: Record<string, unknown> = {
    status: 'synced',
    driveFileId: clampString(driveFile.id, BLUEPRINT_LIMITS.DRIVE_FILE_ID_MAX),
    updatedAt: serverTimestamp(),
  };
  if (driveFile.webViewLink) {
    payload.driveWebViewLink = clampString(
      driveFile.webViewLink,
      BLUEPRINT_LIMITS.WEB_VIEW_LINK_MAX
    );
  }

  try {
    await updateDoc(noteRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, notePath);
  }
}

export async function archiveClinicalNote(uid: string, noteId: string): Promise<void> {
  const safeNoteId = toValidFirestoreId(noteId, 'note');
  const notePath = `users/${uid}/notes/${safeNoteId}`;
  const noteRef = doc(db, 'users', uid, 'notes', safeNoteId);

  try {
    await updateDoc(noteRef, {
      status: 'archived',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, notePath);
  }
}

export async function deleteClinicalNote(uid: string, noteId: string): Promise<void> {
  const safeNoteId = toValidFirestoreId(noteId, 'note');
  const notePath = `users/${uid}/notes/${safeNoteId}`;
  const noteRef = doc(db, 'users', uid, 'notes', safeNoteId);

  try {
    await deleteDoc(noteRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, notePath);
  }
}

export function subscribeDriveExports(
  uid: string,
  onData: (items: DriveExportLogRecord[]) => void
): Unsubscribe {
  const path = `users/${uid}/driveExports`;
  const q = query(collection(db, path), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: DriveExportLogRecord[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<DriveExportLogRecord, 'id'>),
      }));
      items.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function recordDriveExport(
  uid: string,
  input: {
    driveFileId: string;
    fileName: string;
    mimeType: string;
    sourceType: DriveExportSourceType;
    webViewLink?: string;
  }
): Promise<string> {
  const exportId = generateSafeId('export');
  const exportPath = `users/${uid}/driveExports/${exportId}`;
  const exportRef = doc(db, 'users', uid, 'driveExports', exportId);

  const payload: Record<string, unknown> = {
    userId: uid,
    driveFileId: clampString(input.driveFileId, BLUEPRINT_LIMITS.DRIVE_FILE_ID_MAX),
    fileName: clampString(input.fileName, BLUEPRINT_LIMITS.FILE_NAME_MAX, 'document.txt'),
    mimeType: clampString(input.mimeType, BLUEPRINT_LIMITS.MIME_TYPE_MAX, 'text/plain'),
    sourceType: input.sourceType,
    createdAt: serverTimestamp(),
  };

  if (input.webViewLink) {
    payload.webViewLink = clampString(input.webViewLink, BLUEPRINT_LIMITS.WEB_VIEW_LINK_MAX);
  }

  try {
    await setDoc(exportRef, payload);
    return exportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, exportPath);
  }
}

export async function deleteDriveExportRecord(uid: string, exportId: string): Promise<void> {
  const safeExportId = toValidFirestoreId(exportId, 'export');
  const exportPath = `users/${uid}/driveExports/${safeExportId}`;
  const exportRef = doc(db, 'users', uid, 'driveExports', safeExportId);

  try {
    await deleteDoc(exportRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, exportPath);
  }
}
