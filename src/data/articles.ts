import { Rubric, Article } from '../types';

export const rubrics: Rubric[] = [
  {
    id: 'body',
    title: {
      fr: "Les corps et leurs changements",
      ar: "الجسد والتغيرات العميقة",
      en: "Bodies and Their Changes"
    },
    description: {
      fr: "Découvrir la puberté, les hormones, l'hygiène et le fonctionnement de l'appareil reproducteur.",
      ar: "فهم فترة البلوغ، الهرمونات، النظافة الشخصية وكيفية عمل الجهاز التناسلي.",
      en: "Explore puberty, hormones, hygiene, and reproductive biology."
    },
    bgColor: "bg-emerald-50 text-emerald-900 border-emerald-200",
    imageUrl: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 'relations',
    title: {
      fr: "Les relations et l'amour",
      ar: "العلاقات والمشاعر العاطفية",
      en: "Relationships and Love"
    },
    description: {
      fr: "Amitié, amour, communication, respect mutuel et notion essentielle de consentement.",
      ar: "الصداقة، الحب، التواصل الفعال، الاحترام المتبادل والمفهوم الجوهري للموافقة والرضا.",
      en: "Friendship, love, communication, mutual respect, and the core concept of consent."
    },
    bgColor: "bg-blue-50 text-blue-900 border-blue-200",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 'standards',
    title: {
      fr: "Les critères et réseaux sociaux",
      ar: "المعايير المفروضة وسائل التواصل",
      en: "Standards and Social Media"
    },
    description: {
      fr: "Décoder la 'normalité', l'impact du porno, des réseaux sociaux et de la comparaison sur l'estime de soi.",
      ar: "تفكيك مفهوم 'الجسد المثالي'، تأثير الإباحية ومواقع التواصل والمقارنة على الثقة بالنفس.",
      en: "Decoding 'normality', the impact of pornography, social media, and body comparisons on self-esteem."
    },
    bgColor: "bg-amber-50 text-amber-900 border-amber-200",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 'protection',
    title: {
      fr: "Se protéger & Contraception",
      ar: "الوقاية وطرق تحديد النسل",
      en: "Protection and Contraception"
    },
    description: {
      fr: "Préservatifs, pilule, double protection, prévention des IST/Sida et adresses utiles en Tunisie.",
      ar: "الواقي الذكري، حبوب منع الحمل، الوقاية من الأمراض المنقولة جنسياً (IST) ومراكز المساعدة في تونس.",
      en: "Condoms, birth control, double protection, STI prevention, and clinics in Tunisia."
    },
    bgColor: "bg-pink-50 text-pink-900 border-pink-200",
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 'abuse',
    title: {
      fr: "Faire face aux abus et Loi 58",
      ar: "مواجهة الاعتداءات والقانون عدد 58",
      en: "Dealing with Abuse & Law 58"
    },
    description: {
      fr: "Détecter le harcèlement, la violence, connaître la Loi 58 de 2017 et savoir vers qui se tourner en Tunisie.",
      ar: "كشف التحرش، العنف، فهم القانون التونسي عدد 58 لسنة 2017 ومراكز الدعم والإرشاد المتاحة.",
      en: "Detecting harassment, violence, understanding Tunisian Law 58 of 2017, and access to support networks."
    },
    bgColor: "bg-rose-50 text-rose-900 border-rose-200",
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 'mental_health',
    title: {
      fr: "Santé Mentale & Bien-être",
      ar: "الصحة النفسية والرفاه العاطفي",
      en: "Mental Health & Wellbeing"
    },
    description: {
      fr: "Gestion de l'anxiété intime, estime de soi, pression sociale, sommeil et équilibre psycho-affectif chez les jeunes.",
      ar: "تدبير القلق النفسي والضغط العاطفي، تعزيز الثقة بالنفس، التوازن الرقمي والراحة النفسية للشباب.",
      en: "Managing intimate anxiety, self-esteem, social pressure, sleep, and psycho-emotional balance for youth."
    },
    bgColor: "bg-teal-50 text-teal-900 border-teal-200",
    imageUrl: "/images/mental_health_calm.webp"
  }
];

export const articles: Article[] = [
  // ─── 1. Puberté ─────────────────────────────────────────────────────────────
  {
    id: 'puberty-basics',
    rubricId: 'body',
    title: {
      fr: "La puberté : Comprendre la révolution du corps",
      ar: "البلوغ: فهم الثورة الفيزيولوجية للجسد",
      en: "Puberty: Understanding the Body's Revolution"
    },
    summary: {
      fr: "La puberté apporte des changements physiques et psychologiques majeurs déclenchés par l'axe hypothalamo-hypophysaire. Guide complet pour les ados.",
      ar: "تأتي فترة البلوغ بتغيرات جسدية ونفسية كبرى بفعل نشاط الهرمونات. إليك ما يحدث لجسدك وهرموناتك بالتفصيل.",
      en: "Puberty brings major physical and psychological changes triggered by the brain. Here is a scientific guide to what happens."
    },
    content: {
      fr: `La puberté est l'étape de transition entre l'enfance et l'âge adulte. Elle commence généralement entre 9 et 14 ans, déclenchée par des signaux du cerveau (l'hypothalamus et l'hypophyse) qui stimulent la production des hormones sexuelles (œstrogènes, progestérone et testostérone).

Chez les personnes avec une vulve et un utérus :
- Développement des seins (bourgeon mammaire, classification de Tanner).
- Apparition de la pilosité (pubis, aisselles).
- Les premières règles (ménarche), signe du début du cycle d'ovulation. Il est tout à fait normal que les cycles soient irréguliers au cours des deux premières années.

Chez les personnes avec un pénis et des testicules :
- Augmentation de la taille des testicules et du pénis.
- Changement de la voix (la mue), dû à l'épaississement des cordes vocales sous l'effet de la testostérone.
- Premières éjaculations, souvent involontaires pendant le sommeil (pollutions nocturnes). Ce phénomène est sain et prouve la maturité génitale.

Pour tout le monde :
- Poussée de croissance rapide (jusqu'à 8 à 10 cm par an).
- Changements cutanés (apparition d'acné, peau plus grasse) et modification de l'odeur corporelle.
- Fluctuations émotionnelles liées au remodelage des circuits synaptiques cérébraux.

Prendre soin de son hygiène, pratiquer une activité physique et s'adresser aux médecins scolaires ou aux centres de l'ONFP en Tunisie permet de vivre cette étape en toute sérénité.`,
      ar: `البلوغ هو مرحلة الانتقال الطبيعية من الطفولة إلى الرشد. تبدأ هذه المرحلة عادة بين سن 9 و14 عاماً، عندما يرسل الدماغ (منطقة تحت المهاد والغدة النخامية) إشارات كيميائية تحفز إنتاج الهرمونات الجنسية (الإستروجين، البروجسترون والتستوستيرون).

عند الإناث (الجسد ذو الرحم والمبيضين):
- نمو الثديين تدريجياً وفق مراحل تانر (Tanner stages).
- ظهور الشعر في منطقة العانة وتحت الإبطين.
- بداية الدورة الشهرية (الطمث)، وهي علامة على بدء نضج المبيضين. من الطبيعي جداً أن تكون الدورة غير منتظمة خلال العامين الأولين.

عند الذكور (الجسد ذو الخصيتين والقضيب):
- كبر حجم الخصيتين والقضيب.
- تغير طبقة الصوت (خشونة الصوت) بسبب تضخم الحبال الصوتية بتأثير هرمون التستوستيرون.
- حدوث الاحتلام (القذف اللاإرادي أثناء النوم)، وهو أمر فيزيولوجي طبيعي جداً يبرهن على نضج الجهاز التناسلي.

بالنسبة للجميع:
- طفرة نمو سريعة في الطول والوزن.
- تغيرات في البشرة (ظهور حب الشباب، زيادة إفراز الدهون) وتغير رائحة عرق الجسم.
- تقلبات مزاجية ناتجة عن التغيرات الهرمونية وإعادة تشكيل الوصلات العصبية في الدماغ.

تذكر أن هذه المرحلة طبيعية ويمر بها كل إنسان. يمكنك التوجه لأي مركز تابع للديوان الوطني للأسرة والعمران البشري (ONFP) بتونس للحصول على استشارة مجانية وسرية.`,
      en: `Puberty is the developmental transition from childhood to adulthood. Usually starting between ages 9 and 14, it is triggered by brain signals (hypothalamus-pituitary axis) activating sexual hormones.

In individuals with a vulva and uterus:
- Breast bud development (Tanner staging).
- Growth of pubic and underarm hair.
- First menstruation (menarche), signaling the start of the ovulation cycle. Irregular cycles are completely normal during the first two years.

In individuals with a penis and testes:
- Growth of the testes and penis.
- Voice deepening, caused by vocal cords thickening due to testosterone.
- First ejaculations, which can happen involuntarily during sleep (nocturnal emissions/wet dreams). This is a healthy biological event.

For everyone:
- Growth spurts (rapid height and weight increase).
- Skin changes (acne, sebum production) and stronger body odor.
- Mood swings driven by hormonal fluctuations and neurological restructuring.

Understanding these biological steps helps navigate puberty confidently. Consult school doctors or ONFP clinicians in Tunisia for non-stigmatizing medical support.`
    },
    imageUrl: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=TRyOkJYw_Yw",
    references: "Tanner, J. M. (1962). Growth at Adolescence. Blackwell Scientific Publications.\nWorld Health Organization (WHO, 2021). Adolescent sexual and reproductive health: Technical guidance.\nOffice National de la Famille et de la Population (ONFP, Tunisie). Guide de la santé des adolescents et des jeunes.",
    scientific: false
  },

  // ─── 2. Consentement ────────────────────────────────────────────────────────
  {
    id: 'consent-explained',
    rubricId: 'relations',
    title: {
      fr: "Le Consentement : La base d'une relation saine",
      ar: "الموافقة والرضا: أساس كل علاقة سليمة",
      en: "Consent: The Foundation of Healthy Relationships"
    },
    summary: {
      fr: "Qu'est-ce que le consentement ? La règle F.R.E.S.H. et l'écoute mutuelle indispensables dans toute interaction intime.",
      ar: "ما هي الموافقة والرضا في العلاقات؟ كيف نضمن أنها نابعة من حرية، وعي وحماس متبادل دون أي ضغط؟",
      en: "What is consent? The F.R.E.S.H. framework and mutual communication essential in every intimate contact."
    },
    content: {
      fr: `Le consentement est l'accord explicite, libre et volontaire donné par une personne pour s'engager dans une activité spécifique, notamment sexuelle ou physique. Il est indispensable à chaque étape et pour chaque pratique.

Pour être valable, le consentement doit respecter la règle du F.R.E.S.H. :
1. F - Freely given (Libre) : Donné sans pression, chantage, menace ou manipulation. Si l'autre dit oui par peur ou pour 'faire plaisir', ce n'est pas du consentement.
2. R - Reversible (Rétractable) : On a le droit de changer d'avis à tout moment, même au milieu d'un rapport. 'Oui' un jour ne veut pas dire 'Oui' pour toujours.
3. E - Enthusiastic (Enthousiaste) : L'autre doit exprimer un désir réel. Un silence ou l'absence de 'Non' ne vaut pas un 'Oui'.
4. S - Specific (Spécifique) : Accepter un baiser ne veut pas dire accepter d'autres gestes intimes. Chaque acte nécessite un accord.
5. H - Honest & Informed (Éclairé) : Pas de mensonge ou de dissimulation (comme retirer discrètement un préservatif, ce qui constitue une agression appelée "stealthing").

Le rôle du consentement en couple :
Être en couple ou marié ne donne aucun droit automatique sur le corps de l'autre. Le viol conjugal existe et est puni par la Loi 58 de 2017 en Tunisie. La communication ouverte et l'écoute attentive des signaux verbaux et non-verbaux de son partenaire sont les clés d'une vie affective et sexuelle épanouie.`,
      ar: `الموافقة والرضا (Consentement) هي الاتفاق الصريح والحر والطوعي الذي يعطيه الشخص للمشاركة في أي نشاط، وخاصة النشاط العاطفي أو الجنسي. إنها ضرورية في كل خطوة ومع كل ممارسة.

لكي تكون الموافقة صحيحة وحقيقية، يجب أن تستوفي شروط قاعدة F.R.E.S.H. :
1. حرية تامة (Freely given): تُعطى دون ضغط، ابتزاز، تهديد أو تلاعب. إذا قال الطرف الآخر 'نعم' خوفاً أو لإرضائك فقط، فهذا ليس رضاً حقيقياً.
2. قابلة للتراجع (Reversible): يحق لأي طرف تغيير رأيه والتراجع في أي لحظة، حتى أثناء العلاقة. قول 'نعم' اليوم لا يعني 'نعم' دائماً.
3. متحمسة وواضحة (Enthusiastic): يجب أن يعبر الشريك عن رغبة حقيقية. الصمت أو عدم قول 'لا' لا يعني أبداً 'نعم'.
4. محددة وخاصة (Specific): الموافقة على القبلة لا تعني الموافقة على ممارسات أخرى. كل فعل يحتاج إلى موافقة مستقلة.
5. صادقة وواعية (Honest & Informed): خالية من الخداع والكذب (مثل نزع الواقي الذكري سراً دون علم الطرف الآخر، وهو اعتداء يعاقب عليه القانون).

الرضا في إطار العلاقة:
العلاقة العاطفية أو حتى الزواج لا يمنح أي حق تلقائي في جسد الطرف الآخر. القانون التونسي عدد 58 لسنة 2017 يعاقب بصرامة على أي اعتداء. التواصل المفتوح والاستماع بجدية لإشارات الشريك هما المفتاح لعلاقة متوازنة وسعيدة.`,
      en: `Consent is the explicit, free, and voluntary agreement given by a person to engage in a specific physical or sexual activity. It must be present at every single stage.

True consent follows the F.R.E.S.H. framework:
1. F - Freely given: Given without peer pressure, blackmail, or manipulation.
2. R - Reversible: Anyone can change their mind at any point, even in the middle of intimacy.
3. E - Enthusiastic: There must be genuine mutual desire. Silence or 'not saying no' is never a 'Yes'.
4. S - Specific: Consenting to one act does not imply consent to other actions.
5. H - Honest & Informed: No deception (such as stealthing, which is removing a condom without consent).

Consent is dynamic. Being in a relationship or married does not grant automated access to another's body. Tunisian Law 58 of 2017 explicitly penalizes non-consensual violations.`
    },
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=u7nKiC3njq8",
    references: "Beres, M. A. (2007). 'Spontaneous' sexual consent: An analysis of sexual negotiation. Feminism & Psychology, 17(1), 93-108.\nLoi organique tunisienne n° 2017-58 relative à l'élimination de la violence à l'égard des femmes.\nUNESCO (2018). Principes directeurs internationaux sur l'éducation à la sexualité.",
    scientific: false
  },

  // ─── 3. Réseaux Sociaux & Image Corporelle ──────────────────────────────────
  {
    id: 'social-media-body',
    rubricId: 'standards',
    title: {
      fr: "Réseaux Sociaux & Image corporelle : Sortir du filtre",
      ar: "مواقع التواصل وصورة الجسد: التحرر من الفلاتر",
      en: "Social Media and Body Image: Breaking the Filter"
    },
    summary: {
      fr: "Comment Instagram, TikTok et les filtres altèrent notre perception du corps réel et comment préserver son estime de soi.",
      ar: "كيف تؤثر تطبيقات إنستغرام وتيك توك والفلاتر على نظرتنا لأجسادنا الحقيقية وكيف نتجاوز فخ المقارنة المدمر.",
      en: "How Instagram, TikTok, and filters alter our perception of real human bodies and how to cultivate genuine body confidence."
    },
    content: {
      fr: `Aujourd'hui, nous passons des heures à faire défiler des photos et vidéos sur les réseaux sociaux. Ces images montrent souvent des corps modifiés par des filtres, des angles de prise de vue calculés ou de la chirurgie esthétique. 

L'effet de comparaison sociale :
Notre cerveau a tendance à se comparer inconsciemment. En voyant des images de corps 'parfaits', nous développons une insatisfaction corporelle (dysmorphophobie), une baisse de l'estime de soi et, dans certains cas, des troubles du comportement alimentaire (anorexie, boulimie).

La réalité derrière l'écran :
- Les pores de la peau, les vergetures, la cellulite, la dissymétrie et les boutons sont complètement normaux et sains. Ils sont pourtant systématiquement gommés en ligne.
- Les algorithmes mettent en avant les contenus qui suscitent des réactions fortes, favorisant les stéréotypes de beauté irréalistes.

Conseils pour une relation saine avec son corps :
- Faites un tri numérique (Digital Detox) : Désabonnez-vous des comptes qui vous font vous sentir mal dans votre peau.
- Valorisez votre corps pour ce qu'il fait : Son utilité (marcher, danser, respirer, ressentir) est bien plus importante que son apparence esthétique.
- Rappelez-vous : La beauté réelle réside dans la diversité. Aucun corps n'est une erreur de la nature.`,
      ar: `نقضي اليوم ساعات طويلة في تصفح الصور ومقاطع الفيديو على منصات التواصل الاجتماعي. تعرض هذه المنصات غالباً صوراً معدلة بالفلاتر، وإضاءات مدروسة، أو حتى عمليات تجميلية.

أثر المقارنة الاجتماعية:
يقوم دماغنا لاإرادياً بمقارنة أنفسنا بما نراه. رؤية الأجساد 'المثالية' المزيفة تولد شعوراً بعدم الرضا عن الجسد، ضعف الثقة بالنفس، واضطراب تشوه صورة الجسد (Dysmorphophobie).

الحقائق خلف الشاشة:
- مسام الجلد، علامات التمدد، السيلوليت، عدم التماثل البسيط، والحبوب هي أمور طبيعية تماماً وصحية، لكن يتم إخفاؤها بانتظام على الإنترنت.
- الخوارزميات تروج للصور التي تجلب تفاعلاً أكبر، مما يرسخ معايير جمالية خيالية وغير واقعية.

خطوات لعلاقة أفضل مع جسدك:
- تنقية حساباتك: ألغِ متابعة الحسابات التي تجعلك تشعر بالدونية أو الخجل من جسدك.
- تثمين وظائف الجسد: جسدك أداة لتعيش، تمشي، تتنفس، وتستمتع بالحياة، وليس مجرد لوحة للعرض.
- تذكر دائماً: الجمال الحقيقي يكمن في الاختلاف والتنوع الطبيعي بين البشر.`,
      en: `We spend hours scrolling through perfectly curated feeds. These spaces showcase bodies highly altered by filters, poses, or digital enhancement.

The Comparison Trap:
Subconsciously, we compare our normal offline bodies with highly optimized online representations. This can lead to body dissatisfaction, low self-esteem, or disordered eating behaviors.

The Reality Check:
- Skin pores, stretch marks, asymmetry, and blemishes are completely normal biological realities.
- Algorithms prioritize extreme aesthetic images to boost engagement, trapping users in unrealistic loops.

Take Back Control:
- Curate your feed: Unfollow profiles that trigger negative feelings about your body.
- Focus on function: Appreciate your body for what it lets you do—breathing, dancing, running, and feeling.
- Embrace diversity: Human bodies naturally come in all shapes and sizes.`
    },
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=bXv_zE5p8v0",
    references: "Fardouly, J., & Vartanian, L. R. (2016). Social media and body image concerns: Current opinions and future directions. Current Opinion in Psychology, 9, 1-5.\nAmerican Psychological Association (APA, 2022). Health advisory on social media use in adolescence.\nAssociation Tunisienne de la Santé Mentale (ATSM).",
    scientific: false
  },

  // ─── 4. Contraception en Tunisie ────────────────────────────────────────────
  {
    id: 'contraception-methods',
    rubricId: 'protection',
    title: {
      fr: "Les Méthodes de Contraception disponibles en Tunisie",
      ar: "طرق منع الحمل والوقاية الـمتاحة في تونس",
      en: "Contraception Methods Available in Tunisia"
    },
    summary: {
      fr: "Préservatifs, pilule, implants... Guide clinique des méthodes de contraception et de protection contre les IST.",
      ar: "الواقي الذكري، الحبوب، الغرسة... دليل طبي شامل لطرق منع الحمل والوقاية من الأمراض الجنسية في تونس.",
      en: "Condoms, pills, implants... A clinical guide to family planning and STI prevention in Tunisia."
    },
    content: {
      fr: `Choisir sa méthode de contraception est un droit fondamental. En Tunisie, plusieurs méthodes efficaces sont disponibles et souvent subventionnées par l'État dans les structures publiques (dispensaires, centres de l'ONFP).

1. Le Préservatif Externe (Masculin) :
- Avantage crucial : C'est la seule méthode (avec le préservatif interne) qui protège à la fois d'une grossesse non désirée et des IST (Sida, Chlamydia, Syphilis, Hépatites).
- Utilisation : Doit être utilisé systématiquement à chaque rapport, dès le début de la pénétration.

2. La Pilule Contraceptive (Hormonale) :
- Comment ça marche : Prise quotidienne à heure fixe pour bloquer l'ovulation. Très efficace si elle n'est pas oubliée. Ne protège pas des IST.

3. Le DIU (Stérilet - Dispositif Intra-Utérin) :
- Description : Petit dispositif en cuivre ou hormonal inséré dans l'utérus par un médecin ou une sage-femme. Offre une protection à long terme (3 à 10 ans). Pratique car il n'y a pas de risque d'oubli.

4. L'Implant Contraceptif :
- Description : Petit bâtonnet hormonal placé sous la peau du bras, efficace pendant 3 ans.

La Double Protection :
Pour une sécurité maximale, il est fortement conseillé de combiner l'usage du préservatif (pour les IST) avec un autre moyen contraceptif hautement efficace comme la pilule ou le stérilet.

Où consulter en Tunisie ?
- Les centres de l'Office National de la Famille et de la Population (ONFP) présents dans tous les gouvernorats tunisiens. Ils offrent des consultations gratuites ou à tarif très réduit, confidentielles, pour les jeunes.
- Les gynécologues, médecins généralistes ou sages-femmes du secteur public ou privé.`,
      ar: `اختيار وسيلة منع الحمل والوقاية هو حق أساسي لكل شخص. في تونس، تتوفر وسائل فعالة متعددة ومدعومة من الدولة في الهياكل الصحية العمومية (مثل مراكز الديوان الوطني للأسرة والعمران البشري ONFP والمستوصفات).

1. الواقي الذكري (Préservatif):
- ميزة جوهرية: هو الوسيلة الوحيدة التي تمنع الحمل غير المرغوب فيه وتحمي في نفس الوقت من الأمراض المنقولة جنسياً (مثل السيدا، الكلاميديا، السيلان، السيفيليس والتهاب الكبد ب).
- الاستخدام: يجب استخدامه بانتظام وبطريقة صحيحة منذ بداية العلاقة الجنسية.

2. حبوب منع الحمل (Contraception hormonale):
- طريقة العمل: تؤخذ يومياً في نفس الوقت لتعطيل عملية الإباضة. فعالة جداً شريطة عدم النسيان. لا تحمي من الأمراض المنقولة جنسياً.

3. اللولب الرحمي (Stérilet / DIU):
- الوصف: جهاز صغير جداً من النحاس أو يفرز الهرمونات، يضعه الطبيب أو القابلة داخل الرحم. يوفر حماية طويلة الأمد (من 3 إلى 10 سنوات).

الوقاية المزدوجة (Double Protection):
لأقصى درجات الأمان، يُنصح بشدة بدمج استخدام الواقي الذكري (للوقاية من الأمراض المنقولة جنسياً) مع وسيلة منع حمل أخرى كالحبوب أو اللولب.

أين تتوجه في تونس؟
- مراكز الديوان الوطني للأسرة والعمران البشري (ONFP) المتواجدة في كل ولايات الجمهورية التونسية، حيث تقدم خدمات واستشارات مجانية أو شبه مجانية، وتضمن السرية التامة للشباب.
- أطباء النساء والتوليد، الأطباء العامون والقابلات في القطاعين العام والخاص.`,
      en: `Choosing a contraceptive method is a fundamental healthcare right. In Tunisia, highly effective methods are available and heavily subsidized by the government in public health networks (ONFP centers and dispensaries).

1. The Male Condom:
- Crucial Benefit: It is the only method that simultaneously prevents unintended pregnancy and blocks STIs (HIV, Chlamydia, Syphilis, Hepatitis B).
- Usage: Must be used consistently and correctly from the very start of any physical penetration.

2. The Birth Control Pill (Hormonal):
- How it works: A daily pill taken at a fixed hour to block ovulation. Highly effective when taken consistently. Does not protect against STIs.

3. The IUD (Intrauterine Device):
- Description: A small copper or hormonal device inserted into the uterus by a doctor or midwife. Provides long-term protection (3 to 10 years).

Double Protection Strategy:
For maximum safety, combine condoms (for STI block) with another highly reliable contraceptive like the pill or IUD.

Where to go in Tunisia?
- National Family Planning Office (ONFP) clinics are available across all 24 Tunisian governorates. They offer confidential, free, or low-cost services specifically for youth.`
    },
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=oQbei5JGiT8",
    references: "World Health Organization (WHO, 2022). Medical eligibility criteria for contraceptive use (5th ed.).\nONFP (Office National de la Famille et de la Population, Tunisie). Rapport national sur la couverture contraceptive.\nSTGO (Société Tunisienne de Gynécologie et d'Obstétrique).",
    scientific: false
  },

  // ─── 5. Loi 58 de 2017 en Tunisie ───────────────────────────────────────────
  {
    id: 'law-58-tunisia',
    rubricId: 'abuse',
    title: {
      fr: "La Loi 58 de 2017 : Protection contre les violences",
      ar: "القانون عدد 58 لسنة 2017: حماية من العنف ضد المرأة",
      en: "Law 58 of 2017: Protection Against Violence in Tunisia"
    },
    summary: {
      fr: "Tout savoir sur le cadre juridique tunisien historique protégeant contre le harcèlement, le chantage numérique et les abus.",
      ar: "دليل قانوني مبسط للقانون التونسي التاريخي عدد 58 لحماية الأفراد من العنف والتحرش والابتزاز الإلكتروني.",
      en: "A legal guide to Tunisia's historic framework protecting individuals against harassment and abuse."
    },
    content: {
      fr: `La Tunisie a adopté en juillet 2017 la Loi organique n°2017-58 relative à l'élimination de la violence à l'égard des femmes. C'est un texte pionnier qui redéfinit la protection de l'intégrité physique et morale des personnes, en particulier des femmes et des mineurs.

Ce que la Loi 58 punit sévèrement :
- Le Harcèlement sexuel : Toute parole, geste ou comportement à connotation sexuelle répété qui porte atteinte à la dignité de la personne ou crée un environnement hostile (punissable d'emprisonnement et d'amendes).
- Le Cyberharcèlement et le chantage (Revenge Porn) : Diffuser des photos privées, des messages intimes ou des nudes sans l'accord de la personne, même s'ils ont été envoyés volontairement au départ, est un délit grave passible de prison ferme.
- Le Viol et les agressions sexuelles : La loi élimine les anciennes failles juridiques (comme le fait que l'agresseur puisse épouser sa victime mineure pour échapper aux poursuites).
- La violence conjugale : Les violences physiques ou psychologiques au sein du couple sont lourdement sanctionnées.

Comment réagir en cas d'abus en Tunisie ?
- Numéro vert national (gratuit, 24h/24) : 1899 pour signaler les violences et obtenir une écoute psychologique et juridique.
- Se rendre dans un poste de police ou de garde nationale : la loi impose la création de brigades spécialisées dans la lutte contre les violences faites aux femmes et aux enfants formées pour accueillir les victimes avec dignité.
- Contacter les associations de la société civile (ATFD, AFTURD) qui offrent un soutien juridique et d'hébergement.`,
      ar: `اعتمدت تونس في جويلية 2017 القانون الأساسي عدد 58 لسنة 2017 المتعلق بالقضاء على العنف ضد المرأة. وهو قانون ريادي وتاريخي يهدف إلى حماية السلامة الجسدية والمعنوية للأفراد، وخاصة النساء والأطفال القصر.

ما يعاقب عليه القانون عدد 58 بصرامة:
- التحرش الجنسي: كل فعل، قول أو إشارة ذات إيحاء جنسي تتكرر وتمس من كرامة الشخص أو تخلق مناخاً مهيناً أو عدائياً (تصل العقوبات للسجن والخطايا المالية).
- الابتزاز الرقمي ونشر الصور الخاصة (Revenge Porn): نشر صور خاصة، رسائل حميمة أو لقطات عارية دون موافقة واضحة من صاحبها، حتى لو تم إرسالها طواعية في البداية، هي جريمة يعاقب عليها القانون التونسي بالسجن.
- الاغتصاب والاعتداءات الجنسية: ألغى القانون فصولاً قديمة كانت تسمح للجاني بالإفلات من العقاب في حال زواجه من الضحية القاصر.
- العنف الزوجي: العنف الجسدي أو النفسي داخل الأسرة أو بين الزوجين يعاقب عليه القانون بصرامة مضاعفة.

كيف تتصرف في حال التعرض لاعتداء في تونس؟
- الرقم الأخضر الوطني المجاني (24/24 ساعة): 1899 للتبليغ عن حالات العنف وتلقي الإرشاد النفسي والقانوني.
- التوجه لأقرب مركز أمن أو حرس وطني: يفرض القانون وجود فرق مختصة في مكافحة العنف ضد المرأة والطفل مدربة خصيصاً لاستقبال الضحايا والاستماع إليهم في كنف السرية والاحترام.
- الاتصال بالجمعيات النسوية والحقوقية الناشطة في تونس (مثل الجمعية التونسية للنساء الديمقراطيات ATFD) للحصول على الدعم القانوني والنفسي والإيواء عند الحاجة.`,
      en: `In July 2017, Tunisia enacted Organic Law No. 2017-58 on the elimination of violence against women. This landmark legislation offers extensive protection for the physical, psychological, and sexual integrity of individuals, particularly women and minors.

Key criminalized actions under Law 58:
- Sexual Harassment: Any repeated gesture, word, or behaviour with a sexual connotation that harms dignity or creates a hostile environment (punishable by imprisonment and high fines).
- Cyberharassment and Revenge Porn: Distributing private photos, intimate messages, or nudes without explicit consent—even if originally sent voluntarily—is a criminal offense.
- Marital Violence: Physical or psychological abuse within marriage is heavily sanctioned; marriage no longer grants legal immunity.
- Rape & Assault: The law abolished old loopholes (such as allowing a rapist to escape prosecution by marrying his minor victim).

How to get help in Tunisia:
- National Toll-Free Helpline (24/7): 1899 for reporting violence and getting confidential legal/psychological support.
- Specialized Police Units: Police and National Guard stations host specialized brigades trained specifically to support victims.`
    },
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=jK0VjG8Q1Gk",
    references: "Journal Officiel de la République Tunisienne (JORT). Loi organique n° 2017-58 du 11 août 2017.\nCREDIF (Centre de Recherches, d'Études, de Documentation et d'Information sur la Femme, Tunisie).\nLigne Verte Nationale 1899 (Ministère de la Famille, de la Femme, de l'Enfance et des Personnes Âgées).",
    scientific: false
  },

  // ─── 6. Physiologie de la Réponse Sexuelle (Scientifique) ───────────────────
  {
    id: 'sci-ed-physiology',
    rubricId: 'body',
    title: {
      fr: "Physiologie de la réponse sexuelle et dysfonctions cliniques",
      ar: "الفيزيولوجيا الطبية للاستجابة الجنسية والاضطرابات السريرية",
      en: "Medical Physiology of Sexual Response and Clinical Dysfunctions"
    },
    summary: {
      fr: "Une étude scientifique détaillée sur les phases d'excitation, de plateau, d'orgasme et de résolution selon les modèles de Masters & Johnson, Kaplan et Basson.",
      ar: "دراسة علمية مفصلة حول مراحل الإثارة، الهضبة، الرعشة، والارتخاء وفقاً للنماذج الطبية لـ Masters & Johnson ونموذج Basson الدائري.",
      en: "A detailed scientific study on the phases of excitement, plateau, orgasm, and resolution according to Masters & Johnson and Basson's circular model."
    },
    content: {
      fr: `La réponse sexuelle humaine est un processus neuro-vasculo-hormonal complexe régulé par le système nerveux autonome (sympathique et parasympathique) et l'axe endocrinien.

1. Phase d'Excitation :
- Sous l'effet de stimuli sensoriels ou psychogènes, les terminaisons nerveuses libèrent du monoxyde d'azote (NO), entraînant une relaxation du muscle lisse trabéculaire et une vasodilatation artérielle intense.
- Chez l'homme : engorgement des corps caverneux et du corps spongieux conduisant à l'érection pénienne.
- Chez la femme : vasodilatation des corps caverneux du clitoris, turgescence des bulbes vestibulaires, lubrification vaginale par transsudat plasmatique de la paroi vaginale.

2. Phase de Plateau :
- Myotonie généralisée (tension musculaire accrue), accélération de la fréquence cardiaque et de la tension artérielle.
- Rétraction du clitoris sous son capuchon, formation de la plateforme orgasmique vaginale.

3. Phase d'Orgasme :
- Décharge sympathique intense déclenchant des contractions rythmiques involontaires (toutes les 0,8 seconde) des muscles bulbocaverneux et ischiocaverneux, ainsi que des viscères pelviens.
- Libération massive d'ocytocine, de prolactine et d'endorphines dans le système nerveux central, induisant un sentiment profond de plénitude et d'apaisement.

4. Phase de Résolution & Période Réfractaire :
- Retour progressif à l'état hémodynamique basal. Période réfractaire physiologique masculine (durant laquelle une nouvelle érection est temporairement impossible), tandis que les femmes sont physiologiquement capables d'orgasmes multiples.

Implications cliniques :
Le stress, l'anxiété de performance et les fausses croyances activent le système sympathique prématurément, ce qui inhibe l'érection ou la lubrification. La psychoéducation sexologique est le traitement de première ligne recommandé par l'OMS.`,
      ar: `تعتبر الاستجابة الجنسية البشرية عملية عصبية وعائية وهرمونية معقدة تخضع لتنظيم الجهاز العصبي الذاتي (الودي واللاودي) والغدد الصماء.

1. مرحلة الإثارة (Excitement):
- استجابةً للمثيرات الحسية أو النفسية، تفرز النهايات العصبية أكسيد النيتريك (NO)، مما يؤدي إلى استرخاء العضلات الملساء وتدفق دموي شرياني مكثف.
- عند الذكر: احتقان الأجسام الكهفية مما ينتج عنه الانتصاب.
- عند الأنثى: انتفاخ نسيج البظر الإسفنجي، احتقان البصيلات الدهليزية، وحدوث الترطيب المهبلي عبر ارتشاح السوائل البلازمية.

2. مرحلة الهضبة (Plateau):
- ارتفاع التوتر العضلي (Myotonia)، زيادة نبضات القلب والضغط الشرياني.
- تشكل المنصة الإفرازية والمهبلية وتراجع البظر خلف غطائه الحامي.

3. مرحلة الرعشة (Orgasm):
- تفريغ عصبي مفاجئ يطلق انقباضات عضلية لاإرادية متتالية (كل 0.8 ثانية) في عضلات قاع الحوض.
- إفراز كميات هائلة من هرمونات الأوكسيتوسين والإندورفين في الدماغ، مما يمنح شعوراً بالراحة العميقة والاسترخاء.

4. مرحلة الارتخاء وفترة الخمود (Resolution & Refractory period):
- عودة الأوعية الدموية للحالة الطبيعية. يتميز الذكور بـ "فترة الخمود" الفسيولوجية، في حين تملك الإناث القدرة الفسيولوجية على تجربة هزات جماع متتالية.

الأهمية السريرية:
القلق النفسي وضغط "الخوف من الفشل" ينشط الجهاز الودي مبكراً، مما يعيق تدفق الدم ويسبب صعوبة الانتصاب أو جفاف المهبل. العلاج الجنسي المعرفي هو الحل العلمي الأنجع.`,
      en: `Human sexual response is a complex neuro-vasculo-hormonal cascade modulated by the autonomic nervous system and endocrine pathways.

1. Excitement Phase:
- Sensory and psychogenic stimuli activate nitric oxide (NO) release, relaxing arterial smooth muscle.
- Male: engorgement of corpora cavernosa yielding penile erection.
- Female: engorgement of clitoral corpora cavernosa and vestibular bulbs, plasma transudation producing vaginal lubrication.

2. Plateau Phase:
- Sustained neuromuscular tension (myotonia), tachycardia, and clitoral retraction beneath its hood.

3. Orgasm Phase:
- Sympathetic discharge triggering involuntary rhythmic contractions (0.8 second intervals) of pelvic floor musculature (bulbospongiosus, ischiocavernosus).
- Central surge of oxytocin, prolactin, and endorphins mediating relief and bonding.

4. Resolution & Refractory Period:
- Hemodynamic detumescence. Men experience a biological refractory period, whereas women possess the physiologic capacity for multiorgasmic response.

Clinical Takeaway:
Performance anxiety triggers premature sympathetic tone, halting vasodilation and causing erectile or arousal issues. Sexological psychoeducation restores normal physiological autoregulation.`
    },
    imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=9UnZZtB1YwI",
    references: "Masters, W. H., & Johnson, V. E. (1966). Human Sexual Response. Little, Brown.\nKaplan, H. S. (1979). Disorders of Sexual Desire. Brunner/Mazel.\nBasson, R. (2001). Human sex-response cycles. Journal of Sex & Marital Therapy, 27(1), 33-43.",
    scientific: true
  },

  // ─── 7. Vaginisme & Dyspareunie (Scientifique) ──────────────────────────────
  {
    id: 'sci-vaginismus-therapy',
    rubricId: 'abuse',
    title: {
      fr: "Prise en charge clinique du vaginisme et de la dyspareunie",
      ar: "العلاج العيادي التخصصي للتشنج المهبلي وعسر الجماع",
      en: "Clinical Management of Vaginismus and Dyspareunia"
    },
    summary: {
      fr: "Approche thérapeutique interdisciplinaire combinant TCC, rééducation pelvi-périnéale et dilatateurs gradués pour vaincre la peur de la pénétration.",
      ar: "مقاربة علاجية متعددة الاختصاصات تجمع بين العلاج المعرفي السلوكي وإعادة تأهيل الحوض والتربية الجنسية للتغلب على التشنج المهبلي اللاإرادي.",
      en: "Interdisciplinary approach combining CBT, pelvic floor physical therapy, and gradual dilators to overcome involuntary vaginal muscle spasms."
    },
    content: {
      fr: `Le vaginisme est défini par le DSM-5-TR sous l'entité des "Troubles avec douleur génito-pelvienne / pénétration". Il se caractérise par un spasme réflexe et involontaire persistant des muscles du plancher pelvien (notamment le muscle pubo-coccygien) lors de toute tentative d'insertion (rapport sexuel, spéculum médical, tampon).

Étiologie et facteurs de risque :
1. Facteurs psychosociaux : Tabous culturels stricts, surévaluation de la douleur de la première fois, mythe de la "déchirure", anxiété de performance liée au mariage.
2. Facteurs traumatiques : Antécédents de violences sexuelles, examens gynécologiques traumatisants.
3. Facteurs organiques secondaires : Endométriose, infections à répétition (mycoses) ayant conditionné un réflexe de défense conditionné.

Protocole thérapeutique validé (Taux de succès > 90%) :
1. Psychoéducation anatomique : Démystifier l'hymen et faire comprendre la nature musculaire et modifiable du vagin à l'aide de planches 3D.
2. Désensibilisation cognitive et comportementale (TCC) : Restructuration des croyances erronées sur la pénétration.
3. Rééducation pelvi-périnéale : Exercices de respiration diaphragmatique et de relaxation musculaire active (Kegel inversé).
4. Utilisation progressive de dilatateurs médicaux en silicone : Progression sans douleur au rythme de la patiente dans son intimité.

En Tunisie, les consultations spécialisées au sein des services de sexologie hospitalo-universitaires et de l'ONFP permettent une prise en charge respectueuse et efficace.`,
      ar: `يصنف الدليل التشخيصي للاضطرابات النفسية (DSM-5-TR) التشنج المهبلي ضمن "اضطراب ألم الحوض والتناسل / صعوبة الإيلاج". وهو انقباض لاإرادي ولاوعي لعضلات قاع الحوض (خاصة العضلة العانية العصعصية) عند أي محاولة إيلاج.

الأسباب والعوامل المساعدة:
1. عوامل نفسية واجتماعية: التهويل الثقافي حول ليلة الدخلة، الخوف من النزيف، والتربية القائمة على الخوف من الجسد.
2. صدمات سابقة: التعرض لاعتداءات جنسية أو تجارب فحص طبي مؤلمة.
3. أسباب عضوية ثانوية: التهابات متكررة أو مرض بطانة الرحم المهاجرة التي سببت ألماً أدى لاحقاً لرد فعل دفاعي لاإرادي.

البروتوكول العلاجي المعتمد عالمياً (نسبة نجاح تفوق 90%):
1. التربية التشريحية: فهم تشريح الجهاز التناسلي وتفكيك خرافة "انسداد المهبل".
2. العلاج المعرفي السلوكي (CBT): تصحيح الأفكار الخاطئة وتخفيف التوتر العصبي.
3. إعادة تأهيل عضلات الحوض: تمارين التنفس البطني وتمارين كيجيل العكسية للاسترخاء العضلي.
4. الموسعات الطبية التدريجية: استخدام موسعات طبية ناعمة بإشراف الأخصائي وفي بيئة آمنة في المنزل.

يتوفر في تونس أطباء مختصون في علم الجنس ومراكز تابعة للديوان الوطني للأسرة تقدم هذا العلاج باحترافية وسرية تامة.`,
      en: `Vaginismus is categorized in DSM-5-TR under Genito-Pelvic Pain/Penetration Disorder (GPPPD). It involves persistent involuntary spasms of pelvic floor musculature (specifically the pubococcygeus muscle) impeding vaginal penetration.

Etiology:
1. Psychosocial: Cultural fear surrounding wedding night bleeding, misinformation, religious/cultural taboos.
2. Trauma: History of non-consensual sexual contact or traumatic medical exams.
3. Secondary Organic Causes: Vulvodynia, recurrent candidiasis causing conditioned protective spasm.

Evidence-Based Treatment Protocol (>90% resolution rate):
1. Anatomical Psychoeducation: Visualizing the muscular and expandable nature of the vaginal canal.
2. Cognitive Behavioral Therapy (CBT): Decatastrophizing penetration and anxiety desensitization.
3. Pelvic Floor Physiotherapy: Diaphragmatic breathing and reverse Kegel techniques.
4. Graduated Medical Dilators: Patient-controlled progressive exposure in safe domestic settings.

Tunisian university hospitals and ONFP clinics provide dedicated multidisciplinary teams for this treatable condition.`
    },
    imageUrl: "https://images.unsplash.com/photo-1518481612222-68bbe828ecd1?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=c0J42s3v_iU",
    references: "American Psychiatric Association. (2022). DSM-5-TR: Genito-Pelvic Pain/Penetration Disorder.\nBinik, Y. M. (2010). The DSM diagnostic criteria for vaginismus. Archives of Sexual Behavior, 39(2), 278-291.\nReissing, E. D., et al. (2014). Pelvic floor physical therapy for vaginismus. Journal of Sexual Medicine.",
    scientific: true
  },

  // ─── 8. Cycle Menstruel & Ovulation (Scientifique - Nouveau v4.0) ───────────
  {
    id: 'sci-menstrual-cycle',
    rubricId: 'body',
    title: {
      fr: "Cycle Menstruel, Ovulation & Période de Fertilité : Biomarqueurs et Mythes",
      ar: "الدورة الشهرية والإباضة والخصوبة: العلامات البيولوجية والخرافات الشائعة",
      en: "Menstrual Cycle, Ovulation & Fertility Window: Biomarkers and Myths"
    },
    summary: {
      fr: "Analyse endocrinologique des phases folliculaire, ovulatoire et lutéale. Pourquoi la 'méthode du calendrier' présente 24% d'échec chez les jeunes.",
      ar: "تحليل هرموني دقيق لمراحل الدورة الشهرية والإباضة. لماذا تفشل 'طريقة الحساب' بنسبة 24% لدى الشباب وسبل الوقاية الفعالة.",
      en: "Endocrinological analysis of follicular, ovulatory, and luteal phases. Why the calendar rhythm method has a 24% failure rate."
    },
    content: {
      fr: `Le cycle menstruel est une horloge biologique orchestrée par l'axe hypothalamus-hypophyse-ovaires d'une durée moyenne de 28 jours (variable physiologiquement de 21 à 35 jours).

Les trois phases physiologiques :
1. Phase Folliculaire (J1 à J13) :
   - Débute le 1er jour des règles (desquamation de l'endomètre).
   - Sécrétion de FSH (Hormone Folliculo-Stimulante) stimulant la maturation de follicules ovariens qui produisent des œstrogènes.
   - Les œstrogènes épaississent la muqueuse utérine et fluidifient la glaire cervicale.

2. Phase Ovulatoire (autour de J14) :
   - Pic brutal de LH (Hormone Lutéinisante) provoquant la rupture du follicule mûr (de De Graaf) et l'expulsion de l'ovocyte dans la trompe de Fallope.
   - L'ovocyte vit entre 12 et 24 heures, mais les spermatozoïdes peuvent survivre jusqu'à 5 jours dans les voies génitales féminines en présence de glaire fertile. La fenêtre de fertilité s'étend donc sur environ 6 jours.

3. Phase Lutéale (J15 à J28) :
   - Le follicule rompu se transforme en corps jaune et sécrète de la progestérone.
   - En l'absence de fécondation, le corps jaune régresse, la chute de progestérone déclenche les règles et un nouveau cycle commence.

Démystification clinique : La méthode du calendrier :
Chez les adolescentes et jeunes adultes, les cycles sont fréquemment anovulatoires ou irréguliers sous l'effet du stress ou d'infections bénignes. Compter les jours sur une application ne protège absolument pas d'une grossesse (taux d'échec de 24% en utilisation courante). L'utilisation d'une contraception fiable (préservatif, pilule, DIU) est indispensable.`,
      ar: `الدورة الشهرية هي منظومة هرمونية دقيقة ينظمها الدماغ (المحور الوطائي النخامي) مع المبيضين، ويتراوح طولها الطبيعي بين 21 و35 يوماً (بمتوسط 28 يوماً).

المراحل الفيزيولوجية الثلاث:
1. المرحلة الجرابية (من اليوم 1 إلى 13):
   - تبدأ مع أول يوم لنزول دم الحيض.
   - يفرز الدماغ هرمون FSH لتنشيط حويصلات المبيض التي تفرز الإستروجين لبناء جدار الرحم.
2. مرحلة الإباضة (حوالي اليوم 14):
   - طفرة مفاجئة في هرمون LH تطلق البويضة نحو قناة فالوب.
   - تعيش البويضة من 12 إلى 24 ساعة فقط، ولكن الحيوانات المنوية تستطيع العيش حتى 5 أيام داخل الإفرازات الخصبة. لذلك تمتد فترة الخصوبة الحقيقية إلى 6 أيام كاملة.
3. المرحلة الأصفرية (من اليوم 15 إلى 28):
   - يتحول الجراب إلى "جسم أصفر" يفرز البروجسترون. إذا لم يحدث إخصاب، ينخفض الهرمون ويبدأ الحيض من جديد.

خرافة 'طريقة الحساب' لمنع الحمل:
تعتبر طريقة العد والحساب غير فعالة إطلاقاً لدى الشابات لأن الإباضة قد تتقدم أو تتأخر بسبب التوتر أو الامتحانات، ونسبة فشل هذه الطريقة تصل إلى 24%. استخدام وسائل وقاية حديثة (الواقي أو الحبوب) هو الضمان الوحيد.`,
      en: `The menstrual cycle is an endocrinological rhythm governed by the hypothalamic-pituitary-ovarian axis, typically lasting 21 to 35 days.

The Three Clinical Phases:
1. Follicular Phase (Days 1–13):
   - Initiates on the first day of menses.
   - Pituitary FSH stimulates ovarian follicular growth and estradiol synthesis, rebuilding the endometrial lining.
2. Ovulatory Phase (~Day 14):
   - A dramatic LH surge triggers follicular rupture and release of the secondary oocyte into the fallopian tube.
   - While the oocyte survives 12–24 hours, spermatozoa survive up to 5 days in fertile cervical mucus, making the biological fertile window approximately 6 days long.
3. Luteal Phase (Days 15–28):
   - The ruptured follicle transforms into the corpus luteum, secreting progesterone. Failure of fertilization causes luteolysis, inducing menstruation.

Clinical Reality on the Rhythm Method:
Relying on calendar app calculations carries a 24% real-world failure rate in young people due to cycle variability. Barrier methods and hormonal contraceptives remain essential.`
    },
    imageUrl: "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=vXrQ_FhZmos",
    references: "Wilcox, A. J., et al. (2000). The timing of the 'fertile window' in the menstrual cycle. BMJ, 321(7271), 1259-1262.\nFIGO (International Federation of Gynecology and Obstetrics, 2021). Menstrual Disorders Committee.\nSociété Tunisienne de Gynécologie et d'Obstétrique (STGO).",
    scientific: true
  },

  // ─── 9. IST & Dépistage en Tunisie (Scientifique - Nouveau v4.0) ────────────
  {
    id: 'sci-sti-epidemiology',
    rubricId: 'protection',
    title: {
      fr: "Infections Sexuellement Transmissibles (IST) : Transmission, Asymptomatologie et Dépistage en Tunisie",
      ar: "الأمراض المنقولة جنسياً (IST): طرق العدوى، الحالات الصامتة ومراكز التحليل المجانية في تونس",
      en: "Sexually Transmitted Infections: Asymptomatic Carriage and Screening in Tunisia"
    },
    summary: {
      fr: "Focus clinique sur Chlamydia, HPV, Syphilis et VIH. Pourquoi 70% des infections féminines sont silencieuses et comment se faire dépister gratuitement.",
      ar: "دليل طبي حول بكتيريا الكلاميديا، فيروس الورم الحليمي (HPV)، السيلان، السيفيليس والسيدا. كيفية إجراء التحاليل المجانية والسرية في تونس.",
      en: "Clinical focus on Chlamydia, HPV, Syphilis, and HIV. Why 70% of female infections are silent and where to access free confidential screening in Tunisia."
    },
    content: {
      fr: `Les Infections Sexuellement Transmissibles (IST) représentent un enjeu majeur de santé publique. Beaucoup d'IST sont virales ou bactériennes et se transmettent lors de rapports non protégés (vaginaux, anaux ou bucco-génitaux).

La réalité du portage asymptomatique :
- Chlamydia trachomatis : Près de 70% des femmes et 50% des hommes infectés ne ressentent aucun symptôme initial. Non traitée par un antibiotique adapté, elle peut causer une salpingite et une infertilité tubaire irréversible.
- Papillomavirus Humain (HPV) : Virus extrêmement contagieux responsable de condylomes et de lésions précancéreuses du col utérin. La vaccination et le frottis sont préventifs.
- Syphilis & Gonorrhée : En résurgence, elles provoquent chancres indolores ou écoulements purulents.
- VIH : Le virus de l'immunodéficience humaine affaiblit les défenses immunitaires. Diagnostiqué précocement, les traitements antirétroviraux (ARV) permettent d'atteindre une charge virale indétectable (I=I : Indétectable = Intransmissible).

Comment se protéger et se faire dépister en Tunisie ?
1. Le préservatif : Seule barrière efficace contre les IST.
2. Dépistage anonyme et gratuit (CCDAG) : Présents dans les centres de santé publique de l'ONFP et de l'association ATL MST Sida dans toute la Tunisie. Aucune carte d'identité ni autorisation parentale n'est exigée.`,
      ar: `تعتبر الأمراض والتعفنات المنقولة جنسياً (IST) من أهم موضوعات الصحة الإنجابية. تنتقل هذه الجراثيم والفيروسات عبر العلاقات الجنسية غير المحمية بواقٍ ذكري.

ظاهرة الإصابات الصامتة (دون أعراض):
- الكلاميديا (Chlamydia): أكثر من 70% من الفتيات و50% من الشبان لا يشعرون بأي أعراض في البداية. وإذا لم تعالج مبكراً بمضاد حيوي بسيط، قد تسبب انسداداً في قنوات فالوب وعقماً مستقبلياً.
- فيروس الورم الحليمي البشري (HPV): فيروس شائع جداً قد يسبب ثآليل تناسلية وتغيرات في عنق الرحم. التلقيح والكشف المبكر يقيان منه تماماً.
- السيدا (HIV): بفضل الأدوية الحديثة (مضادات الفيروسات القهقرية)، يصبح الفيروس غير نشط في الدم ولا ينتقل للشريك (غير قابل للكشف = غير ناقل للعدوى).

كيف تحمي نفسك وتجري الفحص في تونس؟
1. الواقي الذكري: هو الدرع الحامي الوحيد والمضمون ضد هذه الأمراض.
2. مراكز التحليل المجانية والسرية (CCDAG): متوفرة في كامل ولايات الجمهورية التونسية بالشراكة بين وزارة الصحة، الديوان الوطني للأسرة (ONFP) والجمعية التونسية للوقاية من الأمراض المنقولة جنسياً (ATL MST SIDA)، دون الحاجة لبطاقة تعريف أو أي إحراج.`,
      en: `Sexually Transmitted Infections (STIs) are predominantly asymptomatic in their early stages, making routine laboratory screening essential for sexually active individuals.

The Danger of Asymptomatic Carriage:
- Chlamydia trachomatis: Up to 70% of female and 50% of male cases present zero symptoms. Left untreated, it ascends into the upper genital tract, risking pelvic inflammatory disease and tubal factor infertility.
- Human Papillomavirus (HPV): High transmission rates through skin-to-skin mucosal contact. Preventable through vaccination and cervical cytology.
- HIV: Modern Antiretroviral Therapy (ART) achieves Undetectable = Untransmittable (U=U), enabling healthy lives without onward transmission.

Access to Care in Tunisia:
Free, anonymous voluntary counseling and testing centers (CCDAG) are integrated across ONFP and ATL MST SIDA health centers in all 24 Tunisian governorates.`
    },
    imageUrl: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=jW2t6hU5n6M",
    references: "World Health Organization (WHO, 2024). Global health sector strategies on STI, HIV and viral hepatitis.\nONUSIDA Tunisie & PNLS (Programme National de Lutte contre le Sida, 2023).\nAssociation Tunisienne de Prévention des MST et du SIDA (ATL MST SIDA).",
    scientific: true
  },

  // ─── 10. Anatomie du Clitoris (Scientifique - Nouveau v4.0) ─────────────────
  {
    id: 'sci-clitoris-anatomy',
    rubricId: 'body',
    title: {
      fr: "L'Anatomie du Clitoris et le Réseau Érectile Féminin : Rétablir la Vérité Anatomique",
      ar: "التشريح الطبي للبظر والشبكة الانتصابية الأنثوية: استعادة الحقيقة العلمية",
      en: "Anatomy of the Clitoris and Female Erectile Complex: Restoring Anatomical Reality"
    },
    summary: {
      fr: "Description médicale complète du clitoris (10 à 12 cm de tissu érectile). Déconstruction du mythe freudien séparant orgasme clitoridien et vaginal.",
      ar: "الوصف الطبي الشامل للبظر (عضو انتصابي متكامل يمتد من 10 إلى 12 سم). تصحيح الخرافات السائدة حول النشوة الجنسية لدى المرأة.",
      en: "Comprehensive anatomical depiction of the clitoris (10–12 cm erectile organ). Deconstructing the myth of separate vaginal and clitoral orgasms."
    },
    content: {
      fr: `Longtemps réduit dans les manuels scolaires à un simple petit nodule externe, le clitoris est en réalité un organe érectile volumineux et sophistiqué mesurant entre 10 et 12 centimètres de longueur totale.

Architecture anatomique complète (découverte par la Dre Helen O'Connell en 1998) :
1. Le Gland et le Capuchon : Seule partie visible à l'extérieur, il concentre plus de 8 000 terminaisons nerveuses sensorielles (deux fois plus que le gland du pénis).
2. Le Corps clitoridien : Cylindre érectile interne qui s'étend vers l'intérieur du pubis.
3. Les Deux Piliers (Crura) : Branches érectiles de 7 à 9 cm qui s'étendent en V le long des branches ischiopubiennes.
4. Les Bulbes vestibulaires : Deux masses spongieuses en forme de fer à cheval situées de chaque côté de l'orifice vaginal. Lors de l'excitation, ils se gonflent de sang, étreignent l'entrée du vagin et stimulent les récepteurs internes.

Déconstruction du mythe freudien :
La distinction historique entre "orgasme vaginal" et "orgasme clitoridien" est scientifiquement infondée. Lors d'un rapport avec pénétration, la paroi antérieure du vagin est stimulée par contiguïté directe avec les piliers et les bulbes clitoridiens internes. Tout orgasme féminin implique le complexe clitoridien. Connaître son anatomie libère de l'anxiété et permet une sexualité saine sans tabou.`,
      ar: `تم اختزال البظر لقرون طويلة في الكتب المدرسية كحبة صغيرة فقط، في حين أثبتت الدراسات الطبية الحديثة (بقيادة الدكتورة هيلين أوكونيل سنة 1998) أنه عضو انتصابي ضخم يتراوح طوله بين 10 و12 سنتيمتراً.

البنية التشريحية الكاملة للبظر:
1. رأس البظر (Glans) والغطاء: الجزء الصغير الظاهر في أعلى الفرج، ويحتوي على أكثر من 8000 نهاية عصبية حسية (ضعف ما يحتويه رأس القضيب عند الرجل).
2. جسم البظر: أنبوب انتصابي يمتد نحو الداخل تحت عظم العانة.
3. الساقان الانتصابيتان (Crura): فرعان يمتدان على شكل حرف V بطول يتراوح بين 7 و9 سم داخل الحوض.
4. البصلتان الدهليزيتان (Vestibular bulbs): كتلتان من النسيج الإسفنجي تحيطان بمدخل المهبل، وعند الإثارة تمتلئان بالدم وتنتفخان لتعزيز المتعة.

تصحيح الخرافات الشائعة:
الادعاء القديم بوجود نوعين منفصلين من الرعشة ("رعشة مهبلية" و"رعشة بظرية") هو خطأ طبي دحضه العلم الحديث. الجدار الأمامي للمهبل يلتصق تشريحياً بالامتدادات الداخلية للبظر، وبالتالي فإن كل نشوة جنسية عند المرأة تشارك فيها شبكة البظر العصبية. فهم هذا التركيب يزيل الشعور بالذنب والارتباك.`,
      en: `For decades relegated in textbooks to a miniature external bump, the clitoris is actually a dynamic 10–12 cm erectile organ complex.

Full Anatomical Architecture (Dr. Helen O'Connell, 1998):
1. Glans & Prepuce: The external tip, densely innervated by over 8,000 sensory nerve fibers (double the human glans penis).
2. Clitoral Body: Ascends anteriorly before bifurcating into bilateral crura.
3. Crura: 7–9 cm erectile extensions running along the ischiopubic rami.
4. Vestibular Bulbs: Bilateral spongy tissue bodies flanking the vaginal introitus that engorge with venous blood during arousal.

Deconstructing the Freud Myth:
The historic dichotomy between 'clitoral' and 'vaginal' orgasms has been entirely dismantled by sonographic and MRI studies. Penile-vaginal penetration mechanically stimulates the internal clitoral crura and bulbs through the anterior vaginal wall. All female orgasms share the same clitorourethrovaginal neuro-anatomical complex.`
    },
    imageUrl: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=ugb_k3iR05A",
    references: "O'Connell, H. E., et al. (1998). Anatomical relationship between urethra and clitoris. The Journal of Urology, 159(6), 1892-1897.\nPuppo, V. (2011). Anatomy of the clitoris: Revision and clarifications. Clinical Anatomy, 24(7), 815-824.\nFoldès, P., & Buisson, O. (2009). The clitoral complex: A dynamic sonographic study. Journal of Sexual Medicine.",
    scientific: true
  },

  // ─── 11. Mythe de l'Hymen & Première Fois (Scientifique - Nouveau v4.0) ──────
  {
    id: 'sci-hymen-first-time',
    rubricId: 'standards',
    title: {
      fr: "La Première Fois & Déconstruction du Mythe de l'Hymen : Données Cliniques et Droit Médical",
      ar: "العلاقة الأولى وتفكيك خرافة غشاء البكارة: الحقائق الطبية وموقف القانون وأخلاقيات الطب",
      en: "First Intercourse & Deconstructing the Hymen Myth: Clinical Evidence and Medical Ethics"
    },
    summary: {
      fr: "Analyse histologique de la couronne vaginale. Pourquoi plus de 50% des femmes ne saignent pas lors du premier rapport et pourquoi l'Ordre des Médecins interdit les tests de virginité.",
      ar: "تحليل تشريحي لغشاء البكارة (الإكليل المهبلي). لماذا لا ينزل دم لدى أكثر من 50% من الفتيات في اللقاء الأول وموقف عمادة الأطباء التونسية من الشهادات غير القانونية.",
      en: "Histological analysis of the hymenal corona. Why over 50% of women experience no bleeding on first intercourse, and the ethical ban on virginity tests."
    },
    content: {
      fr: `Le concept culturel de 'virginité' est souvent associé à tort à une membrane étanche et fragile qui devrait se 'déchirer' et saigner lors du premier rapport sexuel. La médecine moderne et l'histologie démontrent qu'il s'agit d'une croyance scientifiquement fausse et source d'anxiété immense pour les jeunes femmes.

Réalité anatomique de l'hymen :
- L'hymen n'est pas un voile occlusif (sinon le sang des règles ne pourrait pas s'écouler à la puberté). C'est une collerette de tissu muqueux souple et élastique située à l'entrée du vagin, bordée d'orifices naturels.
- Chez beaucoup de femmes, l'hymen est naturellement très élastique (hymen complaisant) ou s'est étiré progressivement au fil des années par le sport (gymnastique, équitation), les activités quotidiennes ou l'usage de tampons.
- Les données scientifiques : Plus de 50% des femmes ne saignent pas du tout lors de leur premier rapport sexuel avec pénétration.
- Lorsque des saignements surviennent, ils sont le plus souvent causés par un manque de lubrification naturelle, le stress et la crispation musculaire réflexe créant de micro-lésions de la paroi vaginale, et non par la rupture d'un soi-disant sceau.

Droit médical et déontologie en Tunisie :
Le Conseil National de l'Ordre des Médecins de Tunisie (CNOM) ainsi que l'Organisation Mondiale de la Santé (OMS) et l'ONU condamnent formellement les 'certificats de virginité' et les examens de virginité. Ils constituent une atteinte discriminatoire à la dignité et à l'intégrité corporelle sans aucune valeur médicale.`,
      ar: `يرتبط المفهوم الثقافي لـ "العذرية" خطأً بوجود غشاء مغلق يجب أن "يتمزق" وينزف في اللقاء الأول. يُثبت علم التشريح والطب الحديث أن هذه الفكرة خرافة علمية تسببت في آلام ومعاناة نفسية لا مبرر لها لآلاف الفتيات.

الحقيقة الطبية والتشريحية لغشاء البكارة:
- الغشاء ليس جداراً مغلقاً (وإلا لما استطاع دم الدورة الشهرية الخروج عند البلوغ). هو عبارة عن حافة نسيجية مطاطية مرنة تحيط بفتحة المهبل وبها فتحات طبيعية.
- في كثير من الحالات، يكون الغشاء شديد المرونة (غشاء مطاطي) أو تمدد تدريجياً عبر الرياضة، ركوب الدراجة أو الخيل، والأنشطة العادية.
- الإحصائيات السريرية المؤكدة: أكثر من 50% من النساء لا ينزل منهن أي دم على الإطلاق في أول ممارسة جنسية.
- عندما يحدث نزيف، فإنه في أغلب الأحيان ينتج عن التوتر النفسي، تشنج العضلات وجفاف المهبل بسبب انعدام المداعبة والترطيب الكافي، مما يسبب خدوشاً طفيفة في جدار المهبل وليس تمزق "ختم" مزعوم.

موقف القانون وأخلاقيات الطب في تونس:
تمنع عمادة الأطباء التونسية (CNOM) ومنظمة الصحة العالمية (OMS) إصدار ما يسمى "شهادات العذرية" أو إجراء الفحوصات المهينة المرتبطة بها، وتعتبرها ممارسة منافية لحقوق الإنسان ولشرف مهنة الطب.`,
      en: `The cultural concept of virginity has historically been tied to the myth of a sealed membrane that must tear and bleed upon first coitus. Modern histological evidence dismantles this belief.

Anatomical Facts:
- The hymen is not an occlusive barrier; it is an elastic, flexible fold of mucosal tissue surrounding the vaginal introitus with natural openings allowing menstrual flow.
- Due to natural anatomical variations, elasticity (fimbriated or crescentic variants), sports, or tampon use, tissue stretches without tearing.
- Clinical Data: Over 50% of women do not bleed during first penile-vaginal intercourse.
- When bleeding occurs, it is primarily attributable to inadequate lubrication and pelvic floor tension causing micro-fissures in vaginal mucosa, rather than hymenal destruction.

Medical Ethics and Tunisian Medical Council:
The Tunisian National Medical Council (CNOM), the WHO, and the UN formally condemn virginity examinations and testing certificates as scientifically baseless violations of bodily integrity.`
    },
    imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=fGoWLCSV43U",
    references: "World Health Organization, UN Human Rights, UN Women (2018). Eliminating virginity testing: An interagency statement.\nConseil National de l'Ordre des Médecins de Tunisie (CNOM). Communiqué déontologique interdisant les certificats de virginité.\nRogers, D. J., & Stark, M. (1998). The hymen: An anatomical and cultural overview. British Journal of Obstetrics and Gynaecology.",
    scientific: true
  },

  // ─── 12. Contraception d'Urgence (Scientifique - Nouveau v4.0) ──────────────
  {
    id: 'sci-emergency-contraception',
    rubricId: 'protection',
    title: {
      fr: "Contraception d'Urgence (Pilule du Lendemain) : Pharmacologie, Délai d'Action et Accès en Tunisie",
      ar: "حبوب منع الحمل الاستعجالية: الفاعلية، الوقت المناسب وطرق الحصول عليها في تونس",
      en: "Emergency Contraception: Pharmacology, Time Window, and Access in Tunisia"
    },
    summary: {
      fr: "Mode d'action du Lévonorgestrel et de l'Ulipristal. Pourquoi la contraception d'urgence n'est pas un avortement et où se la procurer librement.",
      ar: "كيف تعمل الحبة الاستعجالية؟ ولماذا لا تعتبر إجهاضاً، والوقت الذهبي لتناولها دون وصفة طبية في الصيدليات ومراكز الأسرة بتونس.",
      en: "Pharmacological mechanism of Levonorgestrel and Ulipristal acetate. Why emergency contraception is not an abortifacient and OTC availability."
    },
    content: {
      fr: `La contraception d'urgence hormonale (couramment appelée 'pilule du lendemain') est une méthode de rattrapage indispensable après un rapport sexuel non protégé ou un accident de contraception (rupture de préservatif, oubli de pilule au-delà du délai autorisé).

Comment agit-elle ? (Pharmacologie) :
- Molécules disponibles : Lévonorgestrel (ex: NorLevo) et Acétate d'ulipristal (ex: EllaOne).
- Mécanisme biologique : La molécule agit en bloquant ou en retardant le pic de LH (Hormone Lutéinisante), empêchant ainsi l'ovulation d'avoir lieu.
- Rappel scientifique capital : La pilule d'urgence n'est pas une pilule abortive. Si l'ovulation a déjà eu lieu et que l'implantation embryonnaire a débuté, elle n'a aucun effet néfaste et n'interrompt pas la grossesse. Elle n'altère en rien la fertilité future.

La règle d'or du timing :
- L'efficacité est maximale lorsqu'elle est prise dans les premières 12 à 24 heures suivant le rapport (plus de 95% d'efficacité).
- Elle reste efficace jusqu'à 72 heures pour le Lévonorgestrel, et jusqu'à 120 heures (5 jours) pour l'Ulipristal.

Où la trouver en Tunisie ?
- Disponible en vente libre dans toutes les pharmacies tunisiennes sans ordonnance médicale requise.
- Disponible gratuitement et confidentiellement dans les centres de l'ONFP (Office National de la Famille et de la Population) répartis sur les 24 gouvernorats.`,
      ar: `تعتبر وسيلة منع الحمل الاستعجالية (المعروفة بـ "حبة اليوم التالي") وسيلة إنقاذ ضرورية بعد ممارسة علاقة جنسية غير محمية أو عند حدوث طارئ (مثل تمزق الواقي الذكري أو نسيان الحبة اليومية).

كيف تعمل الحبة من الناحية الطبية؟
- المكونات الدوائية المعتمدة: الليفونورغيستريل (Levonorgestrel) أو أسيتات الأوليبرستال (Ulipristal).
- آلية العمل: تقوم الحبة بتأخير أو تثبيط إفراز هرمون LH لمنع خروج البويضة من المبيض، وبالتالي لا تجد الحيوانات المنوية ما تخصبه.
- تنبيه علمي حاسم: الحبة الاستعجالية ليست حبة إجهاض. إذا كانت البويضة قد لُقّحت بالفعل وانغرست في جدار الرحم، فإن الحبة لا توقف الحمل ولا تؤثر عليه، كما أنها لا تضر إطلاقاً بخصوبة الفتاة مستقبلاً.

عامل الوقت الحاسم:
- تكون الفاعلية في أقصى درجاتها (أكثر من 95%) إذا تم تناولها خلال أول 12 إلى 24 ساعة بعد العلاقة.
- تظل فعالة حتى 72 ساعة (3 أيام) بالنسبة لليفونورغيستريل، وحتى 120 ساعة (5 أيام) لحبوب الأوليبرستال.

أين تجدها في تونس؟
- متوفرة في جميع الصيدليات التونسية دون الحاجة إلى وصفة طبية (Ordonnance).
- تمنح مجاناً مع المرافقة النفسية والطبية في مراكز الديوان الوطني للأسرة (ONFP) بكافة ولايات تونس.`,
      en: `Emergency Contraceptive Pills (ECPs) serve as a critical post-coital safeguard following unprotected intercourse or contraceptive failure (condom tear, missed combined oral contraceptive).

Pharmacological Mechanism:
- Active Formulations: Levonorgestrel 1.5 mg and Ulipristal Acetate 30 mg.
- Mode of Action: ECPs suppress or postpone the mid-cycle LH surge, preventing follicular rupture and ovum release.
- Medical Distinction: ECPs are not abortifacients. They cannot disrupt an established post-implantation pregnancy, nor do they adversely affect subsequent fertility.

Timing and Efficacy Window:
- Highest clinical efficacy (>95%) achieved within the initial 12–24 hours post-exposure.
- Effective up to 72 hours (Levonorgestrel) and 120 hours / 5 days (Ulipristal acetate).

Access in Tunisia:
Available over-the-counter across all Tunisian community pharmacies without prescription, and distributed free of charge in public ONFP clinics across all 24 governorates.`
    },
    imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=F0kR6pW_nUk",
    references: "World Health Organization (WHO, 2023). Emergency contraception: Fact sheet.\nEuropean Society of Contraception and Reproductive Health (ESC, 2023). Guidelines on emergency contraception.\nMinistère de la Santé Publique de Tunisie & Direction de la Pharmacie et du Médicament (DPM).",
    scientific: true
  },

  // ─── 13. Neurobiologie de l'Attachement (Scientifique - Nouveau v4.0) ────────
  {
    id: 'sci-neurobiology-love',
    rubricId: 'relations',
    title: {
      fr: "Neurobiologie de l'Attachement, Dopamine et Sécurité Affective",
      ar: "البيولوجيا العصبية للتعلق وهرمونات الدوبامين والأمان العاطفي",
      en: "Neurobiology of Attachment, Dopamine, and Emotional Safety"
    },
    summary: {
      fr: "Les circuits cérébraux de la récompense, du désir et de l'attachement durable (dopamine, ocytocine, vasopressine). Comment différencier passion aveugle et respect mutuel.",
      ar: "مسارات الدماغ المسؤولة عن الانجذاب والمكافأة والتعلق العاطفي (الدوبامين والأوكسيتوسين). كيف تفرق بين الإعجاب الاندفاعي والعلاقة الآمنة المتوازنة.",
      en: "Brain reward and bonding circuits (dopamine, oxytocin, vasopressin). Differentiating infatuation from secure emotional partnership."
    },
    content: {
      fr: `Le sentiment amoureux et le désir ne sont pas de simples abstractions poétiques ; ils reposent sur des réseaux neurochimiques sophistiqués façonnés par l'évolution humaine.

Les trois systèmes neurobiologiques distincts (Modèle de Fisher) :
1. La Pulsion Sexuelle (Libido) : Médiée principalement par les androgènes (testostérone chez l'homme et la femme). Elle pousse à la recherche de partenaires intimes.
2. L'Attirance Passionnelle (Coup de foudre) :
   - Hyperactivation du circuit mésolimbique dopaminergique (aire tegmentale ventrale et noyau accumbens), produisant euphorie, focalisation obsessive et énergie débordante.
   - Baisse transitoire de la sérotonine (expliquant les pensées répétitives sur l'autre).
   - Diminution de l'activité du cortex préfrontal (responsable du jugement critique : c'est l'adage 'l'amour rend aveugle').
3. L'Attachement Durable :
   - Orchestré par l'ocytocine ('hormone du lien et de la confiance') et la vasopressine.
   - Favorise l'apaisement, la réduction du cortisol (hormone du stress) et la construction d'une alliance stable sur le long terme.

L'importance de la sécurité affective chez les jeunes :
La passion intense du début s'estompe naturellement après 12 à 18 mois pour laisser place à l'attachement. Reconnaître cette transition permet aux jeunes partenaires d'éviter la dépendance affective ou la manipulation, en cultivant le dialogue bienveillant, l'empathie et le respect des limites personnelles.`,
      ar: `ليست المشاعر العاطفية والانجذاب مجرد خيالات، بل هي تفاعلات عصبية وهرمونية معقدة في الدماغ البشري.

الأنظمة العصبية الثلاثة للحب (نموذج الدكتورة هيلين فيشر):
1. الدافع الجنسي (Libido): تقوده هرمونات الأندروجين والتستوستيرون، وهو محرك البحث عن الشريك.
2. مرحلة الشغف والانجذاب الحاد (Infatuation):
   - نشاط مضاعف لمسار "الدوبامين" في مراكز المكافأة بالدماغ، مما يعطي إحساساً بالنشوة والتركيز الشديد على الشريك.
   - انخفاض نسبي في مادة السيروتونين، مما يجعل الشخص يفكر باستمرار في الحبيب.
   - هدوء مؤقت في نشاط الفص الجبهي المسؤول عن التفكير النقدي، مما يفسر التغاضي عن عيوب الشريك في البداية.
3. مرحلة التعلق العميق والأمان (Long-term Attachment):
   - يقودها هرمون "الأوكسيتوسين" (المعروف بهرمون الاحتضان والثقة) وهرمون الفازوبريسين.
   - تعمل هذه الهرمونات على تقليل هرمونات التوتر (الكورتيزول) وتمنح شعوراً عميقاً بالسكينة والاستقرار.

بناء علاقة آمنة للشباب:
تتحول حرارة الشغف الأولي طبيعياً بعد فترة إلى ارتباط ناضج. الوعي بهذه الآليات يحمي الشبان والشابات من فخ العلاقات السامة والابتزاز العاطفي، ويشجع على بناء علاقات متوازنة يسودها الاحترام المتبادل والحرية الشخصية.`,
      en: `Romantic love and pair bonding are driven by evolutionary neurochemical circuits identified across cognitive neuroscience.

Helen Fisher's Tripartite Neurobiological Framework:
1. Lust (Libido): Androgen-mediated drive promoting sexual search behavior.
2. Attraction (Passionate Love):
   - Ventral tegmental area and nucleus accumbens dopamine hyperactivation yielding intense focus, energy, and reward cravings.
   - Concomitant serotonin depletion mirroring obsessive ideation patterns.
   - Downregulation of prefrontal cortical judgment areas, explaining temporary idealization of the partner.
3. Attachment (Deep Bond):
   - Regulated by neuropeptides oxytocin and vasopressin.
   - Attenuates autonomic stress reactivity and downregulates hypothalamic-pituitary-adrenal (HPA) axis cortisol release.

Fostering Relational Competence in Youth:
Recognizing that dopamine-driven infatuation naturally evolves into oxytocin-mediated attachment prevents relationship disillusionment and protects against coercive or codependent dynamics.`
    },
    imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=o04_6Zq1q-w",
    references: "Fisher, H. E., et al. (2005). Reward, motivation, and emotion systems associated with early-stage intense romantic love. Journal of Neurophysiology.\nYoung, L. J., & Wang, Z. (2004). The neurobiology of pair bonding. Nature Neuroscience, 7(10), 1048-1054.\nBowlby, J. (1982). Attachment and Loss: Vol. 1. Attachment. Basic Books.",
    scientific: true
  },

  // ─── 14. Santé Mentale : Anxiété de performance & Stress intime ─────────────
  {
    id: 'mental-performance-anxiety',
    rubricId: 'mental_health',
    title: {
      fr: "Anxiété de Performance, Stress et Réponse Sexuelle : Retrouver l'Apaisement",
      ar: "قلق الأداء والتوتر النفسي وعلاقتهما بالاستجابة الجنسية: استعادة الطمأنينة",
      en: "Performance Anxiety, Stress, and Sexual Response: Restoring Calm"
    },
    summary: {
      fr: "Comment l'activation du système nerveux sympathique (cortisol, adrénaline) bloque l'excitation sexuelle et quelles techniques TCC et somatiques rétablissent la confiance.",
      ar: "كيف يثبّط التوتر وإفراز الأدرينالين الاستجابة الجنسية الطبيعية، وما هي تمارين الاسترخاء والعلاج المعرفي السلوكي لاستعادة التوازن والهدوء.",
      en: "How sympathetic nervous system arousal (cortisol, adrenaline) blocks sexual excitement, and evidence-based CBT and somatic strategies to regain calm."
    },
    content: {
      fr: `La sexualité et la santé mentale sont indissociables. Chez de nombreux jeunes adultes en Tunisie, la peur de l'échec, les attentes irréalistes ou la pression liée au premier rapport créent une anxiété de performance paralysante.

Pourquoi le stress bloque-t-il le corps ? (Mécanisme neurovégétatif) :
- La réponse sexuelle normale (érection, lubrification vaginale, détente musculaire) dépend du système nerveux parasympathique (calme, sécurité, relâchement).
- À l'inverse, l'angoisse et le « spectateurisme » (s'observer et se juger pendant l'intimité) activent le système nerveux sympathique : libération d'adrénaline et de cortisol, vasoconstriction et tension du plancher pelvien.
- Le corps réagit à la peur comme face à un danger : il coupe temporairement l'excitation, non par « faiblesse », mais par réflexe de protection biologique.

Stratégies cliniques validées pour apaiser l'esprit :
1. Respiration diaphragmatique (Cohérence cardiaque 4-6) : Inspirer lentement sur 4 secondes, expirer sur 6 secondes pour freiner la décharge adrénergique.
2. Focalisation sensorielle (Sensate Focus) : Déplacer l'attention de la « performance » vers les sensations tactiles simples et le contact rassurant, sans objectif de pénétration immédiate.
3. Restructuration cognitive : Remplacer les pensées catastrophistes (« Je vais décevoir ») par un dialogue bienveillant et réaliste.
4. Communication ouverte avec le partenaire : Nommer sa nervosité réduit immédiatement de moitié la charge mentale.

En Tunisie, des psychologues cliniciens, sexologues et centres ONFP proposent un accompagnement confidentiel et bienveillant lorsque le stress devient récurrent.`,
      ar: `ترتبط الصحة النفسية بالصحة الجنسية ارتباطاً وثيقاً لا ينفصم. لدى الكثير من الشباب في تونس، يؤدي الخوف من الفشل، التوقعات الخيالية، أو الضغط الاجتماعي إلى حالة من قلق الأداء التي تعطل الاستجابة الطبيعية للجسد.

لماذا يثبّط القلق استجابة الجسد؟ (الآلية العصبية):
- تعتمد الاستجابة الجنسية السليمة (الانتصاب، الترطيب الطبيعي، واسترخاء عضلات الحوض) على الجهاز العصبي اللاودي الذي ينشط فقط في جو من الأمان والسكينة.
- في المقابل، يؤدي التوتر ومراقبة الذات المستمرة أثناء العلاقة إلى تنشيط الجهاز العصبي الودي وإفراز الأدرينالين والكورتيزول، مما يسبب انقباض الأوعية الدموية وتشنج العضلات.
- هذا التراجع اللحظي ليس ضعفاً عضوياً، بل هو رد فعل بيولوجي طبيعي للدماغ تجاه الخوف والضغط.

خطوات علمية مجربة لاستعادة الهدوء والثقة:
1. التنفس البطني العميق (4-6 ثوانٍ): شهيق بطيء لأربع ثوانٍ وزفير لست ثوانٍ لتهدئة نبضات القلب وخفض الأدرينالين.
2. التركيز الحسي (Sensate Focus): تحويل الانتباه من هاجس "النتيجة والأداء" إلى الشعور الهادئ بالدفء والتقارب العاطفي دون استعجال.
3. تصحيح الأفكار السلبية: استبدال التوقعات المبالغ فيها بحوار داخلي لطيف وواقعي.
4. المصارحة بين الشريكين: التعبير الهادئ عن التوتر يزيل نصف الضغط النفسي فوراً.

في تونس، توفر عيادات الصحة النفسية، أخصائيو علم الجنس، ومراكز الديوان الوطني للأسرة (ONFP) مرافقة سرية ومجانية عند استمرار القلق.`,
      en: `Mental health and sexual wellbeing are deeply interconnected. Among many young adults in Tunisia, fear of failure, unrealistic expectations, or first-experience pressure trigger debilitating performance anxiety.

Why Anxiety Interrupts Bodily Response:
- Healthy arousal (erection, vaginal lubrication, pelvic relaxation) requires parasympathetic nervous system dominance—meaning safety and calm.
- Performance monitoring activates the sympathetic nervous system, releasing adrenaline and cortisol, causing peripheral vasoconstriction and pelvic floor guarding.
- This response is a normal biological stress reflex, not a permanent physical defect.

Evidence-Based Ways to Restore Calm:
1. Diaphragmatic Paced Breathing: Inhale for 4 seconds, exhale for 6 seconds to stimulate vagal tone and reduce adrenaline.
2. Sensate Focus: Shift attention away from performance goals toward relaxed, pressure-free tactile awareness.
3. Cognitive Reframing: Challenge all-or-nothing beliefs about intimacy and pace.
4. Partner Dialogue: Sharing nervousness openly dramatically lowers psychological tension.

Confidential support is available through Tunisian clinical psychologists, sexologists, ONFP clinics, and hospital mental health services.`
    },
    imageUrl: "/images/mental_health_calm.webp",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=inpok4MKVLM",
    references: "Masters, W. H., & Johnson, V. E. (1970). Human Sexual Inadequacy. Little, Brown.\nBancroft, J. (2009). Human Sexuality and Its Problems (3rd ed.). Churchill Livingstone.\nSociété Tunisienne de Psychiatrie et de Pédopsychiatrie (STPP) — Recommandations sur la prise en charge de l'anxiété.",
    scientific: true
  },

  // ─── 15. Santé Mentale : Estime de soi & Limites affectives ─────────────────
  {
    id: 'mental-self-esteem-boundaries',
    rubricId: 'mental_health',
    title: {
      fr: "Estime de Soi, Limites Affectives et Pression Relationnelle chez les Jeunes",
      ar: "تقدير الذات، الحدود العاطفية، ومقاومة الضغط في العلاقات لدى الشباب",
      en: "Self-Esteem, Emotional Boundaries, and Relationship Pressure in Youth"
    },
    summary: {
      fr: "Apprendre à poser des limites claires sans culpabilité, reconnaître le chantage affectif et protéger sa santé mentale face aux attentes sociales ou amoureuses.",
      ar: "كيف تضع حدوداً عاطفية واضحة دون شعور بالذنب، وكيف تميز الابتزاز العاطفي لحماية توازنك النفسي في العلاقات.",
      en: "Learning to set clear boundaries without guilt, recognize emotional blackmail, and protect your mental health in relationships."
    },
    content: {
      fr: `Avoir une bonne estime de soi ne signifie pas être parfait ; c'est se reconnaître une valeur intrinsèque et le droit au respect, indépendamment du regard des autres ou du statut amoureux.

Signaux d'alerte d'une relation qui fragilise votre santé mentale :
- Culpabilisation permanente (« Si tu m'aimais vraiment, tu accepterais… »).
- Isolement progressif vis-à-vis de vos amis ou de votre famille.
- Contrôle de votre téléphone, de vos tenues ou de vos fréquentations.
- Sentiment constant de marcher sur des œufs pour éviter la colère de l'autre.

Construire des limites saines (Assertivité) :
1. Le droit de dire non sans se justifier longuement : Un « non » calme et respectueux est une phrase complète.
2. Distinguer amour et sacrifice de soi : L'affection véritable renforce votre sécurité intérieure ; elle ne vous épuise pas émotionnellement.
3. Soutien par les pairs et adultes de confiance : Parler avec un ami fiable, un médecin scolaire ou un psychologue brise l'isolement.

En cas de détresse aiguë ou de harcèlement moral/affectif, le 1899 en Tunisie offre une écoute confidentielle 24h/24.`,
      ar: `تقدير الذات الصحي لا يعني الكمال، بل يعني قناعتك العميقة بقيمتك وبحقك في الاحترام والأمان النفسي، بعيداً عن ضغوط المحيط أو الخوف من الفقدان.

علامات تحذيرية لعلاقة تستنزف صحتك النفسية:
- الابتزاز العاطفي والشعور الدائم بالذنب ("لو كنت تحبني حقاً لفعلت كذا...").
- العزل التدريجي عن الأصدقاء المقربين أو العائلة.
- المراقبة المستمرة للهاتف، الحسابات الشخصية أو أسلوب اللباس.
- القلق الدائم وتجنب التعبير عن الرأي خوفاً من غضب الطرف الآخر.

مهارات وضع حدود صحية (التواصل التوكيدي):
1. حقك في الرفض بوضوح وهدوء: قول "لا" باحترام لا يتطلب تبريرات مطولة.
2. الفرق بين الحب والتنازل القسري: العلاقة السليمة تمنحك الطمأنينة والاحترام، ولا تستنزف ثقتك بنفسك.
3. عدم البقاء وحيداً: التحدث مع صديق موثوق، طبيب مدرسي أو أخصائي نفسي يكسر دائرة الضغط.

عند التعرض لأي عنف معنوي أو ضغط نفسي خطير في تونس، يمكنك الاتصال بالرقم الأخضر المجاني 1899 على مدار الساعة.`,
      en: `Healthy self-esteem does not mean perfection; it means recognizing your inherent worth and right to respect regardless of peer approval or relationship status.

Red Flags of Mentally Draining Relationships:
- Guilt-tripping ("If you really loved me, you would...").
- Gradual isolation from friends, studies, or family.
- Digital monitoring of your phone, messages, or social circle.
- Constantly feeling anxious to avoid triggering the other person's anger.

Practicing Healthy Emotional Boundaries:
1. Saying no calmly: A respectful "no" is a complete decision that requires no apology.
2. Distinguishing care from control: Supportive love brings emotional safety, not chronic exhaustion.
3. Seeking trusted allies: Speaking with a trusted friend, school clinician, or counselor reduces isolation.

If emotional pressure escalates into harassment or abuse in Tunisia, call the free 24/7 national helpline 1899.`
    },
    imageUrl: "/images/self_esteem_support.webp",
    isVideo: false,
    references: "World Health Organization (WHO, 2021). Guidelines on mental health promotive and preventive interventions for adolescents.\nRosenberg, M. (1965). Society and the adolescent self-image. Princeton University Press.\nMinistère de la Santé (Tunisie) — Programme National de Santé Mentale.",
    scientific: false
  },

  // ─── 16. Santé Mentale : Fatigue numérique, Sommeil & Équilibre ─────────────
  {
    id: 'mental-digital-fatigue-sleep',
    rubricId: 'mental_health',
    title: {
      fr: "Sommeil, Fatigue Numérique et Équilibre Psycho-Sexuel des Jeunes Adultes",
      ar: "النوم، الإرهاق الرقمي، والتوازن النفسي والجنسي لدى الشباب",
      en: "Sleep, Digital Fatigue, and Youth Psycho-Sexual Wellbeing"
    },
    summary: {
      fr: "Données scientifiques sur l'impact du manque de sommeil et de l'hyperconnexion nocturne sur l'humeur, les hormones (cortisol, mélatonine) et la vitalité relationnelle.",
      ar: "معطيات علمية حول تأثير السهر والإفراط في الشاشات ليلاً على المزاج، التوازن الهرموني، والحيوية الجسدية والنفسية.",
      en: "Scientific insights on how sleep deprivation and late-night screen exposure affect mood, endocrine balance, and relational vitality."
    },
    content: {
      fr: `L'hygiène du sommeil et la gestion des écrans jouent un rôle physiologique direct sur la régulation émotionnelle, la santé mentale et l'équilibre endocrinien des adolescents et jeunes adultes.

Ce que montrent les études cliniques :
- Axe sommeil–hormones : Une privation chronique de sommeil (< 6h/nuit) élève le cortisol basal et perturbe la sécrétion pulsatile de testostérone et d'œstrogènes, diminuant la vitalité et le désir naturel.
- Lumière bleue et dopamine nocturne : Le défilement tardif (scrolling) retarde la sécrétion de mélatonine et maintient le cerveau en état d'hypervigilance anxieuse.
- Santé mentale et humeur : L'épuisement cognitif amplifie l'irritabilité, les conflits relationnels et les ruminations anxieuses.

Protocole pratique d'hygiène mentale quotidienne :
- Instaurer une zone tampon sans écran 45 minutes avant le coucher.
- Maintenir des horaires de lever réguliers et s'exposer à la lumière naturelle le matin.
- Pratiquer une activité physique modérée 3 fois par semaine pour réguler la sérotonine et les endorphines.
- Consulter un professionnel de santé mentale (CHU Razi, services psychiatriques régionaux ou psychologue) en cas de tristesse persistante, d'insomnie sévère ou de détresse psychologique durant plus de 2 semaines.`,
      ar: `تلعب جودة النوم وتنظيم استخدام الشاشات دوراً فيزيولوجياً مباشراً في استقرار المزاج، الصحة النفسية، والتوازن الهرموني لدى المراهقين والشباب.

ما تثبته الدراسات الطبية الحديثة:
- العلاقة بين النوم والهرمونات: الحرمان المزمن من النوم (أقل من 6 ساعات ليلاً) يرفع مستوى هرمون التوتر (الكورتيزول) ويؤثر سلباً على انتظام الهرمونات التناسلية والحيوية العامة.
- الضوء الأزرق والدوبامين الليلي: التصفح المتأخر لمواقع التواصل يؤخر إفراز هرمون النوم (الميلاتونين) ويبقي الدماغ في حالة يقظة وقلق مستمرين.
- التوازن النفسي والعلاقات: الإرهاق الذهني يزيد من حدة التوتر وسرعة الانفعال ويؤثر على جودة التواصل العاطفي.

خطوات عملية للعناية اليومية بالصحة النفسية:
- تخصيص 45 دقيقة قبل النوم دون شاشات أو إشعارات.
- الحفاظ على توقيت استيقاظ منتظم والتعرض لضوء النهار صباحاً.
- ممارسة نشاط بدني منتظم لتنشيط السيروتونين والإندورفين الطبيعيين.
- عدم التردد في استشارة أخصائي نفسي أو طبيب (مثل مصحات الصحة النفسية أو مستشفى الرازي بتونس) في حال استمرار الأرق الحاد أو الحزن العميق لأكثر من أسبوعين.`,
      en: `Sleep hygiene and evening screen habits directly influence emotional regulation, mental resilience, and endocrine equilibrium in adolescents and young adults.

Key Clinical Findings:
- Sleep–Endocrine Axis: Chronic sleep restriction (<6 hours/night) elevates baseline cortisol and disrupts pulsatile reproductive hormone rhythms, lowering energy and natural libido.
- Late-Night Screen Exposure: Blue light and rapid content feeds suppress melatonin onset and sustain sympathetic hyperarousal.
- Cognitive & Relational Impact: Sleep debt worsens anxiety, emotional reactivity, and interpersonal conflict.

Daily Mental Hygiene Checklist:
- Create a 45-minute screen-free wind-down window before bed.
- Anchor a consistent wake-up time with morning daylight exposure.
- Engage in regular physical movement to boost endogenous endorphins and serotonin.
- Seek professional care (clinical psychologists, public psychiatric clinics such as CHU Razi, or campus counseling) if low mood, severe insomnia, or distress persists beyond two weeks.`
    },
    imageUrl: "/images/digital_balance_rest.webp",
    isVideo: true,
    videoUrl: "https://www.youtube.com/watch?v=5MuIMqhT8DM",
    references: "Walker, M. (2017). Why We Sleep: Unlocking the Power of Sleep and Dreams. Scribner.\nLeproult, R., & Van Cauter, E. (2011). Effect of 1 week of sleep restriction on testosterone levels in young healthy men. JAMA, 305(21), 2173-2174.\nAmerican Psychological Association (APA, 2023). Teens, Sleep, and Digital Well-being.",
    scientific: true
  }
];
