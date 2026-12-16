/* ردود سَنَد ووَنَس بالمنطق (زي مذاكِر): قواعد على كلام الطالب. شكلها ذكاء اصطناعي، بس كلها مكتوبة هنا. */
import { SUBJECTS, nextExam, daysLeft, whenText, dateText } from './finals.ts';

export type Who = 'sanad' | 'wanas';
export type Action = 'study' | 'record' | 'lectures' | 'profile';
export type Reply = { who: Who; text: string; reaction?: { who: Who; emoji: string }; action?: { to: Action; label: string } };
export type Ctx = { name?: string; xp?: number; level?: string; streak?: number; now?: Date };

/** توحيد الكلام عشان المطابقة: من غير تشكيل، أ/إ/آ = ا، ى = ي، ة = ه */
export function norm(s: string): string {
	return String(s ?? '')
		.toLowerCase()
		.replace(/[ً-ٰٟـ]/g, '')
		.replace(/[أإآٱ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه')
		.replace(/\s+/g, ' ')
		.trim();
}

export function welcome(name: string): Reply[] {
	const n = name ? ` يا ${name}` : '';
	const ex = nextExam();
	return [
		{ who: 'sanad', text: `أهلًا${n} 👋 أنا سَنَد، وهكون معاك طول الترم: أشرحلك، وأكتبلك محاضراتك وإنت قاعد فيها، وأفكّرك بامتحاناتك قبل ما تنسى. اكتبلي أي حاجة، أو دوس 🎙️ وإنت في المحاضرة.` },
		{ who: 'wanas', text: 'وأنا وَنَس 👋 همتحنك وأشجعك، ولو تعبت أو زهقت قولّي وأنا معاك 🤍' + (ex ? `\nوعلى فكرة، امتحان ${ex.short} ${whenText(daysLeft(ex.exam))}، والمراجعة النهائية بتاعته جاهزة 📚` : ''), action: ex ? { to: 'study', label: '📚 افتح المراجعات' } : undefined }
	];
}

/** أسئلة جاهزة تحت الشات (زي اقتراحات Claude) */
export const SUGGEST = ['🗓️ امتحاني امتى؟', '📚 عايز أراجع', '🎙️ سجّل محاضرة', '🔥 أنا عامل إيه؟', '😮‍💨 زهقت'];

function subjectIn(t: string) {
	const k: Record<string, string[]> = { acc: ['محاسب'], prod: ['انتاج', 'عمليات'], law: ['قانون', 'تجاري'], mkt: ['تسويق', 'ماركت'], stat: ['احصا'], eco: ['اقتصاد', 'كلي'] };
	return SUBJECTS.find((s) => k[s.id].some((w) => t.includes(w)));
}

type Rule = { re: RegExp; r: (c: Ctx, t: string) => Reply };
const nm = (c: Ctx) => (c.name ? ' يا ' + c.name : '');
const RULES: Rule[] = [
	{ re: /(شكرا|متشكر|تسلم|ميرسي|thank|ربنا يخليك)/, r: (c) => ({ who: 'wanas', text: `العفو${nm(c)} 🤍 إحنا هنا عشانك.`, reaction: { who: 'wanas', emoji: '🫶' } }) },
	{ re: /(ههه|😂|🤣|lol|هاها)/, r: () => ({ who: 'wanas', text: 'ههههه 😂 بس بعد الضحك نذاكر يا معلم.', reaction: { who: 'wanas', emoji: '😂' } }) },
	{ re: /(تعبان|تعبانه|زهقت|زهقان|مش قادر|خايف|خايفه|قلقان|مضغوط|😮‍💨)/, r: (c) => ({ who: 'wanas', text: `خد نفس كده${nm(c)} 🤍 كلنا بنتعب. ذاكر حتة صغيرة دلوقتي، 10 دقايق بس، وأنا هفرح بيك أول ما تخلص.`, reaction: { who: 'wanas', emoji: '🫂' }, action: { to: 'study', label: '📚 يلا 10 دقايق' } }) },
	{ re: /(خلصت|ذاكرت|حليت|قفلت)/, r: () => ({ who: 'wanas', text: 'عاش!! 🔥 كده إنت ماشي صح. علّم ✓ عليها في المذاكرة عشان تاخد XP.', reaction: { who: 'wanas', emoji: '🔥' }, action: { to: 'study', label: '✅ علّم عليها' } }) },
	{ re: /(امتي|امتحاني|فاضل كام|جدول|ميعاد|معاد)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now);
		if (!s) return { who: 'sanad', text: 'الامتحانات خلصت خلاص 🎉 ألف مبروك!', reaction: { who: 'sanad', emoji: '🎉' } };
		const d = daysLeft(s.exam, c.now);
		const all = SUBJECTS.filter((x) => daysLeft(x.exam, c.now) >= 0).map((x) => `${x.emoji} ${x.short}: ${dateText(x.exam)}`).join('\n');
		return { who: 'sanad', text: `امتحان ${s.short} ${whenText(d)} (${dateText(s.exam)})، من 10 لـ 12 الضهر ⏰\n\nالجدول كله:\n${all}`, reaction: { who: 'sanad', emoji: '🗓️' }, action: { to: 'study', label: `📚 مراجعة ${s.short}` } };
	} },
	{ re: /(انا عامل ايه|مستوايا|مستوي|xp|نقط|ستريك|بادج)/, r: (c) => ({ who: 'wanas', text: `إنت دلوقتي «${c.level ?? 'مستجد'}» ومعاك ${c.xp ?? 0} XP${c.streak ? `، وبقالك ${c.streak} ${c.streak > 2 ? 'أيام' : 'يوم'} بتذاكر ورا بعض 🔥` : '. ذاكر حاجة النهارده وابدأ الستريك 🔥'}`, reaction: { who: 'wanas', emoji: '⭐' }, action: { to: 'profile', label: '🏅 شوف بادجاتك' } }) },
	{ re: /(امتحني|اختبرني|اسئله|سؤال|امتحان تجريبي)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now);
		return { who: 'wanas', text: `يلا بينا 🎯 فيه امتحانات تجريبية بشكل الامتحان في المراجعات${s ? `، ابدأ بـ${s.short}` : ''}. ولما تسجّل محاضرة ومحمد ينزّل امتحانها، همتحنك فيها أنا بنفسي.`, reaction: { who: 'wanas', emoji: '🎯' }, action: { to: 'study', label: '🎯 افتح الامتحانات' } };
	} },
	{ re: /(سجل|تسجيل|محاضره|المحاضره|الدكتور)/, r: () => ({ who: 'sanad', text: 'دوس على الزرار ده وحط الموبايل قريب من الدكتور 🎙️ هكتب كل كلمة وهي بتتقال، وبعدها تبعتها لمحمد بدوسة.', reaction: { who: 'sanad', emoji: '🎙️' }, action: { to: 'record', label: '🎙️ ابدأ التسجيل' } }) },
	{ re: /(مراجعه|ملخص|اذاكر|نذاكر|اراجع|محاسب|انتاج|قانون|تسويق|اقتصاد|احصا)/, r: (c, t) => {
		const s = subjectIn(t);
		if (s && !s.items.length) return { who: 'sanad', text: `مراجعة ${s.short} لسه بتتجهز 🛠️ أول ما تنزل هقولك.`, reaction: { who: 'sanad', emoji: '📚' } };
		return { who: 'sanad', text: s ? `مراجعة ${s.short} النهائية جاهزة 📚 فيها ${s.items.length} ${s.items.length > 2 ? 'حاجات' : 'حاجة'}، امشي عليها بالترتيب.` : 'المراجعات النهائية لكل المواد جاهزة 📚 ابدأ بأقرب امتحان، وعلّم ✓ على اللي تخلصه.', reaction: { who: 'sanad', emoji: '📚' }, action: { to: 'study', label: '📚 افتح المراجعة' } };
	} },
	{ re: /(السلام|سلام عليكم|اهلا|ازيك|هاي|hi|hello|صباح|مساء)/, r: (c) => ({ who: 'sanad', text: `أهلًا بيك${nm(c)} 🙌 عامل إيه النهارده؟ ناوي تذاكر إيه؟`, reaction: { who: 'sanad', emoji: '👋' } }) }
];

export function reply(text: string, ctx: Ctx | string = {}): Reply {
	const c: Ctx = typeof ctx === 'string' ? { name: ctx } : ctx;
	const t = norm(text);
	for (const rule of RULES) if (rule.re.test(t)) return rule.r(c, t);
	return { who: 'sanad', text: 'لسه بتعلّم 😅 وكل يوم هفهم أكتر. جرّب تقولّي «امتحاني امتى؟» أو «عايز أراجع» أو «سجّل محاضرة».' };
}

/** مدة «بيكتب…» على قد طول الرد */
export const typingMs = (text: string) => Math.min(2200, 500 + text.length * 14);
