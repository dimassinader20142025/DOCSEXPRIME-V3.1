import React, { Suspense, lazy, useState, useEffect, useMemo } from 'react';
import { 
  Heart, 
  HelpCircle, 
  BookOpen, 
  MessageSquare, 
  Sparkles, 
  LogOut, 
  Globe, 
  User, 
  CheckSquare, 
  Search,
  Menu,
  X,
  PhoneCall,
  UserCheck,
  ChevronRight,
  ShieldAlert,
  Lock,
  Unlock,
  ExternalLink,
  MapPin,
  Eye,
  EyeOff,
  GitBranch,
  Cloud,
  HardDrive
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { translations } from './data/translations';
import { Article, DirectoryStructureType, Language } from './types';
import ArticlesSection from './components/ArticlesSection';
import AmelChat from './components/AmelChat';
import ForumQA from './components/ForumQA';
import QuizSection from './components/QuizSection';
import DecisionTreesSection from './components/DecisionTreesSection';
import PWAInstallButton from './components/PWAInstallButton';
import OfflineIndicator from './components/OfflineIndicator';
import { articles } from './data/articles';
import { quizzes } from './data/quizzes';
import { decisionTrees } from './data/decisionTrees';
import { supportStructures } from './data/directory';
import { apiFetch, fetchJsonWithRetry } from './utils/api';
import { uploadDriveFile } from './services/driveService';
import type {
  BookmarkRecord,
  ClinicalNoteRecord,
  DriveExportLogRecord,
} from './services/workspaceFirestoreService';

// Firebase/Firestore, les graphiques et les espaces de travail sont chargés
// uniquement à l'usage, hors du bundle initial.
const ResourceMap = lazy(() => import('./components/ResourceMap'));
const ClinicianDashboard = lazy(() => import('./components/ClinicianDashboard'));
const GoogleDriveWorkspace = lazy(() => import('./components/GoogleDriveWorkspace'));

function SectionFallback() {
  return (
    <div className="flex items-center justify-center py-16" role="status" aria-live="polite">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-teal-600" />
      <span className="sr-only">Chargement…</span>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>('fr');
  const [userRole, setUserRole] = useState<'youth' | 'pro'>('youth');
  const [activeTab, setActiveTab] = useState<'home' | 'articles' | 'decisions' | 'chat' | 'qa' | 'quizzes' | 'map' | 'cloud'>('home');
  const [directoryFilterType, setDirectoryFilterType] = useState<DirectoryStructureType | 'all'>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Clinician Authentication & Security State (token kept in memory only)
  const [clinicianToken, setClinicianToken] = useState<string | null>(null);
  const isClinicianAuth = Boolean(clinicianToken);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authStatusLoading, setAuthStatusLoading] = useState(false);
  const [needsClinicianSetup, setNeedsClinicianSetup] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  // Global search and dynamic data states (cached locally for offline access)
  const [searchQuery, setSearchQuery] = useState('');
  const [qaQuestions, setQaQuestions] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('docsexprime_cache_questions');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // ignore storage errors
      }
    }
    return [];
  });
  const [allArticles, setAllArticles] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('docsexprime_cache_articles');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length >= articles.length) return parsed;
        }
      } catch {
        // ignore storage errors
      }
    }
    return articles;
  });
  const [initialArticleId, setInitialArticleId] = useState<string | null>(null);
  const [initialQuizId, setInitialQuizId] = useState<string | null>(null);
  const [initialQuestionId, setInitialQuestionId] = useState<string | null>(null);

  // Firebase Auth + Firestore Cloud Workspace + Google Drive state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(null);
  const [cloudBookmarks, setCloudBookmarks] = useState<BookmarkRecord[]>([]);
  const [cloudNotes, setCloudNotes] = useState<ClinicalNoteRecord[]>([]);
  const [cloudDriveExports, setCloudDriveExports] = useState<DriveExportLogRecord[]>([]);
  const [savingQaToDrive, setSavingQaToDrive] = useState(false);
  const [qaDriveMessage, setQaDriveMessage] = useState('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [legalModal, setLegalModal] = useState<'legal' | 'privacy' | null>(null);

  // Listen for Google Maps Platform quota exceeded events at top level
  useEffect(() => {
    const handleQuotaExceeded = () => {
      setMapsQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Verify Firestore connection on startup and subscribe to Firebase Auth state
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
      const { initAuth, testConnection } = await import('./firebase');
      if (cancelled) return;

      void testConnection();
      const stop = initAuth(
        (user, token) => {
          setFirebaseUser(user);
          setDriveAccessToken(token);
        },
        () => {
          setFirebaseUser(null);
          setDriveAccessToken(null);
          setCloudBookmarks([]);
          setCloudNotes([]);
          setCloudDriveExports([]);
        }
      );

      if (cancelled) stop();
      else unsubscribe = stop;
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  // Ensure user workspace root/private profile exist and attach Firestore listeners when signed in
  useEffect(() => {
    const user = firebaseUser;
    if (!user) return;
    let active = true;
    const unsubscribers: Array<() => void> = [];

    void (async () => {
      const {
        ensureUserWorkspace,
        subscribeBookmarks,
        subscribeDriveExports,
        subscribeNotes,
        toValidFirestoreId,
      } = await import('./services/workspaceFirestoreService');
      if (!active) return;

      const uid = toValidFirestoreId(user.uid, 'user');
      try {
        await ensureUserWorkspace(user, language);
        if (!active) return;
        unsubscribers.push(
          subscribeBookmarks(uid, setCloudBookmarks),
          subscribeNotes(uid, setCloudNotes),
          subscribeDriveExports(uid, setCloudDriveExports)
        );
      } catch (err) {
        console.error('Workspace initialization failed:', err);
      }
    })();

    return () => {
      active = false;
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [firebaseUser, language]);

  const bookmarkedArticleIds = useMemo(
    () => new Set(cloudBookmarks.map((b) => b.articleId)),
    [cloudBookmarks]
  );

  // Fetch all questions for real-time global search index
  useEffect(() => {
    let isMounted = true;
    const fetchAllQuestions = async () => {
      try {
        const data = await fetchJsonWithRetry<any[]>('/api/questions', undefined, 4, 800);
        if (isMounted && Array.isArray(data)) {
          setQaQuestions(data);
          try {
            localStorage.setItem('docsexprime_cache_questions', JSON.stringify(data));
          } catch {
            // ignore quota errors
          }
        }
      } catch (err) {
        console.warn("Questions sync waiting for backend:", err);
      }
    };
    fetchAllQuestions();
    const interval = setInterval(fetchAllQuestions, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Fetch dynamic articles from SQLite to include newly published clinician articles
  useEffect(() => {
    let isMounted = true;
    const fetchAllArticles = async () => {
      try {
        const data = await fetchJsonWithRetry<any[]>('/api/articles', undefined, 4, 800);
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setAllArticles(data);
          try {
            localStorage.setItem('docsexprime_cache_articles', JSON.stringify(data));
          } catch {
            // ignore quota errors
          }
        }
      } catch (err) {
        console.warn("Articles sync waiting for backend:", err);
      }
    };
    fetchAllArticles();
    const interval = setInterval(fetchAllArticles, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Keyboard shortcut Ctrl+K to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) {
          searchInput.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Compute matched resources across the platform using dynamic allArticles
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const query = searchQuery.toLowerCase().trim();

    const matchedArticles = allArticles.filter((article) => {
      const title = (article.title[language] || '').toLowerCase();
      const summary = (article.summary[language] || '').toLowerCase();
      const content = (article.content[language] || '').toLowerCase();
      return title.includes(query) || summary.includes(query) || content.includes(query);
    });

    const matchedQuizzes = quizzes.filter((quiz) => {
      const statement = (quiz.statement[language] || '').toLowerCase();
      const explanation = (quiz.explanation[language] || '').toLowerCase();
      return statement.includes(query) || explanation.includes(query);
    });

    const matchedQA = qaQuestions.filter((qa) => {
      const question = (qa.question || '').toLowerCase();
      const answer = (qa.answer || '').toLowerCase();
      return question.includes(query) || answer.includes(query);
    });

    const matchedDecisions = decisionTrees.filter((tree) => {
      const title = (tree.title[language] || '').toLowerCase();
      const subtitle = (tree.subtitle[language] || '').toLowerCase();
      return title.includes(query) || subtitle.includes(query);
    });

    const matchedStructures = supportStructures.filter((st) => {
      const name = (st.name[language] || '').toLowerCase();
      const gov = (st.governorate[language] || '').toLowerCase();
      const srv = st.services[language].join(' ').toLowerCase();
      return name.includes(query) || gov.includes(query) || srv.includes(query);
    });

    return {
      articles: matchedArticles,
      quizzes: matchedQuizzes,
      qa: matchedQA,
      decisions: matchedDecisions,
      structures: matchedStructures,
      totalCount:
        matchedArticles.length +
        matchedQuizzes.length +
        matchedQA.length +
        matchedDecisions.length +
        matchedStructures.length
    };
  }, [searchQuery, language, qaQuestions, allArticles]);

  const handleSelectArticle = (id: string) => {
    setInitialArticleId(id);
    setActiveTab('articles');
    setSearchQuery('');
  };

  const handleSelectQuiz = (id: string) => {
    setInitialQuizId(id);
    setActiveTab('quizzes');
    setSearchQuery('');
  };

  const handleSelectQA = (id: string) => {
    setInitialQuestionId(id);
    setActiveTab('qa');
    setSearchQuery('');
  };

  const t = translations[language];

  // Helper for bottom nav or general tab switching
  const handleTabChange = (tab: 'home' | 'articles' | 'decisions' | 'chat' | 'qa' | 'quizzes' | 'map' | 'cloud') => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleCloudSignIn = async () => {
    const { googleSignIn } = await import('./firebase');
    const result = await googleSignIn();
    if (result) {
      setFirebaseUser(result.user);
      setDriveAccessToken(result.accessToken);
    }
  };

  const handleCloudSignOut = async () => {
    const { logout } = await import('./firebase');
    await logout();
    setFirebaseUser(null);
    setDriveAccessToken(null);
    setCloudBookmarks([]);
    setCloudNotes([]);
    setCloudDriveExports([]);
  };

  const handleTokenInvalidated = async () => {
    const { clearAccessToken } = await import('./firebase');
    clearAccessToken();
    setDriveAccessToken(null);
  };

  const handleToggleBookmark = async (article: Article) => {
    if (!firebaseUser) {
      setActiveTab('cloud');
      return;
    }
    const { toggleArticleBookmark, toValidFirestoreId } = await import(
      './services/workspaceFirestoreService'
    );
    const uid = toValidFirestoreId(firebaseUser.uid, 'user');
    const isBookmarked = bookmarkedArticleIds.has(toValidFirestoreId(article.id, 'article'));
    await toggleArticleBookmark(uid, article, language, isBookmarked);
  };

  const handleOpenDirectory = (type?: DirectoryStructureType) => {
    setDirectoryFilterType(type || 'all');
    setActiveTab('map');
    setMobileMenuOpen(false);
    setSearchQuery('');
  };

  // Bouton d'urgence : redirection discrète immédiate
  const handleQuickExit = () => {
    window.location.replace('https://fr.wikipedia.org/wiki/Tunisie');
  };

  const openClinicianAuthModal = async (initialError = '') => {
    setPasscodeInput('');
    setConfirmPasscodeInput('');
    setShowPassword(false);
    setAuthError(initialError);
    setShowAuthModal(true);
    setAuthStatusLoading(true);

    try {
      const statusData = await fetchJsonWithRetry<{ configured: boolean }>('/api/auth/clinician/status', undefined, 3, 500);
      setNeedsClinicianSetup(!statusData.configured);
    } catch {
      setNeedsClinicianSetup(false);
    } finally {
      setAuthStatusLoading(false);
    }
  };

  const handleSelectProRole = () => {
    if (clinicianToken) {
      setUserRole('pro');
    } else {
      void openClinicianAuthModal();
    }
  };

  const handleClinicianUnauthorized = () => {
    setClinicianToken(null);
    setUserRole('youth');
    setActiveTab('home');
    const expiredMsg =
      language === 'fr'
        ? 'Votre session praticien a expiré. Veuillez vous reconnecter.'
        : language === 'ar'
        ? 'انتهت صلاحية جلسة الممارس. يرجى إعادة تسجيل الدخول.'
        : 'Your clinician session has expired. Please sign in again.';
    void openClinicianAuthModal(expiredMsg);
  };

  const handleClinicianLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const trimmedPasscode = passcodeInput.trim();
    if (!trimmedPasscode) {
      setAuthError(
        language === 'fr'
          ? 'Veuillez saisir un code d\'accès.'
          : language === 'ar'
          ? 'يرجى إدخال رمز الدخول.'
          : 'Please enter an access code.'
      );
      return;
    }

    if (needsClinicianSetup) {
      if (trimmedPasscode.length < 8) {
        setAuthError(
          language === 'fr'
            ? 'Le code doit contenir au moins 8 caractères.'
            : language === 'ar'
            ? 'يجب أن يتكون الرمز من 8 أحرف على الأقل.'
            : 'Access code must be at least 8 characters long.'
        );
        return;
      }
      if (trimmedPasscode !== confirmPasscodeInput.trim()) {
        setAuthError(
          language === 'fr'
            ? 'Les deux codes ne correspondent pas.'
            : language === 'ar'
            ? 'الرمزان غير متطابقين.'
            : 'The two codes do not match.'
        );
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsClinicianSetup ? '/api/auth/clinician/setup' : '/api/auth/clinician';
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmedPasscode }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && typeof data.token === 'string') {
        setClinicianToken(data.token);
        setShowAuthModal(false);
        setUserRole('pro');
        setPasscodeInput('');
        setConfirmPasscodeInput('');
        setNeedsClinicianSetup(false);
        return;
      }

      if (res.status === 409) {
        if (data?.needsSetup) {
          setNeedsClinicianSetup(true);
        } else if (needsClinicianSetup) {
          setNeedsClinicianSetup(false);
        }
      }

      setAuthError(
        data.error ||
          (language === 'fr'
            ? 'Code d\'accès incorrect.'
            : language === 'ar'
            ? 'رمز غير صحيح.'
            : 'Invalid access code.')
      );
    } catch {
      setAuthError(
        language === 'fr'
          ? 'Erreur de connexion au service d\'authentification.'
          : language === 'ar'
          ? 'خطأ في خدمة المصادقة.'
          : 'Authentication service connection error.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleClinicianLogout = async () => {
    const tokenToRevoke = clinicianToken;
    setClinicianToken(null);
    setUserRole('youth');
    setActiveTab('home');
    setExportError('');

    if (tokenToRevoke) {
      try {
        await apiFetch('/api/auth/clinician/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${tokenToRevoke}`,
          },
        });
      } catch {
        // Ignore network errors during logout cleanup
      }
    }
  };

  const handleExportQA = async () => {
    if (!clinicianToken) {
      handleClinicianUnauthorized();
      return;
    }

    setExportError('');
    setIsExporting(true);
    try {
      const res = await apiFetch('/api/export/qa', {
        headers: {
          'Authorization': `Bearer ${clinicianToken}`,
        },
      });

      if (res.status === 401) {
        handleClinicianUnauthorized();
        return;
      }

      if (!res.ok) {
        throw new Error('Export failed');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'docsexprime_qa_export.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setExportError(
        language === 'fr'
          ? 'Impossible d\'exporter les données cliniques.'
          : language === 'ar'
          ? 'تعذر تصدير البيانات السريرية.'
          : 'Unable to export clinical data.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportQAToDrive = async () => {
    if (!clinicianToken) {
      handleClinicianUnauthorized();
      return;
    }

    setExportError('');
    setQaDriveMessage('');
    setSavingQaToDrive(true);
    try {
      let token = driveAccessToken;
      let activeUser = firebaseUser;
      if (!token || !activeUser) {
        const { googleSignIn } = await import('./firebase');
        const authRes = await googleSignIn();
        if (!authRes) throw new Error('Google sign-in cancelled');
        token = authRes.accessToken;
        activeUser = authRes.user;
        setFirebaseUser(activeUser);
        setDriveAccessToken(token);
      }

      const res = await apiFetch('/api/export/qa', {
        headers: {
          'Authorization': `Bearer ${clinicianToken}`,
        },
      });

      if (res.status === 401) {
        handleClinicianUnauthorized();
        return;
      }
      if (!res.ok) {
        throw new Error('Export failed');
      }

      const jsonText = await res.text();
      const stamp = new Date().toISOString().slice(0, 10);
      const fileName = `docsexprime_qa_export_${stamp}.json`;
      const uploaded = await uploadDriveFile(token, {
        name: fileName,
        content: jsonText,
        mimeType: 'application/json',
      });

      const { ensureUserWorkspace, recordDriveExport, toValidFirestoreId } = await import(
        './services/workspaceFirestoreService'
      );
      const uid = toValidFirestoreId(activeUser.uid, 'user');
      await ensureUserWorkspace(activeUser, language);
      await recordDriveExport(uid, {
        driveFileId: uploaded.id,
        fileName: uploaded.name || fileName,
        mimeType: uploaded.mimeType || 'application/json',
        sourceType: 'qa_export',
        webViewLink: uploaded.webViewLink,
      });

      setQaDriveMessage(
        language === 'ar'
          ? `تم حفظ النسخة الاحتياطية في Google Drive (${uploaded.name})`
          : language === 'en'
          ? `Clinical export saved to Google Drive (${uploaded.name})`
          : `Export clinique sauvegardé sur Google Drive (${uploaded.name})`
      );
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : language === 'fr'
          ? 'Impossible de sauvegarder sur Google Drive.'
          : language === 'ar'
          ? 'تعذر الحفظ على Google Drive.'
          : 'Unable to save to Google Drive.'
      );
    } finally {
      setSavingQaToDrive(false);
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans flex flex-col justify-between selection:bg-indigo-500/20 selection:text-indigo-900 pb-16 md:pb-0">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* National Emergency Hotline Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 text-white text-[11px] py-1 px-4 text-center border-b border-indigo-900/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 mx-auto">
          <PhoneCall size={12} className="text-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">
            {language === 'ar' 
              ? 'طوارئ وطنية مجانية: 1899 (استماع وحماية 24/24) | ديوان الأسرة (ONFP) في 24 ولاية'
              : language === 'en'
              ? 'Free National Helpline: 1899 (Violence & Support 24/7) | ONFP Centers in all 24 governorates'
              : 'Ligne Verte Nationale Gratuite : 1899 (Écoute & violences 24h/24) | Centres ONFP dans les 24 gouvernorats'}
          </span>
        </div>
        <span className="text-[10px] text-indigo-400 font-bold hidden lg:block bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/40">
          v4.0 Mobile
        </span>
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#0F172A] text-white border-b border-slate-800/80 px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-950/40">
              D
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold tracking-tight text-white text-base md:text-lg">
                  DocSexprime
                </span>
                <span className="text-[10px] bg-indigo-950 text-indigo-400 font-bold px-2 py-0.5 rounded-full border border-indigo-900/30">
                  v4.0 🇹🇳
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                {language === 'ar'
                  ? 'مبادرة تعليمية مستقلة في علم الجنس'
                  : language === 'en'
                  ? 'Independent Educational Project'
                  : 'Initiative Éducative Indépendante'}
              </p>
            </div>
          </div>

          {/* Right Controls: Desktop Nav & Lang Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">
            <PWAInstallButton language={language} />

            {/* Quick Exit Confidentiality Button */}
            <button
              onClick={handleQuickExit}
              title={t.quickExit}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-600/90 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldAlert size={14} />
              <span className="hidden sm:inline">{t.quickExit}</span>
            </button>

            {/* Language Switcher */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setLanguage('fr')}
                className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                  language === 'fr' ? 'bg-slate-850 text-slate-200 shadow-sm' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                FR
              </button>
              <button
                onClick={() => setLanguage('ar')}
                className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                  language === 'ar' ? 'bg-slate-850 text-slate-200 shadow-sm' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                عربي
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                  language === 'en' ? 'bg-slate-850 text-slate-200 shadow-sm' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                EN
              </button>
            </div>

            {/* Role Switcher */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
              <button
                onClick={() => {
                  setUserRole('youth');
                  setActiveTab('home');
                }}
                className={`px-2.5 sm:px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                  userRole === 'youth'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <User size={13} />
                <span className="hidden md:inline">{t.roleYouth}</span>
              </button>
              <button
                onClick={handleSelectProRole}
                className={`px-2.5 sm:px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                  userRole === 'pro'
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isClinicianAuth ? <Unlock size={13} /> : <Lock size={13} />}
                <span className="hidden md:inline">{t.rolePro}</span>
              </button>
            </div>

            {/* Mobile Menu Icon */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-slate-200 bg-slate-800 rounded-xl md:hidden transition-colors"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator language={language} />

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[65px] bg-[#0F172A] z-30 p-6 flex flex-col gap-6 border-b border-slate-800 md:hidden animate-fade-in text-white">
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3">
              Navigation
            </h4>
            <button
              onClick={() => handleTabChange('home')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'home' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.home}
            </button>
            <button
              onClick={() => handleTabChange('articles')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'articles' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.articlesTitle}
            </button>
            <button
              onClick={() => handleTabChange('decisions')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'decisions' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.decisions}
            </button>
            <button
              onClick={() => handleTabChange('chat')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'chat' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.chat}
            </button>
            <button
              onClick={() => handleTabChange('qa')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'qa' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.anonymousQA}
            </button>
            <button
              onClick={() => handleTabChange('quizzes')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'quizzes' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.quizzes}
            </button>
            <button
              onClick={() => handleTabChange('map')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'map' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.map}
            </button>
            <button
              onClick={() => handleTabChange('cloud')}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                activeTab === 'cloud' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.cloudDrive}
            </button>
          </div>
        </div>
      )}

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        
        {/* Real-time Global Search Bar Section */}
        {userRole === 'youth' && (
          <div className="relative max-w-2xl mx-auto mb-8 z-20">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Search size={18} />
              </div>
              <input
                id="global-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'fr' 
                    ? "Rechercher un article, un quiz ou une question..." 
                    : language === 'ar' 
                      ? "ابحث عن مقال، اختبار، أو سؤال وجواب..." 
                      : "Search for an article, quiz, or Q&A topic..."
                }
                className="w-full bg-white border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 focus:outline-none text-slate-800 rounded-2xl pl-11 pr-12 py-3.5 text-sm transition-all shadow-md font-medium"
              />
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X size={18} />
                </button>
              ) : (
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-350 pointer-events-none text-[10px] font-bold">
                  CTRL + K
                </div>
              )}
            </div>

            {/* Real-time Search Results Panel */}
            {searchResults && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-[480px] overflow-y-auto overflow-x-hidden p-4 space-y-4 animate-scale-up">
                
                {/* Search Header Info */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <span>
                    {language === 'fr' ? 'Résultats de recherche' : language === 'ar' ? 'نتائج البحث' : 'Search Results'}
                  </span>
                  <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-extrabold text-[10px]">
                    {searchResults.totalCount} {language === 'fr' ? 'trouvés' : language === 'ar' ? 'تم العثور عليها' : 'found'}
                  </span>
                </div>

                {searchResults.totalCount === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-sm">
                    {language === 'fr' 
                      ? "Aucun résultat trouvé pour votre recherche. Essayez d'autres mots-clés !" 
                      : language === 'ar' 
                        ? "لم نجد أي نتائج لبحثك. جرب كلمات مفاتيح أخرى!" 
                        : "No results found. Try using different keywords!"}
                  </div>
                ) : (
                  <div className="space-y-4 text-left">
                    {/* Articles Category */}
                    {searchResults.articles.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest block bg-indigo-50/50 px-2.5 py-1 rounded-md w-fit">
                          {translations[language].articlesTitle} (📚)
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {searchResults.articles.map(art => (
                            <button
                              key={art.id}
                              onClick={() => handleSelectArticle(art.id)}
                              className="w-full text-left p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all flex items-center justify-between gap-3 group"
                            >
                              <div className="min-w-0 flex-1">
                                <h5 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">
                                  {art.title[language]}
                                </h5>
                                <p className="text-[11px] text-slate-500 mt-0.5 truncate leading-relaxed">
                                  {art.summary[language]}
                                </p>
                              </div>
                              <ChevronRight size={14} className="text-slate-450 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quizzes Category */}
                    {searchResults.quizzes.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-widest block bg-emerald-50/50 px-2.5 py-1 rounded-md w-fit">
                          {translations[language].quizTitle} (🧠)
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {searchResults.quizzes.map(quiz => (
                            <button
                              key={quiz.id}
                              onClick={() => handleSelectQuiz(quiz.id)}
                              className="w-full text-left p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all flex items-center justify-between gap-3 group"
                            >
                              <div className="min-w-0 flex-1">
                                <h5 className="text-xs font-bold text-slate-800 group-hover:text-emerald-600 transition-colors line-clamp-1">
                                  "{quiz.statement[language]}"
                                </h5>
                                <p className="text-[11px] text-slate-500 mt-0.5 truncate leading-relaxed">
                                  {quiz.explanation[language]}
                                </p>
                              </div>
                              <ChevronRight size={14} className="text-slate-450 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Q&A Topics Category */}
                    {searchResults.qa.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-widest block bg-amber-50/50 px-2.5 py-1 rounded-md w-fit">
                          {translations[language].anonymousQA} (💬)
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {searchResults.qa.map(qaItem => (
                            <button
                              key={qaItem.id}
                              onClick={() => handleSelectQA(qaItem.id)}
                              className="w-full text-left p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all flex items-center justify-between gap-3 group"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                    {qaItem.answer ? (language === 'fr' ? 'Répondu' : 'تمت الإجابة') : (language === 'fr' ? 'En attente' : 'في الانتظار')}
                                  </span>
                                  {qaItem.authorAge && (
                                    <span className="text-[9px] text-slate-400 font-medium">
                                      Anonyme, {qaItem.authorAge} ans
                                    </span>
                                  )}
                                </div>
                                <h5 className="text-xs font-bold text-slate-800 group-hover:text-amber-600 transition-colors truncate">
                                  {qaItem.question}
                                </h5>
                                {qaItem.answer && (
                                  <p className="text-[11px] text-slate-500 mt-0.5 truncate leading-relaxed italic">
                                    {qaItem.answer}
                                  </p>
                                )}
                              </div>
                              <ChevronRight size={14} className="text-slate-450 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Decision Trees & Directory in Global Search */}
                    {searchResults.decisions.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-widest block bg-indigo-50/50 px-2.5 py-1 rounded-md w-fit">
                          {translations[language].decisions}
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {searchResults.decisions.map(tree => (
                            <button
                              key={tree.id}
                              onClick={() => handleTabChange('decisions')}
                              className="w-full text-left p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all flex items-center justify-between gap-3 group"
                            >
                              <div className="min-w-0 flex-1">
                                <h5 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">
                                  {tree.title[language]}
                                </h5>
                                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                  {tree.subtitle[language]}
                                </p>
                              </div>
                              <ChevronRight size={14} className="text-slate-400" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.structures.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold text-teal-700 uppercase tracking-widest block bg-teal-50/50 px-2.5 py-1 rounded-md w-fit">
                          {translations[language].map}
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {searchResults.structures.slice(0, 4).map(st => (
                            <button
                              key={st.id}
                              onClick={() => handleOpenDirectory(st.type)}
                              className="w-full text-left p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all flex items-center justify-between gap-3 group"
                            >
                              <div className="min-w-0 flex-1">
                                <h5 className="text-xs font-bold text-slate-800 group-hover:text-teal-700 transition-colors truncate">
                                  {st.name[language]} ({st.governorate[language]})
                                </h5>
                                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                  {st.address[language]}
                                </p>
                              </div>
                              <ChevronRight size={14} className="text-slate-400" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Intro Hero Section (Visible only on Home for Youth) */}
        {userRole === 'youth' && activeTab === 'home' && (
          <div className="space-y-8 mb-12">
            <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-8 md:p-12 shadow-sm">
              {/* Subtle indigo gradient blob */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none"></div>
              
              <div className="relative max-w-2xl space-y-4">
                <span className="text-[11px] font-bold uppercase tracking-widest bg-indigo-50 text-indigo-700 px-3.5 py-1 rounded-full border border-indigo-100">
                  {language === 'ar'
                    ? 'مبادرة تعليمية مستقلة • علم الجنس العيادي 🎓'
                    : language === 'en'
                    ? 'Independent Educational Initiative • Clinical Sexology 🎓'
                    : 'Initiative Éducative Indépendante • Sexologie Clinique 🎓'}
                </span>
                <h1 className="text-3xl md:text-5xl font-display font-black tracking-tight text-slate-900 leading-tight">
                  {t.title}
                </h1>
                <p className="text-base text-slate-600 leading-relaxed font-medium">
                  {t.headerDesc}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => handleTabChange('chat')}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-indigo-200 cursor-pointer"
                  >
                    <Sparkles size={14} />
                    {t.chat}
                  </button>
                  <button
                    onClick={() => handleTabChange('decisions')}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                  >
                    <GitBranch size={14} />
                    {t.decisions}
                  </button>
                  <button
                    onClick={() => handleTabChange('qa')}
                    className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors border border-slate-200 shadow-sm cursor-pointer"
                  >
                    <HelpCircle size={14} />
                    {t.anonymousQA}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick stats and help banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Globe size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800">3 Langues</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Français, Derja et Anglais</p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                  <User size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800">100% Anonyme</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Pas d'inscription requise</p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                  <PhoneCall size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800">Aide & Soutien : 1899</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Numéro vert national Tunisie</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Tabs (Desktop only) */}
        {userRole === 'youth' && (
          <div className="hidden md:flex items-center gap-1 border-b border-slate-200 mb-8 pb-px overflow-x-auto no-scrollbar">
            <button
              onClick={() => handleTabChange('home')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'home'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.home}
            </button>
            <button
              onClick={() => handleTabChange('articles')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'articles'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.articlesTitle}
            </button>
            <button
              onClick={() => handleTabChange('decisions')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'decisions'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.decisions}
            </button>
            <button
              onClick={() => handleTabChange('chat')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'chat'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.chat}
            </button>
            <button
              onClick={() => handleTabChange('qa')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'qa'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.anonymousQA}
            </button>
            <button
              onClick={() => handleTabChange('quizzes')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'quizzes'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.quizzes}
            </button>
            <button
              onClick={() => handleTabChange('map')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'map'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.map}
            </button>
            <button
              onClick={() => handleTabChange('cloud')}
              className={`px-4 py-3 text-xs font-bold border-b-2 tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'cloud'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Cloud size={13} />
              {t.cloudDrive}
            </button>
          </div>
        )}

        {/* Dynamic Youth Content tabs */}
        {userRole === 'youth' && (
          <div>
            {activeTab === 'home' && (
              <div className="space-y-12">
                <ArticlesSection 
                  language={language} 
                  initialArticleId={initialArticleId}
                  onClearInitialArticle={() => setInitialArticleId(null)}
                  bookmarkedArticleIds={bookmarkedArticleIds}
                  onToggleBookmark={handleToggleBookmark}
                />
              </div>
            )}
            {activeTab === 'articles' && (
              <ArticlesSection 
                language={language} 
                initialArticleId={initialArticleId}
                onClearInitialArticle={() => setInitialArticleId(null)}
                bookmarkedArticleIds={bookmarkedArticleIds}
                onToggleBookmark={handleToggleBookmark}
              />
            )}
            {activeTab === 'decisions' && (
              <DecisionTreesSection
                language={language}
                onOpenDirectory={handleOpenDirectory}
                onOpenAmelChat={() => handleTabChange('chat')}
              />
            )}
            {activeTab === 'chat' && (
              <AmelChat
                language={language}
                onOpenDirectory={handleOpenDirectory}
              />
            )}
            {activeTab === 'qa' && (
              <ForumQA 
                language={language} 
                initialQuestionId={initialQuestionId}
                onClearInitialQuestion={() => setInitialQuestionId(null)}
                onOpenDirectory={handleOpenDirectory}
              />
            )}
            {activeTab === 'quizzes' && (
              <QuizSection 
                language={language} 
                initialQuizId={initialQuizId}
                onClearInitialQuiz={() => setInitialQuizId(null)}
              />
            )}
            {activeTab === 'map' && (
              <Suspense fallback={<SectionFallback />}>
                <ResourceMap
                  language={language}
                  initialFilterType={directoryFilterType}
                />
              </Suspense>
            )}
            {activeTab === 'cloud' && (
              <Suspense fallback={<SectionFallback />}>
                <GoogleDriveWorkspace
                  language={language}
                  user={firebaseUser}
                  accessToken={driveAccessToken}
                  bookmarks={cloudBookmarks}
                  notes={cloudNotes}
                  driveExports={cloudDriveExports}
                  onSignIn={handleCloudSignIn}
                  onSignOut={handleCloudSignOut}
                  onTokenInvalidated={handleTokenInvalidated}
                  onOpenArticle={handleSelectArticle}
                />
              </Suspense>
            )}
          </div>
        )}

        {/* Clinician Dashboard (Visible only to Pro) */}
        {userRole === 'pro' && clinicianToken && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-700 px-3 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
                    <UserCheck size={12} />
                    Espace Praticien Certifié
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Session sécurisée</span>
                </div>
                <h2 className="text-xl md:text-2xl font-display font-bold text-slate-800 mt-2">
                  {t.clinicianPortal}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {t.clinicianPortalDesc}
                </p>
                {exportError && (
                  <p className="text-xs text-rose-600 font-medium mt-2">{exportError}</p>
                )}
                {qaDriveMessage && (
                  <p className="text-xs text-emerald-700 font-medium mt-2">{qaDriveMessage}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleExportQAToDrive()}
                  disabled={savingQaToDrive}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <HardDrive size={13} />
                  {savingQaToDrive
                    ? (language === 'fr' ? 'Envoi Drive...' : language === 'ar' ? 'جاري الرفع...' : 'Saving...')
                    : (language === 'fr' ? 'Sauver sur Drive' : language === 'ar' ? 'حفظ في Drive' : 'Save to Drive')}
                </button>
                <button
                  type="button"
                  onClick={handleExportQA}
                  disabled={isExporting}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isExporting
                    ? (language === 'fr' ? 'Export...' : language === 'ar' ? 'جاري التصدير...' : 'Exporting...')
                    : t.exportData}
                </button>
                <button
                  type="button"
                  onClick={handleClinicianLogout}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Lock size={13} />
                  {t.authLock}
                </button>
              </div>
            </div>

            <Suspense fallback={<SectionFallback />}>
              <ClinicianDashboard
                language={language}
                clinicianToken={clinicianToken}
                onUnauthorized={handleClinicianUnauthorized}
              />
            </Suspense>
          </div>
        )}

      </main>

      {/* Clinician Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-700">
                <Lock size={20} />
                <h3 className="font-bold text-base text-slate-900">
                  {needsClinicianSetup
                    ? (language === 'fr'
                        ? 'Configuration Initiale Praticien'
                        : language === 'ar'
                        ? 'الإعداد الأولي لفضاء المهنيين'
                        : 'Initial Clinician Passcode Setup')
                    : t.authModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X size={18} />
              </button>
            </div>
            
            <p className="text-xs text-slate-600 leading-relaxed">
              {needsClinicianSetup
                ? (language === 'fr'
                    ? 'Aucun code praticien n\'est encore défini. Choisissez un code d\'accès confidentiel (minimum 8 caractères) pour sécuriser l\'espace professionnel.'
                    : language === 'ar'
                    ? 'لم يتم تعيين رمز دخول مهني بعد. اختر رمزاً سرياً (8 أحرف على الأقل) لحماية فضاء المهنيين.'
                    : 'No clinician passcode is configured yet. Choose a confidential passcode (minimum 8 characters) to secure the professional portal.')
                : t.authModalDesc}
            </p>

            {authStatusLoading ? (
              <div className="py-6 text-center text-xs text-slate-500">
                {language === 'fr'
                  ? 'Vérification du service d\'authentification...'
                  : language === 'ar'
                  ? 'جاري التحقق من خدمة المصادقة...'
                  : 'Checking authentication status...'}
              </div>
            ) : (
              <form onSubmit={handleClinicianLogin} className="space-y-3">
                <div className="space-y-2.5">
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder={
                        needsClinicianSetup
                          ? (language === 'fr'
                              ? 'Nouveau code (min. 8 caractères)'
                              : language === 'ar'
                              ? 'رمز دخول جديد (8 أحرف على الأقل)'
                              : 'New access code (min. 8 chars)')
                          : t.authPasscodePlaceholder
                      }
                      className="w-full pl-4 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono tracking-wider"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {needsClinicianSetup && (
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPasscodeInput}
                      onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                      placeholder={
                        language === 'fr'
                          ? 'Confirmer le code d\'accès'
                          : language === 'ar'
                          ? 'تأكيد رمز الدخول'
                          : 'Confirm access code'
                      }
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono tracking-wider"
                    />
                  )}
                </div>

                {authError && (
                  <p className="text-xs text-rose-600 font-medium">{authError}</p>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    {language === 'fr' ? 'Annuler' : language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-md transition-colors disabled:opacity-60"
                  >
                    {authSubmitting
                      ? (language === 'fr' ? 'Vérification...' : language === 'ar' ? 'جاري التحقق...' : 'Verifying...')
                      : needsClinicianSetup
                      ? (language === 'fr' ? 'Définir et accéder' : language === 'ar' ? 'تعيين والدخول' : 'Set & Unlock')
                      : t.authUnlock}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Mobile Native Bottom Navigation Bar */}
      {userRole === 'youth' && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 md:hidden flex items-center justify-around py-1.5 px-1 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
          <button
            onClick={() => handleTabChange('home')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
              activeTab === 'home' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className={`p-1 rounded-lg ${activeTab === 'home' ? 'bg-indigo-50' : ''}`}>
              <Heart size={17} />
            </div>
            <span className="text-[10px] whitespace-nowrap">{t.home}</span>
          </button>

          <button
            onClick={() => handleTabChange('articles')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
              activeTab === 'articles' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className={`p-1 rounded-lg ${activeTab === 'articles' ? 'bg-indigo-50' : ''}`}>
              <BookOpen size={17} />
            </div>
            <span className="text-[10px] whitespace-nowrap">{t.articlesTitle.split(' ')[0]}</span>
          </button>

          <button
            onClick={() => handleTabChange('decisions')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
              activeTab === 'decisions' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className={`p-1 rounded-lg ${activeTab === 'decisions' ? 'bg-indigo-50' : ''}`}>
              <GitBranch size={17} />
            </div>
            <span className="text-[10px] whitespace-nowrap">{language === 'ar' ? 'مسارات' : language === 'en' ? 'Guides' : 'Conseils'}</span>
          </button>

          <button
            onClick={() => handleTabChange('chat')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
              activeTab === 'chat' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className={`p-1 rounded-lg ${activeTab === 'chat' ? 'bg-indigo-50' : ''}`}>
              <Sparkles size={17} />
            </div>
            <span className="text-[10px] whitespace-nowrap">Amel IA</span>
          </button>

          <button
            onClick={() => handleTabChange('qa')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
              activeTab === 'qa' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className={`p-1 rounded-lg ${activeTab === 'qa' ? 'bg-indigo-50' : ''}`}>
              <MessageSquare size={17} />
            </div>
            <span className="text-[10px] whitespace-nowrap">{language === 'ar' ? 'سؤال' : 'Q/R'}</span>
          </button>

          <button
            onClick={() => handleTabChange('map')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
              activeTab === 'map' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className={`p-1 rounded-lg ${activeTab === 'map' ? 'bg-indigo-50' : ''}`}>
              <MapPin size={17} />
            </div>
            <span className="text-[10px] whitespace-nowrap">{language === 'ar' ? 'المراكز' : language === 'en' ? 'Centers' : 'Centres'}</span>
          </button>

          <button
            onClick={() => handleTabChange('cloud')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
              activeTab === 'cloud' ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className={`p-1 rounded-lg ${activeTab === 'cloud' ? 'bg-indigo-50' : ''}`}>
              <Cloud size={17} />
            </div>
            <span className="text-[10px] whitespace-nowrap">Drive</span>
          </button>
        </nav>
      )}

      {/* Legal Notices & INPDP Privacy Policy Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 md:p-8 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {legalModal === 'legal'
                    ? language === 'ar'
                      ? 'الإشعارات القانونية والشفافية'
                      : language === 'en'
                      ? 'Legal Notices & Transparency'
                      : 'Mentions légales & Transparence'
                    : language === 'ar'
                    ? 'سياسة الخصوصية وحماية المعطيات (القانون 63-2004)'
                    : language === 'en'
                    ? 'Privacy Policy & Data Protection (Tunisian Law 2004-63 / INPDP)'
                    : 'Confidentialité & Protection des Données (Loi 2004-63 / INPDP)'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">DocSexprime Tunisie v4.0</p>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {legalModal === 'legal' ? (
              <div className="space-y-3 text-xs md:text-sm text-slate-600 leading-relaxed">
                <p>
                  {language === 'ar'
                    ? 'DocSexprime Tunisie هي مبادرة تعليمية وأكاديمية مستقلة (مشروع بحثي في علم الجنس العيادي) تهدف إلى التثقيف الصحي والوقاية في تونس.'
                    : language === 'en'
                    ? 'DocSexprime Tunisie is an independent academic and educational initiative (clinical sexology research project) focused on public sexual health literacy in Tunisia.'
                    : 'DocSexprime Tunisie est une initiative éducative et académique indépendante (travail de Master en Sexologie Clinique) dédiée à la vulgarisation scientifique en santé sexuelle et reproductive.'}
                </p>
                <p className="bg-amber-50 border border-amber-200/80 text-amber-900 p-3 rounded-xl">
                  {language === 'ar'
                    ? 'هذا الموقع ليس منصة رسمية للديوان الوطني للأسرة والعمران البشري (ONFP) أو وزارة الصحة أو أي مؤسسة جامعية، ولا يعوض بأي حال استشارة طبية مباشرة.'
                    : language === 'en'
                    ? 'This platform is NOT an official website of ONFP, the Ministry of Health, or any university, and never replaces a direct medical consultation.'
                    : "Ce site n'est pas un portail officiel de l'ONFP, du Ministère de la Santé ni d'une université. Les informations proposées ont une visée strictement éducative et ne remplacent jamais une consultation médicale."}
                </p>
                <p>
                  {language === 'ar'
                    ? 'الخدمة مجانية بالكامل (100%): لا يطلب الموقع أي مقابل مالي أو بطاقة بنكية أو بطاقة تعريف أو تسجيل إجباري.'
                    : language === 'en'
                    ? '100% free educational service: no payments, bank cards, national IDs, or mandatory registration are ever requested.'
                    : 'Service 100 % gratuit : la plateforme ne demande jamais de paiement, de coordonnées bancaires, ni de pièce d’identité.'}
                </p>
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <p className="font-bold text-slate-800">
                    {language === 'ar'
                      ? 'المصادر الرسمية التونسية الموصى بها:'
                      : language === 'en'
                      ? 'Verified Official Tunisian Resources:'
                      : 'Sources officielles publiques en Tunisie :'}
                  </p>
                  <ul className="space-y-1 text-indigo-600 font-medium">
                    <li>
                      <a
                        href="https://www.onfp.nat.tn"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        ONFP — www.onfp.nat.tn <ExternalLink size={12} />
                      </a>
                    </li>
                    <li>
                      <a href="tel:1899" className="inline-flex items-center gap-1 hover:underline">
                        {language === 'ar'
                          ? 'الرقم الأخضر الوطني المجاني 24/24 : 1899'
                          : language === 'en'
                          ? 'Free National Helpline 24/7: 1899'
                          : 'Numéro Vert National Gratuit 24h/24 : 1899'}
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs md:text-sm text-slate-600 leading-relaxed">
                <p>
                  {language === 'ar'
                    ? 'احتراماً لمبادئ القانون الأساسي عدد 63 لسنة 2004 المتعلق بحماية المعطيات الشخصية (INPDP)، تم تصميم المنصة دون جمع أي معطيات اسمية.'
                    : language === 'en'
                    ? 'Aligned with Tunisian Organic Law No. 2004-63 on Personal Data Protection (INPDP), this platform is designed to avoid collecting identifying personal data.'
                    : 'Dans le respect des principes de la Loi organique tunisienne n° 2004-63 relative à la protection des données à caractère personnel (INPDP), la plateforme fonctionne sans collecte d’identité nominative.'}
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    {language === 'ar'
                      ? 'المساعد الذكي "أمل" والمنتدى المجهول: لا يتطلبان اسماً أو بريداً إلكترونياً أو رقم هاتف. يُرجى عدم إدخال أسماء حقيقية أو معطيات تعريف شخصية في أسئلتكم.'
                      : language === 'en'
                      ? 'Amel AI & Anonymous Forum: No name, email, or phone number is required. Please do not enter real names or personal identifiers in your messages.'
                      : 'Amel IA & Forum anonyme : Aucun nom, prénom, e-mail ou numéro de téléphone n’est demandé. Merci de ne saisir aucune donnée permettant de vous identifier.'}
                  </li>
                  <li>
                    {language === 'ar'
                      ? 'وحدة Google Drive والدفتر الشخصي: اختيارية تماماً ولا تُفعّل إلا إذا اخترتم الربط طوعاً بحسابكم الخاص، مع إمكانية حذف بياناتكم في أي وقت.'
                      : language === 'en'
                      ? 'Drive & Journal Workspace: Strictly optional and activated only if you voluntarily sign in with your own Google account; you can delete your entries at any time.'
                      : 'Espace Drive & Journal : Entièrement facultatif, activé uniquement sur connexion volontaire à votre compte Google ; vos entrées restent supprimables à tout moment.'}
                  </li>
                  <li>
                    {language === 'ar'
                      ? 'الأمان: جميع الاتصالات مشفرة عبر HTTPS، ولا يوزع الموقع أي ملفات تنفيذية.'
                      : language === 'en'
                      ? 'Security: All traffic uses HTTPS encryption, and no executable files are distributed.'
                      : 'Sécurité : Communications chiffrées en HTTPS, aucun logiciel ou fichier exécutable n’est distribué.'}
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 px-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4">
            <div>
              <p className="font-bold text-slate-800 text-sm">DocSexprime Tunisie v4.0</p>
              <p className="mt-1">{t.headerDesc}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-indigo-700 font-semibold">
                {language === 'ar'
                  ? 'مبادرة تعليمية مستقلة ومجانية 🇹🇳'
                  : language === 'en'
                  ? 'Independent Free Educational Initiative 🇹🇳'
                  : 'Initiative éducative indépendante & gratuite 🇹🇳'}
              </span>
              <a
                href="https://www.onfp.nat.tn"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600 underline-offset-2 hover:underline"
              >
                ONFP (onfp.nat.tn) <ExternalLink size={11} />
              </a>
              <button
                type="button"
                onClick={() => setLegalModal('legal')}
                className="text-slate-600 hover:text-indigo-600 font-medium underline-offset-2 hover:underline cursor-pointer"
              >
                {language === 'ar' ? 'إشعارات قانونية' : language === 'en' ? 'Legal Notices' : 'Mentions légales'}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="text-slate-600 hover:text-indigo-600 font-medium underline-offset-2 hover:underline cursor-pointer"
              >
                {language === 'ar'
                  ? 'الخصوصية (INPDP)'
                  : language === 'en'
                  ? 'Privacy (Law 2004-63)'
                  : 'Confidentialité (Loi 2004-63 / INPDP)'}
              </button>
            </div>
          </div>
          <div className="text-[11px] leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-slate-600 space-y-1.5">
            <p className="italic">{t.legalDisclaimer}</p>
            <p className="font-medium text-slate-700">
              {language === 'ar'
                ? 'منصة تعليمية غير رسمية وغير تجارية: لا تطلب أبداً أي دفع مالي أو بطاقة هوية أو معطيات شخصية. للاستشارة الرسمية أو الطوارئ: onfp.nat.tn أو 1899.'
                : language === 'en'
                ? 'Independent non-commercial educational platform: never requests payments, IDs, or identifying personal data. Official Tunisian resources: onfp.nat.tn or 1899.'
                : 'Plateforme éducative indépendante et non commerciale : aucun paiement, aucune pièce d’identité ni inscription nominative ne sont demandés. Canaux officiels : www.onfp.nat.tn et 1899.'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
