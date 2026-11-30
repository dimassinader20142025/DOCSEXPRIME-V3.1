import React from 'react';
import { PhoneCall, ShieldAlert, MapPin, CheckCircle2 } from 'lucide-react';
import { CrisisCategory, DirectoryStructureType, Language } from '../types';
import { getCrisisProtocolDetails } from '../utils/crisisProtocol';

interface CrisisBannerProps {
  language: Language;
  category: CrisisCategory;
  onOpenDirectory?: (type?: DirectoryStructureType) => void;
}

export default function CrisisBanner({
  language,
  category,
  onOpenDirectory,
}: CrisisBannerProps) {
  const details = getCrisisProtocolDetails(category, language);

  const hotlineNumbers = [
    {
      num: '1899',
      label:
        language === 'ar'
          ? 'الرقم الأخضر 24/24 (العنف والحماية)'
          : language === 'en'
          ? 'National 24/7 Helpline (Violence & Law 58)'
          : 'Numéro Vert National 24h/24 (Loi 58)',
      primary: true,
    },
    {
      num: '190',
      label:
        language === 'ar'
          ? 'الاستعجالي الطبي (SAMU)'
          : language === 'en'
          ? 'Medical Emergency (SAMU)'
          : 'Urgences médicales (SAMU)',
      primary: false,
    },
    {
      num: '197',
      label:
        language === 'ar'
          ? 'النجدة والأمن'
          : language === 'en'
          ? 'Police Emergency'
          : 'Police Secours',
      primary: false,
    },
    {
      num: '193',
      label:
        language === 'ar'
          ? 'الحرس الوطني'
          : language === 'en'
          ? 'National Guard'
          : 'Garde Nationale',
      primary: false,
    },
  ];

  const dirFilterType: DirectoryStructureType =
    category === 'self_harm_distress' ? 'mental_health' : 'crisis_shelter';

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      role="alert"
      className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm text-slate-900 animate-fade-in"
    >
      <div className="flex items-start gap-3">
        <div className="p-2.5 bg-rose-600 text-white rounded-xl shrink-0">
          <ShieldAlert size={20} />
        </div>
        <div className="space-y-1 flex-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider bg-rose-600 text-white px-2.5 py-0.5 rounded-full">
            {language === 'ar'
              ? 'بروتوكول حماية فوري'
              : language === 'en'
              ? 'Immediate Safety Protocol'
              : 'Protocole de Protection Immédiate'}
          </span>
          <h4 className="font-display font-bold text-sm sm:text-base text-rose-950">
            {details.title}
          </h4>
          <p className="text-xs text-rose-900/90 leading-relaxed font-medium">
            {details.subtitle}
          </p>
        </div>
      </div>

      {/* Actionable Immediate Safety Steps */}
      <ul className="space-y-1.5 bg-white/90 border border-rose-200 rounded-xl p-3.5 text-xs text-slate-800">
        {details.steps.map((step, idx) => (
          <li key={idx} className="flex items-start gap-2 leading-relaxed">
            <CheckCircle2 size={14} className="text-rose-600 shrink-0 mt-0.5" />
            <span>{step}</span>
          </li>
        ))}
      </ul>
      <p className="text-[11px] font-medium text-rose-900 bg-rose-100/60 px-3 py-2 rounded-xl border border-rose-200">
        {details.legalNote}
      </p>

      {/* Direct Call Buttons & Directory Navigation */}
      <div className="flex flex-wrap items-center gap-2">
        {hotlineNumbers.map((item) => (
          <a
            key={item.num}
            href={`tel:${item.num}`}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              item.primary
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                : 'bg-white hover:bg-rose-100 text-rose-800 border border-rose-200'
            }`}
          >
            <PhoneCall size={13} />
            <span className="tabular-nums">{item.num}</span>
            <span className="font-medium opacity-90 hidden sm:inline">
              — {item.label}
            </span>
          </a>
        ))}

        {onOpenDirectory && (
          <button
            type="button"
            onClick={() => onOpenDirectory(dirFilterType)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapPin size={13} />
            <span>
              {language === 'ar'
                ? 'عرض مراكز الإيواء والدعم'
                : language === 'en'
                ? 'Find Crisis & Support Centers'
                : "Voir les structures d'aide"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
