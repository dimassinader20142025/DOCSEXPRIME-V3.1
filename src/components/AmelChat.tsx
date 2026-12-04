import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2, RefreshCw, AlertTriangle, Volume2, VolumeX, Square } from 'lucide-react';
import { ChatMessage, CrisisDetectionResult, DirectoryStructureType, Language } from '../types';
import { translations } from '../data/translations';
import { apiFetch, fetchJsonWithRetry } from '../utils/api';
import { detectCrisisProtocol, buildCrisisFallbackReply } from '../utils/crisisProtocol';
import MarkdownMessage from './MarkdownMessage';
import CrisisBanner from './CrisisBanner';

interface AmelChatProps {
  language: Language;
  onOpenDirectory?: (type?: DirectoryStructureType) => void;
}

function stripMarkdownForSpeech(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/[*_`#>~]/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function AmelChat({ language, onOpenDirectory }: AmelChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const playbackTokenRef = useRef<number>(0);

  const stopAudioPlayback = () => {
    playbackTokenRef.current += 1;
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.currentTime = 0;
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingMessageId(null);
    setLoadingAudioId(null);
  };

  useEffect(() => {
    return () => {
      stopAudioPlayback();
    };
  }, []);

  // Initialize welcome message depending on language
  useEffect(() => {
    stopAudioPlayback();
    audioCacheRef.current.clear();
    const welcomeMessages = {
      fr: "Bonjour ! Je suis Amel, votre conseillère en sexologie clinique. Posez-moi vos questions en toute confidentialité, sans tabou. Comment puis-je vous aider aujourd'hui ?",
      ar: "عسلامة! أنا أمل، مستشارتك الافتراضية في علم الجنس العيادي. تنجم تسألني أي سؤال بكل سرية وبدون حرج. كيفاش ننجم نعاونك اليوم؟",
      en: "Hello! I am Amel, your virtual clinical sexology advisor. Feel free to ask your questions in complete confidentiality and without judgment. How can I help you today?"
    };

    setMessages([
      {
        id: 'welcome',
        sender: 'assistant',
        text: welcomeMessages[language],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [language]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (
    textToSend: string,
    options?: { replaceErrorId?: string; baseMessages?: ChatMessage[] }
  ) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessageText = textToSend.trim();
    const localCrisis = detectCrisisProtocol(userMessageText);
    const snapshot = options?.baseMessages ?? messages;

    if (options?.replaceErrorId) {
      setMessages(prev => prev.filter(m => m.id !== options.replaceErrorId));
    } else {
      setInputValue('');
      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: 'user',
        text: userMessageText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, userMsg]);
    }
    setIsLoading(true);

    try {
      const historyPayload = snapshot
        .filter((m) => m.id !== 'welcome' && !m.isError)
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text
        }));

      const data = await fetchJsonWithRetry<{
        reply: string;
        crisisProtocol?: CrisisDetectionResult;
      }>(
        '/api/amel-advisor',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: userMessageText,
            language: language,
            history: historyPayload
          })
        },
        2,
        900,
        25_000
      );

      const resolvedCrisis = data?.crisisProtocol?.triggered
        ? data.crisisProtocol
        : localCrisis.triggered
        ? localCrisis
        : undefined;

      if (!data?.reply || !data.reply.trim()) {
        throw new Error(
          language === 'fr'
            ? "Amel n'a pas renvoyé de réponse exploitable. Veuillez réessayer."
            : language === 'ar'
            ? "لم ترجع أمل إجابة صالحة. يرجى المحاولة مرة أخرى."
            : "Amel did not return a valid response. Please try again."
        );
      }

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        crisisProtocol: resolvedCrisis,
      };

      setMessages(prev => [...prev, assistantMsg]);
      if (autoSpeak) {
        void playMessageAudio(assistantMsg.id, assistantMsg.text);
      }
    } catch (error: any) {
      console.warn('Amel Chat API notice:', error?.message || error);

      // Even if offline or API unavailable, deliver immediate life-safety crisis guidance
      if (localCrisis.triggered && localCrisis.category) {
        const crisisMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: buildCrisisFallbackReply(localCrisis.category, language),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          crisisProtocol: localCrisis,
        };
        setMessages(prev => [...prev, crisisMsg]);
        if (autoSpeak) {
          void playMessageAudio(crisisMsg.id, crisisMsg.text);
        }
        return;
      }

      const fallbackErrorText =
        language === 'fr'
          ? "Désolé, j'ai rencontré un problème de connexion momentané. Veuillez réessayer."
          : language === 'ar'
          ? "عذراً، حدث خطأ مؤقت في الاتصال. يرجى المحاولة مرة أخرى."
          : "Sorry, I encountered a temporary connection issue. Please try again.";
      const errorText =
        typeof error?.message === 'string' && error.message.trim()
          ? error.message.trim()
          : fallbackErrorText;

      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: errorText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const speakWithBrowserFallback = (cleanText: string, messageId: string, token: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !cleanText) {
      if (playbackTokenRef.current === token) {
        setPlayingMessageId(null);
        setLoadingAudioId(null);
      }
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const targetLangPrefix = language === 'ar' ? 'ar' : language === 'en' ? 'en' : 'fr';
      utterance.lang = language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-FR';

      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(targetLangPrefix));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onend = () => {
        if (playbackTokenRef.current === token) {
          setPlayingMessageId(null);
        }
      };
      utterance.onerror = () => {
        if (playbackTokenRef.current === token) {
          setPlayingMessageId(null);
        }
      };

      if (playbackTokenRef.current === token) {
        setLoadingAudioId(null);
        setPlayingMessageId(messageId);
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      if (playbackTokenRef.current === token) {
        setLoadingAudioId(null);
        setPlayingMessageId(null);
      }
    }
  };

  const playAudioUrl = async (audioUrl: string, cleanText: string, messageId: string, token: number) => {
    if (playbackTokenRef.current !== token) return;
    const audio = new Audio(audioUrl);
    activeAudioRef.current = audio;

    audio.onended = () => {
      if (playbackTokenRef.current === token) {
        setPlayingMessageId(null);
        activeAudioRef.current = null;
      }
    };

    audio.onerror = () => {
      if (playbackTokenRef.current === token) {
        activeAudioRef.current = null;
        speakWithBrowserFallback(cleanText, messageId, token);
      }
    };

    try {
      setLoadingAudioId(null);
      setPlayingMessageId(messageId);
      await audio.play();
    } catch {
      if (playbackTokenRef.current === token) {
        activeAudioRef.current = null;
        speakWithBrowserFallback(cleanText, messageId, token);
      }
    }
  };

  const playMessageAudio = async (messageId: string, rawText: string) => {
    if (playingMessageId === messageId || loadingAudioId === messageId) {
      stopAudioPlayback();
      return;
    }

    stopAudioPlayback();
    const token = playbackTokenRef.current;
    const cleanText = stripMarkdownForSpeech(rawText);
    if (!cleanText) return;

    const cachedAudio = audioCacheRef.current.get(messageId);
    if (cachedAudio) {
      await playAudioUrl(cachedAudio, cleanText, messageId, token);
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      speakWithBrowserFallback(cleanText, messageId, token);
      return;
    }

    setLoadingAudioId(messageId);
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 15000);
      const response = await apiFetch('/api/articles/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          language,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (playbackTokenRef.current !== token) return;

      if (!response.ok) {
        throw new Error('TTS request failed');
      }

      const data = await response.json();
      if (playbackTokenRef.current !== token) return;

      if (data?.audio && typeof data.audio === 'string') {
        audioCacheRef.current.set(messageId, data.audio);
        await playAudioUrl(data.audio, cleanText, messageId, token);
      } else {
        speakWithBrowserFallback(cleanText, messageId, token);
      }
    } catch {
      if (playbackTokenRef.current === token) {
        speakWithBrowserFallback(cleanText, messageId, token);
      }
    }
  };

  const clearChat = () => {
    stopAudioPlayback();
    audioCacheRef.current.clear();
    setConfirmClear(false);
    const welcomeMessages = {
      fr: "Bonjour ! Je suis Amel, votre conseillère en sexologie clinique. Posez-moi vos questions en toute confidentialité, sans tabou. Comment puis-je vous aider aujourd'hui ?",
      ar: "عسلامة! أنا أمل، مستشارتك الافتراضية في علم الجنس العيادي. تنجم تسألني أي سؤال بكل سرية وبدون حرج. كيفاش ننجم نعاونك اليوم؟",
      en: "Hello! I am Amel, your virtual clinical sexology advisor. Feel free to ask your questions in complete confidentiality and without judgment. How can I help you today?"
    };
    setMessages([
      {
        id: 'welcome',
        sender: 'assistant',
        text: welcomeMessages[language],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div id="amel-chat-container" className="flex flex-col h-[600px] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 bg-slate-50 border-b border-slate-150">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-100">
            A
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-semibold text-slate-800">Amel</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-xs text-slate-500">
              {language === 'fr' ? 'Conseillère IA Clinique' : language === 'ar' ? 'مستشارة عيادية ذكية' : 'Clinical AI Advisor'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const next = !autoSpeak;
              setAutoSpeak(next);
              if (!next) {
                stopAudioPlayback();
              }
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              autoSpeak
                ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-100 border border-transparent'
            }`}
            title={
              language === 'fr'
                ? 'Activer/désactiver la lecture audio automatique des réponses'
                : language === 'ar'
                ? 'تفعيل أو إيقاف القراءة الصوتية التلقائية للإجابات'
                : 'Toggle automatic voice playback for replies'
            }
          >
            {autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="hidden sm:inline">
              {language === 'fr' ? 'Audio auto' : language === 'ar' ? 'صوت تلقائي' : 'Auto voice'}
            </span>
          </button>
          <button 
            onClick={clearChat}
            className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            title={language === 'fr' ? 'Effacer la conversation' : language === 'ar' ? 'مسح المحادثة' : 'Clear conversation'}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Warning Alert */}
      <div className="bg-indigo-50/40 border-b border-indigo-100/50 px-4 py-2.5 flex items-center gap-2 text-xs text-indigo-700 font-medium">
        <Sparkles size={14} className="text-indigo-600 shrink-0" />
        <span>
          {language === 'fr' 
            ? "Anonymat garanti (100 % gratuit, éducatif) : ne saisissez aucun nom, téléphone ou donnée d'identité."
            : language === 'ar'
            ? "سرية تامة ومجانية (تعليمي): يُرجى عدم كتابة اسمك الحقيقي أو رقم هاتفك أو أي معطيات شخصية."
            : "Anonymous & 100% free educational guidance: do not enter real names, phone numbers, or personal IDs."}
        </span>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((message) => {
          const isAssistant = message.sender === 'assistant';
          const isError = Boolean(message.isError);
          return (
            <div key={message.id} className="space-y-3 animate-fade-in">
              <div className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                    isError
                      ? 'bg-rose-50 text-rose-800 rounded-tl-none border border-rose-200'
                      : isAssistant
                      ? 'bg-white text-slate-800 rounded-tl-none border border-slate-200'
                      : 'bg-indigo-600 text-white rounded-tr-none'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {isError && (
                      <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      {isAssistant ? (
                        <MarkdownMessage text={message.text} isError={isError} />
                      ) : (
                        <p dir="auto" className="text-[15px] leading-relaxed whitespace-pre-wrap">
                          {message.text}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className={`mt-2 flex items-center ${isAssistant ? 'justify-between gap-3 pt-1.5 border-t border-slate-100' : 'justify-end'}`}>
                    {isAssistant && isError ? (
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => {
                          const idx = messages.findIndex((m) => m.id === message.id);
                          let prevUserIdx = -1;
                          for (let k = idx - 1; k >= 0; k--) {
                            if (messages[k].sender === 'user') {
                              prevUserIdx = k;
                              break;
                            }
                          }
                          if (prevUserIdx !== -1 && messages[prevUserIdx]?.text) {
                            void sendMessage(messages[prevUserIdx].text, {
                              replaceErrorId: message.id,
                              baseMessages: messages.slice(0, prevUserIdx),
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw size={12} />
                        <span>{language === 'fr' ? 'Réessayer' : language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
                      </button>
                    ) : isAssistant && !isError ? (
                      <button
                        type="button"
                        onClick={() => void playMessageAudio(message.id, message.text)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                          playingMessageId === message.id
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : loadingAudioId === message.id
                            ? 'bg-indigo-50 text-indigo-600'
                            : 'bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200/80'
                        }`}
                        aria-label={
                          playingMessageId === message.id
                            ? language === 'fr'
                              ? 'Arrêter la lecture audio'
                              : language === 'ar'
                              ? 'إيقاف القراءة الصوتية'
                              : 'Stop audio playback'
                            : language === 'fr'
                            ? 'Écouter la réponse'
                            : language === 'ar'
                            ? 'استماع للإجابة'
                            : 'Listen to response'
                        }
                      >
                        {loadingAudioId === message.id ? (
                          <>
                            <Loader2 size={12} className="animate-spin" />
                            <span>{language === 'fr' ? 'Audio...' : language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</span>
                          </>
                        ) : playingMessageId === message.id ? (
                          <>
                            <Square size={11} className="fill-current" />
                            <span>{language === 'fr' ? 'Arrêter' : language === 'ar' ? 'إيقاف' : 'Stop'}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 size={13} />
                            <span>{language === 'fr' ? 'Écouter' : language === 'ar' ? 'استماع' : 'Listen'}</span>
                          </>
                        )}
                      </button>
                    ) : null}
                    <span
                      className={`text-[10px] ${
                        isError ? 'text-rose-400' : isAssistant ? 'text-slate-400' : 'text-indigo-200'
                      }`}
                    >
                      {message.timestamp}
                    </span>
                  </div>
                </div>
              </div>
              {isAssistant && message.crisisProtocol?.triggered && message.crisisProtocol.category && (
                <div className="max-w-2xl">
                  <CrisisBanner
                    language={language}
                    category={message.crisisProtocol.category}
                    onOpenDirectory={onOpenDirectory}
                  />
                </div>
              )}
            </div>
          );
        })}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-slate-800 rounded-2xl rounded-tl-none px-4 py-3 border border-slate-200 shadow-sm flex items-center gap-2">
              <Loader2 className="animate-spin text-indigo-600" size={16} />
              <span className="text-xs text-slate-500">
                {language === 'fr' ? 'Amel réfléchit...' : language === 'ar' ? 'أمل تفكر...' : 'Amel is writing...'}
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions suggestion */}
      {messages.length === 1 && (
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-150 flex gap-2 overflow-x-auto no-scrollbar">
          {(language === 'fr' ? [
            "Le préservatif a craqué, que faire ?",
            "Est-ce obligatoire de saigner la première fois ?",
            "La Loi 58 tunisienne protège-t-elle contre le chantage aux photos ?",
            "Où trouver un centre ONFP pour un dépistage gratuit ?",
            "Qu'est-ce que le vaginisme et comment le soigner ?"
          ] : language === 'ar' ? [
            "الواقي تقطع، شنوة الإجراء السريع ؟",
            "هل عدم نزول الدم في أول علاقة أمر طبيعي ؟",
            "شنوة يقول القانون 58 على الابتزاز بالصور ؟",
            "أين توجد مراكز ديوان الأسرة (ONFP) المجانية ؟",
            "شنوة هو التشنج المهبلي (Vaginisme) وكيفاش يتعالج ؟"
          ] : [
            "The condom broke, what is the emergency step?",
            "Is bleeding mandatory during first intercourse?",
            "How does Tunisian Law 58 protect against blackmail?",
            "Where can I find free testing at ONFP clinics?",
            "What is vaginismus and how is it treated?"
          ]).map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={isLoading}
              className="shrink-0 bg-white hover:bg-slate-50 text-slate-700 hover:text-indigo-600 text-xs px-3.5 py-1.5 rounded-full border border-slate-200 shadow-sm transition-all cursor-pointer disabled:opacity-50 font-medium"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-150 flex items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={translations[language].chatInputPlaceholder}
          disabled={isLoading}
          className="flex-1 bg-white border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none text-slate-800 rounded-xl px-4 py-3 text-sm transition-all disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isLoading}
          className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors shadow-md shadow-indigo-100 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
