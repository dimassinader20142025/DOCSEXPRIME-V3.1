import { ClinicalGuide } from '../types';

export const clinicalGuides: ClinicalGuide[] = [
  {
    id: 'guide-plissit-youth',
    category: 'anamnesis',
    title: {
      fr: "Grille d'Anamnèse Sexologique Bienveillante (Modèle PLISSIT & 5P)",
      ar: "شبكة المقابلة السريرية الرحيمة للشباب (نموذج PLISSIT و 5P)",
      en: "Youth-Friendly Sexological History Guide (PLISSIT & 5P Model)",
    },
    objective: {
      fr: "Instaurer un climat de sécurité psychologique chez le jeune consultant (15-25 ans) pour recueillir une anamnèse fiable sans moralisation ni biais hétéronormatif.",
      ar: "بناء مناخ آمن نفسياً للشاب المراجع (15-25 سنة) لجمع المعطيات الطبية بدقة دون أحكام أخلاقية.",
      en: "Establish psychological safety for young patients (15–25) to gather an accurate sexual and relational history without judgment.",
    },
    targetAudience: {
      fr: "Sexologues cliniciens, médecins généralistes, gynécologues, sages-femmes et psychologues.",
      ar: "أخصائيو علم الجنس، الأطباء العامون، أطباء النساء، القابلات والأخصائيون النفسانيون.",
      en: "Clinical sexologists, general practitioners, gynecologists, midwives, and psychologists.",
    },
    consultationSteps: {
      fr: [
        "1. Ouverture & Confidentialité : Rappeler explicitement le secret médical dès les 2 premières minutes, même en présence initiale d'un accompagnant.",
        "2. P — Permission (Modèle PLISSIT) : Demander l'autorisation avant d'aborder l'intimité ('Puis-je vous poser quelques questions sur votre vie affective et sexuelle ?').",
        "3. LI — Information Limitée : Corriger immédiatement les mythes anxieux (anatomie de l'hymen, normalité du désir, variation de la réponse sexuelle).",
        "4. Explorer les 5P (CDC) : Partenaires, Pratiques, Protection contre les grossesses, Prévention des IST, Antécédents/Plaisir & Consentement.",
        "5. Clôture : Reformuler la demande principale, co-construire un objectif réaliste et remettre un contact fiable (ONFP / 1899 si besoin).",
      ],
      ar: [
        "1. الافتتاح والسرية: التأكيد الصريح على السر المهني منذ الدقائق الأولى.",
        "2. الاستئذان (Permission - PLISSIT): طلب الإذن قبل طرح الأسئلة الحميمة باحترام.",
        "3. المعلومة العلمية المركزة: تصحيح الخرافات المسببة للقلق فوراً (تشريح الغشاء، اختلاف الرغبة).",
        "4. استكشاف محاور 5P: الشركاء، الممارسات، الوقاية من الحمل، الوقاية من الأمراض، السوابق والرضا.",
        "5. الختام: تلخيص خطة المتابعة وتزويد المراجع بمصادر موثوقة (ONFP / 1899).",
      ],
      en: [
        "1. Confidentiality Framing: Explicitly state medical secrecy within the first two minutes.",
        "2. P — Permission (PLISSIT): Ask permission before exploring intimate topics.",
        "3. LI — Limited Information: Immediately normalize anatomy and dismantle anxiety-inducing myths.",
        "4. Assess the 5Ps (CDC): Partners, Practices, Pregnancy prevention, Protection from STIs, Past history & Pleasure/Consent.",
        "5. Closure: Summarize shared goals and provide trusted referral contacts (ONFP / 1899).",
      ],
    },
    keyQuestions: {
      fr: [
        "« Qu'est-ce qui vous amène aujourd'hui et qu'aimeriez-vous éclaircir en priorité ? »",
        "« Dans vos relations actuelles ou passées, vous sentez-vous écouté(e) et libre de dire non ? »",
        "« Utilisez-vous une méthode pour vous protéger des grossesses ou des infections, et cela vous convient-il ? »",
      ],
      ar: [
        "« ما الذي يشغلك اليوم بشكل أساسي وما الأولوية التي تود العمل عليها؟ »",
        "« في علاقاتك، هل تشعر بالأمان والقدرة الحقيقية على التعبير عن القبول أو الرفض؟ »",
        "« هل تستخدم وسيلة وقاية من الحمل أو العدوى، وهل تشعر بالارتياح معها؟ »",
      ],
      en: [
        "\"What brings you here today, and what is your top priority to clarify?\"",
        "\"In your relationships, do you feel heard and completely free to say no?\"",
        "\"Are you currently using any protection against pregnancy or STIs, and does it work comfortably for you?\"",
      ],
    },
    redFlags: {
      fr: [
        "Signes de coercition relationnelle, contrôle du téléphone, ou différence d'âge marquée chez un(e) mineur(e).",
        "Douleur génito-pelvienne persistante associée à une détresse conjugale ou pression familiale.",
        "Idéation suicidaire ou isolement massif consécutif à un chantage numérique.",
      ],
      ar: [
        "مؤشرات الإكراه العاطفي، مراقبة الهاتف، أو استغلال قاصر.",
        "آلام حوضية مستمرة مرتبطة بضغط أسري أو زوجي.",
        "أفكار انتحارية أو عزلة حادة ناتجة عن ابتزاز إلكتروني.",
      ],
      en: [
        "Signs of relational coercion, digital surveillance, or power imbalance involving a minor.",
        "Persistent genito-pelvic pain linked to marital or family pressure.",
        "Suicidal ideation or acute withdrawal following digital extortion.",
      ],
    },
    legalAndReferral: {
      fr: "Code de Déontologie Médicale (CNOM Tunisie) & Loi Organique n° 58-2017. En cas de suspicion de violence sur mineur, coordination obligatoire avec le Délégué à la Protection de l'Enfance (DPE).",
      ar: "مجلة واجبات الطبيب التونسية والقانون الأساسي عدد 58-2017. عند الاشتباه في عنف ضد قاصر، يجب التنسيق مع مندوب حماية الطفولة.",
      en: "Tunisian Medical Ethics Code (CNOM) & Law No. 58-2017. Mandatory coordination with the Child Protection Delegate (DPE) when minor abuse is suspected.",
    },
    references: "Annon, J. S. (1976). The PLISSIT model. Journal of Sex Education and Therapy. · CDC (2021). A Guide to Taking a Sexual History.",
  },
  {
    id: 'guide-vaginismus-protocol',
    category: 'protocol',
    title: {
      fr: "Fiche Protocole : Vaginisme & Trouble avec Douleur à la Pénétration (DSM-5-TR)",
      ar: "بروتوكول عيادي: التشنج المهبلي وعسر الجماع (DSM-5-TR)",
      en: "Clinical Protocol: Vaginismus & Genito-Pelvic Pain Disorder (DSM-5-TR)",
    },
    objective: {
      fr: "Structurer le diagnostic différentiel et l'accompagnement en 4 étapes du vaginisme primaire ou secondaire, fréquent chez les jeunes couples en Tunisie.",
      ar: "هيكلة التشخيص التفريقي والخطة العلاجية ذات المراحل الأربع للتشنج المهبلي.",
      en: "Structure differential diagnosis and 4-step multidisciplinary care for primary or secondary vaginismus.",
    },
    targetAudience: {
      fr: "Sexologues cliniciens, gynécologues, kinésithérapeutes pelvi-périnéaux.",
      ar: "أخصائيو علم الجنس، أطباء النساء، أخصائيو العلاج الطبيعي للحوض.",
      en: "Clinical sexologists, gynecologists, pelvic floor physiotherapists.",
    },
    consultationSteps: {
      fr: [
        "1. Écoute & Déculpabilisation : Expliquer que le spasme du muscle pubo-coccygien est un réflexe involontaire protecteur (taux de guérison > 90%).",
        "2. Examen gynécologique différé ou pédagogique : Ne jamais imposer de spéculum dès la 1re séance ; privilégier l'auto-observation au miroir si acceptée.",
        "3. Psychoéducation + TCC : Restructurer les peurs liées à l'hymen/saignement et prescrire un moratoire temporaire sur la pénétration coïtale.",
        "4. Travail corporel gradué : Respiration diaphragmatique, relâchement pelvien (Kegel inversé), puis progression autonome avec dilatateurs en silicone + lubrifiant à base d'eau.",
      ],
      ar: [
        "1. الإصغاء ونزع الشعور بالذنب: شرح الطبيعة العضلية اللاإرادية للتشنج (نسبة شفاء > 90%).",
        "2. تأجيل الفحص الطبي المهبلي إذا كان يثير الذعر، والاكتفاء بالتوضيح التشريحي البصري.",
        "3. العلاج المعرفي السلوكي (CBT): تفكيك المخاوف من الألم والنزيف وإيقاف محاولات الإيلاج المؤلمة مؤقتاً.",
        "4. التأهيل التدريجي: التنفس البطني، إرخاء عضلات الحوض، ثم التدرج باستخدام الموسعات الطبية في المنزل.",
      ],
      en: [
        "1. Destigmatize: Frame pubococcygeus spasm as an involuntary protective reflex (>90% resolution rate).",
        "2. Trauma-informed exam: Defer speculum exams if acute anxiety exists; use anatomical models instead.",
        "3. Psychoeducation & CBT: Dismantle hymen/pain myths and establish a temporary intercourse ban.",
        "4. Graded exposure: Diaphragmatic breathing, reverse Kegels, and self-paced silicone dilators with water-based lubricant.",
      ],
    },
    keyQuestions: {
      fr: [
        "« Pouvez-vous insérer un doigt ou un tampon sans douleur lorsque vous êtes seule et détendue ? »",
        "« Quelles images ou craintes vous viennent à l'esprit au moment d'une tentative d'intimité ? »",
        "« Comment réagit votre partenaire face à cette difficulté (patience, culpabilisation, évitement) ? »",
      ],
      ar: [
        "« هل يمكنك لمس مدخل المهبل أو إدخال إصبع بلطف عند الاسترخاء بمفردك دون ألم؟ »",
        "« ما هي الأفكار أو المخاوف التي تحضر ذهنك لحظة محاولة التقارب؟ »",
        "« كيف يتفاعل شريكك مع هذه الصعوبة؟ »",
      ],
      en: [
        "\"Can you comfortably insert a finger or tampon when alone and relaxed?\"",
        "\"What thoughts or physical sensations arise just before attempted penetration?\"",
        "\"How has your partner been reacting to this difficulty?\"",
      ],
    },
    redFlags: {
      fr: [
        "Dysménorrhée sévère ou douleur pelvienne hors rapports -> éliminer une endométriose ou vestibulodynie.",
        "Vaginisme secondaire brutal -> rechercher systématiquement un traumatisme sexuel ou une infection récidivante.",
      ],
      ar: [
        "آلام حادة خارج أوقات العلاقة أو أثناء الطمث -> استبعاد مرض بطانة الرحم المهاجرة.",
        "تشنج مهبلي ثانوي مفاجئ -> التحري اللطيف عن صدمة نفسية أو التهاب متكرر.",
      ],
      en: [
        "Severe non-coital pelvic pain or dysmenorrhea -> rule out endometriosis or provoked vestibulodynia.",
        "Sudden secondary vaginismus -> gently screen for recent trauma or recurrent vulvovaginal infection.",
      ],
    },
    legalAndReferral: {
      fr: "Orientation conjointe vers kinésithérapie périnéale spécialisée et psychothérapie de couple si anxiété réactionnelle du partenaire (dysfonction érectile secondaire).",
      ar: "التنسيق عند الحاجة مع مختصي تأهيل الحوض أو العلاج الزوجي إذا ظهر توتر ثانوي لدى الشريك.",
      en: "Coordinate with pelvic floor physiotherapy and couples counseling if secondary partner erectile anxiety develops.",
    },
    references: "APA (2022). DSM-5-TR GPPPD Criteria. · Reissing, E. D., et al. (2014). J Sex Med. · Masters & Johnson Behavioral Protocol.",
  },
  {
    id: 'guide-ec-pep-protocol',
    category: 'protocol',
    title: {
      fr: "Fiche Urgence : Contraception d'Urgence & Prophylaxie Post-Exposition (TPE/PEP)",
      ar: "بروتوكول طارئ: منع الحمل الاستعجالي والعلاج الوقائي بعد التعرض (PEP)",
      en: "Urgency Sheet: Emergency Contraception & HIV Post-Exposure Prophylaxis",
    },
    objective: {
      fr: "Guider le praticien sur les fenêtres thérapeutiques exactes après un rapport non protégé ou une rupture de préservatif.",
      ar: "توجيه الطبيب والمختص حول المهل الزمنية الدقيقة بعد علاقة جنسية غير محمية.",
      en: "Provide exact therapeutic time windows and prescribing logic after condom failure or unprotected sex.",
    },
    targetAudience: {
      fr: "Médecins de première ligne, urgentistes, équipes ONFP, pharmaciens conseillers.",
      ar: "أطباء الخط الأول، أطباء الاستعجالي، فرق الديوان الوطني للأسرة والصيادلة.",
      en: "Primary care physicians, emergency clinicians, ONFP teams, advising pharmacists.",
    },
    consultationSteps: {
      fr: [
        "1. Évaluer l'heure exacte (T0) de l'exposition pour double protection (Grossesse + VIH).",
        "2. Risque VIH (< 48h idéalement, jusqu'à 72h max selon évaluation infectiologique) : Orienter vers service des maladies infectieuses / CDAG référent pour trithérapie TPE (28 jours).",
        "3. Contraception d'urgence orale : Lévonorgestrel 1,5 mg (≤ 72h) ou Acétate d'Ulipristal 30 mg (≤ 120h). Attention : avec Ulipristal, différer de 5 jours la reprise d'une pilule progestative.",
        "4. DIU au cuivre d'urgence (≤ 120h / 5 jours) : Méthode la plus efficace (> 99%), y compris chez les patientes avec IMC élevé.",
        "5. Planifier le suivi : Bêta-hCG si retard > 5j, PCR Chlamydia/Gonocoque à J+14, sérologie VIH à S+6.",
      ],
      ar: [
        "1. تحديد التوقيت الدقيق للعلاقة لتقييم خطري الحمل والعدوى.",
        "2. خطر السيدا (أقل من 48 ساعة): التوجيه الفوري لقسم الأمراض السارية أو مركز مرجعي لوصف العلاج الوقائي PEP لمدة 28 يوماً.",
        "3. الحبوب الاستعجالية: ليفونورغيستريل 1.5 مغ (≤ 72 ساعة) أو أوليبرستال 30 مغ (≤ 120 ساعة).",
        "4. اللولب النحاسي الاستعجالي (≤ 5 أيام): أعلى فاعلية وقائية (> 99%).",
        "5. المتابعة: تحليل الحمل عند تأخر الدورة وتحاليل الأمراض الجنسية في اليوم 14 والأسبوع السادس.",
      ],
      en: [
        "1. Establish exact time since exposure (T0) for both pregnancy and HIV risk.",
        "2. HIV risk (<48h optimal): Immediate referral to infectious disease / CDAG center for 28-day PEP regimen.",
        "3. Oral EC: Levonorgestrel 1.5 mg (≤72h) or Ulipristal acetate 30 mg (≤120h). Wait 5 days before restarting progestin pills after Ulipristal.",
        "4. Emergency Copper IUD (≤5 days): >99% efficacy, independent of BMI.",
        "5. Follow-up: Pregnancy test at day 21 if needed, STI PCR at day 14, 4th-gen HIV serology at week 6.",
      ],
    },
    keyQuestions: {
      fr: [
        "« À quelle heure précise le rapport a-t-il eu lieu, et quel était le 1er jour de vos dernières règles ? »",
        "« Prenez-vous un traitement inducteur enzymatique (antiépileptique, rifampicine, millepertuis) ? »",
        "« Y a-t-il eu contrainte ou violence nécessitant une prise en charge globale ? »",
      ],
      ar: [
        "« في أي ساعة تقريباً حدثت العلاقة، ومتى كان أول يوم في آخر دورة شهرية؟ »",
        "« هل تتناولين أدوية تؤثر على إنزيمات الكبد؟ »",
        "« هل تعرضت لأي إكراه أو عنف يستوجب مرافقة حماية شاملة؟ »",
      ],
      en: [
        "\"Exactly how many hours ago did exposure occur, and when was your last menstrual period?\"",
        "\"Are you taking any enzyme-inducing medications?\"",
        "\"Was there any coercion or assault requiring trauma and legal support?\"",
      ],
    },
    redFlags: {
      fr: [
        "Douleur pelvienne unilatérale + retard de règles + métrorragies -> éliminer d'urgence une grossesse extra-utérine (GEU).",
        "Délai < 48h après agression sexuelle -> ne pas attendre le lendemain pour référer vers PEP.",
      ],
      ar: [
        "ألم حاد في أحد جانبي الحوض مع نزيف وتأخر دورة -> استبعاد الحمل خارج الرحم فوراً.",
        "مرور أقل من 48 ساعة على اعتداء جنسي -> التوجيه الفوري للعلاج الوقائي PEP دون تأجيل.",
      ],
      en: [
        "Unilateral pelvic pain + missed period + spotting -> rule out ectopic pregnancy immediately.",
        "Recent sexual assault (<48h) -> refer for PEP immediately without delay.",
      ],
    },
    legalAndReferral: {
      fr: "Lévonorgestrel et Ulipristal disponibles sans ordonnance en officine et gratuitement dans les centres régionaux de l'ONFP (Ligne verte ONFP : 80 100 344).",
      ar: "الحبوب الاستعجالية متوفرة دون وصفة في الصيدليات ومجاناً في مراكز الديوان الوطني للأسرة (الرقم الأخضر: 80 100 344).",
      en: "Oral emergency contraception is available OTC at pharmacies and free of charge at all regional ONFP clinics (helpline 80 100 344).",
    },
    references: "WHO (2023). Emergency Contraception Guidelines. · WHO Post-Exposure Prophylaxis for HIV (2024 Update). · ESC Guidelines.",
  },
  {
    id: 'guide-law58-forensic',
    category: 'legal',
    title: {
      fr: "Protocole Médico-Légal : Violences, Cyberharcèlement & Loi Organique 58-2017",
      ar: "البروتوكول الطبي القانوني: العنف، الابتزاز الرقمي والقانون الأساسي 58-2017",
      en: "Medico-Legal Protocol: Violence, Cyber-Abuse & Organic Law 58-2017",
    },
    objective: {
      fr: "Sécuriser l'accueil clinique, la rédaction du Certificat Médical Initial (CMI) descriptif et l'orientation juridique en conformité avec la loi tunisienne.",
      ar: "تأمين استقبال الضحايا، تحرير الشهادة الطبية الأولية الوصفية والتوجيه القانوني طبقاً للقانون التونسي.",
      en: "Guide survivor-centered intake, descriptive Initial Medical Certificate drafting, and legal referral under Tunisian law.",
    },
    targetAudience: {
      fr: "Tous professionnels de santé, urgentistes, gynécologues, psychiatres et psychologues.",
      ar: "كافة مهنيي الصحة، أطباء الاستعجالي، طب النساء، الطب النفسي وعلم النفس.",
      en: "All healthcare practitioners, emergency doctors, gynecologists, psychiatrists, and psychologists.",
    },
    consultationSteps: {
      fr: [
        "1. Accueil trauma-informé : Valider la parole sans questionnement culpabilisant ('Je vous crois, ce qui est arrivé n'est pas de votre faute').",
        "2. Soins prioritaires : Traiter les lésions aiguës, proposer TPE VIH (<48h) et contraception d'urgence avant toute procédure administrative.",
        "3. Rédaction du Certificat Médical Initial (CMI) : Description strictement objective des lésions physiques et du retentissement psychologique, en citant les propos rapportés entre guillemets ('la patiente déclare...'), sans jamais qualifier juridiquement ('viol').",
        "4. Conservation des preuves : En cas de cyber-chantage, conseiller la capture d'écran horodatée ; en cas d'agression, prélèvements sous scellés si consentis.",
        "5. Orientation coordonnée : Ligne Verte 1899 (24/7), Brigades spécialisées (Police 197 / Garde Nationale 193), ATFD / centres d'hébergement.",
      ],
      ar: [
        "1. الاستقبال الداعم: تصديق المشتكي دون لوم أو تشكيك.",
        "2. الأولوية العلاجية: إسعاف الجروح والوقاية الطبية قبل الإجراءات الإدارية.",
        "3. تحرير الشهادة الطبية الأولية: وصف موضوعي دقيق للإصابات والأثر النفسي مع نقل تصريحات الضحية بين قوسين دون تكييف قانوني.",
        "4. حفظ الأدلة: النصح بتوثيق رسائل الابتزاز الرقمي قبل الحظر.",
        "5. التوجيه: الرقم الأخضر 1899، الفرق المختصة (197 / 193) ومراكز الإيواء وجمعيات الدعم.",
      ],
      en: [
        "1. Trauma-informed intake: Validate the survivor without victim-blaming.",
        "2. Medical priority: Treat acute injuries, provide PEP (<48h) and EC before paperwork.",
        "3. Descriptive CMI: Objectively document injuries and psychological impact; quote patient statements verbatim without legal conclusions.",
        "4. Evidence preservation: Advise timestamped screenshots for cyber-blackmail; consented forensic swabs for assault.",
        "5. Referral: 1899 Helpline (24/7), Specialized Brigades (197 / 193), ATFD / shelters.",
      ],
    },
    keyQuestions: {
      fr: [
        "« Êtes-vous actuellement en sécurité si vous rentrez chez vous aujourd'hui ? »",
        "« Souhaitez-vous que nous préparions un certificat médical descriptif ou que nous contactions le 1899 ensemble ? »",
      ],
      ar: [
        "« هل أنتِ في مأمن حقيقي عند العودة إلى منزلك اليوم؟ »",
        "« هل ترغبين في إعداد شهادة طبية وصفية أو التواصل سوياً مع الرقم 1899؟ »",
      ],
      en: [
        "\"Are you physically safe returning home today?\"",
        "\"Would you like a descriptive medical certificate or help contacting 1899?\"",
      ],
    },
    redFlags: {
      fr: [
        "Victime mineure (< 18 ans) : Obligation légale de protection et signalement au Délégué à la Protection de l'Enfance (DPE).",
        "Menace imminente de représailles familiales ou conjugales -> activer un hébergement d'urgence via le 1899 avant la sortie.",
      ],
      ar: [
        "ضحية قاصر (< 18 سنة): واجب قانوني بالتبليغ الفوري لمندوب حماية الطفولة.",
        "تهديد مباشر بالانتقام الأسري أو الزوجي -> تفعيل الإيواء الطارئ عبر 1899 قبل مغادرة المركز.",
      ],
      en: [
        "Minor survivor (<18 years): Mandatory protective reporting to the Child Protection Delegate (DPE).",
        "Imminent danger of retaliation at home -> coordinate emergency shelter via 1899 prior to discharge.",
      ],
    },
    legalAndReferral: {
      fr: "Loi organique n° 2017-58 du 11 août 2017 (abroge la possibilité de mariage avec l'agresseur, pénalise les violences physiques, morales, économiques, sexuelles et numériques). Ligne 1899.",
      ar: "القانون الأساسي عدد 58 لسنة 2017 (يلغي إفلات الجاني بالزواج ويجرم العنف الجسدي، النفسي، الجنسي والرقمي). الرقم 1899.",
      en: "Organic Law No. 2017-58 (eliminates marital loophole; criminalizes physical, psychological, sexual, and digital violence). Helpline 1899.",
    },
    references: "JORT Loi Organique n° 2017-58. · Ministère de la Santé / ONFP Guide de prise en charge des femmes victimes de violence. · OMS (2013).",
  },
  {
    id: 'guide-performance-anxiety',
    category: 'counseling',
    title: {
      fr: "Guide d'Entretien : Anxiété de Performance & Pression du Premier Rapport",
      ar: "دليل الاستشارة: قلق الأداء الجنسي وضغط العلاقة الأولى",
      en: "Counseling Guide: Performance Anxiety & First-Intercourse Pressure",
    },
    objective: {
      fr: "Désamorcer la dysfonction érectile psychogène ou l'inhibition de l'excitation chez les jeunes adultes anxieux (modèle de Kaplan / Masters & Johnson).",
      ar: "علاج ضعف الانتصاب النفسي وتثبيط الإثارة الناتج عن الخوف من الفشل لدى الشباب.",
      en: "Resolve psychogenic erectile difficulty or arousal inhibition driven by spectatoring and cultural performance pressure.",
    },
    targetAudience: {
      fr: "Sexologues, psychologues, médecins de famille, urologues.",
      ar: "أخصائيو علم الجنس، النفسانيون، أطباء العائلة وأطباء المسالك البولية.",
      en: "Sexologists, psychologists, family physicians, urologists.",
    },
    consultationSteps: {
      fr: [
        "1. Éliminer l'organicité par l'interrogatoire : Présence d'érections matinales ou spontanées = intégrité neuro-vasculaire rassurante.",
        "2. Expliquer le mécanisme neuro-végétatif : Le stress active le système sympathique (noradrénaline) qui antagonise le parasympathique nécessaire à l'érection/lubrification.",
        "3. Identifier les facteurs culturels : Mythe de la 'virilité immédiate' et du saignement obligatoire dès le 1er soir.",
        "4. Prescrire la Focalisation Sensorielle (Sensate Focus) : Exercices progressifs sans pénétration ni exigence de résultat pendant 2 semaines.",
      ],
      ar: [
        "1. استبعاد الأسباب العضوية: وجود انتصاب صباحي أو تلقائي يؤكد سلامة الأوعية والأعصاب.",
        "2. التفسير العلمي البسيط: القلق ينشط الأدرينالين الذي يعيق التدفق الدموي اللازم للانتصاب والترطيب.",
        "3. تفكيك الضغط الثقافي: توضيح أن العلاقة الأولى مسار تواصل وتدرج وليست اختباراً فورياً.",
        "4. وصف التركيز الحسي (Sensate Focus): ممارسة التقارب والمداعبة دون ضغط الإيلاج لمدة أسبوعين.",
      ],
      en: [
        "1. Rule out organicity: Preserved morning/spontaneous erections strongly indicate intact neurovascular function.",
        "2. Explain autonomic physiology: Sympathetic adrenaline actively suppresses parasympathetic vasodilation.",
        "3. Address cultural myths: Reframe first intimacy as gradual mutual discovery rather than an immediate test.",
        "4. Assign Sensate Focus: Non-demand sensual touch exercises for 2 weeks without coital pressure.",
      ],
    },
    keyQuestions: {
      fr: [
        "« Observez-vous des érections spontanées au réveil ou en dehors d'un contexte de pression ? »",
        "« Que vous dites-vous intérieurement dès que l'excitation fluctue ? »",
      ],
      ar: [
        "« هل يحدث لديك انتصاب صباحي أو تلقائي بعيداً عن التوتر؟ »",
        "« ما هي الأفكار التي تدور في ذهنك بمجرد أن تخاف من التراجع؟ »",
      ],
      en: [
        "\"Do you still notice morning or spontaneous erections when there is no pressure?\"",
        "\"What internal self-talk appears the moment you worry about losing arousal?\"",
      ],
    },
    redFlags: {
      fr: [
        "Disparition complète des érections matinales + facteurs vasculaires (tabagisme majeur, diabète) -> bilan métabolique et urologique.",
        "Consommation non encadrée d'IPDE5 (sildénafil acheté hors circuit) chez un jeune de 20 ans -> sevrage psychologique progressif.",
      ],
      ar: [
        "غياب تام للانتصاب الصباحي مع عوامل خطر (سكري، تدخين مفرط) -> فحص طبي باطني ومسالك.",
        "استعمال منشطات جنسية دون وصفة طبية -> مرافقة للفطام النفسي التدريجي عنها.",
      ],
      en: [
        "Complete absence of nocturnal/morning erections with metabolic risk factors -> medical/urological workup.",
        "Unprescribed PDE5 inhibitor reliance in young men -> structured psychological tapering.",
      ],
    },
    legalAndReferral: {
      fr: "Éviter la prescription systématique d'IPDE5 en première intention sans psychoéducation sexologique : risque de dépendance psychologique.",
      ar: "تجنب وصف المنشطات الدوائية كخيار أول قبل العلاج السلوكي المعرفي لتفادي التبعية النفسية.",
      en: "Avoid first-line PDE5 prescriptions without sexological psychoeducation to prevent psychological dependency.",
    },
    references: "Masters & Johnson (1970). Human Sexual Inadequacy. · Kaplan, H. S. (1974). The New Sex Therapy. · EAU Guidelines on Sexual Dysfunction.",
  },
  {
    id: 'guide-sti-counseling',
    category: 'counseling',
    title: {
      fr: "Fiche Dépistage IST/VIH, Périodes Fenêtres & Annonce Bienveillante",
      ar: "دليل تقصي الأمراض المنقولة جنسياً، الفترات النافذة وإعلان النتائج برفق",
      en: "STI/HIV Screening Guide: Window Periods & Compassionate Counseling",
    },
    objective: {
      fr: "Standardiser la prescription des tests selon le délai d'exposition et accompagner la notification aux partenaires sans stigmatisation.",
      ar: "توحيد مواعيد التحاليل المخبرية حسب وقت التعرض ومرافقة المريض لإعلام الشريك دون وصم.",
      en: "Standardize window-period test timing and non-stigmatizing partner notification counseling.",
    },
    targetAudience: {
      fr: "Médecins, biologistes, conseillers CDAG / ATL MST Sida / ONFP.",
      ar: "الأطباء، البيولوجيون، ومستشارو مراكز التقصي (CDAG / ATL / ONFP).",
      en: "Physicians, lab clinicians, CDAG / ATL MST Sida / ONFP counselors.",
    },
    consultationSteps: {
      fr: [
        "1. Vérifier les fenêtres sérologiques : Chlamydia/Gonocoque par PCR dès J+14 ; VIH ELISA 4e génération fiable à 6 semaines (TROD fiable à 12 semaines) ; Syphilis (TPHA/VDRL) à 3-6 semaines.",
        "2. Dédramatiser : Expliquer que la majorité des IST bactériennes guérissent totalement par antibiothérapie courte.",
        "3. En cas de VIH positif : Rappeler immédiatement le concept I=I (Indétectable = Intransmissible) sous traitement ARV gratuit en Tunisie, garantissant une espérance de vie normale.",
        "4. Notification des partenaires : Aider le patient à choisir comment prévenir ses partenaires récents afin de stopper la chaîne de réinfection.",
      ],
      ar: [
        "1. احترام الفترات المخبرية: الكلاميديا/السيلان بعد 14 يوماً؛ فحص السيدا الجيل الرابع بعد 6 أسابيع؛ الزهري بعد 3 إلى 6 أسابيع.",
        "2. الطمأنة العلمية: أغلب التعفنات البكتيرية تشفى تماماً بعلاج بسيط.",
        "3. في حالة إيجابية فحص السيدا: التذكير بمبدأ (غير قابل للكشف = غير ناقل للعدوى) بفضل العلاج المجاني بتونس.",
        "4. مرافقة المريض في إعلام الشريك لمنع تكرار العدوى.",
      ],
      en: [
        "1. Verify window periods: Chlamydia/Gonorrhea PCR at Day 14; 4th-gen HIV ELISA at Week 6 (rapid TROD at Week 12); Syphilis at 3–6 weeks.",
        "2. Destigmatize: Clarify that bacterial STIs are completely curable with short antibiotic courses.",
        "3. If HIV reactive: Immediately reinforce U=U (Undetectable = Untransmittable) with free national ART access in Tunisia.",
        "4. Partner notification: Collaboratively plan confidential partner testing to prevent reinfection.",
      ],
    },
    keyQuestions: {
      fr: [
        "« À quand remonte le dernier rapport non protégé afin d'éviter un faux négatif ? »",
        "« Comment souhaitez-vous aborder le dépistage avec votre partenaire actuel ? »",
      ],
      ar: [
        "« متى كانت آخر علاقة غير محمية لتفادي نتيجة سلبية كاذبة؟ »",
        "« كيف تفضلين طرح موضوع التحليل الوقائي على شريكك؟ »",
      ],
      en: [
        "\"When was your most recent unprotected exposure so we avoid false-negative timing?\"",
        "\"How would you feel most comfortable discussing testing with your partner?\"",
      ],
    },
    redFlags: {
      fr: [
        "Échec au rendez-vous de rendu de résultat ou anxiété panique -> proposer un appel de suivi bienveillant.",
        "Femme enceinte avec syphilis ou hépatite B non traitée -> prise en charge obstétricale urgente.",
      ],
      ar: [
        "الهلع الشديد عند انتظار النتيجة -> تأمين مرافقة نفسية مباشرة.",
        "امرأة حامل مصابة بالزهري أو التهاب الكبد ب -> تدخل طبي استعجالي لحماية الجنين.",
      ],
      en: [
        "Acute panic awaiting test results -> provide active counseling follow-up.",
        "Pregnant patient with untreated syphilis or HBV -> urgent obstetric intervention.",
      ],
    },
    legalAndReferral: {
      fr: "Les centres CCDAG, ATL MST Sida et ONFP assurent la gratuité et l'anonymat complet des dépistages. Les traitements antirétroviraux VIH sont pris en charge à 100% par le PNLS.",
      ar: "تضمن مراكز CCDAG وATL وONFP المجانية والسرية التامة للتحاليل، وتتكفل الدولة بنسبة 100% بعلاج السيدا.",
      en: "CCDAG, ATL MST Sida, and ONFP offer free anonymous screening; HIV ART is 100% covered under Tunisia's national PNLS program.",
    },
    references: "WHO (2024). Consolidated guidelines on HIV, viral hepatitis and STI prevention, diagnosis, treatment and care. · PNLS Tunisie.",
  },
];
