export type Language = 'fr' | 'ar' | 'en';

export interface TranslationSet {
  title: string;
  subtitle: string;
  headerDesc: string;
  roleYouth: string;
  rolePro: string;
  roleYouthDesc: string;
  roleProDesc: string;
  menu: string;
  searchPlaceholder: string;
  allQuestions: string;
  popularQuestions: string;
  rubricsTitle: string;
  articlesTitle: string;
  chatAmelTitle: string;
  chatAmelDesc: string;
  chatInputPlaceholder: string;
  chatSend: string;
  anonymousQA: string;
  anonymousQADesc: string;
  askAnonymously: string;
  questionPlaceholder: string;
  submitQuestion: string;
  unansweredQuestions: string;
  answeredQuestions: string;
  answerThis: string;
  answerPlaceholder: string;
  submitAnswer: string;
  quizTitle: string;
  quizDesc: string;
  takeQuiz: string;
  startQuiz: string;
  mythsAndRealities: string;
  clinicianPortal: string;
  clinicianPortalDesc: string;
  proResources: string;
  proResourcesDesc: string;
  legalDisclaimer: string;
  home: string;
  search: string;
  chat: string;
  qa: string;
  quizzes: string;
  decisions: string;
  map: string;
  quickExit: string;
  bookmarks: string;
  authModalTitle: string;
  authModalDesc: string;
  authPasscodePlaceholder: string;
  authUnlock: string;
  authLock: string;
  exportData: string;
  cloudDrive: string;
}

export type RubricId = 'body' | 'relations' | 'standards' | 'protection' | 'abuse' | 'mental_health';

export interface Rubric {
  id: RubricId;
  title: Record<Language, string>;
  description: Record<Language, string>;
  bgColor: string;
  imageUrl: string;
}

export interface Article {
  id: string;
  rubricId: RubricId;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  content: Record<Language, string>;
  imageUrl: string;
  isVideo?: boolean;
  videoUrl?: string; // Short video URL or iframe embed
  references?: string; // Scientific references (APA format, DOI, PubMed, etc.)
  scientific?: boolean; // Flag to indicate if it is a clinical/scientific textbook article
}

export interface QAPair {
  id: string;
  question: string;
  answer?: string;
  createdAt: string;
  answeredAt?: string;
  language: Language;
  authorAge?: number;
  authorGender?: string;
  clinicalNote?: string; // Additional sexology context
}

export interface QuizQuestion {
  id: string;
  type: 'myth_reality' | 'multiple_choice';
  statement: Record<Language, string>;
  isMyth?: boolean; // for myth_reality
  options?: {
    id: string;
    text: Record<Language, string>;
  }[];
  correctOptionId?: string; // for multiple_choice
  explanation: Record<Language, string>; // Medical clinical sexology explanation
}

// ─── Annuaire géolocalisé de structures accueillantes ─────────────────────────
export type DirectoryStructureType =
  | 'clinic'
  | 'screening'
  | 'youth_support'
  | 'crisis_shelter'
  | 'mental_health';

export interface SupportStructure {
  id: string;
  name: Record<Language, string>;
  type: DirectoryStructureType;
  governorate: Record<Language, string>;
  address: Record<Language, string>;
  phone: string;
  services: Record<Language, string[]>;
  hours: Record<Language, string>;
  lat: number;
  lng: number;
  youthFriendly: boolean;
  freeOfCharge: boolean;
  anonymous: boolean;
  emergency24h?: boolean;
}

// ─── Arbres décisionnels ("Que faire si...") ──────────────────────────────────
export type DecisionUrgencyLevel = 'routine' | 'priority' | 'emergency';

export interface DecisionOption {
  label: Record<Language, string>;
  nextNodeId: string;
}

export interface DecisionNode {
  id: string;
  question?: Record<Language, string>;
  helperText?: Record<Language, string>;
  options?: DecisionOption[];
  // Terminal outcome node properties
  isOutcome?: boolean;
  urgency?: DecisionUrgencyLevel;
  outcomeTitle?: Record<Language, string>;
  outcomeSummary?: Record<Language, string>;
  actionSteps?: Record<Language, string[]>;
  recommendedStructureType?: DirectoryStructureType;
  showEmergency1899?: boolean;
}

export interface DecisionTree {
  id: string;
  category: 'contraception' | 'sti' | 'pregnancy' | 'safety';
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  estimatedTime: Record<Language, string>;
  rootNodeId: string;
  nodes: Record<string, DecisionNode>;
}

// ─── Espace Pro : Fiches et Guides de Consultation ────────────────────────────
export type ClinicalGuideCategory = 'anamnesis' | 'protocol' | 'legal' | 'counseling';

export interface ClinicalGuide {
  id: string;
  category: ClinicalGuideCategory;
  title: Record<Language, string>;
  objective: Record<Language, string>;
  targetAudience: Record<Language, string>;
  consultationSteps: Record<Language, string[]>;
  keyQuestions: Record<Language, string[]>;
  redFlags: Record<Language, string[]>;
  legalAndReferral: Record<Language, string>;
  references: string;
}

// ─── Protocole Crise / Violence (Ligne 1899) ──────────────────────────────────
export type CrisisCategory = 'sexual_violence' | 'digital_blackmail' | 'self_harm_distress';

export interface CrisisDetectionResult {
  triggered: boolean;
  category: CrisisCategory | null;
  severity: 'critical' | 'urgent' | null;
  matchedSignals: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
  crisisProtocol?: CrisisDetectionResult;
}
