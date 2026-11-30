import { DecisionTree } from '../types';

export const decisionTrees: DecisionTree[] = [
  {
    id: 'tree-unprotected-intercourse',
    category: 'contraception',
    title: {
      fr: "Préservatif déchiré ou rapport non protégé",
      ar: "تمزق الواقي الذكري أو علاقة جنسية غير محمية",
      en: "Broken condom or unprotected intercourse",
    },
    subtitle: {
      fr: "Évaluez rapidement les délais pour la contraception d'urgence, le TPE/PEP VIH et le dépistage en Tunisie.",
      ar: "تقييم سريع للمهل الزمنية لمنع الحمل الاستعجالي، العلاج الوقائي (PEP) والتحاليل في تونس.",
      en: "Quickly assess timelines for emergency contraception, HIV PEP, and STI testing in Tunisia.",
    },
    estimatedTime: { fr: "1 min", ar: "دقيقة واحدة", en: "1 min" },
    rootNodeId: 'q_time',
    nodes: {
      q_time: {
        id: 'q_time',
        question: {
          fr: "Combien de temps s'est écoulé depuis le rapport à risque ?",
          ar: "كم مر من الوقت منذ العلاقة غير المحمية؟",
          en: "How much time has passed since the exposure?",
        },
        helperText: {
          fr: "Chaque fenêtre horaire détermine une conduite médicale différente.",
          ar: "كل مدة زمنية تحدد التدخل الطبي الأنسب.",
          en: "Each time window determines a specific clinical intervention.",
        },
        options: [
          {
            label: { fr: "Moins de 48 heures", ar: "أقل من 48 ساعة", en: "Less than 48 hours" },
            nextNodeId: 'q_risk_hiv_under48',
          },
          {
            label: { fr: "Entre 48 heures et 72 heures (3 jours)", ar: "بين 48 و72 ساعة (3 أيام)", en: "Between 48 and 72 hours (3 days)" },
            nextNodeId: 'out_72h_lng',
          },
          {
            label: { fr: "Entre 3 et 5 jours (72h à 120h)", ar: "بين 3 و5 أيام (72 إلى 120 ساعة)", en: "Between 3 and 5 days (72h to 120h)" },
            nextNodeId: 'out_120h_upa',
          },
          {
            label: { fr: "Plus de 5 jours", ar: "أكثر من 5 أيام", en: "More than 5 days" },
            nextNodeId: 'out_over_5days',
          },
        ],
      },
      q_risk_hiv_under48: {
        id: 'q_risk_hiv_under48',
        question: {
          fr: "Le statut VIH du partenaire est-il inconnu, positif non contrôlé, ou s'agit-il d'une agression ?",
          ar: "هل الحالة الصحية للشريك (بخصوص السيدا) مجهولة أو هناك احتمال عدوى أو اعتداء؟",
          en: "Is the partner's HIV status unknown/untreated, or was this an assault?",
        },
        options: [
          {
            label: { fr: "Oui / Je ne suis pas sûr(e)", ar: "نعم / غير متأكد(ة)", en: "Yes / Unsure" },
            nextNodeId: 'out_emergency_pep_and_ec',
          },
          {
            label: { fr: "Non, risque uniquement de grossesse non désirée", ar: "لا، القلق فقط من حمل غير مرغوب فيه", en: "No, pregnancy prevention is the primary concern" },
            nextNodeId: 'out_ec_optimal_window',
          },
        ],
      },
      out_emergency_pep_and_ec: {
        id: 'out_emergency_pep_and_ec',
        isOutcome: true,
        urgency: 'emergency',
        outcomeTitle: {
          fr: "Urgence Double Protection (< 48h) : Contraception d'urgence + TPE/PEP VIH",
          ar: "طوارئ الحماية المزدوجة (أقل من 48 ساعة): حبة استعجالية + علاج وقائي للسيدا",
          en: "Urgent Dual Protection (< 48h): Emergency Contraception + HIV PEP",
        },
        outcomeSummary: {
          fr: "Vous êtes encore dans la fenêtre critique des 48 heures pour empêcher une éventuelle infection par le VIH et bloquer l'ovulation.",
          ar: "أنت ما زلت في النافذة الزمنية الحرجة (48 ساعة) لمنع عدوى فيروس السيدا المحتملة ومنع حدوث الإباضة.",
          en: "You are still within the critical 48-hour window for HIV post-exposure prophylaxis (PEP) and ovulation suppression.",
        },
        actionSteps: {
          fr: [
            "Rendez-vous immédiatement aux urgences d'un CHU ou dans un service des maladies infectieuses / CDAG pour évaluer la mise sous TPE/PEP (traitement antirétroviral de 28 jours).",
            "Prenez sans attendre la contraception d'urgence (Lévonorgestrel ou Ulipristal, disponible sans ordonnance en pharmacie ou gratuitement à l'ONFP).",
            "Planifiez un bilan IST complet (Chlamydia, Gonocoque, Syphilis) à J+14 et une sérologie VIH de contrôle à 6 semaines.",
            "Si le rapport résulte d'une agression, appelez le 1899 (24h/24) pour protection et accompagnement.",
          ],
          ar: [
            "توجه فوراً إلى قسم الاستعجالي بمستشفى جامعي أو مركز التقصي المرجعي لتقييم وصف العلاج الوقائي (PEP) قبل مرور 48 ساعة.",
            "تناول فوراً حبة منع الحمل الاستعجالية (متوفرة دون وصفة طبية في الصيدليات أو مجاناً بمراكز الديوان الوطني للأسرة ONFP).",
            "قم بإجراء فحص شامل للأمراض المنقولة جنسياً بعد 14 يوماً وتحليل السيدا بعد 6 أسابيع.",
            "في حال وجود إكراه أو اعتداء، اتصل بالرقم الأخضر 1899 على مدار الساعة.",
          ],
          en: [
            "Go immediately to a university hospital emergency unit or infectious diseases / CDAG service within 48 hours for HIV PEP assessment.",
            "Take emergency contraception immediately (Levonorgestrel or Ulipristal, available OTC at pharmacies or free at ONFP centers).",
            "Schedule full STI screening (Chlamydia, Gonorrhea, Syphilis) at day 14 and follow-up HIV testing at 6 weeks.",
            "If this involved coercion or assault, call 1899 (24/7) for immediate protection and support.",
          ],
        },
        recommendedStructureType: 'screening',
        showEmergency1899: true,
      },
      out_ec_optimal_window: {
        id: 'out_ec_optimal_window',
        isOutcome: true,
        urgency: 'priority',
        outcomeTitle: {
          fr: "Fenêtre Optimale Contraception d'Urgence (< 24h à 48h)",
          ar: "الوقت الذهبي لحبة منع الحمل الاستعجالية",
          en: "Optimal Window for Emergency Contraception",
        },
        outcomeSummary: {
          fr: "Plus la pilule d'urgence est prise tôt, plus son efficacité pour retarder l'ovulation est élevée (jusqu'à 95% dans les 24 premières heures).",
          ar: "كلما تم تناول الحبة الاستعجالية أبكر، ارتفعت فاعليتها في تأخير الإباضة (أكثر من 95% خلال أول 24 ساعة).",
          en: "The sooner emergency contraception is taken, the higher its efficacy in delaying ovulation (>95% within 24 hours).",
        },
        actionSteps: {
          fr: [
            "Demandez en pharmacie (sans ordonnance) du Lévonorgestrel (ex: NorLevo) ou de l'Ulipristal (ex: EllaOne), ou rendez-vous gratuitement au centre ONFP le plus proche.",
            "En cas de vomissements dans les 3 heures suivant la prise, consultez un pharmacien ou l'ONFP pour reprendre une dose.",
            "Utilisez un préservatif jusqu'aux prochaines règles et faites un test de grossesse si elles ont plus de 5 jours de retard.",
          ],
          ar: [
            "اطلب من الصيدلية (دون وصفة) حبة ليفونورغيستريل أو أوليبرستال، أو احصل عليها مجاناً في أقرب مركز للديوان الوطني للأسرة (ONFP).",
            "إذا حدث قيء خلال 3 ساعات من تناول الحبة، يجب استشارة الصيدلي أو المركز لإعادة الجرعة.",
            "استخدم الواقي الذكري حتى موعد الدورة القادمة، وأجرِ اختبار حمل إذا تأخرت بأكثر من 5 أيام.",
          ],
          en: [
            "Obtain Levonorgestrel or Ulipristal OTC from any Tunisian pharmacy, or free of charge at an ONFP clinic.",
            "If vomiting occurs within 3 hours of intake, consult a pharmacist or clinic to repeat the dose.",
            "Use condoms until your next period and perform a pregnancy test if menses are delayed over 5 days.",
          ],
        },
        recommendedStructureType: 'clinic',
      },
      out_72h_lng: {
        id: 'out_72h_lng',
        isOutcome: true,
        urgency: 'priority',
        outcomeTitle: {
          fr: "Délai de 48h à 72h : Contraception d'urgence toujours possible",
          ar: "بين 48 و72 ساعة: المنع الاستعجالي لا يزال ممكناً",
          en: "48 to 72 Hours: Emergency Contraception Still Effective",
        },
        outcomeSummary: {
          fr: "Le Lévonorgestrel reste actif jusqu'à 72h et l'Ulipristal jusqu'à 120h. Passé 48h, le TPE VIH n'est généralement plus instauré, mais un dépistage de suivi reste indispensable.",
          ar: "يظل الليفونورغيستريل فعالاً حتى 72 ساعة والأوليبرستال حتى 120 ساعة، مع ضرورة برمجة تحاليل التقصي لاحقاً.",
          en: "Levonorgestrel remains active up to 72h and Ulipristal up to 120h. Follow-up STI/HIV testing should still be scheduled.",
        },
        actionSteps: {
          fr: [
            "Prenez immédiatement une contraception d'urgence (de préférence Ulipristal acétate entre 48h et 72h, ou Lévonorgestrel) en pharmacie ou à l'ONFP.",
            "Réalisez un dépistage IST anonyme à J+14 dans un centre ATL MST Sida / ONFP.",
            "Faites un test de grossesse urinaire à J+21 après le rapport (ou dès le moindre retard de règles).",
          ],
          ar: [
            "تناولي الحبة الاستعجالية فوراً من الصيدلية أو مركز ONFP (يفضل أوليبرستال أو ليفونورغيستريل قبل إتمام 72 ساعة).",
            "برمج فحصاً سرياً ومجانياً للأمراض المنقولة جنسياً بعد 14 يوماً في مراكز ATL أو ONFP.",
            "قم باختبار حمل بعد 21 يوماً من العلاقة إذا تأخرت الدورة.",
          ],
          en: [
            "Take emergency contraception immediately (Ulipristal preferred as 72h approaches, or Levonorgestrel) via pharmacy or ONFP.",
            "Schedule anonymous STI testing at day 14 at an ATL MST Sida or ONFP center.",
            "Perform a pregnancy test 21 days after exposure if menses are delayed.",
          ],
        },
        recommendedStructureType: 'clinic',
      },
      out_120h_upa: {
        id: 'out_120h_upa',
        isOutcome: true,
        urgency: 'priority',
        outcomeTitle: {
          fr: "Entre 72h et 120h (J3 à J5) : Ulipristal ou DIU au Cuivre d'urgence",
          ar: "بين 3 و5 أيام: أوليبرستال أو اللولب النحاسي الاستعجالي",
          en: "72h to 120h (Days 3–5): Ulipristal or Emergency Copper IUD",
        },
        outcomeSummary: {
          fr: "Après 72h, le Lévonorgestrel classique n'est plus suffisant. Il existe encore deux solutions médicales efficaces jusqu'à 5 jours.",
          ar: "بعد 72 ساعة تقل فاعلية الحبة الكلاسيكية، لكن تبقى هناك حلول طبية فعالة حتى اليوم الخامس.",
          en: "Beyond 72h, standard Levonorgestrel is ineffective, but Ulipristal acetate and emergency copper IUDs work up to day 5.",
        },
        actionSteps: {
          fr: [
            "Demandez l'Acétate d'Ulipristal (efficace jusqu'à 120 heures / 5 jours) ou consultez immédiatement un gynécologue / centre ONFP pour la pose d'un DIU au cuivre d'urgence.",
            "Effectuez un dépistage IST/VIH complet dans un centre CCDAG / ATL MST Sida entre J+14 et S+6.",
          ],
          ar: [
            "اسألي عن حبوب أوليبرستال (فعالة حتى 5 أيام / 120 ساعة) أو استشيري طبيب نساء / مركز ONFP لتركيب لولب نحاسي استعجالي.",
            "قومي بتحليل تقصي الأمراض المنقولة جنسياً بين اليوم 14 والأسبوع السادس.",
          ],
          en: [
            "Request Ulipristal acetate (effective up to 120h / 5 days) or consult a gynecologist / ONFP clinic for an emergency copper IUD.",
            "Complete anonymous STI/HIV screening between day 14 and week 6.",
          ],
        },
        recommendedStructureType: 'clinic',
      },
      out_over_5days: {
        id: 'out_over_5days',
        isOutcome: true,
        urgency: 'routine',
        outcomeTitle: {
          fr: "Plus de 5 jours : Dépistage, Test de Grossesse & Orientation ONFP",
          ar: "أكثر من 5 أيام: إجراء اختبار الحمل وتقصي الأمراض المنقولة جنسياً",
          en: "More than 5 Days: Pregnancy Testing, STI Screening & ONFP Care",
        },
        outcomeSummary: {
          fr: "La fenêtre de contraception d'urgence est dépassée. L'enjeu est maintenant de vérifier sereinement votre statut et de choisir une protection adaptée.",
          ar: "انتهت مهلة منع الحمل الاستعجالي، والمطلوب الآن هو التثبت الطبي الدقيق والاطمئنان عبر التحاليل السرية.",
          en: "The emergency contraception window has passed. Focus now on reliable testing and confidential medical counseling.",
        },
        actionSteps: {
          fr: [
            "Effectuez un test de grossesse urinaire dès 14 à 21 jours après le rapport (ou prise de sang bêta-hCG en laboratoire).",
            "Consultez gratuitement un centre ONFP (tél. 80 100 344) pour un accompagnement confidentiel et sans jugement quel que soit le résultat.",
            "Planifiez un dépistage IST complet (Chlamydia, Syphilis, Hépatite B, VIH à 6 semaines) à l'ATL MST Sida ou à l'ONFP.",
          ],
          ar: [
            "أجري اختبار حمل بولي بعد 14 إلى 21 يوماً من العلاقة (أو تحليل دم bêta-hCG في المخبر).",
            "توجهي بسرية تامة إلى أقرب مركز للديوان الوطني للأسرة (ONFP) للحصول على الرعاية والتوجيه مهما كانت النتيجة.",
            "قومي بفحص شامل للأمراض المنقولة جنسياً مجاناً في مراكز ATL أو ONFP.",
          ],
          en: [
            "Take a urine pregnancy test 14–21 days after exposure (or a lab serum beta-hCG blood test).",
            "Visit an ONFP clinic confidentially (helpline 80 100 344) for medical options and support regardless of the result.",
            "Schedule comprehensive STI screening and a 6-week HIV test at ATL MST Sida or ONFP.",
          ],
        },
        recommendedStructureType: 'clinic',
      },
    },
  },
  {
    id: 'tree-sti-symptoms',
    category: 'sti',
    title: {
      fr: "Brûlures, pertes inhabituelles ou doute IST",
      ar: "أعراض حرقان، إفرازات غير عادية أو شك في عدوى جنسية",
      en: "Burning, unusual discharge, or STI concern",
    },
    subtitle: {
      fr: "Démarche clinique sûre : éviter l'automédication et accéder au dépistage gratuit et anonyme.",
      ar: "التصرف الطبي السليم: تجنب الأدوية العشوائية والتوجه للتحليل السري والمجاني.",
      en: "Safe clinical guidance: avoiding self-medication and accessing free anonymous testing.",
    },
    estimatedTime: { fr: "1 min", ar: "دقيقة واحدة", en: "1 min" },
    rootNodeId: 'q_symptoms',
    nodes: {
      q_symptoms: {
        id: 'q_symptoms',
        question: {
          fr: "Avez-vous actuellement des symptômes physiques (brûlures urinaires, écoulement, bouton/plaie génitale, douleur pelvienne ou fièvre) ?",
          ar: "هل تشعر حالياً بأعراض جسدية (حرقان عند التبول، إفرازات غريبة، قرحة أو ألم في أسفل البطن أو حرارة)؟",
          en: "Are you currently experiencing physical symptoms (painful urination, discharge, genital sore, pelvic pain, or fever)?",
        },
        options: [
          {
            label: { fr: "Oui, douleur intense, fièvre ou plaie génitale", ar: "نعم، ألم حاد، حرارة أو قرحة تناسلية", en: "Yes, severe pain, fever, or genital sore" },
            nextNodeId: 'out_urgent_medical_eval',
          },
          {
            label: { fr: "Oui, gêne modérée (brûlures légères / pertes)", ar: "نعم، أعراض خفيفة (حرقان بسيط أو إفرازات)", en: "Yes, mild discomfort (burning / discharge)" },
            nextNodeId: 'out_clinical_swab',
          },
          {
            label: { fr: "Non, aucun symptôme mais rapport non protégé récent", ar: "لا، بدون أعراض لكن بعد علاقة غير محمية", en: "No symptoms, just a recent unprotected exposure" },
            nextNodeId: 'out_asymptomatic_screening',
          },
        ],
      },
      out_urgent_medical_eval: {
        id: 'out_urgent_medical_eval',
        isOutcome: true,
        urgency: 'emergency',
        outcomeTitle: {
          fr: "Consultation médicale rapide recommandée (sous 24h)",
          ar: "استشارة طبية عاجلة موصى بها خلال 24 ساعة",
          en: "Prompt Medical Evaluation Recommended (Within 24h)",
        },
        outcomeSummary: {
          fr: "Une fièvre associée à des douleurs pelviennes ou un chancre/ulcère nécessite un examen médical rapide pour prévenir toute complication (salpingite, syphilis).",
          ar: "وجود حرارة مع آلام الحوض أو تقرحات يتطلب فحصاً طبياً سريعاً لتفادي أي مضاعفات.",
          en: "Fever with pelvic pain or a genital ulcer requires prompt clinical evaluation to prevent complications.",
        },
        actionSteps: {
          fr: [
            "Ne prenez aucun antibiotique ou ovule sans prélèvement : cela fausse le diagnostic et peut rendre l'infection chronique.",
            "Consultez dès aujourd'hui un médecin, gynécologue, urologue ou un centre ONFP / urgences hospitalières.",
            "Suspendez tout rapport sexuel jusqu'à la fin du traitement et prévenez votre partenaire pour un traitement simultané.",
          ],
          ar: [
            "لا تتناول أي مضاد حيوي بدون وصفة وتحليل لأن ذلك يخفي الأعراض ولا يعالج العدوى جذرياً.",
            "راجع اليوم طبيباً مختصاً أو مركز ONFP أو قسم الاستعجالي.",
            "توقف عن العلاقات الجنسية حتى تمام الشفاء مع ضرورة فحص وعلاج الشريك.",
          ],
          en: [
            "Do not take leftover antibiotics or creams; they mask results without curing the underlying pathogen.",
            "See a doctor, gynecologist, urologist, ONFP clinic, or emergency clinic today.",
            "Abstain from sexual contact until treatment is complete and ensure your partner is tested/treated.",
          ],
        },
        recommendedStructureType: 'clinic',
      },
      out_clinical_swab: {
        id: 'out_clinical_swab',
        isOutcome: true,
        urgency: 'priority',
        outcomeTitle: {
          fr: "Bilan microbiologique ciblé — Pas d'automédication",
          ar: "تحليل مخبري دقيق — تجنب العلاج الذاتي",
          en: "Targeted Microbiological Testing — Avoid Self-Medication",
        },
        outcomeSummary: {
          fr: "Plusieurs infections (mycose, vaginose, chlamydia, gonocoque, trichomonas) donnent des symptômes similaires mais exigent des traitements différents.",
          ar: "تتشابه أعراض الفطريات والبكتيريا لكن كل حالة تتطلب علاجاً مختلفاً ومحدداً.",
          en: "Yeast, bacterial vaginosis, chlamydia, and gonorrhea look similar but require completely different prescriptions.",
        },
        actionSteps: {
          fr: [
            "Consultez un centre ONFP ou un médecin pour un prélèvement précis avant tout traitement.",
            "Faites un dépistage sanguin/urinaire complémentaire gratuit et anonyme (ATL MST Sida / CCDAG).",
            "Utilisez des préservatifs systématiquement dès la reprise des rapports.",
          ],
          ar: [
            "استشر طبيباً أو مركز ONFP لإجراء مسحة أو تحليل بولي دقيق قبل تناول أي دواء.",
            "أجرِ فحصاً مكملاً مجانياً وسرياً في مراكز ATL MST SIDA أو الديوان الوطني للأسرة.",
            "التزم باستخدام الواقي الذكري بانتظام بعد الشفاء.",
          ],
          en: [
            "Visit an ONFP clinic or physician for an accurate swab/urine test before starting treatment.",
            "Complete free anonymous blood/urine STI testing at ATL MST Sida or CCDAG.",
            "Use condoms consistently once treatment is completed.",
          ],
        },
        recommendedStructureType: 'screening',
      },
      out_asymptomatic_screening: {
        id: 'out_asymptomatic_screening',
        isOutcome: true,
        urgency: 'routine',
        outcomeTitle: {
          fr: "Dépistage Anonyme & Gratuit (Respect des périodes fenêtres)",
          ar: "التقصي السري والمجاني مع احترام المدة المخبرية",
          en: "Free Anonymous Screening (Respecting Window Periods)",
        },
        outcomeSummary: {
          fr: "70% des IST comme la Chlamydia sont silencieuses. Seul un test de laboratoire permet de savoir avec certitude.",
          ar: "أكثر من 70% من التعفنات مثل الكلاميديا تمر دون أعراض، ولا يكشفها إلا التحليل المخبري.",
          en: "Up to 70% of STIs like Chlamydia cause no symptoms. Laboratory testing is the only reliable confirmation.",
        },
        actionSteps: {
          fr: [
            "À partir de J+14 après le rapport : test PCR urinaire/vaginal pour Chlamydia et Gonocoque.",
            "À partir de 6 semaines (J+42) : sérologie VIH 4e génération, Syphilis et Hépatite B (gratuit et anonyme dans les centres ATL MST Sida et ONFP, sans carte d'identité).",
          ],
          ar: [
            "ابتداءً من اليوم 14 بعد العلاقة: تحليل الكلاميديا والسيلان.",
            "ابتداءً من الأسبوع السادس (42 يوماً): تحليل السيدا والزهري والتهاب الكبد ب مجاناً وبسرية تامة في مراكز ATL أو ONFP دون الحاجة لبطاقة تعريف.",
          ],
          en: [
            "From Day 14 post-exposure: urine/vaginal PCR screening for Chlamydia and Gonorrhea.",
            "From Week 6 (Day 42): 4th-generation HIV, Syphilis, and Hepatitis B testing free and anonymously at ATL MST Sida or ONFP.",
          ],
        },
        recommendedStructureType: 'screening',
      },
    },
  },
  {
    id: 'tree-digital-blackmail-safety',
    category: 'safety',
    title: {
      fr: "Chantage aux photos, harcèlement ou agression",
      ar: "ابتزاز بالصور، تحرش جنسي أو اعتداء",
      en: "Photo blackmail, harassment, or sexual assault",
    },
    subtitle: {
      fr: "Protocole d'urgence Loi 58-2017 et numéros de protection immédiats en Tunisie (1899 / 197).",
      ar: "بروتوكول الحماية الفورية وفق القانون عدد 58 وأرقام الطوارئ بتونس (1899 / 197).",
      en: "Emergency Law 58-2017 protection steps and 24/7 Tunisian helplines (1899 / 197).",
    },
    estimatedTime: { fr: "1 min", ar: "دقيقة واحدة", en: "1 min" },
    rootNodeId: 'q_situation_type',
    nodes: {
      q_situation_type: {
        id: 'q_situation_type',
        question: {
          fr: "Quelle situation vivez-vous actuellement ?",
          ar: "ما هي الوضعية التي تواجهها حالياً؟",
          en: "Which situation are you currently facing?",
        },
        options: [
          {
            label: { fr: "Danger physique immédiat ou agression récente", ar: "خطر جسدي فوري أو اعتداء حديث", en: "Immediate physical danger or recent assault" },
            nextNodeId: 'out_assault_emergency',
          },
          {
            label: { fr: "Chantage / menace de publier des photos ou vidéos intimes", ar: "ابتزاز أو تهديد بنشر صور أو فيديوهات خاصة", en: "Blackmail / threat to leak intimate photos or videos" },
            nextNodeId: 'out_blackmail_steps',
          },
          {
            label: { fr: "Harcèlement moral ou sexuel (rue, université, travail, famille)", ar: "تحرش معنوي أو جنسي (الشارع، الجامعة، العمل، العائلة)", en: "Sexual or psychological harassment (street, campus, work, home)" },
            nextNodeId: 'out_harassment_legal',
          },
        ],
      },
      out_assault_emergency: {
        id: 'out_assault_emergency',
        isOutcome: true,
        urgency: 'emergency',
        outcomeTitle: {
          fr: "Urgence Absolue : Sécurité, Soins < 48h & Brigade Spécialisée",
          ar: "حالة طوارئ قصوى: الحماية الفورية، العلاج السريع والفرقة المختصة",
          en: "Critical Emergency: Immediate Safety, Medical Care (<48h) & Specialized Unit",
        },
        outcomeSummary: {
          fr: "Mettez-vous immédiatement en sécurité. Vous bénéficiez d'une protection totale selon la Loi Organique 58-2017.",
          ar: "ابتعد فوراً إلى مكان آمن. القانون الأساسي عدد 58 يحميك ويوفر لك الرعاية والسرية.",
          en: "Move to a safe location immediately. Tunisian Organic Law 58-2017 guarantees protection and care.",
        },
        actionSteps: {
          fr: [
            "Appelez le 197 (Police), le 193 (Garde Nationale) ou le 1899 (Ligne Verte 24h/24) si vous êtes en danger.",
            "Rendez-vous aux urgences hospitalières (< 48h) pour les soins d'urgence (TPE VIH, contraception d'urgence) et le Certificat Médical Initial.",
            "Évitez si possible de vous laver ou de jeter vos vêtements avant l'examen médico-légal.",
            "Demandez à être reçu(e) par la brigade spécialisée dans la lutte contre les violences (accueil confidentiel obligatoire).",
          ],
          ar: [
            "اتصل فوراً بـ 197 (الشرطة)، 193 (الحرس الوطني) أو 1899 (الرقم الأخضر 24/24).",
            "توجه لقسم الاستعجالي قبل مرور 48 ساعة لتلقي العلاج الوقائي والشهادة الطبية الأولية.",
            "إن أمكن، لا تغتسل ولا تغير ملابسك قبل الفحص الطبي لحفظ الأدلة.",
            "اطلب التوجه إلى الفرقة المختصة في مكافحة العنف لضمان الاستقبال السري والمحترم.",
          ],
          en: [
            "Call 197 (Police), 193 (National Guard), or 1899 (24/7 Helpline) immediately if in danger.",
            "Go to hospital emergency services (<48h) for HIV PEP, emergency contraception, and an initial medical certificate.",
            "If safe, avoid showering or washing clothes prior to medical examination.",
            "Request the specialized Law 58 protection brigade for confidential, trained intake.",
          ],
        },
        recommendedStructureType: 'crisis_shelter',
        showEmergency1899: true,
      },
      out_blackmail_steps: {
        id: 'out_blackmail_steps',
        isOutcome: true,
        urgency: 'emergency',
        outcomeTitle: {
          fr: "Plan d'action Anti-Chantage Numérique (Loi 58-2017)",
          ar: "خطة الحماية من الابتزاز الإلكتروني (القانون 58)",
          en: "Digital Blackmail Protection Plan (Law 58-2017)",
        },
        outcomeSummary: {
          fr: "Le chantage sexuel numérique est un crime puni par la loi tunisienne, même si les photos ont été envoyées volontairement au départ.",
          ar: "الابتزاز الرقمي جريمة يعاقب عليها القانون بالسجن، حتى وإن تم إرسال الصور طواعية في البداية.",
          en: "Digital sexual extortion is a criminal offense in Tunisia, even if images were originally shared voluntarily.",
        },
        actionSteps: {
          fr: [
            "Ne versez jamais d'argent et coupez toute négociation avec le maître-chanteur.",
            "Faites des captures d'écran complètes (messages, profil URL, identifiant, numéro) AVANT de bloquer le compte.",
            "Appelez le 1899 (24h/24) ou contactez l'ATFD / une brigade spécialisée Loi 58 (197 / 193) avec vos captures d'écran.",
            "Sécurisez vos comptes (changez les mots de passe, activez la double authentification) et demandez le retrait d'images via StopNCII.org si besoin.",
          ],
          ar: [
            "لا تدفع أي مبلغ مالي وتوقف تماماً عن التفاوض مع المبتز.",
            "التقط صوراً للشاشة (Screenshots) للرسائل والحساب ورقم الهاتف قبل حظر المبتز.",
            "اتصل بالرقم 1899 (24/24) أو بالفرقة المختصة في العنف أو جمعية ATFD لتقديم الشكاية.",
            "قم بتأمين حساباتك وتغيير كلمات السر وتفعيل التحقق بخطوتين.",
          ],
          en: [
            "Never pay money or send further images; stop negotiating immediately.",
            "Take full screenshots (messages, profile URLs, phone numbers) BEFORE blocking the account.",
            "Call 1899 (24/7) or bring your evidence to a Law 58 specialized police unit (197 / 193) or ATFD.",
            "Secure your accounts with strong passwords and 2FA; use StopNCII.org to block image re-uploads.",
          ],
        },
        recommendedStructureType: 'crisis_shelter',
        showEmergency1899: true,
      },
      out_harassment_legal: {
        id: 'out_harassment_legal',
        isOutcome: true,
        urgency: 'priority',
        outcomeTitle: {
          fr: "Accompagnement Écoute, Juridique & Psychologique (1899 / ATFD)",
          ar: "مرافقة نفسية وقانونية لحالات التحرش (1899 / ATFD)",
          en: "Psychological & Legal Support for Harassment (1899 / ATFD)",
        },
        outcomeSummary: {
          fr: "La Loi 58-2017 sanctionne tout harcèlement sexuel dans l'espace public, professionnel, scolaire ou domestique.",
          ar: "القانون عدد 58 يعاقب التحرش في الفضاء العام، الجامعات، مقرات العمل والأسرة.",
          en: "Law 58-2017 penalizes sexual harassment in public spaces, campuses, workplaces, and homes.",
        },
        actionSteps: {
          fr: [
            "Notez les dates, heures, lieux et témoins éventuels ou messages conservés.",
            "Appelez gratuitement le 1899 pour être guidé(e) par des psychologues et juristes en toute confidentialité.",
            "Prenez rendez-vous dans un centre d'écoute (ATFD, ONFP ou cellule universitaire d'écoute) pour décider sereinement de vos démarches.",
          ],
          ar: [
            "سجل التواريخ والأوقات والرسائل أو أسماء الشهود إن وجدوا.",
            "اتصل مجاناً بالرقم الأخضر 1899 للتحدث مع مختصين نفسيين وقانونيين بسرية.",
            "تواصل مع مراكز الإصغاء (ATFD أو ONFP) للحصول على مرافقة شاملة.",
          ],
          en: [
            "Document dates, times, locations, messages, and any witnesses.",
            "Call 1899 free of charge for confidential guidance from psychologists and legal advisors.",
            "Connect with a listening center (ATFD or ONFP) to plan your next steps safely.",
          ],
        },
        recommendedStructureType: 'crisis_shelter',
        showEmergency1899: true,
      },
    },
  },
  {
    id: 'tree-mental-distress',
    category: 'pregnancy',
    title: {
      fr: "Anxiété aiguë, honte ou peur de la première fois",
      ar: "قلق حاد، شعور بالذنب أو خوف من العلاقة الأولى",
      en: "Acute anxiety, shame, or fear of first intimacy",
    },
    subtitle: {
      fr: "Repères psychosexuels bienveillants : respiration, vaginisme et soutien psychologique adapté aux jeunes.",
      ar: "توجيهات نفسية وجنسية علمية: تهدئة التوتر، التشنج المهبلي وطلب المساندة النفسية.",
      en: "Compassionate psychosexual guidance: calming anxiety, vaginismus care, and youth mental health.",
    },
    estimatedTime: { fr: "1 min", ar: "دقيقة واحدة", en: "1 min" },
    rootNodeId: 'q_distress_nature',
    nodes: {
      q_distress_nature: {
        id: 'q_distress_nature',
        question: {
          fr: "Qu'est-ce qui vous pèse le plus en ce moment ?",
          ar: "ما الذي يسبب لك أكبر ضغط نفسي حالياً؟",
          en: "What is weighing on you the most right now?",
        },
        options: [
          {
            label: { fr: "Douleur ou blocage physique / peur de la pénétration", ar: "ألم أو تشنج جسدي وخوف من الإيلاج", en: "Physical pain/spasm or fear of penetration" },
            nextNodeId: 'out_vaginismus_guidance',
          },
          {
            label: { fr: "Anxiété de performance, stress ou honte persistante", ar: "قلق الأداء، توتر شديد أو شعور دائم بالذنب", en: "Performance anxiety, stress, or persistent shame" },
            nextNodeId: 'out_performance_calm',
          },
          {
            label: { fr: "Détresse psychologique intense, isolement ou idées noires", ar: "ضائقة نفسية حادة، عزلة أو أفكار مؤذية للنفس", en: "Severe emotional distress, isolation, or dark thoughts" },
            nextNodeId: 'out_mental_emergency',
          },
        ],
      },
      out_vaginismus_guidance: {
        id: 'out_vaginismus_guidance',
        isOutcome: true,
        urgency: 'priority',
        outcomeTitle: {
          fr: "Blocage réflexe / Vaginisme : Un trouble fréquent qui se soigne (> 90%)",
          ar: "التشنج المهبلي اللاإرادي: حالة شائعة قابلة للشفاء بنسبة تفوق 90%",
          en: "Involuntary Spasm / Vaginismus: Common & Highly Treatable (>90%)",
        },
        outcomeSummary: {
          fr: "Vous n'êtes ni 'anormale' ni fautive. Il s'agit d'un réflexe musculaire involontaire de défense qui disparaît avec une prise en charge bienveillante.",
          ar: "لستِ وحدك ولستِ مخطئة. إنه رد فعل عضلي لاإرادي يمكن علاجه تماماً بمرافقة طبية لطيفة.",
          en: "Nothing is broken. This involuntary pelvic protection reflex resolves with gentle multidisciplinary care.",
        },
        actionSteps: {
          fr: [
            "Stoppez toute tentative forcée ou douloureuse : la douleur renforce le réflexe de contraction.",
            "Pratiquez la respiration abdominale lente et consultez l'article clinique sur le vaginisme dans la plateforme.",
            "Prenez rendez-vous avec un(e) sexologue clinicien(ne) ou un centre ONFP pour un suivi TCC + rééducation pelvienne en douceur.",
          ],
          ar: [
            "توقفي فوراً عن أي محاولة مؤلمة أو قسرية لأن الألم يثبت التشنج العضلي.",
            "مارسي تمارين التنفس البطني الهادئ واطلعي على المقال العلمي حول التشنج المهبلي بالمنصة.",
            "احجزي استشارة سرية مع أخصائي علم الجنس أو مركز ONFP للعلاج المعرفي وإعادة التأهيل.",
          ],
          en: [
            "Pause all painful or forced penetration attempts, as pain reinforces the protective muscle reflex.",
            "Practice slow diaphragmatic breathing and read our clinical vaginismus guide.",
            "Consult a clinical sexologist or ONFP specialist for gentle CBT and pelvic floor relaxation.",
          ],
        },
        recommendedStructureType: 'mental_health',
      },
      out_performance_calm: {
        id: 'out_performance_calm',
        isOutcome: true,
        urgency: 'routine',
        outcomeTitle: {
          fr: "Apaiser le stress et restaurer le plaisir sans pression",
          ar: "تهدئة القلق واستعادة التوازن دون ضغط الأداء",
          en: "Calming Performance Stress & Restoring Safety",
        },
        outcomeSummary: {
          fr: "L'anxiété active l'adrénaline, ce qui bloque biologiquement l'excitation (érection ou lubrification). Le problème vient de la pression mentale, pas d'une faiblesse.",
          ar: "التوتر يرفع الأدرينالين مما يعيق الاستجابة الجنسية طبيعياً. المشكلة في الضغط النفسي وليست ضعفاً جسدياً.",
          en: "Anxiety triggers adrenaline, which physiologically blocks arousal. The root is mental pressure, not physical weakness.",
        },
        actionSteps: {
          fr: [
            "Communiquez ouvertement avec votre partenaire : retirez la 'performance' et privilégiez la tendresse sans objectif imposé.",
            "Explorez nos articles 'Santé mentale & Bien-être' sur la régulation émotionnelle et la respiration.",
            "Si le malaise persiste au-delà de quelques semaines, consultez un sexologue ou psychologue (CHU / ONFP).",
          ],
          ar: [
            "تحدث بصراحة مع شريكك لتخفيف ضغط 'النجاح الفوري' والتركيز على الأمان العاطفي.",
            "اقرأ مقالات 'الصحة النفسية والرفاه' حول تهدئة التوتر وبناء الثقة.",
            "إذا استمر الانزعاج، استشر أخصائياً نفسياً أو مختصاً في علم الجنس.",
          ],
          en: [
            "Talk openly with your partner to remove performance pressure and prioritize mutual comfort.",
            "Explore our Mental Health & Well-being guides on emotional regulation and self-compassion.",
            "If distress persists beyond a few weeks, consult a sexologist or youth mental health clinic.",
          ],
        },
        recommendedStructureType: 'mental_health',
      },
      out_mental_emergency: {
        id: 'out_mental_emergency',
        isOutcome: true,
        urgency: 'emergency',
        outcomeTitle: {
          fr: "Soutien Psychologique Immédiat — Vous méritez d'être écouté(e)",
          ar: "دعم نفسي فوري — لست وحدك ونحن هنا لمساعدتك",
          en: "Immediate Mental Health Support — Help Is Available Now",
        },
        outcomeSummary: {
          fr: "Lorsque la souffrance psychique devient envahissante, parler immédiatement à un professionnel ou un proche protège votre vie et allège la charge.",
          ar: "عندما يشتد الألم النفسي، التحدث الفوري مع مختص أو شخص موثوق يحميك ويخفف عنك العبء.",
          en: "When emotional pain feels overwhelming, reaching out to a professional or trusted person immediately helps carry the weight safely.",
        },
        actionSteps: {
          fr: [
            "Appelez le 1899 (écoute 24h/24) ou le 190 (SAMU / urgence médicale) si vous êtes en détresse aiguë.",
            "Ne restez pas seul(e) dans votre chambre : appelez un ami de confiance ou rapprochez-vous d'un service d'urgences CHU (ex. CHU Razi, Farhat Hached, Hédi Chaker).",
            "Parlez-en avec Amel ou posez une question anonyme sur le forum si vous avez besoin d'un premier relais.",
          ],
          ar: [
            "اتصل فوراً بالرقم 1899 (24/24) أو 190 (الإسعاف الطبي) إذا كانت حالتك النفسية حادة.",
            "لا تبقَ بمفردك: تواصل مع صديق موثوق أو توجه لأقرب مستشفى جامعي أو مركز إصغاء.",
          ],
          en: [
            "Call 1899 (24/7 listening line) or 190 (emergency medical services) if you are in acute distress.",
            "Do not stay alone: reach out to a trusted friend or go to the nearest university hospital emergency unit.",
          ],
        },
        recommendedStructureType: 'mental_health',
        showEmergency1899: true,
      },
    },
  },
];
