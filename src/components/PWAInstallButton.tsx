import React, { useState } from 'react';
import { Download, Share, X, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  language: Language;
}

export default function PWAInstallButton({ language }: PWAInstallButtonProps) {
  const { isInstalled, isIOS, canPrompt, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;
  if (!canPrompt && !isIOS) return null;

  const label =
    language === 'ar'
      ? 'تثبيت التطبيق'
      : language === 'en'
      ? 'Install App'
      : "Installer l'app";

  const handleClick = async () => {
    if (canPrompt) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title={label}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow transition-all cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download size={14} />
        <span className="hidden lg:inline">{label}</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-700">
                <Download size={18} />
                <h3 className="font-display font-bold text-base">
                  {language === 'ar'
                    ? 'تثبيت DocSexprime على iOS'
                    : language === 'en'
                    ? 'Install DocSexprime on iOS'
                    : 'Installer DocSexprime sur iPhone / iPad'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-slate-700 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  {language === 'ar'
                    ? 'اضغط على زر المشاركة في Safari بالأسفل'
                    : language === 'en'
                    ? 'Tap the Share button at the bottom of Safari'
                    : 'Appuyez sur le bouton Partager en bas de Safari'}
                  <Share size={14} className="text-indigo-600 inline" />
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  {language === 'ar'
                    ? 'اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).'
                    : language === 'en'
                    ? 'Scroll and select "Add to Home Screen".'
                    : 'Faites défiler et sélectionnez « Sur l’écran d’accueil ».'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                  {language === 'ar'
                    ? 'تصفح المنصة بخصوصية وبدون إنترنت في أي وقت.'
                    : language === 'en'
                    ? 'Use the platform privately and offline anytime.'
                    : 'Accédez à vos guides, arbres décisionnels et numéros d’urgence même hors ligne.'}
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              {language === 'ar' ? 'حسناً' : language === 'en' ? 'Got it' : 'Compris'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
