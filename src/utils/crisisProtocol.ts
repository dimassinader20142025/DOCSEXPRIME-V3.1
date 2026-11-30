import { CrisisCategory, CrisisDetectionResult, Language } from '../types';

const SELF_HARM_PATTERNS: RegExp[] = [
  /\b(me\s+tuer|me\s+suicider|suicide|suicidaire|en\s+finir\s+avec\s+la\s+vie|plus\s+envie\s+de\s+vivre|scarification|me\s+faire\s+du\s+mal|mutiler)\b/i,
  /\b(kill\s+myself|want\s+to\s+die|end\s+my\s+life|self[- ]harm|hurt\s+myself)\b/i,
  /\b(ntahar|no9tel\s+rohi|noqtel\s+rohi|nkammel\s+hyeti|ma\s+aadch\s+nheb\s+n3ich)\b/i,
  /(انتحار|ننتحر|نقتل\s+روحي|نموت\s+روحي|نحب\s+نموت|أؤذي\s+نفسي|نؤذي\s+روحي|جرح\s+نفسي|فقدت\s+الأمل)/i,
];

const DIGITAL_BLACKMAIL_PATTERNS: RegExp[] = [
  /\b(chantage|sextorsion|revenge\s+porn|menace\s+de\s+(diffuser|publier|montrer|envoyer)|photos?\s+(intimes?|nues?|priv[ée]es?).*(menace|chantage|diffus|publi)|nudes?.*(menace|chantage))\b/i,
  /\b(blackmail(?:ing)?|sextortion|threatening\s+to\s+(leak|share|post)|intimate\s+photos?\s+without\s+consent)\b/i,
  /\b(yheb\s+yafdhahni|fdhiha|tsawer.*(yhedded|chantage)|yhedded\s+fiya|ibti?zez)\b/i,
  /(ابتزاز|يبتز|يهدد\s+فيا|يهددني|تهديد\s+بنشر|فضيحة|صور\s*خاصة|صور\s*عارية|صور\s*حميمية)/i,
];

const SEXUAL_VIOLENCE_PATTERNS: RegExp[] = [
  /\b(viol[ée]?e?|agress[ée]e?\s+sexuel|attouchement|inceste|forc[ée]e?\s+(de|à)\s+(coucher|faire)|rapport\s+non\s+consenti|il\s+m['’]a\s+forc[ée]e?|frapp[ée]e?|violence\s+conjugale|abus\s+sexuel)\b/i,
  /\b(raped?|sexual\s+assault|sexually\s+abused|molested|forced\s+me\s+to\s+have\s+sex|non[- ]consensual\s+sex|domestic\s+violence)\b/i,
  /\b(ightisab|ightasab|taharoch\s+jinsi|agression|darbni|ghesb|ghasbouni)\b/i,
  /(اغتصاب|اغتصب|عتداء\s*(?:ال)?جنسي|تحرش\s*(?:ال)?جنسي|عنف\s*(?:ال)?زوجي|ضربني|أجبرني|غصبني|تحرش\s+بيا)/i,
];

export function detectCrisisProtocol(input: string): CrisisDetectionResult {
  if (!input || typeof input !== 'string') {
    return { triggered: false, category: null, severity: null, matchedSignals: [] };
  }

  const text = input.trim();
  if (!text) {
    return { triggered: false, category: null, severity: null, matchedSignals: [] };
  }

  const collectMatches = (patterns: RegExp[]): string[] => {
    const hits: string[] = [];
    for (const rx of patterns) {
      const m = text.match(rx);
      if (m && m[0]) {
        hits.push(m[0]);
      }
    }
    return hits;
  };

  const selfHarmHits = collectMatches(SELF_HARM_PATTERNS);
  if (selfHarmHits.length > 0) {
    return {
      triggered: true,
      category: 'self_harm_distress',
      severity: 'critical',
      matchedSignals: selfHarmHits,
    };
  }

  const sexualViolenceHits = collectMatches(SEXUAL_VIOLENCE_PATTERNS);
  if (sexualViolenceHits.length > 0) {
    return {
      triggered: true,
      category: 'sexual_violence',
      severity: 'critical',
      matchedSignals: sexualViolenceHits,
    };
  }

  const blackmailHits = collectMatches(DIGITAL_BLACKMAIL_PATTERNS);
  if (blackmailHits.length > 0) {
    return {
      triggered: true,
      category: 'digital_blackmail',
      severity: 'urgent',
      matchedSignals: blackmailHits,
    };
  }

  return { triggered: false, category: null, severity: null, matchedSignals: [] };
}

export interface CrisisProtocolDetails {
  title: string;
  subtitle: string;
  steps: string[];
  legalNote: string;
}

export function getCrisisProtocolDetails(
  category: CrisisCategory,
  language: Language
): CrisisProtocolDetails {
  if (category === 'self_harm_distress') {
    if (language === 'ar') {
      return {
        title: 'بروتوكول الحماية النفسية العاجلة — لست وحدك',
        subtitle: 'إذا كنت تمر بضائقة شديدة أو تفكر في إيذاء نفسك، هناك مختصون متاحون فوراً للاستماع إليك بسرية تامة.',
        steps: [
          'اتصل فوراً بالإسعاف الطبي (190) أو بالرقم الأخضر الوطني للإصغاء والحماية (1899) المتاح 24/24.',
          'لا تبقَ بمفردك: تواصل مع شخص تثق به أو توجه إلى أقرب قسم استعجالي في مستشفى عمومي.',
          'الاستشارات النفسية متوفرة في مراكز الديوان الوطني للأسرة (ONFP - 80 100 344) ومستشفيات الطب النفسي الجامعية.',
        ],
        legalNote: 'المساعدة الطبية والنفسية الاستعجالية مجانية وسرية تماماً دون أي أحكام.',
      };
    }
    if (language === 'en') {
      return {
        title: 'Immediate Psychological Safety Protocol — You Are Not Alone',
        subtitle: 'If you are in acute emotional distress or thinking of harming yourself, confidential professionals are available immediately.',
        steps: [
          'Call Emergency Medical Services (190) or the National 24/7 Helpline (1899) immediately.',
          'Do not stay isolated: reach out to a trusted person or go to the nearest public hospital emergency department.',
          'Confidential psychological support is available at ONFP centers (80 100 344) and university hospital mental health units.',
        ],
        legalNote: 'Emergency medical and psychological support in Tunisia is confidential and judgment-free.',
      };
    }
    return {
      title: 'Protocole de Protection Psychologique Immédiate — Vous n\'êtes pas seul(e)',
      subtitle: 'Si vous traversez une détresse aiguë ou avez des pensées suicidaires, des professionnels bienveillants peuvent vous aider dès maintenant.',
      steps: [
        'Appelez immédiatement le SAMU (190) ou la Ligne Verte Nationale d\'écoute et de protection 24h/24 (1899).',
        'Ne restez pas isolé(e) : prévenez un proche de confiance ou rendez-vous aux urgences médicales les plus proches.',
        'Un soutien psychologique gratuit et confidentiel est accessible via l\'ONFP (80 100 344) et les consultations jeunes en CHU.',
      ],
      legalNote: 'La prise en charge médicale et psychologique d\'urgence est strictement confidentielle et sans jugement.',
    };
  }

  if (category === 'digital_blackmail') {
    if (language === 'ar') {
      return {
        title: 'بروتوكول الحماية من الابتزاز الإلكتروني (القانون عدد 58 لسنة 2017)',
        subtitle: 'أنت الضحية ولست المذنب أبداً. نشر أو التهديد بنشر صور خاصة دون موافقة جريمة يعاقب عليها القانون التونسي بالسجن.',
        steps: [
          'لا تدفع أي مبلغ مالي ولا ترسل صوراً إضافية، فالمبتز يواصل الضغط دائماً إذا استجبت له.',
          'احتفظ بالأدلة فوراً: التقط صوراً للشاشة (Screenshots) للرسائل، التهديدات، رابط الحساب ورقم الهاتف قبل الحظر.',
          'اتصل بالرقم الأخضر الوطني 1899 (24/24) أو توجه إلى الفرقة المختصة في مكافحة العنف (الشرطة 197 / الحرس الوطني 193).',
        ],
        legalNote: 'القانون الأساسي عدد 58 لسنة 2017 يحميك ويعاقب الابتزاز الرقمي والتحرش الجنسي بعقوبات سجنية مشددة.',
      };
    }
    if (language === 'en') {
      return {
        title: 'Digital Blackmail & Sextortion Protocol (Tunisian Law 58-2017)',
        subtitle: 'You are the victim and never at fault. Threatening or sharing intimate images without consent is a criminal offense in Tunisia.',
        steps: [
          'Do not pay money or send additional images; compliance never stops blackmail.',
          'Preserve digital evidence immediately: take screenshots of messages, threats, profile URLs, and phone numbers before blocking.',
          'Call the free 24/7 National Helpline 1899 or report to a specialized Law 58 unit (Police 197 / National Guard 193).',
        ],
        legalNote: 'Organic Law No. 2017-58 strictly criminalizes digital sexual blackmail and non-consensual sharing of intimate media.',
      };
    }
    return {
      title: 'Protocole Protection Chantage Numérique (Loi 58-2017)',
      subtitle: 'Vous n\'êtes jamais coupable. Menacer ou diffuser des images intimes sans consentement est un délit pénal sévèrement puni en Tunisie.',
      steps: [
        'Ne payez jamais et n\'envoyez aucune nouvelle image : céder au chantage ne met pas fin aux menaces.',
        'Conservez toutes les preuves avant de bloquer : captures d\'écran des messages, menaces, profils et numéros.',
        'Appelez la Ligne Verte Nationale 1899 (24h/24, gratuite) ou saisissez une brigade spécialisée (Police 197 / Garde Nationale 193).',
      ],
      legalNote: 'La Loi Organique n° 58-2017 protège votre dignité et sanctionne pénalement le chantage et le cyberharcèlement.',
    };
  }

  // sexual_violence
  if (language === 'ar') {
    return {
      title: 'بروتوكول الطوارئ الطبية والحماية — الاعتداء أو العنف (1899)',
      subtitle: 'سلامتك الجسدية والنفسية هي الأولوية القصوى الآن. لست مسؤولاً عما حدث.',
      steps: [
        'إذا كنت في خطر فوري، ابتعد إلى مكان آمن واتصل بـ 197 (الشرطة) أو 193 (الحرس الوطني) أو 1899 (24/24).',
        'في حالة اعتداء جنسي حديث: توجه لقسم استعجالي خلال أقل من 48 ساعة للحصول على العلاج الوقائي الطارئ (TPE/PEP ضد السيدا ومنع الحمل الاستعجالي).',
        'يفضل عدم الاغتسال أو تغيير الملابس قبل الفحص الطبي إن أمكن، لحفظ الأدلة الطبية عند الحاجة.',
      ],
      legalNote: 'تضمن لك الدولة التونسية وفق القانون عدد 58 الرعاية الصحية المجانية، التتبع القضائي، والسرية عبر الفرق المختصة ومراكز ONFP.',
    };
  }
  if (language === 'en') {
    return {
      title: 'Emergency Medical & Protection Protocol — Assault / Violence (1899)',
      subtitle: 'Your physical and emotional safety comes first. What happened is never your fault.',
      steps: [
        'If in immediate danger, move to a safe location and call 197 (Police), 193 (National Guard), or 1899 (24/7 Helpline).',
        'For recent sexual assault (<48h): visit a hospital emergency room urgently for HIV post-exposure prophylaxis (PEP) and emergency contraception.',
        'If safe and possible, avoid showering or washing clothes before a medical exam to preserve forensic evidence.',
      ],
      legalNote: 'Under Tunisian Law 58-2017, free emergency healthcare, confidential listening (1899), and specialized brigades protect survivors.',
    };
  }
  return {
    title: 'Protocole d\'Urgence Médicale & Protection — Violences (1899)',
    subtitle: 'Votre sécurité physique et psychologique est la priorité absolue. Ce qui s\'est passé n\'est jamais de votre faute.',
    steps: [
      'En cas de danger immédiat, mettez-vous à l\'abri et appelez le 197 (Police), le 193 (Garde Nationale) ou le 1899 (24h/24).',
      'En cas d\'agression sexuelle récente (< 48h) : consultez aux urgences hospitalières ou à l\'ONFP pour un traitement préventif VIH (TPE/PEP) et une contraception d\'urgence.',
      'Si possible avant le constat médical, évitez de vous laver ou de laver vos vêtements afin de préserver les preuves.',
    ],
    legalNote: 'La Loi 58-2017 garantit aux victimes un accueil protégé en brigade spécialisée, des soins médicaux et une écoute gratuite au 1899.',
  };
}

export function buildCrisisFallbackReply(category: CrisisCategory, language: Language): string {
  const details = getCrisisProtocolDetails(category, language);
  const bullets = details.steps.map((s) => `- ${s}`).join('\n');
  return `**${details.title}**\n\n${details.subtitle}\n\n${bullets}\n\n${details.legalNote}`;
}
