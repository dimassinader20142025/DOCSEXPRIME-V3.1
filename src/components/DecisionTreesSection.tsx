import React, { useState } from 'react';
import {
  GitBranch,
  ArrowLeft,
  RotateCcw,
  Clock,
  CheckCircle2,
  PhoneCall,
  MapPin,
  Sparkles,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import {
  DecisionTree,
  DecisionUrgencyLevel,
  DirectoryStructureType,
  Language,
} from '../types';
import { decisionTrees } from '../data/decisionTrees';

interface DecisionTreesSectionProps {
  language: Language;
  onOpenDirectory?: (type?: DirectoryStructureType) => void;
  onOpenAmelChat?: () => void;
}

export default function DecisionTreesSection({
  language,
  onOpenDirectory,
  onOpenAmelChat,
}: DecisionTreesSectionProps) {
  const [selectedTreeId, setSelectedTreeId] = useState<string>(decisionTrees[0].id);
  const [history, setHistory] = useState<string[]>([decisionTrees[0].rootNodeId]);

  const activeTree: DecisionTree =
    decisionTrees.find((t) => t.id === selectedTreeId) || decisionTrees[0];
  const currentNodeId = history[history.length - 1] || activeTree.rootNodeId;
  const currentNode =
    activeTree.nodes[currentNodeId] || activeTree.nodes[activeTree.rootNodeId];

  const handleSelectTree = (tree: DecisionTree) => {
    setSelectedTreeId(tree.id);
    setHistory([tree.rootNodeId]);
  };

  const handleChooseOption = (nextNodeId: string) => {
    if (activeTree.nodes[nextNodeId]) {
      setHistory((prev) => [...prev, nextNodeId]);
    }
  };

  const handleBack = () => {
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  const handleRestart = () => {
    setHistory([activeTree.rootNodeId]);
  };

  const getCategoryLabel = (category: DecisionTree['category']) => {
    const map: Record<DecisionTree['category'], Record<Language, string>> = {
      contraception: { fr: 'Contraception', ar: 'منع الحمل', en: 'Contraception' },
      sti: { fr: 'Dépistage IST', ar: 'تقصي العدوى', en: 'STI Testing' },
      pregnancy: { fr: 'Grossesse', ar: 'الحمل', en: 'Pregnancy' },
      safety: { fr: 'Protection Loi 58', ar: 'الحماية القانونية', en: 'Safety & Law 58' },
    };
    return map[category][language];
  };

  const getUrgencyBadge = (urgency?: DecisionUrgencyLevel) => {
    const level = urgency || 'routine';
    if (level === 'emergency') {
      return {
        label:
          language === 'ar'
            ? 'حالة استعجالية قصوى'
            : language === 'en'
            ? 'Immediate Emergency'
            : 'Urgence immédiate',
        classes: 'bg-rose-600 text-white border-rose-700',
        panelClasses: 'border-rose-300 bg-rose-50/70',
        Icon: ShieldAlert,
      };
    }
    if (level === 'priority') {
      return {
        label:
          language === 'ar'
            ? 'أولوية طبية (توجيه سريع)'
            : language === 'en'
            ? 'Priority Action (24–72h)'
            : 'Action prioritaire (délai court)',
        classes: 'bg-amber-600 text-white border-amber-700',
        panelClasses: 'border-amber-300 bg-amber-50/60',
        Icon: Clock,
      };
    }
    return {
      label:
        language === 'ar'
          ? 'توجيه عيادي وقائي'
          : language === 'en'
          ? 'Routine Clinical Guidance'
          : 'Conduite à tenir recommandée',
      classes: 'bg-emerald-700 text-white border-emerald-800',
      panelClasses: 'border-emerald-200 bg-emerald-50/50',
      Icon: CheckCircle2,
    };
  };

  const labels = {
    title:
      language === 'ar'
        ? 'أشجار القرار الطبي والوقائي: ماذا أفعل لو...؟'
        : language === 'en'
        ? 'Interactive Clinical Decision Trees: What to do if...?'
        : 'Arbres Décisionnels Interactifs : Que faire si... ?',
    subtitle:
      language === 'ar'
        ? 'أجب خطوة بخطوة للحصول على التوجيه الطبي أو القانوني المناسب لحالتك في تونس، حتى بدون إنترنت.'
        : language === 'en'
        ? 'Answer step-by-step to receive evidence-based medical or legal action plans tailored to Tunisia, available even offline.'
        : 'Répondez étape par étape pour obtenir une conduite à tenir médicale ou juridique adaptée à votre situation en Tunisie, accessible même hors ligne.',
    step: language === 'ar' ? 'الخطوة' : language === 'en' ? 'Step' : 'Étape',
    back: language === 'ar' ? 'رجوع' : language === 'en' ? 'Back' : 'Étape précédente',
    restart: language === 'ar' ? 'إعادة البدء' : language === 'en' ? 'Restart' : 'Recommencer',
    openDir:
      language === 'ar'
        ? 'عرض المراكز المناسبة القريبة'
        : language === 'en'
        ? 'Find Matching Support Centers'
        : 'Voir les centres adaptés (Annuaire)',
    askAmel:
      language === 'ar'
        ? 'طرح سؤال إضافي على أمل'
        : language === 'en'
        ? 'Ask Amel Follow-up Questions'
        : 'Poser une question à Amel (IA)',
    call1899:
      language === 'ar'
        ? 'اتصال فوري بـ 1899'
        : language === 'en'
        ? 'Call 1899 Now'
        : 'Appeler le 1899 maintenant',
  };

  const urgencyBadge = getUrgencyBadge(currentNode.urgency);
  const UrgencyIcon = urgencyBadge.Icon;

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="space-y-6 animate-fade-in"
    >
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-2">
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100">
          <GitBranch size={13} />
          <span>
            {language === 'ar'
              ? 'مسارات عيادية تفاعلية'
              : language === 'en'
              ? 'Clinical Triage & Action'
              : 'Orientation Clinique Guidée'}
          </span>
        </div>
        <h2 className="text-xl md:text-2xl font-display font-bold text-slate-900">
          {labels.title}
        </h2>
        <p className="text-xs md:text-sm text-slate-600 leading-relaxed max-w-3xl">
          {labels.subtitle}
        </p>
      </div>

      {/* Scenario Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {decisionTrees.map((tree) => {
          const isSelected = tree.id === activeTree.id;
          return (
            <button
              key={tree.id}
              type="button"
              onClick={() => handleSelectTree(tree)}
              className={`text-start p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300 shadow-xs'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-indigo-50 text-indigo-700'
                    }`}
                  >
                    {getCategoryLabel(tree.category)}
                  </span>
                  <span
                    className={`text-[10px] font-semibold ${
                      isSelected ? 'text-indigo-100' : 'text-slate-400'
                    }`}
                  >
                    {tree.estimatedTime[language]}
                  </span>
                </div>
                <h3 className="font-display font-bold text-sm leading-snug">
                  {tree.title[language]}
                </h3>
              </div>
              <p
                className={`text-[11px] leading-relaxed line-clamp-2 ${
                  isSelected ? 'text-indigo-100' : 'text-slate-500'
                }`}
              >
                {tree.subtitle[language]}
              </p>
            </button>
          );
        })}
      </div>

      {/* Interactive Stepper Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 tabular-nums">
              {labels.step} {history.length}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {activeTree.title[language]}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBack}
              disabled={history.length <= 1}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors whitespace-nowrap"
            >
              <ArrowLeft size={13} />
              <span>{labels.back}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors whitespace-nowrap"
            >
              <RotateCcw size={13} />
              <span>{labels.restart}</span>
            </button>
          </div>
        </div>

        {!currentNode.isOutcome ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <h3 className="text-lg md:text-xl font-display font-bold text-slate-900">
                {currentNode.question?.[language]}
              </h3>
              {currentNode.helperText && (
                <p className="text-xs md:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                  {currentNode.helperText[language]}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(currentNode.options || []).map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChooseOption(opt.nextNodeId)}
                  className="text-start p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 transition-all cursor-pointer flex items-center justify-between gap-3 group shadow-xs"
                >
                  <span className="text-sm font-semibold text-slate-800 group-hover:text-indigo-800 leading-snug">
                    {opt.label[language]}
                  </span>
                  <ChevronRight
                    size={16}
                    className="text-slate-400 group-hover:text-indigo-600 shrink-0"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`rounded-2xl border-2 p-5 md:p-6 space-y-5 ${urgencyBadge.panelClasses}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${urgencyBadge.classes}`}
              >
                <UrgencyIcon size={14} />
                <span>{urgencyBadge.label}</span>
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg md:text-xl font-display font-bold text-slate-950">
                {currentNode.outcomeTitle?.[language]}
              </h3>
              {currentNode.outcomeSummary && (
                <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                  {currentNode.outcomeSummary[language]}
                </p>
              )}
            </div>

            {currentNode.actionSteps && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
                {currentNode.actionSteps[language].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-xs md:text-sm text-slate-800 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {currentNode.showEmergency1899 && (
                <a
                  href="tel:1899"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-colors whitespace-nowrap"
                >
                  <PhoneCall size={14} />
                  <span>{labels.call1899}</span>
                </a>
              )}

              {onOpenDirectory && (
                <button
                  type="button"
                  onClick={() => onOpenDirectory(currentNode.recommendedStructureType)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm cursor-pointer transition-colors whitespace-nowrap"
                >
                  <MapPin size={14} />
                  <span>{labels.openDir}</span>
                </button>
              )}

              {onOpenAmelChat && (
                <button
                  type="button"
                  onClick={onOpenAmelChat}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Sparkles size={14} />
                  <span>{labels.askAmel}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
