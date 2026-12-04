import React, { useState, useEffect, useSyncExternalStore } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Loader2,
  Send,
  Globe,
  Database,
  Cpu,
  Terminal,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  HardDrive,
} from 'lucide-react';
import { Language } from '../types';
import {
  apiFetch,
  getActiveBackendInfo,
  getApiBaseUrls,
  subscribeToActiveBackend,
} from '../utils/api';
import MarkdownMessage from './MarkdownMessage';

interface StackAdminAgentProps {
  language: Language;
  clinicianToken: string;
  onUnauthorized?: () => void;
}

interface ProbeResult {
  id: string;
  name: string;
  url: string;
  role: 'frontend' | 'primary_backend' | 'backup_backend';
  ok: boolean;
  httpStatus: number | null;
  latencyMs: number;
  corsAllowed: boolean | null;
  clinicianConfigured: boolean | null;
  articlesCount: number | null;
  tokenAccepted?: boolean | null;
  remoteSecretSource?: string | null;
  error?: string;
}

interface DiagnosticIssue {
  severity: 'critical' | 'warning' | 'ok';
  code: string;
  title: string;
  detail: string;
  action: string;
}

interface DiagnosticsReport {
  timestamp: string;
  runtime: {
    nodeVersion: string;
    nodeEnv: string;
    uptimeSeconds: number;
    articlesCount: number;
    questionsCount: number;
    unansweredQuestionsCount: number;
    ttsCacheEntries: number;
    geminiConfigured: boolean;
    clinicianPasscodeEnvConfigured: boolean;
    sessionSecretConfigured: boolean;
    sessionSecretSource?: 'env' | 'derived_from_passcode' | 'ephemeral';
    mapsKeyConfigured: boolean;
    allowedOrigins: string[];
    hfSpaceConfigured?: boolean;
  };
  aiProbe: {
    tested: boolean;
    status: string;
    httpStatus: number | null;
    latencyMs: number | null;
    detail: string;
  };
  targets: ProbeResult[];
  issues: DiagnosticIssue[];
}

export default function StackAdminAgent({
  language,
  clinicianToken,
  onUnauthorized,
}: StackAdminAgentProps) {
  const [report, setReport] = useState<DiagnosticsReport | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const [adminQuestion, setAdminQuestion] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showHfGuide, setShowHfGuide] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2500);
  };

  const clientBackends = getApiBaseUrls();
  const activeBackend = useSyncExternalStore(subscribeToActiveBackend, getActiveBackendInfo);

  const activeBackendBadge = (() => {
    if (!activeBackend.url) {
      if (!activeBackend.reachable) {
        return {
          label:
            language === 'fr'
              ? 'Backend : injoignable'
              : language === 'ar'
              ? 'الخادم: غير متاح'
              : 'Backend: unreachable',
          className: 'bg-rose-50 border-rose-200 text-rose-700',
          dotClassName: 'bg-rose-500',
          title:
            language === 'fr'
              ? 'Tous les backends configurés ont échoué.'
              : 'Every configured backend failed.',
        };
      }
      return {
        label:
          language === 'fr'
            ? 'Backend : en attente'
            : language === 'ar'
            ? 'الخادم: في الانتظار'
            : 'Backend: pending',
        className: 'bg-slate-50 border-slate-200 text-slate-500',
        dotClassName: 'bg-slate-400',
        title:
          language === 'fr'
            ? "Aucune requête API terminée depuis l'ouverture de la console."
            : 'No API request has completed since the console opened.',
      };
    }

    let host = activeBackend.url;
    try {
      host = new URL(activeBackend.url).hostname;
    } catch {}
    const platform = host.includes('onrender.com')
      ? 'Render'
      : host.includes('run.app')
      ? 'Cloud Run'
      : host;

    const role =
      activeBackend.index === 0
        ? language === 'fr'
          ? 'primaire'
          : language === 'ar'
          ? 'أساسي'
          : 'primary'
        : language === 'fr'
        ? 'secours'
        : language === 'ar'
        ? 'احتياطي'
        : 'failover';

    const state = activeBackend.reachable
      ? ''
      : language === 'fr'
      ? ' — injoignable'
      : language === 'ar'
      ? ' — غير متاح'
      : ' — unreachable';

    return {
      label: `${platform} (${role})${state}`,
      className: !activeBackend.reachable
        ? 'bg-rose-50 border-rose-200 text-rose-700'
        : activeBackend.index === 0
        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
        : 'bg-amber-50 border-amber-200 text-amber-700',
      dotClassName: !activeBackend.reachable
        ? 'bg-rose-500'
        : activeBackend.index === 0
        ? 'bg-emerald-500'
        : 'bg-amber-500',
      title: `${activeBackend.url}${
        activeBackend.updatedAt
          ? ` · ${new Date(activeBackend.updatedAt).toLocaleTimeString()}`
          : ''
      }`,
    };
  })();

  const runDiagnostics = async (includeAiProbe = false) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const response = await apiFetch(
        '/api/admin/diagnostics/run',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${clinicianToken}`,
          },
          body: JSON.stringify({ includeAiProbe }),
        },
        25_000
      );

      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }

      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        throw new Error(data?.error || `HTTP ${response.status}`);
      }
      setReport(data as DiagnosticsReport);
    } catch (err: any) {
      setScanError(err?.message || 'Erreur lors du diagnostic serveur.');
    } finally {
      setIsScanning(false);
    }
  };

  useEffect(() => {
    void runDiagnostics(false);
  }, []);

  const analyzeWithAi = async (customPrompt?: string) => {
    const promptText = (customPrompt ?? adminQuestion).trim();
    if (isAnalyzing) return;

    setIsAnalyzing(true);
    setAiError(null);
    try {
      const response = await apiFetch(
        '/api/admin/diagnostics/analyze',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${clinicianToken}`,
          },
          body: JSON.stringify({
            question: promptText || undefined,
            snapshot: report || undefined,
            language,
          }),
        },
        35_000
      );

      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.analysis) {
        throw new Error(data?.error || `HTTP ${response.status}`);
      }
      setAiAnalysis(data.analysis);
      if (!customPrompt) {
        setAdminQuestion('');
      }
    } catch (err: any) {
      setAiError(
        err?.message ||
          (language === 'fr'
            ? "L'assistant diagnostic IA n'a pas pu répondre pour le moment."
            : 'The Stack Ops AI advisor could not respond right now.')
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const quickAdminPrompts =
    language === 'fr'
      ? [
          'Analyse les alertes détectées et donne-moi les actions exactes à exécuter.',
          'Comment déployer et synchroniser gratuitement sur Hugging Face Spaces (Docker) ?',
          'Vérifie si la bascule Render -> Cloud Run et Cloudflare Pages est fiable.',
          'Quels secrets GitHub Actions configurer pour synchroniser tous les serveurs ?',
        ]
      : language === 'ar'
      ? [
          'حلّل التنبيهات المكتشفة وقدّم خطوات الإصلاح الدقيقة.',
          'كيفية نشر ومزامنة التطبيق مجاناً على Hugging Face Spaces (Docker)؟',
          'تحقّq من موثوقية التحويل التلقائي بين Render و Cloud Run.',
          'ما هي الأسرار المطلوبة في GitHub Actions لمزامنة جميع الخوادم؟',
        ]
      : [
          'Analyze detected warnings and provide exact remediation steps.',
          'How to deploy and sync for free on Hugging Face Spaces (Docker)?',
          'Verify whether Render to Cloud Run failover and Cloudflare Pages CORS are healthy.',
          'Which GitHub Actions secrets should I set for multi-server deployment sync?',
        ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Actions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Activity size={18} className="text-indigo-600" />
            {language === 'fr'
              ? 'Console Ops & Diagnostic Stack IA'
              : language === 'ar'
              ? 'وحدة تشخيص البنية التحتية بالذكاء الاصطناعي'
              : 'Stack Ops & AI Diagnostics'}
          </h3>
          <p className="text-xs text-slate-500">
            {language === 'fr'
              ? 'Vérifie en direct Cloudflare Pages, Render, Cloud Run, CORS, base SQLite et propose les correctifs exacts (sans exposer vos secrets).'
              : language === 'ar'
              ? 'يفحص مباشرة Cloudflare Pages و Render و Cloud Run و CORS وقاعدة البيانات مع اقتراح الحلول الدقيقة دون كشف أي مفاتيح سرية.'
              : 'Inspects Cloudflare Pages, Render, Cloud Run, CORS, and database health in real time without exposing secrets.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${activeBackendBadge.className}`}
            title={activeBackendBadge.title}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeBackendBadge.dotClassName}`} />
            {activeBackendBadge.label}
          </span>

          <button
            type="button"
            disabled={isScanning}
            onClick={() => void runDiagnostics(false)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {isScanning ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            <span>
              {language === 'fr' ? 'Analyser la stack' : language === 'ar' ? 'فحص الخوادم' : 'Run stack scan'}
            </span>
          </button>

          <button
            type="button"
            disabled={isScanning}
            onClick={() => void runDiagnostics(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Sparkles size={14} />
            <span>
              {language === 'fr'
                ? 'Tester aussi Gemini IA'
                : language === 'ar'
                ? 'اختبار Gemini أيضاً'
                : 'Also probe Gemini AI'}
            </span>
          </button>
        </div>
      </div>

      {scanError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-xs flex items-center gap-2">
          <AlertTriangle size={15} className="shrink-0 text-rose-600" />
          <span>{scanError}</span>
        </div>
      )}

      {report && (
        <>
          {/* Server Probes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {report.targets.map((target) => (
              <div
                key={target.id}
                className={`bg-white rounded-2xl border p-4 shadow-sm space-y-2.5 ${
                  target.ok && target.corsAllowed !== false && target.tokenAccepted !== false
                    ? 'border-emerald-200'
                    : 'border-amber-300 bg-amber-50/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {target.role === 'frontend' ? (
                      <Globe size={16} className="text-indigo-600 shrink-0" />
                    ) : (
                      <Server size={16} className="text-indigo-600 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{target.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{target.url}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      target.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {target.httpStatus ? `HTTP ${target.httpStatus}` : 'ERR'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Latence</span>
                    <span className="font-semibold text-slate-800">{target.latencyMs} ms</span>
                  </div>
                  {target.role !== 'frontend' ? (
                    <div>
                      <span className="text-slate-400 block text-[10px]">CORS Cloudflare</span>
                      <span
                        className={`font-semibold ${
                          target.corsAllowed ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {target.corsAllowed ? 'Autorisé' : 'Manquant'}
                      </span>
                    </div>
                  ) : (
                    <div>
                      <span className="text-slate-400 block text-[10px]">Statut SPA</span>
                      <span className="font-semibold text-slate-800">
                        {target.ok ? 'En ligne' : 'Indisponible'}
                      </span>
                    </div>
                  )}
                  {target.articlesCount !== null && (
                    <div>
                      <span className="text-slate-400 block text-[10px]">Articles API</span>
                      <span className="font-semibold text-slate-800">{target.articlesCount}</span>
                    </div>
                  )}
                  {target.clinicianConfigured !== null && (
                    <div>
                      <span className="text-slate-400 block text-[10px]">Auth Praticien</span>
                      <span className="font-semibold text-slate-800">
                        {target.clinicianConfigured ? 'Configuré' : 'À définir'}
                      </span>
                    </div>
                  )}
                  {target.role !== 'frontend' && target.tokenAccepted !== undefined && target.tokenAccepted !== null && (
                    <div className="col-span-2">
                      <span className="text-slate-400 block text-[10px]">Synchro Jeton Cross-Serveurs</span>
                      <span
                        className={`font-semibold ${
                          target.tokenAccepted ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {target.tokenAccepted
                          ? `Compatible (${target.remoteSecretSource === 'env' ? 'env' : 'passcode'})`
                          : 'Désaligné (401 — SESSION_SECRET différent)'}
                      </span>
                    </div>
                  )}
                </div>

                {target.error && (
                  <p className="text-[11px] text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-100">
                    {target.error}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Runtime & Findings */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Local Runtime Summary */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Database size={14} className="text-indigo-600" />
                Runtime Serveur Actuel
              </h4>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Environnement</span>
                  <span className="font-semibold text-slate-800">
                    {report.runtime.nodeEnv} ({report.runtime.nodeVersion})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Backends configurés (client)</span>
                  <span className="font-semibold text-slate-800">
                    {clientBackends.filter(Boolean).length || 1} (same-origin/env)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">SQLite Articles / Q&A</span>
                  <span className="font-semibold text-slate-800">
                    {report.runtime.articlesCount} / {report.runtime.questionsCount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Cache audio TTS serveur</span>
                  <span className="font-semibold text-slate-800">
                    {report.runtime.ttsCacheEntries} entrée(s)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">GEMINI_API_KEY</span>
                  <span className={report.runtime.geminiConfigured ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                    {report.runtime.geminiConfigured ? 'Présente' : 'Absente'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">SESSION_SECRET</span>
                  <span
                    className={
                      report.runtime.sessionSecretSource === 'ephemeral' || !report.runtime.sessionSecretConfigured
                        ? 'text-amber-700 font-semibold'
                        : 'text-emerald-700 font-semibold'
                    }
                  >
                    {report.runtime.sessionSecretSource === 'env'
                      ? 'Partagé (env)'
                      : report.runtime.sessionSecretSource === 'derived_from_passcode'
                      ? 'Dérivé du passcode'
                      : report.runtime.sessionSecretConfigured
                      ? 'Partagé'
                      : 'Aléatoire local'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Hugging Face Space (Docker)</span>
                  <span
                    className={
                      report.runtime.hfSpaceConfigured
                        ? 'text-emerald-700 font-semibold'
                        : 'text-slate-500 font-medium'
                    }
                  >
                    {report.runtime.hfSpaceConfigured ? 'Actif & Sondé' : 'À configurer'}
                  </span>
                </div>
                {report.aiProbe.tested && (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Test direct Gemini</span>
                    <span className="font-semibold text-slate-800">
                      {report.aiProbe.status.toUpperCase()}
                      {report.aiProbe.httpStatus ? ` (HTTP ${report.aiProbe.httpStatus})` : ''} —{' '}
                      {report.aiProbe.detail}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Automated Findings & Recommended Fixes */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-indigo-600" />
                Détection Automatique & Remédiations
              </h4>
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {report.issues.map((issue, idx) => (
                  <div
                    key={`${issue.code}-${idx}`}
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      issue.severity === 'critical'
                        ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                        : issue.severity === 'warning'
                        ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                        : 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {issue.severity === 'ok' ? (
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle
                          size={14}
                          className={
                            issue.severity === 'critical'
                              ? 'text-rose-600 shrink-0'
                              : 'text-amber-600 shrink-0'
                          }
                        />
                      )}
                      <span>{issue.title}</span>
                    </div>
                    <p className="text-[11px] opacity-90">{issue.detail}</p>
                    <p className="text-[11px] font-medium">
                      <span className="opacity-75">Action : </span>
                      {issue.action}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* AI Stack Ops Advisor */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu size={14} className="text-indigo-600" />
              Conseiller IA Admin Stack (Analyse & Correctifs)
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {language === 'fr'
                ? 'Analyse le rapport en direct et vous indique pas à pas comment résoudre tout incident ou configurer GitHub Actions.'
                : 'Analyzes the live diagnostics snapshot and explains exact fixes or GitHub Actions sync setup.'}
            </p>
          </div>
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => void analyzeWithAi(quickAdminPrompts[0])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {isAnalyzing ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            <span>
              {language === 'fr' ? 'Diagnostiquer automatiquement' : 'Auto-diagnose report'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickAdminPrompts.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isAnalyzing}
              onClick={() => void analyzeWithAi(q)}
              className="text-[11px] px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 transition-colors cursor-pointer disabled:opacity-50 text-left"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void analyzeWithAi();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={adminQuestion}
            onChange={(e) => setAdminQuestion(e.target.value)}
            placeholder={
              language === 'fr'
                ? 'Posez une question technique (ex. erreur CORS, 429 Gemini, déploiement Cloud Run)...'
                : 'Ask a technical ops question...'
            }
            disabled={isAnalyzing}
            className="flex-1 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-slate-800"
          />
          <button
            type="submit"
            disabled={isAnalyzing || !adminQuestion.trim()}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            <span>{language === 'fr' ? 'Analyser' : 'Analyze'}</span>
          </button>
        </form>

        {aiError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} className="text-rose-600 shrink-0" />
              <span>{aiError}</span>
            </div>
            <button
              type="button"
              onClick={() => void analyzeWithAi(quickAdminPrompts[0])}
              className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 font-semibold text-[11px] hover:bg-rose-100 cursor-pointer shrink-0"
            >
              {language === 'fr' ? 'Réessayer' : 'Retry'}
            </button>
          </div>
        )}

        {aiAnalysis && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <MarkdownMessage text={aiAnalysis} />
          </div>
        )}

        {/* GitHub Actions Multi-Server Secrets Cheat Sheet */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-[11px] text-slate-600 space-y-1.5">
          <p className="font-bold text-slate-800">
            Synchronisation GitHub Actions (`.github/workflows/deploy-multi-stack.yml`)
          </p>
          <p>
            À chaque push sur <code className="px-1 py-0.5 bg-white border border-slate-200 rounded">main</code>, GitHub vérifie{' '}
            <code className="px-1 py-0.5 bg-white border border-slate-200 rounded">npm run lint</code> +{' '}
            <code className="px-1 py-0.5 bg-white border border-slate-200 rounded">npm run build</code> puis synchronise :
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            <li>
              <strong>Cloudflare Pages</strong> : secrets{' '}
              <code>CLOUDFLARE_API_TOKEN</code> &amp; <code>CLOUDFLARE_ACCOUNT_ID</code> (et{' '}
              <code>VITE_API_BASE_URL</code> / <code>VITE_API_FALLBACK_URL</code>).
            </li>
            <li>
              <strong>Render</strong> : secret <code>RENDER_DEPLOY_HOOK_URL</code> (ou auto-deploy GitHub natif).
            </li>
            <li>
              <strong>Cloud Run</strong> : secrets <code>GCP_SA_KEY</code> &amp; <code>GCP_PROJECT_ID</code>.
            </li>
            <li>
              <strong>Hugging Face Spaces (Docker)</strong> : secrets <code>HF_TOKEN</code> &amp; <code>HF_SPACE_REPO</code> (optionnel : <code>HF_SPACE_URL</code>).
            </li>
          </ul>
        </div>

        {/* Hugging Face Spaces Docker Guide */}
        <div className="bg-gradient-to-r from-amber-50/70 to-indigo-50/70 border border-amber-200/80 rounded-xl p-4 text-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server size={16} className="text-amber-600 shrink-0" />
              <div>
                <h5 className="font-bold text-slate-900">
                  Hébergement Gratuit Hugging Face Spaces (Docker - 2 vCPU / 16 Go RAM)
                </h5>
                <p className="text-[11px] text-slate-500">
                  100% gratuit, sans carte bancaire requise, HTTPS automatique et 16 Go de mémoire vive.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowHfGuide(!showHfGuide)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-800 font-semibold text-[11px] hover:bg-amber-100/60 cursor-pointer transition-colors"
            >
              <span>{showHfGuide ? 'Masquer le guide' : 'Voir le guide pas à pas'}</span>
              {showHfGuide ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          {showHfGuide && (
            <div className="space-y-3 pt-2 border-t border-amber-200/60 text-slate-700 animate-fade-in text-[11px]">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/50">
                  <span className="font-bold text-slate-900 block">1. Créer le Space sur Hugging Face</span>
                  <p className="text-slate-500 mt-0.5">
                    Sur <a href="https://huggingface.co/new-space" target="_blank" rel="noreferrer" className="text-indigo-600 underline">huggingface.co/new-space</a> : choisissez le nom (ex: <code>docsexprime-v4</code>), SDK <strong>Docker (Blank)</strong>, gratuit (2 vCPU, 16 Go RAM).
                  </p>
                </div>
                <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/50">
                  <span className="font-bold text-slate-900 block">2. Configurer les Secrets</span>
                  <p className="text-slate-500 mt-0.5">
                    Dans votre Space &gt; <strong>Settings &gt; Variables and secrets</strong> : ajoutez <code>GEMINI_API_KEY</code>, <code>SESSION_SECRET</code>, <code>CLINICIAN_PASSCODE</code> et <code>ALLOWED_ORIGINS</code>.
                  </p>
                </div>
                <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/50">
                  <span className="font-bold text-slate-900 block">3. Redondance Frontend</span>
                  <p className="text-slate-500 mt-0.5">
                    Renseignez l'URL publique de votre Space (ex: <code>https://pseudo-docsexprime-v4.hf.space</code>) dans Cloudflare Pages via <code>VITE_API_HF_URL</code>.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Terminal size={13} className="text-slate-700" />
                  Synchronisation manuelle directe (ou via GitHub Actions avec HF_TOKEN) :
                </span>
                <div className="bg-slate-900 text-slate-100 p-2.5 rounded-lg font-mono text-[11px] flex items-center justify-between gap-2 overflow-x-auto">
                  <code>git remote add hf https://huggingface.co/spaces/VOTRE_PSEUDO/NOM_DU_SPACE && git push hf main</code>
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        'git remote add hf https://huggingface.co/spaces/VOTRE_PSEUDO/NOM_DU_SPACE && git push hf main',
                        'hf-git-cmd'
                      )
                    }
                    className="shrink-0 p-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
                    title="Copier la commande"
                  >
                    {copiedCmd === 'hf-git-cmd' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  </button>
                </div>
              </div>

              <p className="text-[10px] text-slate-500">
                Le fichier <code>Dockerfile</code> et le header <code>README.md</code> sont déjà configurés pour Hugging Face Spaces (utilisateur non-root 1000, port 7860 et stockage persistant SQLite).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
