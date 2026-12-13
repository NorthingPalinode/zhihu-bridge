import type { LangKey } from "../mock/store";

type LocalizedTexts = { ja: string; ar: string; es: string };

/**
 * Native 4-language (EN/JA/AR/ES) localized previews for every Step 03 compliance & etiquette option.
 * Ensures Step 03 option cards, platform lexicon drawer, and Step 03 -> Step 04 applied rewrites
 * ALWAYS strictly match the active target language (never leaking English into JA / AR / ES projects).
 */
const OPTION_I18N: Record<string, LocalizedTexts> = {
  "hc-1a": {ja:"今すぐ謝りなさい。でなければ門の中には入れないわ。", ar:"اعتذري الآن، وإلا فلن تتجاوزي البوابة.",es:"Discúlpate ahora o no pasarás de la puerta."},
  "hc-1b": {ja:"土下座して謝れ。でなきゃ入れないよ。",ar:"اركعي واعتذري وإلا بقيتِ في الخارج.",es:"De rodillas. Discúlpate o te quedas fuera."},
  "hc-2a": {ja:"ごめんなさい！ 母に強いられたの。演技じゃないわ！",ar:"آسفة! أجبرتني أمي. لست مخادعة كما تظنين!",es:"¡Perdón! Mamá me obligó. ¡No soy una mentirosa!"},
  "hc-2b": {ja:"ごめんなさい。母に利用されたの。こんなの望んでない。",ar:"آسفة! استغلتني أمي ولم أرد شيئًا من هذا.",es:"¡Perdón! Mamá me usó. ¡Nunca quise nada de esto!"},
  "hc-3a": {ja:"結納金と株が目当てで、私を追い出したのね。",ar:"طردتموني طمعًا في هدايا الخطوبة والأسهم.",es:"Me echaron por los regalos de compromiso y las acciones."},
  "hc-3b": {ja:"結婚の贈り物と株が欲しくて、私を追い出したのね。",ar:"أردتم هدايا الزواج والأسهم، فطردتموني.",es:"Querían los regalos de boda y las acciones. Por eso me echaron."},
  "hc-4a": {ja:"黙りなさい！この家の奥様に向かって声を荒げるなんて！",ar:"اصمت! كيف تجرؤ على رفع صوتك على سيدة هذا البيت؟",es:"¡Silencio! ¿Cómo te atreves a alzarle la voz a la señora de la casa?"},
  "hc-4b": {ja:"黙りなさい！奥様に大声を出すなんて！",ar:"اصمت! كيف ترفع صوتك على السيدة؟",es:"¡Calla! ¿Cómo te atreves a gritarle a la señora?"},
  "hl-1a": {ja:"続きはアプリで。最終話をお見逃しなく。",ar:"تابعوا في التطبيق لمشاهدة الحلقة الأخيرة.",es:"Sigue en la app para ver el final."},
  "hl-1b": {ja:"結末はアプリで。",ar:"اكتشف النهاية في التطبيق.",es:"Descubre el final en la app."},
  "hl-2a": {ja:"誰が入れたの？ 追い出しなさい！",ar:"من سمح لها بالدخول؟ أخرجوها!",es:"¿Quién la dejó entrar? ¡Échenla!"},
  "hl-2b": {ja:"どの役立たずの警備員が通したの？ 追い出して！",ar:"أي حارس فاشل سمح لها بالدخول؟ أخرجوها!",es:"¿Qué guardia inútil la dejó entrar? ¡Échenla!"},
  // Built-in demo options
  "dl-1a": {ja:"続きはアプリで。", ar:"تابعوا في التطبيق.", es:"Sigue viendo en la app."},
  "dl-1b": {
    ja: "アプリで今すぐ次のエピソードを視聴。",
    ar: "شاهد الحلقة التالية الآن داخل التطبيق.",
    es: "Mira el siguiente episodio ahora en la app.",
  },
  "dc-1a": {ja:"土下座して謝れ！", ar:"اركعي واعتذري!", es:"¡De rodillas y pide perdón!"},
  "dc-1b": {ja:"今すぐ謝りなさい！", ar:"اعتذري الآن!", es:"¡Discúlpate ya!"},
  "dc-2a": {ja:"結納金もなしに、この家に入るつもり？", ar:"أتريد الانضمام إلى العائلة من دون هدايا الخطوبة؟", es:"¿Quieres entrar en la familia sin regalos de compromiso?"},
  "dc-2b": {ja:"結婚の贈り物はどうしたの？", ar:"وماذا عن هدايا الزواج؟", es:"¿Y los regalos de boda?"},

  // Legal rules
  "opt-free-a": {ja:"続きを見て、結末を確かめよう。", ar:"تابعوا لتعرفوا كيف تنتهي القصة.", es:"Sigue viendo para descubrir el final."},
  "opt-free-b": {ja:"この先どうなる？ 続きを見よう。", ar:"ماذا سيحدث بعد ذلك؟ تابعوا معنا.", es:"¿Qué pasará ahora? Sigue viendo."},
  "opt-vio-a": {
    ja: "連中が私を追い詰めに来てる……このままじゃ全部台無しだ。",
    ar: "يبدو أنهم يتحركون ضدي — قد يدمّر هذا كل شيء.",
    es: "Vienen a por mí... esto podría arruinarlo todo.",
  },
  "opt-vio-b": {
    ja: "調子に乗るな。一線を越えたら後悔するぞ。",
    ar: "لا تتمادَ. ستندم إن تجاوزت هذا الحد.",
    es: "No tientes tu suerte. Lamentarás cruzar esa línea.",
  },
  "opt-abl-a": {
    ja: "誰があのトラブルメーカーを会場に入れたの？",
    ar: "من سمح لهذا المشاغب باقتحام الحفل؟",
    es: "¿Quién dejó entrar a ese alborotador al evento?",
  },
  "opt-abl-b": {
    ja: "一体ここで何の騒ぎを起こしてるの？",
    ar: "ما الذي يفعله بحق السماء ليثير هذه الفوضى هنا؟",
    es: "¿Qué demonios hace armando un escándalo aquí?",
  },
  "opt-med-a": {
    ja: "うるおいを与え、毎日の健康管理をサポートします。",
    ar: "يساعد على الترطيب الواضح ودعم مؤشرات العافية اليومية.",
    es: "Ayuda a hidratar visiblemente y respalda tu bienestar diario.",
  },
  "opt-med-b": {
    ja: "皮膚科テスト済みの低刺激処方で、毎日心地よく使えます。",
    ar: "تركيبة لطيفة مختبرة جلدياً لراحة يومية.",
    es: "Fórmula suave probada dermatológicamente para uso diario.",
  },
  "opt-abs-a": {
    ja: "社内テストで検証された、信頼のパフォーマンス設計。",
    ar: "مصمّم لأداء موثوق، تم التحقق منه في الاختبارات الداخلية.",
    es: "Diseñado para un rendimiento fiable, verificado en pruebas internas.",
  },
  "opt-abs-b": {
    ja: "管理された実験環境で検証された毎日の安定品質。",
    ar: "مختبر في ظروف مخبرية مضبوطة لموثوقية يومية.",
    es: "Probado en laboratorio controlado para fiabilidad diaria.",
  },
  "opt-pa-a": {
    ja: "FSC認証パッケージで、毎日のルーティンをアップデート。",
    ar: "ارتقِ بروتينك اليومي مع عبوة معتمدة من FSC.",
    es: "Mejora tu rutina diaria con empaque certificado FSC.",
  },
  "opt-pa-b": {
    ja: "2年保証付き——私が普段使いを切り替えた理由。",
    ar: "لماذا غيّرت روتيني اليومي — مدعوم بضمان لمدة عامين.",
    es: "Por qué cambié mi rutina diaria, con 2 años de garantía.",
  },

  // Cultural PR rules
  "opt-kn-a": {ja:"土下座して謝れ！", ar:"اركعي واعتذري!", es:"¡De rodillas y pide perdón!"},
  "opt-kn-b": {ja:"今すぐ謝りなさい！", ar:"اعتذري الآن!", es:"¡Discúlpate ya!"},
  "opt-col-a": {
    ja: "透明感のある、なめらかで明るいツヤ肌印象へ。",
    ar: "يدعم إشراقة أكثر وضوحاً وتجانساً للبشرة.",
    es: "Favorece un brillo visiblemente más luminoso y uniforme.",
  },
  "opt-col-b": {
    ja: "角質層まで深くうるおし、みずみずしい輝きへ。",
    ar: "ترطيب عميق لإشراقة نضرة ومتجددة.",
    es: "Hidratación profunda para un acabado fresco y radiante.",
  },
  "opt-gcc-a": {
    ja: "今夜のガラを祝して、スパークリング・デーツジュースで乾杯。",
    ar: "ارفعوا كؤوس عصير التمر الفوّار احتفاءً بحفل الليلة.",
    es: "Brindemos con jugo espumoso de dátil por la gala de esta noche.",
  },
  "opt-gcc-b": {
    ja: "ようこそ皆さま、今夜の節目を一緒にお祝いしましょう。",
    ar: "أهلاً بالجميع — لنحتفل معاً بإنجاز هذه الليلة.",
    es: "Bienvenidos todos, celebremos juntos este gran hito esta noche.",
  },
  "opt-jp-a": {
    ja: "毎日の暮らしに寄り添う、3つのこだわりの設計。",
    ar: "3 مزايا مدروسة صُمّمت لتناسب روتينك اليومي.",
    es: "3 detalles pensados para acompañar tu rutina diaria.",
  },
  "opt-jp-b": {
    ja: "一日中ストレスなく使える、洗練された心地よさ。",
    ar: "صُمّم لراحة سلسة ترافقك طوال اليوم.",
    es: "Diseñado para una comodidad sin esfuerzo todo el día.",
  },
  "opt-caili-a": {ja:"結納金もなしに、この家に入るつもり？", ar:"أتريد الانضمام إلى العائلة من دون هدايا الخطوبة؟", es:"¿Quieres entrar en la familia sin regalos de compromiso?"},
  "opt-caili-b": {ja:"結婚の贈り物はどうしたの？", ar:"وماذا عن هدايا الزواج؟", es:"¿Y los regalos de boda?"},
  "opt-ctx-a": {
    ja: "古梁文字を解読した沈先生は、国立文史研究院の第一人者です。",
    ar: "الأستاذة شين هي من فكّت رموز مخطوطة ليانغ القديمة — أبرز باحثة في معهد التاريخ الوطني.",
    es: "La Dra. Shen descifró la antigua escritura Liang; es la máxima experta del Instituto Nacional de Historia.",
  },
  "opt-ctx-b": {
    ja: "あの古代文字を解読した研究院の第一人者が、まさに今日ここにいます。",
    ar: "هي من فكّت الشيفرة القديمة — أبرز خبيرة في المعهد حاضرة هنا اليوم.",
    es: "Ella descifró la escritura antigua: la mayor experta del instituto está aquí hoy.",
  },
  "opt-euu-a": {
    ja: "軽量360gの携帯ボディ、USB-C急速充電に対応。",
    ar: "هيكل محمول خفيف بوزن 360 غرام مع شحن سريع USB-C.",
    es: "Cuerpo portátil ligero de 360 g con carga rápida USB-C.",
  },
  "opt-euu-b": {
    ja: "360g（0.8ポンド）の携帯ボディ、USB-C急速充電対応。",
    ar: "هيكل محمول بوزن 360 غرام (0.8 رطل) مع شحن سريع USB-C.",
    es: "Cuerpo portátil de 360 g (0.8 lb) con carga rápida USB-C.",
  },

  // Platform Anti-Shadowban rules (TikTok / YouTube / Bilibili / Meta)
  "opt-ttv-a": {
    ja: "これがバレたら、もう完全に終わりだって分かってるの？",
    ar: "هل تدرك أننا سننتهي تماماً إذا انكشف هذا الأمر؟",
    es: "¿Te das cuenta de que estamos acabados si esto sale a la luz?",
  },
  "opt-ttv-b": {
    ja: "この一手は、今まで築いてきたすべてを終わらせるぞ。",
    ar: "هذه الخطوة ستُنهي كل ما بنيناه.",
    es: "Este movimiento acabará con todo lo que construimos.",
  },
  "opt-tta-a": {
    ja: "誰がこんな非常識なトラブルメーカーをパーティーに入れたの？",
    ar: "من سمح لهذا المشاغب الخارج عن السيطرة باقتحام الحفل؟",
    es: "¿Quién dejó que este alborotador sin control se colara en la fiesta?",
  },
  "opt-tta-b": {
    ja: "あいつ完全に一線を越えてる——今すぐ追い出せ。",
    ar: "هذا الشخص تجاوز كل الحدود — أخرجوه فوراً.",
    es: "Ese tipo se pasó de la raya: sáquenlo de aquí.",
  },
  "opt-tti-a": {
    ja: "コメント欄で彼女のアカウントを教えて——今すぐメンションして！",
    ar: "اكتبوا حسابها في التعليقات — أو أشيروا إليّ الآن!",
    es: "Deja su @ en los comentarios o etiquétame ahora mismo.",
  },
  "opt-tti-b": {ja:"続きをお楽しみに。", ar:"تابعوا الجزء التالي.", es:"Sigue viendo la próxima parte."},
  "opt-ytv-a": {
    ja: "連中が本気で私たちを潰しに来てる——このままじゃ全部台無しだ。",
    ar: "يبدو أنهم يتحركون لإسقاطنا — سيؤدي هذا إلى ضياع كل شيء.",
    es: "Vienen decididos a derribarnos; esto arruinará todo.",
  },
  "opt-ytv-b": {
    ja: "この対立で、今まで築いたすべてを失いかねない。",
    ar: "قد يكلّفنا هذا الصراع كل ما عملنا لأجله.",
    es: "Este choque podría costarnos todo por lo que luchamos.",
  },
  "opt-ytp-a": {
    ja: "もう十分だ——これ以上こじれる前に騒ぎをやめてくれ。",
    ar: "كفى — توقف عن إثارة الفوضى قبل أن تخرج الأمور عن السيطرة.",
    es: "Basta ya: deja de montar un escándalo antes de que empeore.",
  },
  "opt-ytp-b": {
    ja: "言葉遣いに気をつけろ。誰を相手にしているか分かっているのか。",
    ar: "انتبه لنبرتك. أنت لا تعرف مع من تتعامل.",
    es: "Cuida tu tono. No tienes idea de con quién estás tratando.",
  },
  "opt-ytm-a": {
    ja: "届いたばかりの限定モデル——推定価値は70万元。",
    ar: "وصلت هذه القطعة النادرة للتو — وتُقدّر قيمتها بـ 700 ألف.",
    es: "Esta pieza limitada acaba de llegar, valorada en 700 mil.",
  },
  "opt-ytm-b": {
    ja: "今夜の対立の核心にあるのは、巨額の家族資産だ。",
    ar: "ثروة العائلة الضخمة هي محور الصراع الليلة.",
    es: "Una gran fortuna familiar está en el centro del choque de esta noche.",
  },
  "opt-bv-a": {
    ja: "もう完全に詰んだ……これでゲームオーバーだ。",
    ar: "انتهى أمرنا تماماً — يبدو أن اللعبة قد انتهت.",
    es: "Estamos perdidos... parece que se acabó el juego para nosotros.",
  },
  "opt-bv-b": {
    ja: "向こうが仕掛けてきたぞ——気を抜くな。",
    ar: "إنهم يتحركون ضدنا — ابقَ متيقظاً.",
    es: "Están moviendo ficha contra nosotros: mantente alerta.",
  },
  "opt-bt-a": {
    ja: "見てよ、あの慌てぶり——もう茶番すぎる。",
    ar: "انظر كيف فقدوا أعصابهم — الأمر صار سخيفاً للغاية.",
    es: "Mira lo alterados que están: esto ya es absurdo.",
  },
  "opt-bt-b": {
    ja: "静かにしなさい——ここで恥をかくのはあなただけよ。",
    ar: "اهدأ — أنت لا تُحرج أحداً هنا سوى نفسك.",
    es: "Cálmate, solo te estás dejando en ridículo aquí.",
  },
  "opt-bg-a": {
    ja: "全話プレイリストはプロフィール欄へ——固定コメントもチェック。",
    ar: "المسلسل الكامل في قائمة التشغيل بملفنا — راجع التعليق المثبّت.",
    es: "Serie completa en nuestra lista del perfil; revisa el comentario fijado.",
  },
  "opt-bg-b": {
    ja: "第2話が見たい人はコメント欄で感想を教えて！",
    ar: "شاركنا رأيك في التعليقات إذا كنت تريد الحلقة الثانية!",
    es: "Deja tu opinión en los comentarios si quieres el episodio 2.",
  },
  "opt-ma-a": {ja:"続きを見て確かめよう。", ar:"تابعوا لمعرفة ما سيحدث.", es:"Sigue viendo para saber qué pasa."},
  "opt-ma-b": {ja:"結末はどうなると思う？", ar:"كيف تتوقع أن تنتهي القصة؟", es:"¿Cómo crees que termina?"},

  // Pass / baseline cards
  "opt-pass-a": {
    ja: "全字幕はプラットフォーム規制ベースラインを通過済みです。",
    ar: "اجتازت جميع الحوارات معايير سياسة المنصة الأساسية.",
    es: "Todos los diálogos cumplen la política base de la plataforma.",
  },
  "opt-pass-b": {
    ja: "フィクションドラマです。視聴の際はご注意ください。",
    ar: "عمل درامي خيالي. يُنصح بتقدير المشاهد.",
    es: "Drama de ficción. Se recomienda discreción del espectador.",
  },
  "opt-cpass-a": {
    ja: "対象市場の文化に馴染む自然な口語表現を維持します。",
    ar: "الحفاظ على تعبير طبيعي ملائم لثقافة الجمهور المستهدف.",
    es: "Mantener expresiones naturales acordes al mercado objetivo.",
  },
  "opt-cpass-b": {
    ja: "慣用表現を現地の視聴者が直感的に理解できる言い回しへ調整します。",
    ar: "تكييف التعابير الاصطلاحية لتكون سلسة ومفهومة محلياً.",
    es: "Adaptar modismos para una lectura nativa y fluida.",
  },
};

export function localizeCompliancePreview(optionId: string, fallbackPreview: string, lang: LangKey): string {
  if (lang === "en") return fallbackPreview;
  return OPTION_I18N[optionId]?.[lang] || fallbackPreview;
}
