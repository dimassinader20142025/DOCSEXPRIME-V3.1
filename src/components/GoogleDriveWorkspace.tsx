import React, { useEffect, useState, useCallback } from 'react';
import { User } from 'firebase/auth';
import {
  Bookmark,
  Cloud,
  ExternalLink,
  FileText,
  FolderOpen,
  HardDrive,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Archive,
  Edit3,
  CheckCircle2,
  AlertCircle,
  X,
  Heart,
} from 'lucide-react';
import { Language } from '../types';
import { getIdToken } from '../firebase';
import { apiUrl } from '../utils/api';
import GoogleSignInButton from './GoogleSignInButton';
import ConfirmActionModal from './ConfirmActionModal';
import {
  deleteDriveFile,
  DriveAuthExpiredError,
  DriveFileItem,
  getDriveFileTextContent,
  listDriveFiles,
  updateDriveFile,
  uploadDriveFile,
} from '../services/driveService';
import {
  archiveClinicalNote,
  BLUEPRINT_LIMITS,
  BookmarkRecord,
  ClinicalNoteRecord,
  createClinicalNote,
  deleteClinicalNote,
  deleteDriveExportRecord,
  DriveExportLogRecord,
  markNoteSyncedToDrive,
  NoteCategory,
  recordDriveExport,
  updateClinicalNoteContent,
} from '../services/workspaceFirestoreService';

interface GoogleDriveWorkspaceProps {
  language: Language;
  user: User | null;
  accessToken: string | null;
  bookmarks: BookmarkRecord[];
  notes: ClinicalNoteRecord[];
  driveExports: DriveExportLogRecord[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onTokenInvalidated: () => void;
  onOpenArticle: (articleId: string) => void;
}

interface PendingConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  variant: 'danger' | 'warning';
  action: () => Promise<void>;
}

export default function GoogleDriveWorkspace({
  language,
  user,
  accessToken,
  bookmarks,
  notes,
  driveExports,
  onSignIn,
  onSignOut,
  onTokenInvalidated,
  onOpenArticle,
}: GoogleDriveWorkspaceProps) {
  const [activeSubTab, setActiveSubTab] = useState<'notes' | 'journal' | 'drive' | 'bookmarks'>('notes');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Personal Wellness Journal state (authenticated backend persistence)
  interface JournalEntryItem {
    id: number;
    title: string;
    content: string;
    category: string;
    language: string;
    moodScore: number | null;
    createdAt: string;
  }
  const [journalEntries, setJournalEntries] = useState<JournalEntryItem[]>([]);
  const [journalLoading, setJournalLoading] = useState(false);
  const [journalError, setJournalError] = useState<string | null>(null);
  const [journalTitle, setJournalTitle] = useState('');
  const [journalContent, setJournalContent] = useState('');
  const [journalCategory, setJournalCategory] = useState<'personal' | 'consultation' | 'wellbeing'>('wellbeing');
  const [journalMood, setJournalMood] = useState<number>(4);
  const [savingJournal, setSavingJournal] = useState(false);

  // Notes editor state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState<NoteCategory>('personal');
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Google Drive Explorer state
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveSearch, setDriveSearch] = useState('');
  const [selectedDriveFile, setSelectedDriveFile] = useState<DriveFileItem | null>(null);
  const [driveFileDraftName, setDriveFileDraftName] = useState('');
  const [driveFileDraftContent, setDriveFileDraftContent] = useState('');
  const [loadingFilePreview, setLoadingFilePreview] = useState(false);

  // Direct Drive Upload Form state
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileContent, setUploadFileContent] = useState('');
  const [uploadingDrive, setUploadingDrive] = useState(false);

  // Custom confirmation dialog state
  const [confirmState, setConfirmState] = useState<PendingConfirmState | null>(null);
  const [confirmProcessing, setConfirmProcessing] = useState(false);

  const isAr = language === 'ar';
  const isEn = language === 'en';

  const t = {
    title: isAr
      ? 'مساحة Cloud و Google Drive'
      : isEn
      ? 'Cloud Workspace & Google Drive'
      : 'Espace Cloud & Google Drive',
    subtitle: isAr
      ? 'احفظ ملاحظاتك العيادية ومقالاتك المفضلة وقم بمزامنة نسخك الاحتياطية بأمان في Google Drive.'
      : isEn
      ? 'Save personal or clinical notes, sync bookmarked articles, and back up files securely to your Google Drive.'
      : 'Enregistrez vos notes personnelles ou cliniques, synchronisez vos articles favoris et sauvegardez vos documents sur Google Drive.',
    signInPromptTitle: isAr
      ? 'ربط حساب Google الخاص بك'
      : isEn
      ? 'Connect your Google account'
      : 'Connectez votre compte Google',
    signInPromptDesc: isAr
      ? 'المزامنة السحابية اختيارية بالكامل. عند تسجيل الدخول، تحفظ ملاحظاتك ومفضلاتك في حسابك الخاص مع إمكانية التصدير إلى Google Drive.'
      : isEn
      ? 'Cloud sync is completely optional. Signing in lets you save private notes, bookmarks, and backups directly to your personal Google Drive.'
      : 'La synchronisation cloud est entièrement optionnelle. En vous connectant, vous pouvez sauvegarder vos notes privées, favoris et exports cliniques directement sur votre Google Drive.',
    reconnectDriveTitle: isAr
      ? 'تفعيل جلسة Google Drive'
      : isEn
      ? 'Authorize Google Drive session'
      : 'Activer l\'accès Google Drive pour cette session',
    reconnectDriveDesc: isAr
      ? 'تم استرجاع ملاحظاتك ومفضلاتك من السحابة. لتصفح أو رفع الملفات على Google Drive، قم بتأكيد الاتصال.'
      : isEn
      ? 'Your cloud notes and bookmarks are synced. Re-authenticate with Google to browse, upload, or update files in your Google Drive.'
      : 'Vos notes et favoris cloud sont synchronisés. Pour parcourir, importer ou sauvegarder des fichiers sur Google Drive, confirmez la connexion Google.',
    disconnect: isAr ? 'تسجيل الخروج' : isEn ? 'Sign out' : 'Déconnexion',
    tabNotes: isAr ? 'الملاحظات السحابية' : isEn ? 'Cloud Notes' : 'Notes Cloud',
    tabJournal: isAr ? 'دفتر المتابعة' : isEn ? 'Wellness Journal' : 'Journal de suivi',
    tabDrive: isAr ? 'ملفات Google Drive' : isEn ? 'Google Drive Files' : 'Explorateur Drive',
    tabBookmarks: isAr ? 'المفضلة والسجل' : isEn ? 'Bookmarks & Logs' : 'Favoris & Historique',
  };

  const showToast = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
  };

  const loadJournalEntries = useCallback(async () => {
    if (!user) return;
    setJournalLoading(true);
    setJournalError(null);
    try {
      const idToken = await getIdToken();
      if (!idToken) return;
      const res = await fetch(apiUrl('/api/sql/journal'), {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) {
        throw new Error('load_failed');
      }
      const data = await res.json();
      setJournalEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setJournalError(
        isAr
          ? 'تعذر تحميل دفتر المتابعة حالياً. يرجى المحاولة لاحقاً.'
          : isEn
          ? 'Unable to load your journal right now. Please try again.'
          : 'Impossible de charger votre journal pour le moment. Veuillez réessayer.'
      );
    } finally {
      setJournalLoading(false);
    }
  }, [user, isAr, isEn]);

  const loadDriveFiles = useCallback(async () => {
    if (!accessToken) return;
    setDriveLoading(true);
    try {
      const files = await listDriveFiles(accessToken, driveSearch, 25);
      setDriveFiles(files);
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        onTokenInvalidated();
      } else {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Erreur lors du chargement de Google Drive.'
        );
      }
    } finally {
      setDriveLoading(false);
    }
  }, [accessToken, driveSearch, onTokenInvalidated]);

  useEffect(() => {
    if (user && accessToken && activeSubTab === 'drive') {
      void loadDriveFiles();
    }
  }, [user, accessToken, activeSubTab, loadDriveFiles]);

  useEffect(() => {
    if (user && activeSubTab === 'journal') {
      void loadJournalEntries();
    }
  }, [user, activeSubTab, loadJournalEntries]);

  const handleLoginClick = async () => {
    setIsLoggingIn(true);
    setStatusMessage(null);
    try {
      await onSignIn();
    } catch (err) {
      showToast(
        'error',
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر تسجيل الدخول عبر Google.'
          : isEn
          ? 'Google sign-in failed.'
          : 'Impossible de finaliser la connexion Google.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const resetNoteEditor = () => {
    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteCategory('personal');
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!noteTitle.trim() || !noteContent.trim()) {
      showToast(
        'error',
        isAr
          ? 'يرجى إدخال عنوان ومحتوى الملاحظة.'
          : isEn
          ? 'Please enter both a title and content.'
          : 'Veuillez saisir un titre et un contenu.'
      );
      return;
    }

    setIsSavingNote(true);
    try {
      if (editingNoteId) {
        await updateClinicalNoteContent(user.uid, editingNoteId, {
          title: noteTitle,
          content: noteContent,
          category: noteCategory,
          language,
        });
        showToast(
          'success',
          isAr ? 'تم تحديث الملاحظة.' : isEn ? 'Note updated.' : 'Note mise à jour dans le cloud.'
        );
      } else {
        await createClinicalNote(user.uid, {
          title: noteTitle,
          content: noteContent,
          category: noteCategory,
          language,
        });
        showToast(
          'success',
          isAr ? 'تم حفظ الملاحظة.' : isEn ? 'Note saved.' : 'Note enregistrée dans le cloud.'
        );
      }
      resetNoteEditor();
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.'
      );
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleBackupNoteToDrive = async (note: ClinicalNoteRecord) => {
    if (!user) return;
    if (!accessToken) {
      showToast(
        'error',
        isAr
          ? 'يرجى إعادة الاتصال بـ Google Drive أولاً.'
          : isEn
          ? 'Please reconnect Google Drive first.'
          : 'Veuillez d\'abord activer l\'accès Google Drive via le bouton Google ci-dessus.'
      );
      return;
    }

    const safeFileName = `${note.title.replace(/[^\w\s-]/g, '').trim() || 'note'}.txt`;
    const fileContent = `DocSexprime Tunisie — ${note.title}\nCatégorie: ${note.category}\nLangue: ${note.language}\n\n${note.content}`;

    // If note already linked to an existing Drive file, REQUIRE explicit confirmation before overwriting
    if (note.driveFileId) {
      setConfirmState({
        title: isAr
          ? 'تحديث الملف على Google Drive؟'
          : isEn
          ? 'Overwrite existing Google Drive file?'
          : 'Mettre à jour le fichier existant sur Google Drive ?',
        description: isAr
          ? `سيتم تحديث محتوى الملف "${safeFileName}" على Google Drive بالمحتوى الحالي للملاحظة.`
          : isEn
          ? `This will overwrite "${safeFileName}" in your Google Drive with the current note content.`
          : `Cette action remplacera le contenu du fichier « ${safeFileName} » dans votre Google Drive par la version actuelle de cette note.`,
        confirmLabel: isAr ? 'تحديث الملف' : isEn ? 'Update Drive file' : 'Mettre à jour sur Drive',
        variant: 'warning',
        action: async () => {
          try {
            const updated = await updateDriveFile(accessToken, note.driveFileId!, {
              name: safeFileName,
              content: fileContent,
              mimeType: 'text/plain',
            });
            await markNoteSyncedToDrive(user.uid, note.id, {
              id: updated.id,
              webViewLink: updated.webViewLink,
            });
            await recordDriveExport(user.uid, {
              driveFileId: updated.id,
              fileName: updated.name || safeFileName,
              mimeType: updated.mimeType || 'text/plain',
              sourceType: 'note',
              webViewLink: updated.webViewLink,
            });
            showToast(
              'success',
              isAr
                ? 'تم تحديث النسخة الاحتياطية على Drive.'
                : isEn
                ? 'Google Drive backup updated.'
                : 'Sauvegarde Google Drive mise à jour.'
            );
          } catch (err) {
            if (err instanceof DriveAuthExpiredError) {
              onTokenInvalidated();
            } else {
              throw err;
            }
          }
        },
      });
      return;
    }

    try {
      const created = await uploadDriveFile(accessToken, {
        name: safeFileName,
        content: fileContent,
        mimeType: 'text/plain',
      });
      await markNoteSyncedToDrive(user.uid, note.id, {
        id: created.id,
        webViewLink: created.webViewLink,
      });
      await recordDriveExport(user.uid, {
        driveFileId: created.id,
        fileName: created.name || safeFileName,
        mimeType: created.mimeType || 'text/plain',
        sourceType: 'note',
        webViewLink: created.webViewLink,
      });
      showToast(
        'success',
        isAr
          ? 'تم حفظ الملاحظة على Google Drive.'
          : isEn
          ? 'Note backed up to Google Drive.'
          : `Note exportée sur Google Drive (« ${created.name} »).`
      );
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        onTokenInvalidated();
      } else {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Échec de l\'export Google Drive.'
        );
      }
    }
  };

  const requestArchiveNote = (note: ClinicalNoteRecord) => {
    if (!user) return;
    setConfirmState({
      title: isAr
        ? 'أرشفة الملاحظة نهائياً؟'
        : isEn
        ? 'Archive note?'
        : 'Archiver cette note ?',
      description: isAr
        ? `سيتم قفل الملاحظة "${note.title}" ضد التعديل بعد الأرشفة.`
        : isEn
        ? `Archiving "${note.title}" locks it from further edits.`
        : `L'archivage de « ${note.title} » la verrouillera en lecture seule.`,
      confirmLabel: isAr ? 'أرشفة' : isEn ? 'Archive' : 'Archiver',
      variant: 'warning',
      action: async () => {
        await archiveClinicalNote(user.uid, note.id);
        if (editingNoteId === note.id) resetNoteEditor();
        showToast(
          'success',
          isAr ? 'تمت أرشفة الملاحظة.' : isEn ? 'Note archived.' : 'Note archivée.'
        );
      },
    });
  };

  const requestDeleteNote = (note: ClinicalNoteRecord) => {
    if (!user) return;
    setConfirmState({
      title: isAr
        ? 'حذف الملاحظة؟'
        : isEn
        ? 'Delete cloud note?'
        : 'Supprimer cette note cloud ?',
      description: isAr
        ? `هل تريد حذف "${note.title}" نهائياً من مساحة Cloud؟`
        : isEn
        ? `Are you sure you want to permanently delete "${note.title}" from your cloud workspace?`
        : `Voulez-vous supprimer définitivement la note « ${note.title} » de votre espace cloud ?`,
      confirmLabel: isAr ? 'حذف' : isEn ? 'Delete' : 'Supprimer',
      variant: 'danger',
      action: async () => {
        await deleteClinicalNote(user.uid, note.id);
        if (editingNoteId === note.id) resetNoteEditor();
        showToast(
          'success',
          isAr ? 'تم حذف الملاحظة.' : isEn ? 'Note deleted.' : 'Note supprimée.'
        );
      },
    });
  };

  const handleUploadNewDriveFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !accessToken) return;
    if (!uploadFileName.trim() || !uploadFileContent.trim()) {
      showToast(
        'error',
        isAr
          ? 'يرجى تحديد اسم الملف ومحتواه.'
          : isEn
          ? 'Please provide a file name and content.'
          : 'Veuillez renseigner un nom de fichier et son contenu.'
      );
      return;
    }

    setUploadingDrive(true);
    try {
      const mimeType = uploadFileName.endsWith('.json')
        ? 'application/json'
        : uploadFileName.endsWith('.md')
        ? 'text/markdown'
        : 'text/plain';
      const created = await uploadDriveFile(accessToken, {
        name: uploadFileName.trim(),
        content: uploadFileContent,
        mimeType,
      });
      await recordDriveExport(user.uid, {
        driveFileId: created.id,
        fileName: created.name,
        mimeType: created.mimeType || mimeType,
        sourceType: 'clinical_guide',
        webViewLink: created.webViewLink,
      });
      setUploadFileName('');
      setUploadFileContent('');
      setShowUploadPanel(false);
      showToast(
        'success',
        isAr
          ? 'تم رفع الملف إلى Google Drive.'
          : isEn
          ? 'File uploaded to Google Drive.'
          : `Fichier « ${created.name} » créé sur Google Drive.`
      );
      await loadDriveFiles();
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        onTokenInvalidated();
      } else {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Erreur lors de l\'envoi sur Drive.'
        );
      }
    } finally {
      setUploadingDrive(false);
    }
  };

  const handleOpenDrivePreview = async (file: DriveFileItem) => {
    if (!accessToken) return;
    setSelectedDriveFile(file);
    setDriveFileDraftName(file.name);
    setDriveFileDraftContent('');
    setLoadingFilePreview(true);

    try {
      const isReadableText =
        file.mimeType.startsWith('text/') ||
        file.mimeType === 'application/json' ||
        file.mimeType === 'application/vnd.google-apps.document' ||
        file.mimeType === 'application/vnd.google-apps.spreadsheet';

      if (!isReadableText) {
        setDriveFileDraftContent(
          isAr
            ? 'معاينة النص غير متوفرة لهذا النوع من الملفات. افتح الملف مباشرة في Google Drive.'
            : isEn
            ? 'Text preview is unavailable for this binary file type. Use "Open in Google Drive" instead.'
            : 'Aperçu texte indisponible pour ce format binaire. Utilisez « Ouvrir dans Google Drive ».'
        );
      } else {
        const text = await getDriveFileTextContent(accessToken, file);
        setDriveFileDraftContent(text);
      }
    } catch (err) {
      if (err instanceof DriveAuthExpiredError) {
        onTokenInvalidated();
      } else {
        setDriveFileDraftContent(
          err instanceof Error ? err.message : 'Impossible de lire ce fichier.'
        );
      }
    } finally {
      setLoadingFilePreview(false);
    }
  };

  const requestUpdateDriveFile = (file: DriveFileItem) => {
    if (!accessToken) return;
    setConfirmState({
      title: isAr
        ? 'تحديث الملف في Google Drive؟'
        : isEn
        ? `Update "${file.name}" in Google Drive?`
        : `Mettre à jour « ${file.name} » sur Google Drive ?`,
      description: isAr
        ? `سيتم استبدال محتوى أو اسم الملف "${file.name}" في Google Drive بالتغييرات الحالية.`
        : isEn
        ? `This will overwrite "${file.name}" in your Google Drive with your edited content.`
        : `Cette action écrasera le contenu et/ou le nom de « ${file.name} » dans votre Google Drive.`,
      confirmLabel: isAr ? 'تأكيد التحديث' : isEn ? 'Confirm Update' : 'Confirmer la mise à jour',
      variant: 'warning',
      action: async () => {
        try {
          const updated = await updateDriveFile(accessToken, file.id, {
            name: driveFileDraftName.trim() || file.name,
            content: driveFileDraftContent,
            mimeType: file.mimeType.startsWith('text/') ? file.mimeType : 'text/plain',
          });
          setSelectedDriveFile(updated);
          showToast(
            'success',
            isAr
              ? 'تم تحديث الملف في Drive.'
              : isEn
              ? 'Drive file updated.'
              : `Fichier « ${updated.name} » mis à jour.`
          );
          await loadDriveFiles();
        } catch (err) {
          if (err instanceof DriveAuthExpiredError) {
            onTokenInvalidated();
          } else {
            throw err;
          }
        }
      },
    });
  };

  const requestDeleteDriveFile = (file: DriveFileItem) => {
    if (!accessToken) return;
    setConfirmState({
      title: isAr
        ? 'حذف الملف من Google Drive؟'
        : isEn
        ? `Delete "${file.name}" from Google Drive?`
        : `Supprimer « ${file.name} » de Google Drive ?`,
      description: isAr
        ? `تحذير: سيتم حذف "${file.name}" نهائياً من Google Drive. لا يمكن التراجع عن هذا الإجراء.`
        : isEn
        ? `Are you sure you want to permanently delete "${file.name}" from your Google Drive? This action cannot be undone.`
        : `Êtes-vous sûr de vouloir supprimer définitivement « ${file.name} » de votre Google Drive ? Cette action est irréversible.`,
      confirmLabel: isAr ? 'حذف نهائي' : isEn ? 'Delete Permanently' : 'Supprimer de Drive',
      variant: 'danger',
      action: async () => {
        try {
          await deleteDriveFile(accessToken, file.id);
          if (selectedDriveFile?.id === file.id) {
            setSelectedDriveFile(null);
          }
          showToast(
            'success',
            isAr
              ? 'تم حذف الملف من Google Drive.'
              : isEn
              ? 'File deleted from Google Drive.'
              : `Fichier « ${file.name} » supprimé de Google Drive.`
          );
          await loadDriveFiles();
        } catch (err) {
          if (err instanceof DriveAuthExpiredError) {
            onTokenInvalidated();
          } else {
            throw err;
          }
        }
      },
    });
  };

  const requestDeleteExportRecord = (rec: DriveExportLogRecord) => {
    if (!user) return;
    setConfirmState({
      title: isAr
        ? 'إزالة سجل التصدير؟'
        : isEn
        ? 'Remove export log entry?'
        : 'Supprimer cette entrée d\'historique ?',
      description: isAr
        ? `سيتم إزالة السجل "${rec.fileName}" من قائمة السجل فقط (لن يُحذف الملف من Google Drive).`
        : isEn
        ? `Remove "${rec.fileName}" from your export history list? The file itself in Google Drive will not be deleted.`
        : `Retirer « ${rec.fileName} » de votre historique ? Le fichier sur Google Drive ne sera pas supprimé.`,
      confirmLabel: isAr ? 'إزالة' : isEn ? 'Remove' : 'Retirer',
      variant: 'danger',
      action: async () => {
        await deleteDriveExportRecord(user.uid, rec.id);
        showToast('success', isAr ? 'تمت إزالة السجل.' : isEn ? 'Log removed.' : 'Entrée retirée.');
      },
    });
  };

  const handleSaveJournalEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!journalTitle.trim() || !journalContent.trim()) {
      showToast(
        'error',
        isAr
          ? 'يرجى إدخال عنوان ومحتوى.'
          : isEn
          ? 'Please enter a title and reflection.'
          : 'Veuillez saisir un titre et un texte.'
      );
      return;
    }

    setSavingJournal(true);
    try {
      const idToken = await getIdToken();
      if (!idToken) throw new Error('auth_required');
      const res = await fetch(apiUrl('/api/sql/journal'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          title: journalTitle.trim(),
          content: journalContent.trim(),
          category: journalCategory,
          language,
          moodScore: journalMood,
        }),
      });
      if (!res.ok) throw new Error('save_failed');
      setJournalTitle('');
      setJournalContent('');
      showToast(
        'success',
        isAr ? 'تم حفظ الإدخال.' : isEn ? 'Journal entry saved.' : 'Entrée enregistrée.'
      );
      await loadJournalEntries();
    } catch {
      showToast(
        'error',
        isAr
          ? 'تعذر الحفظ حالياً. يرجى المحاولة مرة أخرى.'
          : isEn
          ? 'Unable to save entry right now.'
          : 'Impossible d\'enregistrer cette entrée pour le moment.'
      );
    } finally {
      setSavingJournal(false);
    }
  };

  const requestDeleteJournalEntry = (entry: JournalEntryItem) => {
    if (!user) return;
    setConfirmState({
      title: isAr
        ? 'حذف هذه الصفحة من الدفتر؟'
        : isEn
        ? 'Delete journal entry?'
        : 'Supprimer cette entrée du journal ?',
      description: isAr
        ? `هل تريد حذف "${entry.title}" نهائياً؟`
        : isEn
        ? `Are you sure you want to permanently delete "${entry.title}"?`
        : `Voulez-vous supprimer définitivement l'entrée « ${entry.title} » ?`,
      confirmLabel: isAr ? 'حذف' : isEn ? 'Delete' : 'Supprimer',
      variant: 'danger',
      action: async () => {
        const idToken = await getIdToken();
        if (!idToken) throw new Error('auth_required');
        const res = await fetch(apiUrl(`/api/sql/journal/${entry.id}`), {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!res.ok) throw new Error('delete_failed');
        showToast(
          'success',
          isAr ? 'تم حذف الإدخال.' : isEn ? 'Entry deleted.' : 'Entrée supprimée.'
        );
        await loadJournalEntries();
      },
    });
  };

  const executeConfirmAction = async () => {
    if (!confirmState) return;
    setConfirmProcessing(true);
    try {
      await confirmState.action();
      setConfirmState(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Erreur lors de l\'opération.');
      setConfirmState(null);
    } finally {
      setConfirmProcessing(false);
    }
  };

  return (
    <div className="space-y-6" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100">
            <Cloud size={13} />
            Firebase Cloud + Google Drive
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-900">{t.title}</h2>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{t.subtitle}</p>
        </div>

        {user ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 shrink-0">
            <div className="flex items-center gap-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Google User'}
                  className="w-10 h-10 rounded-full border border-slate-200 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-900 truncate max-w-[160px]">
                    {user.displayName || user.email}
                  </span>
                  <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-500 truncate max-w-[180px]">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut size={13} />
              {t.disconnect}
            </button>
          </div>
        ) : (
          <div className="shrink-0">
            <GoogleSignInButton
              onClick={handleLoginClick}
              loading={isLoggingIn}
              language={language}
            />
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-xs font-medium ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0" />
            ) : (
              <AlertCircle size={16} className="shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Unauthenticated State */}
      {!user ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-12 text-center space-y-5 shadow-sm">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <HardDrive size={30} />
          </div>
          <div className="max-w-lg mx-auto space-y-2">
            <h3 className="text-lg font-bold text-slate-900">{t.signInPromptTitle}</h3>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
              {t.signInPromptDesc}
            </p>
          </div>
          <div>
            <GoogleSignInButton
              onClick={handleLoginClick}
              loading={isLoggingIn}
              language={language}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Drive Token Re-Auth Banner when Firebase user persisted across reload without in-memory OAuth token */}
          {!accessToken && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-amber-900">{t.reconnectDriveTitle}</h4>
                <p className="text-xs text-amber-800">{t.reconnectDriveDesc}</p>
              </div>
              <div className="shrink-0">
                <GoogleSignInButton
                  onClick={handleLoginClick}
                  loading={isLoggingIn}
                  language={language}
                  labelOverride={
                    isAr
                      ? 'إعادة ربط Google Drive'
                      : isEn
                      ? 'Reconnect Google Drive'
                      : 'Activer Google Drive'
                  }
                />
              </div>
            </div>
          )}

          {/* Sub-navigation tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setActiveSubTab('notes')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeSubTab === 'notes'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <FileText size={14} />
              {t.tabNotes} ({notes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('journal')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeSubTab === 'journal'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart size={14} />
              {t.tabJournal}
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('drive')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeSubTab === 'drive'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <HardDrive size={14} />
              {t.tabDrive}
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('bookmarks')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeSubTab === 'bookmarks'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Bookmark size={14} />
              {t.tabBookmarks} ({bookmarks.length + driveExports.length})
            </button>
          </div>

          {/* 1b. Personal Wellness Journal */}
          {activeSubTab === 'journal' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveJournalEntry}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 h-fit"
              >
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Heart size={16} className="text-rose-500" />
                  {isAr
                    ? 'إضافة تدوينة متابعة شخصية'
                    : isEn
                    ? 'New Wellness Reflection'
                    : 'Nouvelle entrée de suivi'}
                </h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isAr ? 'العنوان' : isEn ? 'Title' : 'Titre'}
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={journalTitle}
                      onChange={(e) => setJournalTitle(e.target.value)}
                      placeholder={
                        isAr
                          ? 'مثال: حالتي اليوم أو تساؤلاتي'
                          : isEn
                          ? 'e.g., Weekly check-in or consultation thoughts'
                          : 'Ex. Bilan de la semaine ou questions à aborder'
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {isAr ? 'الموضوع' : isEn ? 'Category' : 'Catégorie'}
                      </label>
                      <select
                        value={journalCategory}
                        onChange={(e) =>
                          setJournalCategory(e.target.value as 'personal' | 'consultation' | 'wellbeing')
                        }
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="wellbeing">
                          {isAr ? 'الرفاه النفسي' : isEn ? 'Well-being' : 'Bien-être'}
                        </option>
                        <option value="personal">
                          {isAr ? 'شخصي' : isEn ? 'Personal' : 'Personnel'}
                        </option>
                        <option value="consultation">
                          {isAr ? 'تحضير استشارة' : isEn ? 'Consultation' : 'Consultation'}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {isAr ? 'المزاج (1-5)' : isEn ? 'Mood (1-5)' : 'Sérénité (1-5)'}
                      </label>
                      <select
                        value={journalMood}
                        onChange={(e) => setJournalMood(Number(e.target.value))}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value={5}>5 / 5</option>
                        <option value={4}>4 / 5</option>
                        <option value={3}>3 / 5</option>
                        <option value={2}>2 / 5</option>
                        <option value={1}>1 / 5</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isAr ? 'المحتوى' : isEn ? 'Reflection' : 'Contenu'}
                    </label>
                    <textarea
                      rows={5}
                      maxLength={10000}
                      value={journalContent}
                      onChange={(e) => setJournalContent(e.target.value)}
                      placeholder={
                        isAr
                          ? 'دوّن مشاعرك أو أسئلتك الخاصة...'
                          : isEn
                          ? 'Write your private thoughts or questions...'
                          : 'Notez vos ressentis, questions ou objectifs en toute confidentialité...'
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingJournal}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save size={14} />
                  {savingJournal
                    ? isAr
                      ? 'جاري الحفظ...'
                      : isEn
                      ? 'Saving...'
                      : 'Enregistrement...'
                    : isAr
                    ? 'حفظ في الدفتر'
                    : isEn
                    ? 'Save Entry'
                    : 'Enregistrer dans le journal'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {journalError && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-amber-800">
                    <span>{journalError}</span>
                    <button
                      type="button"
                      onClick={() => void loadJournalEntries()}
                      className="px-3 py-1.5 rounded-lg bg-white border border-amber-200 font-semibold hover:bg-amber-100 cursor-pointer shrink-0"
                    >
                      {isAr ? 'إعادة المحاولة' : isEn ? 'Retry' : 'Réessayer'}
                    </button>
                  </div>
                )}

                {journalLoading ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
                    {isAr
                      ? 'جاري تحميل دفتر المتابعة...'
                      : isEn
                      ? 'Loading your journal...'
                      : 'Chargement de votre journal...'}
                  </div>
                ) : journalEntries.length === 0 && !journalError ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
                    {isAr
                      ? 'لا توجد تدوينات بعد.'
                      : isEn
                      ? 'No journal entries yet.'
                      : 'Aucune entrée dans votre journal pour le moment.'}
                  </div>
                ) : (
                  journalEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-sm text-slate-900">{entry.title}</h4>
                            {entry.moodScore !== null && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
                                {entry.moodScore}/5
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {entry.category} • {new Date(entry.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => requestDeleteJournalEntry(entry)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-100">
                        {entry.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 1. Cloud Notes + Backup to Drive */}
          {activeSubTab === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Editor */}
              <form
                onSubmit={handleSaveNote}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Plus size={16} className="text-indigo-600" />
                    {editingNoteId
                      ? isAr
                        ? 'تعديل الملاحظة'
                        : isEn
                        ? 'Edit Cloud Note'
                        : 'Modifier la note'
                      : isAr
                      ? 'ملاحظة جديدة'
                      : isEn
                      ? 'New Cloud Note'
                      : 'Nouvelle note privée'}
                  </h3>
                  {editingNoteId && (
                    <button
                      type="button"
                      onClick={resetNoteEditor}
                      className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      {isAr ? 'إلغاء' : isEn ? 'Cancel' : 'Annuler'}
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isAr ? 'العنوان' : isEn ? 'Title' : 'Titre'}
                    </label>
                    <input
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.NOTE_TITLE_MAX}
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder={
                        isAr
                          ? 'مثال: ملخص الاستشارة أو أسئلة للطبيب'
                          : isEn
                          ? 'e.g., Consultation prep or clinical summary'
                          : 'Ex. Préparation consultation ou note clinique'
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isAr ? 'الفئة' : isEn ? 'Category' : 'Catégorie'}
                    </label>
                    <select
                      value={noteCategory}
                      onChange={(e) => setNoteCategory(e.target.value as NoteCategory)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="personal">
                        {isAr ? 'ملاحظة شخصية' : isEn ? 'Personal Reflection' : 'Note personnelle'}
                      </option>
                      <option value="consultation">
                        {isAr ? 'استشارة طبية' : isEn ? 'Consultation Note' : 'Aide à la consultation'}
                      </option>
                      <option value="summary">
                        {isAr ? 'ملخص مقال' : isEn ? 'Article Summary' : 'Synthèse clinique'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {isAr ? 'المحتوى' : isEn ? 'Content' : 'Contenu'} ({noteContent.length}/{BLUEPRINT_LIMITS.NOTE_CONTENT_MAX})
                    </label>
                    <textarea
                      rows={6}
                      maxLength={BLUEPRINT_LIMITS.NOTE_CONTENT_MAX}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder={
                        isAr
                          ? 'اكتب ملاحظاتك السرية هنا...'
                          : isEn
                          ? 'Write your private notes here...'
                          : 'Rédigez vos notes confidentielles ici...'
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSavingNote}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save size={14} />
                  {isSavingNote
                    ? isAr
                      ? 'جاري الحفظ...'
                      : isEn
                      ? 'Saving...'
                      : 'Enregistrement...'
                    : editingNoteId
                    ? isAr
                      ? 'تحديث الملاحظة'
                      : isEn
                      ? 'Save Changes'
                      : 'Enregistrer les modifications'
                    : isAr
                    ? 'حفظ في السحابة'
                    : isEn
                    ? 'Save to Cloud'
                    : 'Enregistrer dans Firestore'}
                </button>
              </form>

              {/* Notes List */}
              <div className="lg:col-span-7 space-y-3">
                {notes.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
                    {isAr
                      ? 'لا توجد ملاحظات محفوظة بعد.'
                      : isEn
                      ? 'No cloud notes yet. Create your first note on the left.'
                      : 'Aucune note enregistrée pour le moment. Créez votre première note à gauche.'}
                  </div>
                ) : (
                  notes.map((note) => (
                    <div
                      key={note.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-sm text-slate-900">{note.title}</h4>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                note.status === 'archived'
                                  ? 'bg-slate-100 text-slate-600'
                                  : note.status === 'synced'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-indigo-50 text-indigo-700'
                              }`}
                            >
                              {note.status === 'archived'
                                ? isAr
                                  ? 'مؤرشفة'
                                  : isEn
                                  ? 'Archived'
                                  : 'Archivée'
                                : note.status === 'synced'
                                ? 'Drive Synced'
                                : isAr
                                ? 'مسودة'
                                : isEn
                                ? 'Draft'
                                : 'Brouillon'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {note.category} • {note.language.toUpperCase()}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {note.status !== 'archived' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNoteId(note.id);
                                  setNoteTitle(note.title);
                                  setNoteContent(note.content);
                                  setNoteCategory(note.category);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 size={12} />
                                {isAr ? 'تعديل' : isEn ? 'Edit' : 'Éditer'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleBackupNoteToDrive(note)}
                                className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <Upload size={12} />
                                {note.driveFileId
                                  ? isAr
                                    ? 'تحديث Drive'
                                    : isEn
                                    ? 'Update Drive'
                                    : 'MàJ Drive'
                                  : isAr
                                  ? 'حفظ في Drive'
                                  : isEn
                                  ? 'Save to Drive'
                                  : 'Sauver sur Drive'}
                              </button>
                              <button
                                type="button"
                                onClick={() => requestArchiveNote(note)}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <Archive size={12} />
                                {isAr ? 'أرشفة' : isEn ? 'Archive' : 'Archiver'}
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => requestDeleteNote(note)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-100">
                        {note.content}
                      </p>

                      {note.driveWebViewLink && (
                        <a
                          href={note.driveWebViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 hover:underline"
                        >
                          <ExternalLink size={12} />
                          {isAr
                            ? 'فتح النسخة في Google Drive'
                            : isEn
                            ? 'Open backup in Google Drive'
                            : 'Ouvrir la copie dans Google Drive'}
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 2. Google Drive Explorer */}
          {activeSubTab === 'drive' && (
            <div className="space-y-4">
              {!accessToken ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
                  <p className="text-xs text-slate-600">{t.reconnectDriveDesc}</p>
                  <GoogleSignInButton
                    onClick={handleLoginClick}
                    loading={isLoggingIn}
                    language={language}
                  />
                </div>
              ) : (
                <>
                  {/* Drive Toolbar */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1">
                      <Search
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={driveSearch}
                        onChange={(e) => setDriveSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void loadDriveFiles();
                        }}
                        placeholder={
                          isAr
                            ? 'ابحث في ملفات Google Drive...'
                            : isEn
                            ? 'Search your Google Drive files...'
                            : 'Rechercher un fichier dans votre Google Drive...'
                        }
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void loadDriveFiles()}
                        disabled={driveLoading}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw size={13} className={driveLoading ? 'animate-spin' : ''} />
                        {isAr ? 'تحديث' : isEn ? 'Refresh' : 'Actualiser'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowUploadPanel(!showUploadPanel)}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload size={13} />
                        {isAr ? 'ملف جديد' : isEn ? 'New Drive File' : 'Créer sur Drive'}
                      </button>
                    </div>
                  </div>

                  {/* New Drive File Upload Panel */}
                  {showUploadPanel && (
                    <form
                      onSubmit={handleUploadNewDriveFile}
                      className="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">
                          {isAr
                            ? 'إنشاء وحفظ ملف جديد في Google Drive'
                            : isEn
                            ? 'Create & Upload File to Google Drive'
                            : 'Créer et déposer un nouveau document sur Google Drive'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setShowUploadPanel(false)}
                          className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={uploadFileName}
                        onChange={(e) => setUploadFileName(e.target.value)}
                        placeholder="ex: fiche-consultation-docsexprime.txt"
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <textarea
                        rows={4}
                        value={uploadFileContent}
                        onChange={(e) => setUploadFileContent(e.target.value)}
                        placeholder={
                          isAr
                            ? 'محتوى الملف النصي...'
                            : isEn
                            ? 'Text, Markdown, or JSON file content...'
                            : 'Contenu texte, Markdown ou JSON à enregistrer...'
                        }
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={uploadingDrive}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          <Upload size={13} />
                          {uploadingDrive
                            ? isAr
                              ? 'جاري الرفع...'
                              : isEn
                              ? 'Uploading...'
                              : 'Envoi en cours...'
                            : isAr
                            ? 'رفع إلى Drive'
                            : isEn
                            ? 'Upload to Drive'
                            : 'Enregistrer sur Drive'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Files List & Inspector */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                      {driveLoading ? (
                        <div className="p-8 text-center text-xs text-slate-500">
                          {isAr
                            ? 'جاري تحميل ملفات Google Drive...'
                            : isEn
                            ? 'Loading Google Drive files...'
                            : 'Chargement de vos fichiers Google Drive...'}
                        </div>
                      ) : driveFiles.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-500">
                          {isAr
                            ? 'لم يتم العثور على ملفات.'
                            : isEn
                            ? 'No files found in Google Drive.'
                            : 'Aucun fichier trouvé dans votre Google Drive.'}
                        </div>
                      ) : (
                        driveFiles.map((file) => (
                          <div
                            key={file.id}
                            className={`p-4 flex items-center justify-between gap-3 transition-colors ${
                              selectedDriveFile?.id === file.id ? 'bg-indigo-50/50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => void handleOpenDrivePreview(file)}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <FolderOpen size={18} className="text-indigo-600 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate">
                                  {file.name}
                                </p>
                                <p className="text-[10px] text-slate-400 truncate">
                                  {file.mimeType}
                                  {file.modifiedTime
                                    ? ` • ${new Date(file.modifiedTime).toLocaleDateString()}`
                                    : ''}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {file.webViewLink && (
                                <a
                                  href={file.webViewLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Ouvrir dans Google Drive"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                                >
                                  <ExternalLink size={14} />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => requestDeleteDriveFile(file)}
                                title="Supprimer de Google Drive"
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Preview / Edit Panel */}
                    <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 h-fit">
                      {!selectedDriveFile ? (
                        <div className="py-12 text-center text-xs text-slate-500">
                          {isAr
                            ? 'اختر ملفاً من القائمة لمعاينته أو تعديله.'
                            : isEn
                            ? 'Select a Google Drive file from the list to preview or edit it.'
                            : 'Sélectionnez un fichier Google Drive dans la liste pour l\'afficher ou le modifier.'}
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold text-slate-900 truncate">
                              {selectedDriveFile.name}
                            </h4>
                            {selectedDriveFile.webViewLink && (
                              <a
                                href={selectedDriveFile.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-semibold text-indigo-600 hover:underline flex items-center gap-1 shrink-0"
                              >
                                <ExternalLink size={12} />
                                Drive
                              </a>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {isAr ? 'اسم الملف' : isEn ? 'File Name' : 'Nom du fichier'}
                            </label>
                            <input
                              type="text"
                              value={driveFileDraftName}
                              onChange={(e) => setDriveFileDraftName(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {isAr ? 'المحتوى' : isEn ? 'Content' : 'Contenu'}
                            </label>
                            {loadingFilePreview ? (
                              <div className="py-10 text-center text-xs text-slate-400">
                                {isAr ? 'جاري التحميل...' : isEn ? 'Loading content...' : 'Lecture du fichier...'}
                              </div>
                            ) : (
                              <textarea
                                rows={9}
                                value={driveFileDraftContent}
                                onChange={(e) => setDriveFileDraftContent(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => requestDeleteDriveFile(selectedDriveFile)}
                              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 size={13} />
                              {isAr ? 'حذف' : isEn ? 'Delete' : 'Supprimer'}
                            </button>
                            <button
                              type="button"
                              onClick={() => requestUpdateDriveFile(selectedDriveFile)}
                              disabled={loadingFilePreview}
                              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                              <Save size={13} />
                              {isAr
                                ? 'حفظ التغييرات على Drive'
                                : isEn
                                ? 'Save Changes to Drive'
                                : 'Enregistrer sur Drive'}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 3. Bookmarks & Export History */}
          {activeSubTab === 'bookmarks' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Saved Bookmarks */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Bookmark size={16} className="text-indigo-600" />
                  {isAr
                    ? 'المقالات المحفوظة'
                    : isEn
                    ? 'Synced Article Bookmarks'
                    : 'Articles favoris synchronisés'}
                </h3>
                {bookmarks.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">
                    {isAr
                      ? 'لا توجد مقالات مفضلة بعد. اضغط على أيقونة الحفظ داخل أي مقال.'
                      : isEn
                      ? 'No bookmarked articles yet. Save any clinical article while reading.'
                      : 'Aucun article en favori pour le moment. Utilisez le bouton Favori dans un article.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {bookmarks.map((bm) => (
                      <button
                        key={bm.id}
                        type="button"
                        onClick={() => onOpenArticle(bm.articleId)}
                        className="w-full text-left p-3.5 rounded-xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {bm.articleTitle}
                          </p>
                          <p className="text-[10px] text-slate-400 uppercase mt-0.5">
                            {bm.rubricId}
                          </p>
                        </div>
                        <ExternalLink size={14} className="text-indigo-600 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Drive Export Audit Log */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <HardDrive size={16} className="text-emerald-600" />
                  {isAr
                    ? 'سجل النسخ الاحتياطي في Google Drive'
                    : isEn
                    ? 'Google Drive Backup History'
                    : 'Historique des sauvegardes Drive'}
                </h3>
                {driveExports.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">
                    {isAr
                      ? 'لا توجد عمليات تصدير مسجلة حتى الآن.'
                      : isEn
                      ? 'No Drive exports recorded yet.'
                      : 'Aucune sauvegarde Google Drive enregistrée pour le moment.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {driveExports.map((rec) => (
                      <div
                        key={rec.id}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {rec.fileName}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {rec.sourceType} • {rec.mimeType}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {rec.webViewLink && (
                            <a
                              href={rec.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50"
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => requestDeleteExportRecord(rec)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mandatory Custom Confirmation Modal */}
      <ConfirmActionModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirmer'}
        variant={confirmState?.variant || 'danger'}
        isProcessing={confirmProcessing}
        language={language}
        onConfirm={() => void executeConfirmAction()}
        onCancel={() => {
          if (!confirmProcessing) setConfirmState(null);
        }}
      />
    </div>
  );
}
