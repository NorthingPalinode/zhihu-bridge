import { heirProfile } from "./conflict";
import type { AdLawFinding, CulturalFinding, DramaCue, DramaScene, FactItem, InsightItem, ProjectData, SourceFile } from "../mock/store";

/**
 * Built-in short-drama demo: 《豪门真千金归来》EP01, 2:28 · 34 lines (sample_inputs/demo_2min_dramas/01_…srt).
 * Every Zhihu link below came back from the Zhihu open-platform zhihu_search API on 2026-12-06;
 * titles are quoted as returned, with no invented vote counts.
 */

type Line = [speaker: string, zh: string, en: string, literal: string, ja: string, ar: string, es: string, note?: string];

const TIMES: [string, string][] = [
  ["00:00:01,000", "00:00:03,800"], ["00:00:04,200", "00:00:07,500"], ["00:00:08,000", "00:00:11,600"],
  ["00:00:12,100", "00:00:15,400"], ["00:00:15,900", "00:00:19,800"], ["00:00:20,300", "00:00:23,900"],
  ["00:00:24,400", "00:00:28,200"], ["00:00:28,700", "00:00:32,400"], ["00:00:33,000", "00:00:36,500"],
  ["00:00:37,000", "00:00:40,600"], ["00:00:41,200", "00:00:45,000"], ["00:00:45,500", "00:00:49,200"],
  ["00:00:49,800", "00:00:53,500"], ["00:00:54,000", "00:00:57,800"], ["00:00:58,300", "00:01:02,000"],
  ["00:01:02,500", "00:01:06,400"], ["00:01:07,000", "00:01:10,800"], ["00:01:11,400", "00:01:15,200"],
  ["00:01:15,800", "00:01:19,500"], ["00:01:20,100", "00:01:23,800"], ["00:01:24,400", "00:01:28,000"],
  ["00:01:28,600", "00:01:32,400"], ["00:01:33,000", "00:01:36,800"], ["00:01:37,400", "00:01:41,200"],
  ["00:01:41,800", "00:01:45,500"], ["00:01:46,100", "00:01:50,000"], ["00:01:50,600", "00:01:54,500"],
  ["00:01:55,100", "00:01:59,000"], ["00:01:59,600", "00:02:03,400"], ["00:02:04,000", "00:02:08,200"],
  ["00:02:08,800", "00:02:13,000"], ["00:02:13,600", "00:02:18,000"], ["00:02:18,600", "00:02:23,200"],
  ["00:02:23,800", "00:02:28,500"],
];

const SPEAKERS: Record<string, string> = {
  管家: "管家 · Arthur",
  继母: "继母 · Victoria",
  林晚: "林晚 · Evelyn",
  表妹: "表妹 · Chloe",
  顾沉: "顾沉 · Ethan",
  旁白: "旁白 · Narrator",
  片尾引导: "片尾引导 · CTA",
};

const LINES: Line[] = [
  ["管家", "三年之期已到，恭迎大小姐回府！", "Three years are up. Welcome home, Miss Evelyn.",
    "The three-year period has arrived, respectfully welcome the eldest young miss back to the mansion!",
    "三年が経ちました。お帰りなさいませ、お嬢様。", "انتهت السنوات الثلاث. أهلًا بعودتكِ يا آنسة إيفلين.",
    "Se acabaron los tres años. Bienvenida, señorita Evelyn.", "前 3 秒钩子 · 短句起势"],
  ["继母", "哼，你这个被赶出门的野丫头，怎么阴魂不散？", "You again? We threw you out. Why do you keep coming back?",
    "Hmph, you wild girl who was kicked out, why is your ghost still lingering?",
    "また来たの？追い出されたくせに、しつこいわね。", "أنتِ مجددًا؟ طردناكِ، فلماذا تعودين؟",
    "¿Otra vez tú? Te echamos. ¿Por qué sigues volviendo?", "成语转译 · 去掉鬼魂意象"],
  ["继母", "还不快跪下磕头认错，否则连庄园大门都别想进！", "Apologize now, or you won't get past the front gate.",
    "Quickly kneel down and kowtow to admit your mistake, or don't even think about entering the estate gate!",
    "今すぐ謝りなさい。でなければ門の中には入れないわ。", "اعتذري الآن، وإلا فلن تتجاوزي البوابة.",
    "Discúlpate ahora o no pasarás de la puerta.", "礼节适配 · 去除下跪磕头"],
  ["林晚", "跪下？你怕不是还没看清今天谁才是主人。", "Apologize? You still don't know who's in charge.",
    "Kneel? I'm afraid you still haven't seen clearly who is the master today.",
    "謝る？ 誰が決めるか、まだ分からないの？", "أعتذر؟ ما زلتِ لا تعرفين من صاحبة القرار.",
    "¿Disculparme? Aún no sabes quién manda aquí.", "与 #03 改写保持呼应"],
  ["表妹", "姐姐别装了，你在外头演了三年戏，今天来就是想打脸我们吧？", "Quit pretending. Three years of acting, and now you're here to humiliate us?",
    "Sister, stop pretending. You acted for three years outside, you came today just to slap our faces, right?",
    "お姉さん、もう芝居はやめて。三年も演じて、私たちに恥をかかせに来たんでしょ？", "كفّي عن التظاهر. ثلاث سنوات من التمثيل، والآن جئتِ لإذلالنا؟",
    "Deja de fingir. Tres años actuando, ¿y ahora vienes a humillarnos?", "网络黑话 · 打脸≠动手"],
  ["林晚", "少在我面前装白莲花，你当年买通公关的账单我了如指掌。", "Drop the innocent act. I've seen the receipts for the PR you paid off.",
    "Don't act like a white lotus flower in front of me, I know the bills of the PR you bribed like the back of my hand.",
    "しらばっくれるのはやめて。あなたが広報を買収した請求書、全部知ってるわ。", "كفّي عن ادّعاء البراءة. رأيتُ فواتير وكالة العلاقات العامة التي رشوتِها.",
    "Deja el papel de inocente. He visto los recibos de la agencia que sobornaste.", "网络黑话 · 白莲花"],
  ["继母", "那个疯子保安怎么把她放进来了？快把她轰出去！", "Who let her in? Get her out of here!",
    "How did that crazy security guard let her in? Quickly blast her out!",
    "誰が彼女を入れたの？早く追い出して！", "من سمح لها بالدخول؟ أخرجوها من هنا!",
    "¿Quién la dejó entrar? ¡Sáquenla de aquí!", "平台友好 · 去掉「疯子」"],
  ["顾沉", "慢着。这里现在归林氏家族信托管，谁敢动她一下？", "Wait. The Lin family trust runs this estate now. Don't touch her.",
    "Wait. This place is now managed by the Lin family trust, who dares to move her even once?",
    "待て。この屋敷は今、林家の信託の管理下だ。彼女に指一本触れさせない。", "مهلًا. يدير صندوق عائلة لين هذا البيت الآن. لا أحد يلمسها.",
    "Un momento. El fideicomiso Lin gestiona la finca. No la toquen.", "爽点锚点 · Trust"],
  ["表妹", "顾总，你不是说跟她只是逢场作戏的契约关系吗？", "Ethan, you said it was just a contract thing with her!",
    "President Gu, didn't you say with her it was only a contract relationship of acting in a play on occasion?",
    "顧社長、彼女とはただの契約関係だって言ってたじゃない！", "إيثان، قلتَ إن علاقتك بها مجرد عقد!",
    "Ethan, ¡dijiste que con ella era solo un contrato!", "成语转译 · 逢场作戏"],
  ["顾沉", "逢场作戏？从她签下协议那刻起，她就是唯一签字人。", "Just a contract? The moment she signed, she became the only signatory.",
    "Acting in a play on occasion? From the moment she signed the agreement, she is the only signer.",
    "ただの契約？彼女が署名した瞬間から、唯一の署名者は彼女だ。", "مجرد عقد؟ منذ لحظة توقيعها أصبحت الموقِّعة الوحيدة.",
    "¿Solo un contrato? Desde que firmó, es la única firmante.", "与 #09 呼应"],
  ["继母", "不可能！老爷生前把庄园交给我管，你们这是要毁了我们全家！", "Impossible! He put me in charge of this estate. You're ruining this family!",
    "Impossible! The master handed the estate to me when alive, you want to destroy our whole family!",
    "ありえない！主人は生前この屋敷を私に任せたのよ。家族を壊す気？", "مستحيل! لقد أوكل إليّ إدارة الضيعة في حياته. أنتم تدمرون هذه العائلة!",
    "¡Imposible! En vida me confió la finca. ¡Arruinan a la familia!", "称谓转译 · 老爷"],
  ["管家", "夫人，这是律师刚送到的公证函，股权交割已经生效。", "Ma'am, the lawyer just sent the notarized letter. The share transfer is final.",
    "Madam, this is the notarized letter the lawyer just delivered, the equity delivery has taken effect.",
    "奥様、弁護士から公証書が届きました。株式の移転は完了しています。", "سيدتي، أرسل المحامي الخطاب الموثّق للتو. نقل الأسهم نافذ.",
    "Señora, el abogado acaba de enviar la carta notarial. La transferencia es firme.", "法律术语 · 公证函"],
  ["林晚", "当年你贪图彩礼和股份，联手把我赶出家门。", "You drove me out for the betrothal gifts and shares.",
    "Back then you coveted the bride price and the shares, and joined hands to drive me out of the house.",
    "あなたは結納金と株が欲しくて、私を家から追い出した。", "طردتموني طمعًا في هدايا الخطوبة والأسهم.",
    "Me echaron por los regalos de compromiso y las acciones.", "文化锚点 · 彩礼"],
  ["林晚", "我提醒过你，再贪心下去，早晚落个鸡飞蛋打的下场。", "I warned you. Get greedy, and you lose everything.",
    "I reminded you, if you continue being greedy, sooner or later you'll end up with the chicken flying away and the eggs broken.",
    "警告したはずよ。欲張れば、全部失うって。", "حذّرتُكِ. إن طمعتِ، خسرتِ كل شيء.",
    "Te lo advertí. Si eres codiciosa, lo pierdes todo.", "成语转译 · 鸡飞蛋打"],
  ["表妹", "妈，她肯定是在吓唬我们！她哪来的钱收购债主手里的股权？", "Mom, she's bluffing! Where would she get the money for the creditors' shares?",
    "Mom, she must be scaring us! Where did she get the money to acquire the equity in the creditors' hands?",
    "ママ、ハッタリよ！債権者の株を買う金なんてどこにあるの？", "أمي، إنها تخدعنا! من أين لها المال لشراء أسهم الدائنين؟",
    "Mamá, ¡es un farol! ¿De dónde saca dinero para esas acciones?"],
  ["管家", "小姐在海外创立的科技品牌已经完成并购，资金早已到账。", "Miss Evelyn's tech brand overseas was just acquired. The money's already in.",
    "The tech brand Miss founded overseas has completed the merger and acquisition, the funds have long arrived in the account.",
    "お嬢様が海外で創業したテック企業の買収が完了し、資金はすでに入金済みです。", "تم الاستحواذ على علامة الآنسة إيفلين التقنية في الخارج. والمال وصل بالفعل.",
    "La marca tecnológica de la señorita Evelyn fue adquirida. El dinero ya llegó.", "爽点反转"],
  ["继母", "你闭嘴！一个老管家也敢在少奶奶面前大呼小叫？", "Quiet! How dare you raise your voice to the lady of this house?",
    "You shut up! An old butler also dares to shout loudly in front of the young mistress?",
    "黙りなさい！執事の分際で、この家の奥様に向かって声を荒げるなんて！", "اصمت! كيف تجرؤ على رفع صوتك على سيدة هذا البيت؟",
    "¡Silencio! ¿Cómo te atreves a alzarle la voz a la señora de la casa?", "称谓转译 · 少奶奶"],
  ["林晚", "从今天起，这栋庄园的每一笔账目都要重新审计。", "Starting today, every account in this house gets audited.",
    "From today on, every account of this manor must be re-audited.",
    "今日から、この屋敷の帳簿はすべて監査し直す。", "ابتداءً من اليوم، ستُدقَّق كل حسابات هذا البيت.",
    "Desde hoy, se auditará cada cuenta de esta casa."],
  ["顾沉", "另外，林氏海外渠道的违约金通知，明天一早会发到你邮箱。", "And the breach notice from Lin's overseas partners hits your inbox tomorrow.",
    "In addition, the liquidated damages notice of Lin's overseas channels will be sent to your mailbox early tomorrow morning.",
    "それと、林家の海外取引先からの違約金通知は、明朝メールで届く。", "وإشعار الإخلال بالعقد من شركاء لين في الخارج سيصل بريدكِ غدًا.",
    "Y el aviso de incumplimiento de los socios de Lin llegará a tu correo mañana."],
  ["表妹", "姐，我错了！当年都是我妈逼我做的，我真不是绿茶心机女！", "I'm sorry! Mom made me do it. I'm not the fake you think I am!",
    "Sister, I was wrong! Back then my mom forced me to do it, I'm really not a green tea scheming girl!",
    "お姉さん、ごめんなさい！ママにやらされたの。私、そんな計算高い女じゃない！", "آسفة! أمي أجبرتني. لستُ المخادعة التي تظنينها!",
    "¡Lo siento! Mamá me obligó. ¡No soy la falsa que crees!", "性别标签 · 绿茶"],
  ["继母", "好你个白眼狼，出事了就想甩锅给亲妈？", "You ungrateful brat. Throwing your own mother under the bus?",
    "Good, you white-eyed wolf, when something happens you want to throw the wok to your own mom?",
    "この恩知らず！都合が悪くなったら実の母親のせいにするの？", "يا ناكرة الجميل! تلقين اللوم على أمك؟",
    "Desagradecida. ¿Echándole la culpa a tu propia madre?", "网络黑话 · 甩锅 / 白眼狼"],
  ["林晚", "你们母女俩先别急着互相背锅，好戏才刚刚开始。", "Save the blame game. The show's just getting started.",
    "You mother and daughter don't rush to carry the wok for each other, the good play has only just begun.",
    "親子で責任のなすりつけ合いは後にして。本番はこれからよ。", "وفّرا لعبة اللوم. العرض بدأ للتو.",
    "Guarden el juego de culpas. El espectáculo apenas empieza.", "网络黑话 · 背锅"],
  ["管家", "各位宾客已经到了正厅，董事会记者也在楼下等着。", "The guests are in the main hall. The board and the press are waiting downstairs.",
    "All guests have arrived at the main hall, the board of directors reporters are also waiting downstairs.",
    "お客様は大広間に、取締役会と記者は階下でお待ちです。", "الضيوف في القاعة الرئيسية. ومجلس الإدارة والصحافة ينتظرون في الأسفل.",
    "Los invitados están en el salón. La junta y la prensa esperan abajo."],
  ["林晚", "带他们去会议室，今天我要把三年前的真相公之于众。", "Take them to the boardroom. Today the truth about three years ago comes out.",
    "Bring them to the meeting room, today I want to make public the truth of three years ago.",
    "会議室へ案内して。今日、三年前の真実を公にする。", "خذهم إلى قاعة الاجتماعات. اليوم تُكشف حقيقة ما حدث قبل ثلاث سنوات.",
    "Llévalos a la sala de juntas. Hoy sale a la luz la verdad de hace tres años."],
  ["继母", "林晚，你别逼我！真闹大了大家脸上都不好看！", "Don't push me, Evelyn! If this goes public, we all look bad.",
    "Lin Wan, don't force me! If it really becomes big, everyone's face won't look good!",
    "林晩、追い詰めないで！大ごとになったら皆の面子が丸つぶれよ！", "لا تضغطي عليّ يا إيفلين! إن انكشف الأمر سنبدو جميعًا سيئين.",
    "¡No me presiones, Evelyn! Si esto sale a la luz, todos quedamos mal.", "面子文化 · 意译"],
  ["林晚", "三年前你把我推下台阶时，可曾想过今天？", "Three years ago, when you pushed me down those stairs, did you picture today?",
    "Three years ago when you pushed me down the steps, did you ever think of today?",
    "三年前、私を階段から突き落とした時、今日を想像した？", "قبل ثلاث سنوات، حين دفعتِني على الدرج، هل تخيلتِ هذا اليوم؟",
    "Hace tres años, cuando me empujaste por las escaleras, ¿imaginaste este día?"],
  ["顾沉", "安保请她们整理好随身物品，十分钟内离开庄园。", "Security, help them pack. They leave the estate in ten minutes.",
    "Security please let them tidy up their personal belongings and leave the manor within ten minutes.",
    "警備員、荷物をまとめさせて。十分以内に屋敷から退去だ。", "أيها الأمن، ساعدوهما في حزم أغراضهما. تغادران خلال عشر دقائق.",
    "Seguridad, ayúdenlas a empacar. Se van en diez minutos."],
  ["表妹", "等等！如果我交出她转移资产的证据，你能放我一马吗？", "Wait! If I hand over proof she moved the assets, will you let me go?",
    "Wait! If I hand over the evidence of her transferring assets, can you let me off one horse?",
    "待って！資産を移した証拠を渡したら、見逃してくれる？", "انتظري! إن سلّمتُ دليل نقلها للأصول، هل ستتركينني؟",
    "¡Espera! Si te doy pruebas de que movió los activos, ¿me dejarás ir?", "俗语转译 · 放一马"],
  ["林晚", "把文件放在桌上。至于结果，交给法院裁定。", "Leave the files on the table. The court will decide the rest.",
    "Put the documents on the table. As for the result, hand it over to the court to rule.",
    "書類は机の上に。結果は裁判所が決めるわ。", "ضعي الملفات على الطاولة. والمحكمة تقرر الباقي.",
    "Deja los archivos en la mesa. El tribunal decidirá el resto."],
  ["管家", "恭喜大小姐，林氏集团的逆袭之战，今天正式拉开帷幕。", "Congratulations, Miss Evelyn. The Lin Group's comeback starts today.",
    "Congratulations eldest young miss, the counterattack battle of the Lin Group officially raises its curtain today.",
    "おめでとうございます、お嬢様。林グループの逆襲が今日始まります。", "تهانينا يا آنسة إيفلين. عودة مجموعة لين تبدأ اليوم.",
    "Felicidades, señorita Evelyn. El regreso del Grupo Lin empieza hoy."],
  ["林晚", "告诉所有合作方，新的时代开始了，绝不再任人摆布。", "Tell every partner: a new era starts now. No one pushes us around again.",
    "Tell all partners, a new era has begun, never again be at the mercy of others.",
    "全ての取引先に伝えて。新しい時代が始まった、もう誰にも振り回されない。", "أبلغ كل الشركاء: عهد جديد يبدأ الآن. لن يتحكم بنا أحد بعد اليوم.",
    "Dile a cada socio: empieza una nueva era. Nadie volverá a mandarnos."],
  ["顾沉", "走吧，该上台宣布收购方案了，全场的镜头都在等你。", "Let's go. Time to announce the acquisition. Every camera's on you.",
    "Let's go, it's time to go on stage to announce the acquisition plan, the cameras of the whole venue are waiting for you.",
    "行こう。買収計画を発表する時間だ。全てのカメラが君を待っている。", "هيا بنا. حان وقت إعلان الاستحواذ. كل الكاميرات بانتظاركِ.",
    "Vamos. Hora de anunciar la adquisición. Todas las cámaras te esperan."],
  ["旁白", "豪门逆袭高能反转不断，看林晚如何一步步夺回属于自己的一切！", "Twist after twist: watch Evelyn take back everything that's hers.",
    "Wealthy family counterattack high-energy reversals continuously, watch how Lin Wan step by step takes back everything belonging to herself!",
    "逆転に次ぐ逆転。エヴリンが全てを取り戻すまでを見届けよう。", "مفاجأة تلو الأخرى: شاهدوا إيفلين تستعيد كل ما هو لها.",
    "Giro tras giro: mira a Evelyn recuperar todo lo que es suyo."],
  ["片尾引导", "点击下方链接免费看全集，解锁大结局高燃名场面！", "Keep watching in the app to see the finale.",
    "Click the link below to watch the whole series for free, unlock the high-burning famous scene of the grand finale!",
    "続きはアプリで。衝撃の最終話をお見逃しなく。", "تابعوا في التطبيق لمشاهدة الحلقة الأخيرة.",
    "Sigue viendo en la app para ver el final.", "投放合规 · 免费看全集"],
];

const toSec = (t: string) => {
  const [h, m, rest] = t.split(":");
  const [s, ms] = rest.split(",");
  return Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
};

export const HEIR_CUES: DramaCue[] = LINES.map(([who, zh, rawEn, literal, rawJa, rawAr, rawEs, note], i) => {
  const [start, end] = TIMES[i];
  // Stored as one line each: players and the checker wrap long lines on screen.
  const [en, ja, ar, es] = [rawEn, rawJa, rawAr, rawEs];
  return {
    id: `c${i + 1}`,
    index: i + 1,
    timecode: `${start} --> ${end}`,
    durationSec: Math.round((toSec(end) - toSec(start)) * 10) / 10,
    speaker: SPEAKERS[who] ?? who,
    zh,
    en,
    literal,
    ...(note ? { note } : {}),
    translations: { en, ja, ar, es },
  };
});

const SRT_TEXT = LINES.map(([who, zh], i) => `${i + 1}\n${TIMES[i][0]} --> ${TIMES[i][1]}\n${who}：${zh}`).join("\n\n");

const SCENE_DIR = "/assets/drama/heir-ep01";
export const HEIR_SCENES: DramaScene[] = [
  { id: "s01", src: `${SCENE_DIR}/scene-01.webp`, startSec: 0, endSec: 4.1, label: "豪宅门前 · 归来" },
  { id: "s02", src: `${SCENE_DIR}/scene-02.webp`, startSec: 4.1, endSec: 12, label: "台阶对峙" },
  { id: "s03", src: `${SCENE_DIR}/scene-03.webp`, startSec: 12, endSec: 24.3, label: "女主特写" },
  { id: "s04", src: `${SCENE_DIR}/scene-04.webp`, startSec: 24.3, endSec: 41, label: "男主护场" },
  { id: "s05", src: `${SCENE_DIR}/scene-05.webp`, startSec: 41, endSec: 62.4, label: "公证函" },
  { id: "s06", src: `${SCENE_DIR}/scene-06.webp`, startSec: 62.4, endSec: 80, label: "书房审计" },
  { id: "s07", src: `${SCENE_DIR}/scene-07.webp`, startSec: 80, endSec: 92.8, label: "母女互相甩锅" },
  { id: "s08", src: `${SCENE_DIR}/scene-08.webp`, startSec: 92.8, endSec: 110.4, label: "记者与董事会" },
  { id: "s04b", src: `${SCENE_DIR}/scene-04.webp`, startSec: 110.4, endSec: 123.8, label: "清场" },
  { id: "s09", src: `${SCENE_DIR}/scene-09.webp`, startSec: 123.8, endSec: 143.4, label: "发布会" },
  { id: "s10", src: `${SCENE_DIR}/cover.webp`, startSec: 143.4, endSec: 149, label: "片尾" },
];

const Z = {
  shuangGan: { url: "https://www.zhihu.com/question/2052898451034043848/answer/2053014346004019068", title: "听花岛海外拍短剧困难重重，因无法把短剧的「爽感」翻译成英文，导致沟通成本极高，你觉得应该怎么翻译？" },
  reelshort: { url: "https://zhuanlan.zhihu.com/p/2023767625772139723", title: "国产微短剧出海的“本土化”策略研究：以 ReelShort 等平台为例" },
  perCountry: { url: "https://zhuanlan.zhihu.com/p/2052506021680116694", title: "出海短剧不同国家，台词翻译需要区别对待吗？" },
  badTranslation: { url: "https://zhuanlan.zhihu.com/p/2079262465876145022", title: "短剧出海最大的浪费：一部好片，被10个拙劣的翻译版本毁掉了" },
  machineFlavor: { url: "https://zhuanlan.zhihu.com/p/2019792858857649127", title: "“机翻味儿”太重，再爽的短剧海外也没人看：一套完整的字幕本地化方法论" },
  whiteLotus: { url: "https://www.zhihu.com/question/372965873/answer/1028619455", title: "白莲花用英语怎么说？" },
  greenTea: { url: "https://www.zhihu.com/question/22342592/answer/1435787678", title: "如何用英语翻译“绿茶婊”？注意请不要直译。" },
  shuaiGuo: { url: "https://zhuanlan.zhihu.com/p/22489934550", title: "“甩锅”的英文可真不是 “throw the pot”！" },
  caiLi: { url: "https://zhuanlan.zhihu.com/p/599157348", title: "“彩礼”用英语怎么说？" },
  tiktokLimit: { url: "https://zhuanlan.zhihu.com/p/2108515691720724651", title: "TikTok内容违规与限流排查：常见原因与调整方法" },
  freeAd: { url: "https://zhuanlan.zhihu.com/p/2051235703351259236", title: "免费模式的代价，红果短剧正在透支什么？" },
  lastMile: { url: "https://zhuanlan.zhihu.com/p/2103500146935870249", title: "这轮短剧出海，内容门槛已经被 AI 压得很低了，真正卡住绝大多数团队的是最后一公里 —— 语言" },
};

type Z = (typeof Z)[keyof typeof Z];
const insight = (
  id: string, term: string, cue: number, literal: string, misread: string, reason: string, z: Z,
): InsightItem => ({
  id,
  term,
  literal,
  localized: HEIR_CUES[cue - 1].en,
  misread,
  reason,
  zhihuCite: z.title,
  zhihuTitle: z.title,
  zhihuUrl: z.url,
  sourceQuote: HEIR_CUES[cue - 1].zh,
  sourceFile: "EP01_原始时间轴.srt",
  lang: "en",
  origin: "auto",
  sourceMode: "seed",
  kind: "jargon",
  enabled: true,
});

export const HEIR_INSIGHTS: InsightItem[] = [
  insight("hi-1", "三年之期已到", 1, "The three-year period has arrived", "像一则正式通知，可能削弱归来的悬念",
    "把期限和归来拆成两个短句，让观众先听到管家在迎接谁。", Z.shuangGan),
  insight("hi-2", "阴魂不散", 2, "Your ghost is still lingering", "以为是灵异片：继母在说女主已经死了",
    "此处是继母的厌恶，直译可能引出鬼魂意象。用口语「你怎么又来了」接住重逢。", Z.perCountry),
  insight("hi-3", "打脸", 5, "slap our faces", "以为要动手打人，冲突被读成肢体暴力",
    "网络语「打脸」指当众让人难堪，不是肢体冲突。译为 humiliate us 保留爽点，也避开暴力内容审核。", Z.badTranslation),
  insight("hi-4", "白莲花", 6, "white lotus flower", "在英语里是纯洁、佛教意象，或 HBO 剧集《白莲花度假村》",
    "中文语境的「白莲花」= 装无辜。英语里没有对应隐喻，按语义译为 the innocent act。", Z.whiteLotus),
  insight("hi-5", "逢场作戏", 9, "acting in a play on occasion", "以为两人真的在演话剧，剧情关系看不懂",
    "这里指「契约关系、不是真感情」，与后文「唯一签字人」形成反转，用 a contract thing 让前后呼应。", Z.machineFlavor),
  insight("hi-6", "彩礼", 13, "bride price", "直译可能让人把赠礼误解为交易",
    "用 betrothal gifts 保留婚约赠礼和股份。原剧未提到婚前协议，改成 prenup 会新增事实。", Z.caiLi),
  insight("hi-7", "鸡飞蛋打", 14, "the chicken flies away and the eggs break", "画面感荒诞，严肃对峙变成喜剧",
    "成语逐字翻译会破坏情绪。按语义压成 lose everything，配合 #13 的贪心动机。", Z.perCountry),
  insight("hi-8", "绿茶", 20, "green tea scheming girl", "完全不知所云，或被理解为奇怪的饮料梗",
    "「绿茶」是中文网络对女性的贬称，直译无意义；意译时也要避开 TikTok 社区规范里的性别贬称。", Z.greenTea),
  insight("hi-9", "甩锅", 21, "throw the wok to your own mom", "以为母女在厨房吵架扔锅",
    "「甩锅」= 推卸责任，英语惯用 throw someone under the bus；与 #22「背锅」统一译为 blame。", Z.shuaiGuo),
];

export const HEIR_CULTURAL: CulturalFinding[] = [
  {
    id: "h-cul-1", market: "US", dimension: "价值观与 DEI", severity: "blocker",
    title: "「跪下磕头」要和下一句的反问一起改",
    location: "EP01 · 字幕 #03", excerpt: "还不快跪下磕头认错，否则连庄园大门都别想进！",
    reason: "保留羞辱动作还是只保留进门条件，取决于镜头和创作意图。确认改写后，下一句也要重复同一个动作。",
    zhihuCite: Z.reelshort.title, zhihuUrl: Z.reelshort.url,
    options: [
      { id: "hc-1a", label: "保留认错压力，去掉下跪（推荐）", preview: "Apologize now, or you won't get past the front gate." },
      { id: "hc-1b", label: "保留下跪命令，联动反问", preview: "Kneel and apologize, or stay outside." },
    ],
    selectedOption: "hc-1a",
  },
  {
    id: "h-cul-2", market: "US", dimension: "价值观与 DEI", severity: "high",
    title: "「绿茶心机女」是针对女性的贬称",
    location: "EP01 · 字幕 #20", excerpt: "姐，我错了！当年都是我妈逼我做的，我真不是绿茶心机女！",
    reason: "直译无意义，硬套英语里的对应贬称又可能触发平台对性别仇恨言论的审核。改为「我不是你以为的那种骗子」，保留自辩语气。",
    zhihuCite: Z.greenTea.title, zhihuUrl: Z.greenTea.url,
    options: [
      { id: "hc-2a", label: "中性自辩（推荐）", preview: "I'm sorry! Mom made me do it. I'm not the fake you think I am!" },
      { id: "hc-2b", label: "强调被利用", preview: "I'm sorry! Mom used me. I never wanted any of this!" },
    ],
    selectedOption: "hc-2a",
  },
  {
    id: "h-cul-3", market: "US", dimension: "幽默与语境", severity: "medium",
    title: "「彩礼」关乎人物动机，不能凭空增加一份协议",
    location: "EP01 · 字幕 #13", excerpt: "当年你贪图彩礼和股份，联手把我赶出家门。",
    reason: "保留婚约和股份这两项利益。换成婚前协议或遗产会让观众误解家人赶走林晚的原因。",
    zhihuCite: Z.caiLi.title, zhihuUrl: Z.caiLi.url,
    options: [
      { id: "hc-3a", label: "保留婚约赠礼（推荐）", preview: "You drove me out for the betrothal gifts and shares." },
      { id: "hc-3b", label: "泛化为婚礼赠礼，需核对", preview: "You wanted the wedding gifts and the shares. So you got rid of me." },
    ],
    selectedOption: "hc-3a",
  },
  {
    id: "h-cul-4", market: "US", dimension: "幽默与语境", severity: "medium",
    title: "「少奶奶」「老爷」等旧式称谓没有英语对应",
    location: "EP01 · 字幕 #17", excerpt: "你闭嘴！一个老管家也敢在少奶奶面前大呼小叫？",
    reason: "旧式主仆称谓直译成 young mistress / master 会带出奴役联想。改用 the lady of this house，保留等级感。",
    zhihuCite: Z.perCountry.title, zhihuUrl: Z.perCountry.url,
    options: [
      { id: "hc-4a", label: "the lady of this house（推荐）", preview: "Quiet! How dare you raise your voice to the lady of this house?" },
      { id: "hc-4b", label: "直呼 Mrs. Lin", preview: "Quiet! How dare you raise your voice to Mrs. Lin?" },
    ],
    selectedOption: "hc-4a",
  },
];

export const HEIR_ADLAW: AdLawFinding[] = [
  {
    id: "h-law-1", market: "US", severity: "high",
    clause: "FTC「免费」宣称规范 · 平台付费内容披露",
    title: "片尾的「免费看全集」是否有发行条件支持？",
    location: "EP01 · 字幕 #34", excerpt: "点击下方链接免费看全集，解锁大结局高燃名场面！",
    reason: "未确认时先保留剧情悬念。在场景改编中填写运营条件，再决定能否保留原承诺。",
    zhihuCite: Z.freeAd.title, zhihuUrl: Z.freeAd.url,
    options: [
      { id: "hl-1a", label: "去掉免费字样（推荐）", preview: "Keep watching in the app to see the finale." },
      { id: "hl-1b", label: "用结局悬念引导", preview: "Find out how it ends in the app." },
    ],
    selectedOption: "hl-1a",
  },
  {
    id: "h-law-2", market: "US", severity: "medium",
    clause: "TikTok 社区规范 · 心理健康相关贬称",
    title: "保安的贬称会分散对「放她进门」的注意力",
    location: "EP01 · 字幕 #07", excerpt: "那个疯子保安怎么把她放进来了？快把她轰出去！",
    reason: "台词核心是「谁放她进来的」。可删去对保安的贬称，保留角色的愤怒。平台规则另行复核。",
    zhihuCite: Z.tiktokLimit.title, zhihuUrl: Z.tiktokLimit.url,
    options: [
      { id: "hl-2a", label: "删去贬称（推荐）", preview: "Who let her in? Get her out of here!" },
      { id: "hl-2b", label: "换成 useless", preview: "Which useless guard let her in? Get her out!" },
    ],
    selectedOption: "hl-2a",
  },
];

const SOURCES: SourceFile[] = [
  { id: "s1", name: "EP01_原始时间轴.srt", size: `${Math.max(1, Math.round(new Blob([SRT_TEXT]).size / 1024))} KB`, type: "SRT", content: SRT_TEXT, status: "parsed" },
  { id: "s2", name: "人物关系与人设表.csv", size: "1 KB", type: "CSV", status: "parsed",
    content: "角色,英文名,身份,口吻\n林晚,Evelyn,女主·被赶出家门后海外创业,冷静克制\n顾沉,Ethan,男主·集团总裁,沉稳\n继母,Victoria,庄园女主人,傲慢\n表妹,Chloe,继母之女,表面柔弱\n管家,Arthur,老管家,恭敬" },
];

const FACTS: FactItem[] = [
  { id: "f1", label: "核心爽点", value: "女主被赶出家门三年后，以林氏家族信托唯一签字人身份回归", source: "EP01 字幕 #08–#10", status: "confirmed" },
  { id: "f2", label: "角色译名", value: "林晚 → Evelyn；顾沉 → Ethan；继母 → Victoria；表妹 → Chloe；管家 → Arthur", source: "人物关系与人设表.csv", status: "confirmed" },
  { id: "f3", label: "关键道具", value: "公证函与股权交割文件，全集统一译为 notarized letter / share transfer", source: "EP01 字幕 #12", status: "confirmed" },
  { id: "f4", label: "投放规范", value: "片尾收费条件待运营确认，确认前使用中性引导", source: "EP01 字幕 #34", status: "pending" },
];

export function buildHeirDemo(): ProjectData {
  return {
    id: "heir-ep01", productionStage:"dub", conflictProfile:{...heirProfile},
    name: "《豪门真千金归来》第 1 集",
    scenario: "drama",
    market: "US",
    targetLang: "en",
    platform: "tiktok",
    channel: "TikTok / ReelShort",
    tone: "强冲突快节奏",
    updatedAt: "内置示例",
    isDemo: true,
    demoRevision: 3,
    sources: structuredClone(SOURCES),
    facts: structuredClone(FACTS),
    insights: structuredClone(HEIR_INSIGHTS),
    dramaCues: structuredClone(HEIR_CUES),
    dramaScenes: structuredClone(HEIR_SCENES),
    dramaCover: `${SCENE_DIR}/cover.webp`,
    adLawFindings: structuredClone(HEIR_ADLAW),
    culturalFindings: structuredClone(HEIR_CULTURAL),
  };
}

/** Saved sessions from before the 34-line demo keep the old 3-line episode; swap in the current one. */
export function isStaleHeirDemo(p: ProjectData): boolean {
  return p.id === "heir-ep01" && !!p.isDemo && !p.dramaScenes && p.dramaCues?.length === 3;
}

/** Migrate only known fixture values. A multiline subtitle is a perfectly valid user edit. */
export function refreshHeirDemo(p: ProjectData): ProjectData {
  if (p.id==="heir-ep01" && p.isDemo) {
    p.productionStage??="dub";
    p.conflictProfile={...heirProfile,...p.conflictProfile};
  }
  if (p.id === "heir-ep01" && p.isDemo && p.name === "《豪门真千金归来》第 1 集 · 短剧字幕") p.name = "《豪门真千金归来》第 1 集";
  if (!p.isDemo || p.id !== "heir-ep01" || (p.demoRevision ?? 0) >= 3) return p;
  if (isStaleHeirDemo(p)) return {...buildHeirDemo(),productionStage:p.productionStage,conflictProfile:p.conflictProfile};
  // Update only exact copies of earlier samples. Preserve edits and approved translations.
  const legacy: [number, Partial<Record<"ja"|"ar"|"es"|"en",string>>][] = [
    [4,{"en":"Apologize? You still don't get who owns this place now.","ja":"謝る？今日この家の主が誰か、まだ分かっていないのね。","es":"¿Disculparme? Aún no entiendes quién es la dueña ahora.","ar":"أعتذر؟ ما زلتِ لا تدركين من يملك هذا المكان الآن."}],
    [8,{"en":"Hold on. The Lin family trust owns this house now. Nobody touches her.","ar":"مهلًا. هذا البيت ملك لصندوق عائلة لين الآن. لا أحد يلمسها.","es":"Un momento. La casa ahora es del fideicomiso Lin. Nadie la toca."}],
  ];
  for (const [n,translations] of legacy) {
    const sample = HEIR_CUES[n-1];
    const row = p.dramaCues?.find(c => c.id === sample.id && c.zh === sample.zh);
    if (!row) continue;
    for (const lang of Object.keys(translations) as Array<keyof typeof translations>) {
      if (row.approvedText?.[lang]) continue;
      const text = sample.translations![lang]!;
      if (row.translations && translations[lang] && row.translations[lang] === translations[lang]) row.translations[lang] = text;
      if ((p.targetLang ?? "en") === lang && row.en === translations[lang]) row.en = text;
    }
    for (const ins of p.insights) {
      if (ins.sourceQuote === row.zh && ins.localized === translations.en && ins.origin === "auto") ins.localized = sample.en;
    }
  }
  if (p.demoRevision === 2) {
    p.demoRevision = 3;
    return p;
  }
  const old = {
    en:"You wanted the prenup money and the shares, so you threw me out.",
    es:"Querías el dinero del acuerdo prenupcial y las acciones, así que me echaste.",
    ar:"طمعتِ في المهر والأسهم، فطردتِني من البيت.",
  };
  const cue = p.dramaCues?.find(c => c.id === "c13" && c.zh === HEIR_CUES[12].zh);
  if (cue) for (const lang of Object.keys(old) as Array<keyof typeof old>) {
    if (cue.approvedText?.[lang]) continue;
    const text = HEIR_CUES[12].translations![lang]!;
    if (cue.translations?.[lang] === old[lang]) cue.translations[lang] = text;
    if ((p.targetLang ?? "en") === lang && cue.en === old[lang]) cue.en = text;
  }
  for (const item of p.insights) {
    const updated = HEIR_INSIGHTS.find(i => i.id === item.id && i.sourceQuote === item.sourceQuote);
    if (!updated || item.origin !== "auto") continue;
    item.sourceMode = "seed";
    if (item.localized === old.en || item.localized === updated.localized) Object.assign(item,structuredClone(updated),{enabled:item.enabled});
  }
  for (const item of [...p.adLawFindings,...p.culturalFindings]) {
    const updated = [...HEIR_ADLAW,...HEIR_CULTURAL].find(i => i.id === item.id && i.excerpt === item.excerpt);
    if (updated) Object.assign(item,structuredClone(updated),{selectedOption:item.selectedOption?.endsWith("b") ? null : item.selectedOption});
  }
  const pending = p.facts.find(f => f.id === "f4" && f.status === "pending" && f.value === "片尾引导必须写明免费集数，不得宣称「免费看全集」");
  if (pending) pending.value = FACTS.find(f => f.id === "f4")!.value;
  p.zhihuFeedback = undefined;
  p.demoRevision = 3;
  return p;
}
