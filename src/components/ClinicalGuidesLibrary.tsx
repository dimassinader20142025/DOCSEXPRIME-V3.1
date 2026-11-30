import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  AlertTriangle,
  Copy,
  Check,
  Scale,
  Stethoscope,
  ClipboardCheck,
  BookOpen,
} from 'lucide-react';
import { ClinicalGuide, ClinicalGuideCategory, Language } from '../types';
import { clinicalGuides } from '../data/clinicalGuides';

interface ClinicalGuidesLibraryProps {
  language: Language;
}

export default function ClinicalGuidesLibrary({ language }: ClinicalGuidesLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<ClinicalGuideCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuideId, setSelectedGuideId] = useState<string>(clinicalGuides[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories: Array<{ id: ClinicalGuideCategory | 'all'; label: Record<Language, string> }> = [
    { id: 'all', label: { fr: 'Toutes les fiches', ar: 'جميع البطاقات', en: 'All Guides' } },
    { id: 'anamnesis', label: { fr: 'Anamnèse & Accueil', ar: 'الاستجواب الطبي', en: 'Anamnesis & Intake' } },
    { id: 'protocol', label: { fr: 'Protocoles Cliniques', ar: 'البروتوكولات العلاجية', en: 'Clinical Protocols' } },
    { id: 'legal', label: { fr: 'Médico-Légal (Loi 58)', ar: 'الطب الشرعي (قانون 58)', en: 'Medico-Legal (Law 58)' } },
    { id: 'counseling', label: { fr: 'Psychoéducation & TCC', ar: 'الإرشاد والعلاج المعرفي', en: 'Counseling & CBT' } },
  ];

  const filteredGuides = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return clinicalGuides.filter((guide) => {
      if (selectedCategory !== 'all' && guide.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        guide.title[language].toLowerCase().includes(q) ||
        guide.objective[language].toLowerCase().includes(q) ||
        guide.consultationSteps[language].some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery, language]);

  const activeGuide: ClinicalGuide =
    filteredGuides.find((g) => g.id === selectedGuideId) ||
    filteredGuides[0] ||
    clinicalGuides[0];

  const handleCopyGuideSummary = async (guide: ClinicalGuide) => {
    const summaryText = [
      guide.title[language],
      `Target: ${guide.targetAudience[language]}`,
      `Objective: ${guide.objective[language]}`,
      '',
      'Steps:',
      ...guide.consultationSteps[language].map((s, idx) => `${idx + 1}. ${s}`),
      '',
      'Red Flags:',
      ...guide.redFlags[language].map((r) => `- ${r}`),
      '',
      `Legal/Referral: ${guide.legalAndReferral[language]}`,
      `References: ${guide.references}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedId(guide.id);
      setTimeout(() => setCopiedId((prev) => (prev === guide.id ? null : prev)), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="space-y-6 animate-fade-in"
    >
      {/* Search & Category Filter Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-display font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope size={18} className="text-indigo-600" />
              {language === 'ar'
                ? 'مكتبة البطاقات السريرية والأدلة العلاجية'
                : language === 'en'
                ? 'Consultation Reference Sheets & Clinical Guides'
                : 'Bibliothèque de Fiches & Guides d’Aide à la Consultation'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {language === 'ar'
                ? 'أدلة عملية مبنية على البراهين (WHO / ONFP / DSM-5-TR / القانون عدد 58) لدعم الممارس أثناء العيادة.'
                : language === 'en'
                ? 'Evidence-based consultation sheets (WHO, ONFP, DSM-5-TR, Tunisian Law 58) for clinicians and medical trainees.'
                : 'Fiches pratiques fondées sur les données probantes (OMS, ONFP, DSM-5-TR, Loi 58-2017) pour structurer la consultation.'}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'ar'
                  ? 'بحث في البطاقات...'
                  : language === 'en'
                  ? 'Filter clinical guides...'
                  : 'Rechercher une fiche clinique...'
              }
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 focus:bg-white focus:outline-none rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
          {filteredGuides.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
              {language === 'ar'
                ? 'لم يتم العثور على بطاقات مطابقة.'
                : language === 'en'
                ? 'No clinical sheets match your search.'
                : 'Aucune fiche ne correspond à votre recherche.'}
            </div>
          ) : (
            filteredGuides.map((guide) => {
              const isSelected = activeGuide.id === guide.id;
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedGuideId(guide.id)}
                  className={`w-full text-start p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-500 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-indigo-300 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {categories.find((c) => c.id === guide.category)?.label[language]}
                    </span>
                    <FileText size={13} className={isSelected ? 'text-indigo-600' : 'text-slate-400'} />
                  </div>
                  <h4 className="font-display font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                    {guide.title[language]}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {guide.objective[language]}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 md:p-7 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-150 pb-4">
            <div className="space-y-1.5">
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-100">
                {activeGuide.targetAudience[language]}
              </span>
              <h3 className="text-lg md:text-xl font-display font-bold text-slate-950">
                {activeGuide.title[language]}
              </h3>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                {activeGuide.objective[language]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopyGuideSummary(activeGuide)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer shrink-0 transition-colors whitespace-nowrap"
            >
              {copiedId === activeGuide.id ? (
                <>
                  <Check size={14} className="text-emerald-600" />
                  <span>{language === 'ar' ? 'تم النسخ' : language === 'en' ? 'Copied' : 'Copié'}</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>
                    {language === 'ar'
                      ? 'نسخ الملخص'
                      : language === 'en'
                      ? 'Copy Sheet'
                      : 'Copier la fiche'}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Step-by-step Consultation Protocol */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
              <ClipboardCheck size={15} />
              <span>
                {language === 'ar'
                  ? 'مراحل التدبير السريري'
                  : language === 'en'
                  ? 'Consultation Protocol Steps'
                  : 'Conduite de Consultation (Étapes Clés)'}
              </span>
            </h4>
            <div className="space-y-2">
              {activeGuide.consultationSteps[language].map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs md:text-sm text-slate-800 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Open Questions */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              {language === 'ar'
                ? 'أسئلة مفتوحة موصى بطرحها'
                : language === 'en'
                ? 'Recommended Open-Ended Questions'
                : 'Questions Clés à Poser en Consultation'}
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-700 bg-indigo-50/40 border border-indigo-100 rounded-xl p-4">
              {activeGuide.keyQuestions[language].map((q, idx) => (
                <li key={idx} className="leading-relaxed italic">
                  • {q}
                </li>
              ))}
            </ul>
          </div>

          {/* Red Flags & Legal/Referral */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 space-y-2">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                <AlertTriangle size={14} />
                <span>
                  {language === 'ar'
                    ? 'علامات الإنذار (Red Flags)'
                    : language === 'en'
                    ? 'Clinical Red Flags'
                    : 'Drapeaux Rouges (Red Flags)'}
                </span>
              </h5>
              <ul className="space-y-1 text-xs text-rose-950 leading-relaxed">
                {activeGuide.redFlags[language].map((flag, idx) => (
                  <li key={idx}>• {flag}</li>
                ))}
              </ul>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <Scale size={14} />
                <span>
                  {language === 'ar'
                    ? 'الإطار القانوني والتوجيه'
                    : language === 'en'
                    ? 'Legal & Referral Pathway'
                    : 'Cadre Légal & Orientation Tunisie'}
                </span>
              </h5>
              <p className="text-xs text-emerald-950 leading-relaxed">
                {activeGuide.legalAndReferral[language]}
              </p>
            </div>
          </div>

          {/* References */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
            <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <BookOpen size={13} />
              <span>
                {language === 'ar'
                  ? 'المراجع السريرية'
                  : language === 'en'
                  ? 'Clinical References'
                  : 'Références Scientifiques'}
              </span>
            </h5>
            <p className="text-xs font-mono text-slate-600 whitespace-pre-wrap leading-relaxed">
              {activeGuide.references}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
