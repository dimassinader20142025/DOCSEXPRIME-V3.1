import React from 'react';
import { WifiOff } from 'lucide-react';
import { Language } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  language: Language;
}

export default function OfflineIndicator({ language }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  const text =
    language === 'ar'
      ? 'الوضع غير المتصل: المقالات، مسارات القرار، الدليل الطبي والاختبارات تبقى متاحة بدون إنترنت.'
      : language === 'en'
      ? 'Offline mode active: Articles, decision guides, clinic directory, and quizzes remain available.'
      : 'Mode hors ligne actif : les articles, arbres décisionnels, l’annuaire et les quiz restent accessibles.';

  return (
    <div
      role="status"
      aria-live="polite"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-amber-900 text-xs font-semibold flex items-center justify-center gap-2"
    >
      <WifiOff size={14} className="text-amber-700 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
