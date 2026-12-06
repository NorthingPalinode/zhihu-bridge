import type { LangKey } from "../mock/store";

type LocalizedTexts = { ja: string; ar: string; es: string };

/**
 * Native 4-language (EN/JA/AR/ES) localized previews for every Step 03 compliance & etiquette option.
 * Ensures Step 03 option cards, platform lexicon drawer, and Step 03 -> Step 04 applied rewrites
 * ALWAYS strictly match the active target language (never leaking English into JA / AR / ES projects).
 */
const OPTION_I18N: Record<string, LocalizedTexts> = {
  // Built-in demo options
  "dl-1a": {
    ja: "第1〜5話は無料視聴。全話はアプリ内で解放。",
    ar: "شاهد الحلقات 1–5 مجاناً. افتح الموسم الكامل داخل التطبيق.",
    es: "Mira los episodios 1–5 gratis. Desbloquea la temporada en la app.",
  },
  "dl-1b": {
    ja: "アプリで今すぐ次のエピソードを視聴。",
    ar: "شاهد الحلقة التالية الآن داخل التطبيق.",
    es: "Mira el siguiente episodio ahora en la app.",
  },
  "dc-1a": {
    ja: "芝居はやめて、今すぐ和解契約書にサインしなさい。",
    ar: "كفى تمثيلاً، وقّعي اتفاق التسوية الآن.",
    es: "Deja el teatro y firma el acuerdo ahora mismo.",
  },
  "dc-1b": {
    ja: "あなたの居場所はここじゃない。警備を呼ぶ前に出て行って。",
    ar: "لا مكان لكِ هنا. غادري قبل أن أستدعي الأمن.",
    es: "No perteneces aquí. Sal antes de que llame a seguridad.",
  },
  "dc-2a": {
    ja: "婚前契約書にもサインせず、この家に入るつもり？",
    ar: "أتتوقعين الانضمام لهذه العائلة دون توقيع اتفاقية ما قبل الزواج؟",
    es: "¿Esperas entrar en esta familia sin firmar el acuerdo prenupcial?",
  },
  "dc-2b": {
    ja: "指輪一つで取締役会の席が手に入るとでも思ってるの？",
    ar: "أتظنين أن خاتماً واحداً يمنحكِ مقعداً في مجلس الإدارة؟",
    es: "¿Crees que un anillo te da un asiento en la junta?",
  },

  // Legal rules
  "opt-free-a": {
    ja: "第1〜5話は無料視聴。全話はアプリ内で解放。",
    ar: "شاهد الحلقات 1–5 مجاناً. افتح الموسم الكامل داخل التطبيق.",
    es: "Mira los episodios 1–5 gratis. Desbloquea la temporada en la app.",
  },
  "opt-free-b": {
    ja: "タップして、今夜すべてを取り戻す瞬間を見届けよう。",
    ar: "اضغط لترى كيف تستعيد كل شيء الليلة.",
    es: "Toca para ver cómo recupera todo esta noche.",
  },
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
  "opt-kn-a": {
    ja: "芝居はやめて、今すぐ和解契約書にサインしなさい。",
    ar: "كفى تمثيلاً، وقّعي اتفاق التسوية الآن.",
    es: "Deja el teatro y firma el acuerdo ahora mismo.",
  },
  "opt-kn-b": {
    ja: "あなたの居場所はここじゃない。警備を呼ぶ前に出て行って。",
    ar: "لا مكان لكِ هنا. غادري قبل أن أستدعي الأمن.",
    es: "No perteneces aquí. Sal antes de que llame a seguridad.",
  },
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
  "opt-caili-a": {
    ja: "婚前契約書にもサインせず、この家に入るつもり？",
    ar: "أتتوقعين الانضمام لهذه العائلة دون توقيع اتفاقية ما قبل الزواج؟",
    es: "¿Esperas entrar en esta familia sin firmar el acuerdo prenupcial?",
  },
  "opt-caili-b": {
    ja: "結婚指輪だけで取締役会の席が手に入ると思ってるの？",
    ar: "أتظنين أن خاتم الزواج وحده يمنحكِ مقعداً في مجلس الإدارة؟",
    es: "¿Crees que un anillo de bodas te gana un asiento en la junta?",
  },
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
  "opt-tti-b": {
    ja: "第1〜5話は無料公開中——全話リンクはプロフィールへ。",
    ar: "شاهد الحلقات 1–5 مجاناً — الموسم الكامل في الرابط بالبايو.",
    es: "Episodios 1–5 gratis; temporada completa en el perfil.",
  },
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
  "opt-ma-a": {
    ja: "第1〜5話無料公開——彼女がどう形勢を逆転するか見届けよう。",
    ar: "شاهد الحلقات 1–5 مجاناً — اكتشف كيف تقلب الطاولة عليهم.",
    es: "Mira los episodios 1–5 gratis y descubre cómo le da la vuelta a todo.",
  },
  "opt-ma-b": {
    ja: "今夜、誰もが夢中になっている話題の新作ドラマ。",
    ar: "لماذا يتابع الجميع هذا المسلسل الجديد بشغف الليلة.",
    es: "Por qué todos están enganchados a esta nueva serie esta noche.",
  },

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
