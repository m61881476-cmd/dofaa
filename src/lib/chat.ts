/* عقل سَنَد ووَنَس: قواعد مكتوبة (زي مذاكِر)، بس الرد بيطلع بشكل ذكاء اصطناعي: بيفكر بخطوات، وبيكتب كلمة كلمة.
   سَنَد: الشارح والمنظّم. هادي وواثق، بيرتب الكلام نقط، ومعاه الامتحانات والمقرر والخطة والمحاضرات والأخبار.
   وَنَس: المشجعة والممتحِنة. خفيفة وكلامها قصير وبحماس، ومعاها الامتحانات التجريبية والنقط والستريك والفضفضة. */
import { SUBJECTS, nextExam, daysLeft, whenText, dateText, type Subject } from './finals.ts';
import { KNOW } from './know.ts';
import { ACC_A } from './exams/acc-a.ts';
import { ask, grade } from './tutor.ts';

export type Who = 'sanad' | 'wanas';
export type Track = 'reg' | 'ext' | '';
export type Action = 'study' | 'record' | 'lectures' | 'profile' | 'menu' | 'track:reg' | 'track:ext';
export type Step = { t: string; logs: string[] };
export type Reply = {
	who: Who;
	text: string;
	reaction?: { who: Who; emoji: string };
	/** خطوات التفكير اللي بتبان قبل الرد (زي Claude) */
	think?: Step[];
	/** زراير بتوديك على حاجة في التطبيق */
	actions?: { to: Action; label: string }[];
	/** أسئلة مرتبطة بتظهر تحت الرد */
	follow?: string[];
	/** الشخصية التانية بتكمّل بعدها (تسليم بين سند ووَنَس) */
	then?: Reply;
};
export type Ctx = { name?: string; xp?: number; level?: string; streak?: number; track?: Track; now?: Date; lectures?: number };

/** توحيد الكلام عشان المطابقة: من غير تشكيل، أ/إ/آ = ا، ى = ي، ة = ه */
export function norm(s: string): string {
	return String(s ?? '')
		.toLowerCase()
		.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
		.replace(/[ً-ٰٟـ]/g, '')
		.replace(/[أإآٱ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه')
		.replace(/[؟?!.,،]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** كلمات «بيفكر» اللي بتلف، لكل شخصية بأسلوبها */
export const THINK_WORDS: Record<Who, string[]> = {
	sanad: ['بيفكر', 'بيراجع', 'بيقارن', 'بيرتّب', 'بيتأكد', 'بيدوّر'],
	wanas: ['بتفكر', 'بتدوّر', 'بتختار', 'بتجهّز', 'بتتحمس']
};

const TRN = { reg: 'انتظام', ext: 'انتساب' } as const;
const nm = (c: Ctx) => (c.name ? ' يا ' + c.name : '');

export function welcome(name: string): Reply[] {
	const n = name ? ` يا ${name}` : '';
	const ex = nextExam();
	return [
		{ who: 'sanad', text: `أهلًا${n} 👋 أنا <b>سَنَد</b>، الشارح والمنظّم. أقولك شكل كل امتحان والمقرر والملغي، وأرتبلك مذاكرتك، وأكتبلك محاضراتك وإنت قاعد فيها 🎙️` },
		{ who: 'wanas', text: 'وأنا <b>وَنَس</b> ✨ همتحنك وأحمّسك، وأفرح بكل XP تاخده. ولو زهقت قولّي 🤍' + (ex ? `\nوعلى فكرة… ${ex.short} ${whenText(daysLeft(ex.exam))}! يلا بينا 🔥` : ''), follow: START }
	];
}

/** الاقتراحات اللي بتظهر أول ما تفتح */
export const START = ['امتحاني امتى؟', `شكل امتحان ${nextExam()?.short ?? 'المحاسبة'} إيه؟`, 'أذاكر إيه الأول؟', 'امتحنّي', 'مين سَنَد ومين وَنَس؟'];

/* ---------- القايمة: أسئلة جاهزة متقسمة ---------- */
export type MenuGroup = { t: string; e: string; who: Who; q: string[] };
export function menu(): MenuGroup[] {
	const s = SUBJECTS;
	return [
		{ t: 'مواعيد الامتحانات', e: '🗓️', who: 'sanad', q: ['امتحاني امتى؟', 'الجدول كله', 'فاضل كام يوم؟'] },
		{ t: 'شكل الامتحان', e: '📝', who: 'sanad', q: s.map((x) => `شكل امتحان ${x.short} إيه؟`) },
		{ t: 'المقرر والملغي', e: '✂️', who: 'sanad', q: s.map((x) => `الملغي في ${x.short} إيه؟`) },
		{ t: 'أهم حاجة', e: '⭐', who: 'sanad', q: s.map((x) => `إيه أهم حاجة في ${x.short}؟`) },
		{ t: 'خطة المذاكرة', e: '🧭', who: 'sanad', q: ['أذاكر إيه الأول؟', 'فاضل 3 أيام ومذاكرتش', ...s.map((x) => `خطة ${x.short}`)] },
		{ t: 'المحاسبة', e: '🧾', who: 'sanad', q: ['الفرق بين الانضمام والانفصال', 'إزاي أحل اختيارات على تمرين كبير؟'] },
		{ t: 'مع وَنَس', e: '🎯', who: 'wanas', q: ['امتحنّي', 'أنا عامل إيه؟', 'حمّسيني', 'زهقت', 'نصيحة ليلة الامتحان'] },
		{ t: 'المحاضرات', e: '🎙️', who: 'sanad', q: ['سجّل محاضرة', 'إزاي أبعت المحاضرة لمحمد؟', 'محاضرتي جهزت؟'] },
		{ t: 'الدفعة والأخبار', e: '📣', who: 'sanad', q: ['آخر الأخبار', 'الفرق بين الانتظام والانتساب', 'غيّر مساري'] },
		{ t: 'عن دُفعة', e: '💬', who: 'sanad', q: ['مين سَنَد ومين وَنَس؟', 'بياناتي بتتحفظ فين؟', 'الاشتراك بكام؟'] }
	];
}

/* ---------- أدوات ---------- */
const SUBJ_RE: Record<string, RegExp> = { acc: /محاسب/, prod: /(انتاج|عمليات)/, law: /(قانون|تجاري)/, mkt: /(تسويق|ماركت)/, stat: /احصا/, eco: /(اقتصاد|ايكو|ماكرو|كلي)/ };
const subjectIn = (t: string) => SUBJECTS.find((s) => SUBJ_RE[s.id].test(t));
const both = (k: { reg: string; ext: string }) => `<b>انتظام:</b> ${k.reg}\n\n<b>انتساب:</b> ${k.ext}`;
const byTrack = (k: { reg: string; ext: string }, tr: Track) => (tr ? k[tr] : both(k));
const trackStep = (tr: Track): Step => ({ t: 'بحدد مسارك', logs: [tr ? `إنت ${TRN[tr]} ✓` : 'لسه ماحددتش، هقولك الاتنين'] });
const askTrack = (tr: Track) => (tr ? undefined : [{ to: 'track:reg' as Action, label: 'أنا انتظام' }, { to: 'track:ext' as Action, label: 'أنا انتساب' }]);
const studyBtn = (s?: Subject) => ({ to: 'study' as Action, label: s ? `📚 مراجعة ${s.short}` : '📚 المراجعات' });
const relate = (s: Subject, skip: string) => [`شكل امتحان ${s.short} إيه؟`, `الملغي في ${s.short} إيه؟`, `إيه أهم حاجة في ${s.short}؟`, `خطة ${s.short}`, `امتحنّي ${s.short}`].filter((q) => !norm(q).includes(skip));

const PLAN: Record<string, (tr: Track) => string> = {
	acc: (t) => (t === 'ext' ? 'التمارين الأربعة بالحل الكامل: <b>التكوين ← التوزيع ← الانضمام ← الانفصال</b>، وبعدين المراجعة النهائية.' : 'حل <b>التمارين الأربعة بإيدك</b> (التكوين ← التوزيع ← الانضمام ← الانفصال بحل الدكتور)، وبعدين <b>الامتحان المتوقع</b>، وبعدين حل غلطك بس.'),
	eco: (t) => (t === 'ext' ? 'الفصول <b>1 لـ 4</b> الأول (كاملين)، وبعدين الأجزاء المقررة من 5 و8، وخلّي <b>المقالي</b> آخر حاجة لأن نصه هدية.' : 'ابدأ <b>بمقالي IS-LM</b> (40 درجة): القوانين ← معادلتي IS و LM ← التوازن، وبعدين الاقتصاد المفتوح للاختيارات.'),
	stat: (t) => (t === 'ext' ? 'احفظ <b>القوانين</b> باب باب، وحل المسائل بإيدك، وخلي المقالي النظري (الباب الأول) آخر حاجة.' : 'ركّز على <b>القوانين والمسائل</b> في الأبواب 1–6 لحد ما الشكل يتعلن.'),
	law: (t) => (t === 'ext' ? 'الامتحان <b>50 صح وغلط + 50 اختيار</b>: اقرا الملخص، وبعدين حل الامتحان المتوقع وراجع اللي غلطت فيه.' : 'احفظ <b>الأسئلة العشرة</b> بالعناصر والكلمات المفتاحية، وبعدين باقي المنهج للاختيارات.'),
	mkt: () => 'ابدأ <b>بالرسومات والمقارنات</b> (المقالي مضمون)، وبعدين <b>الفصل الأول والترويج</b>، وبعدين باقي الفصول للصح والخطأ.',
	prod: () => 'ابدأ <b>بالمسائل العملي</b> (60 درجة)، وبعدين <b>التعريف و3 اتجاهات حديثة</b> للمقالي، وبعدين النظري للصح والخطأ.'
};

const CHEER = [
	'إنت أشطر مما إنت فاكر 🔥 كل صفحة بتذاكرها دلوقتي هتفرق في الورقة.',
	'يلا بينا ✨ 25 دقيقة مذاكرة و5 راحة، وأنا هعد معاك.',
	'افتكر ليه بدأت 🤍 والنتيجة الحلوة جاية، أنا متأكدة.',
	'الدحّيح مش اللي بيذاكر 10 ساعات… اللي بيكمّل كل يوم 💪'
];
const pick = <T>(a: T[], seed: number) => a[Math.abs(seed) % a.length];

/* ---------- القواعد: من الأدق للأعم ---------- */
type Rule = { re: RegExp; r: (c: Ctx, t: string) => Reply };
const RULES: Rule[] = [
	{ re: /(اشرح|شرح|سؤال|رقم)\s*(لي\s*)?(سؤال\s*)?(رقم\s*)?\d{1,2}\b/, r: (c, t) => {
		const n = Number(t.match(/\d{1,2}/)?.[0]);
		const q = ACC_A.parts.flatMap((p) => p.qs).find((x) => x.n === n);
		if (!q) return { who: 'sanad', text: 'نموذج (أ) فيه 40 سؤال بس 😅 قولّي رقم من 1 لـ 40.', follow: ['اشرحلي سؤال 15', 'اشرحلي سؤال 35'] };
		/* «اشرحلي سؤال 10» ← سَنَد يقرا السؤال ويخليك تحسب الأول. «اشرحلي حل سؤال 10» ← الحل على طول */
		if (!/(^|\s)(حل|الحل|اجابه|الاجابه)(\s|$)/.test(t)) return ask(n);
		const part = ACC_A.parts.find((p) => p.qs.includes(q))!;
		const ans = q.o ? `(${'أبجد'[q.a]}) ${q.o[q.a]}` : q.a === 0 ? '(أ) صح' : '(هـ) خطأ';
		return { who: 'sanad', text: `<b>سؤال ${n}</b> من ${part.title.split(' (')[0]}:\n${q.q}\n\nالإجابة: <b>${ans}</b>\nليه؟ ${q.why}`,
			think: [{ t: 'بفتح نموذج (أ)', logs: [`سؤال ${n}`] }, { t: 'بحل خطوة خطوة', logs: [] }],
			then: { who: 'wanas', text: pick(['فهمتها؟ 😌 يلا كمّل الامتحان التفاعلي وأنا بعدّلك ✅', 'برافو إنك بتسأل في غلطك 🤍 ده اللي بيفرق!'], n), actions: [{ to: 'study', label: '✅ كمّل الامتحان' }], follow: [`اشرحلي سؤال ${n < 40 ? n + 1 : 1}`, 'حمّسيني'] } };
	} },
	/* --- مين إحنا --- */
	{ re: /(مين سند|مين ونس|مين انتم|انتو مين|انتم مين|عرفني بيكم|دور سند|دور ونس)/, r: (c) => ({
		who: 'sanad', text: `إحنا اتنين${nm(c)} 👇\n\n🧑‍🏫 <b>سَنَد (أنا):</b> الشارح والمنظّم. بقولك شكل الامتحان والمقرر والملغي، وبرتبلك خطة، وبكتبلك المحاضرة وهي بتتقال، وبجيبلك الأخبار.\n\n🧕 <b>وَنَس:</b> المشجعة والممتحِنة. بتمتحنك، وبتعدّ نقطك وستريكك، وبتطبطب عليك لما تتعب.\n\nاسألني أنا في المذاكرة، واسألها هي لو عايز تتمتحن أو تتحمس 🤍`,
		reaction: { who: 'wanas', emoji: '👋' }, follow: ['امتحنّي', 'أذاكر إيه الأول؟', 'حمّسيني'] }) },
	{ re: /(بياناتي|خصوصيه|بتتحفظ فين|بتشوفوا|مين بيشوف)/, r: () => ({
		who: 'sanad', text: 'كل حاجة بتتحفظ <b>على موبايلك بس</b> 🔒: اسمك، والشات، والنقط، والمحاضرات.\nمفيش حاجة بتطلع غير في حالتين: لما تدوس <b>«ابعت لمحمد»</b>، ووإنت بتسجّل محاضرة الكلام بيعدّي على خدمة الكتابة في المتصفح (Google أو Apple).',
		think: [{ t: 'براجع إيه اللي بيتحفظ', logs: ['الاسم والشات والنقط: على الموبايل', 'المحاضرات: على الموبايل'] }, { t: 'بشوف إيه اللي بيطلع برا', logs: ['ابعت لمحمد: بإيدك', 'الكتابة الحية: خدمة المتصفح'] }] }) },
	{ re: /(اشتراك|بكام|سعر|vip|ادفع)/, r: () => ({
		who: 'sanad', text: 'الاشتراك زي مذاكِر بالظبط: <b>99 جنيه</b> للترم، و<b>VIP بـ 200</b> 💎\nونظام الكود نازل في التحديث الجاي. ولحد ما ينزل، المراجعات النهائية اللي هنا كلها مفتوحة.' }) },

	/* --- المسار --- */
	{ re: /(الفرق|فرق).*(انتظام|انتساب)/, r: () => ({
		who: 'sanad', text: SUBJECTS.filter((s) => KNOW.FORM[s.id]).map((s) => `${s.emoji} <b>${s.short}:</b> ${KNOW.FORM[s.id].reg === KNOW.FORM[s.id].ext ? 'زي بعض' : 'مختلف'}`).join('\n') + '\n\nاسألني عن شكل امتحان أي مادة وأنا أفصّلك.',
		think: [{ t: 'بفهم سؤالك', logs: ['الفرق بين الانتظام والانتساب'] }, { t: 'براجع شكل امتحان كل مادة للمسارين', logs: SUBJECTS.map((s) => s.short) }], follow: SUBJECTS.slice(0, 3).map((s) => `شكل امتحان ${s.short} إيه؟`) }) },
	{ re: /(غير مساري|اغير مساري|مساري|انتظام ولا انتساب|انتساب ولا انتظام)/, r: (c) => ({
		who: 'sanad', text: c.track ? `إنت مسجّل <b>${TRN[c.track]}</b> دلوقتي. عايز تغيّر؟` : 'إنت انتظام ولا انتساب؟ اختار وأنا هظبطلك كل الإجابات على مسارك 👇',
		actions: [{ to: 'track:reg', label: 'أنا انتظام' }, { to: 'track:ext', label: 'أنا انتساب' }] }) },

	/* --- المحاسبة --- */
	{ re: /(فرق|الفرق).*(انضمام|انفصال)/, r: () => ({
		who: 'sanad', text: '<b>الانضمام:</b> شريك جديد بيدخل، فبتعمل <b>إعادة تقدير</b> قبل ما يدخل، والشهرة بتظهر لو دفع <b>أكتر من نصيبه</b>، وبتسجل <b>حصته في رأس المال</b>.\n\n<b>الانفصال:</b> شريك بيخرج، فبتعمل إعادة تقدير وبتحسب <b>حقوقه كلها</b> (رأس مال + جاري + نصيبه في الاحتياطي والأرباح وإعادة التقدير)، وبعدين بتسدده.\n\n💡 الاتنين فيهم إعادة تقدير، بس الانضمام <b>بيزوّد</b> رأس المال والانفصال <b>بيقلّه</b>.',
		think: [{ t: 'بفهم سؤالك', logs: ['الفرق بين الانضمام والانفصال'] }, { t: 'براجع الدرسين', logs: ['خطوات كل واحد', 'إعادة التقدير والشهرة'] }, { t: 'بطلّع الفرق في نقط', logs: [] }],
		actions: [studyBtn(SUBJECTS[0])], follow: ['إزاي أحل اختيارات على تمرين كبير؟', 'امتحنّي المحاسبة'] }) },
	{ re: /(ازاي|طريقه).*(احل|حل).*(تمرين|اختيارات|mcq)|تمرين كبير/, r: () => ({
		who: 'sanad', text: 'الدكتور بيعمل <b>تمرين كبير</b> والأسئلة كلها على تفاصيله، فالسر:\n1) <b>حل التمرين كله الأول</b> في المسودة (القيود وحسابات الجاري والمركز المالي).\n2) كل رقم في الحل ممكن يبقى سؤال، فاكتبه واضح.\n3) ارجع للاختيارات وطابق، ومتحلش سؤال سؤال من الأول.',
		think: [{ t: 'براجع طريقة الدكتور', logs: ['كل رقم في الحل ممكن يبقى سؤال'] }, { t: 'برتّب الخطوات', logs: [] }], actions: [studyBtn(SUBJECTS[0])] }) },

	/* --- شكل الامتحان / الملغي / أهم حاجة / خطة (لكل مادة) --- */
	{ re: /(شكل|نظام|طريقه|هيجي ازاي|هيبقي ازاي).*(امتحان)|امتحان.*(شكل|نظام|اختيارات|مقالي|صح وغلط|صح وخطا)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now) ?? SUBJECTS[0];
		return { who: 'sanad', text: `<b>شكل امتحان ${s.short}${c.track ? ' (' + TRN[c.track] + ')' : ''}</b> 👇\n${byTrack(KNOW.FORM[s.id], c.track ?? '')}`,
			think: [{ t: 'بفهم سؤالك', logs: [`عايز شكل امتحان ${s.short}`] }, trackStep(c.track ?? ''), { t: 'براجع كلام الدكتور والجروبات', logs: ['عدد الأسئلة ونوعها', 'توزيع الدرجات'] }],
			actions: askTrack(c.track ?? '') ?? [studyBtn(s)], follow: relate(s, 'شكل') };
	} },
	{ re: /(ملغي|ملغيه|اتلغي|اتشال|المقرر|مقرر ايه|المنهج|فصول ايه)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now) ?? SUBJECTS[0];
		return { who: 'sanad', text: `<b>المقرر والملغي في ${s.short}</b> ✂️\n${byTrack(KNOW.CUT[s.id], c.track ?? '')}`,
			think: [{ t: 'بفهم سؤالك', logs: [`المقرر والملغي في ${s.short}`] }, trackStep(c.track ?? ''), { t: 'بدوّر في الأخبار وكلام الدكتور', logs: ['الملغي الرسمي', 'اللي لسه مقرر'] }],
			actions: askTrack(c.track ?? '') ?? [studyBtn(s)], follow: relate(s, 'ملغي') };
	} },
	{ re: /(^| )اهم( |$)|هيجي ايه|المتوقع|اركز علي ايه|اركز في ايه/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now) ?? SUBJECTS[0];
		return { who: 'sanad', text: `<b>أهم حاجة في ${s.short}</b> ⭐\n${byTrack(KNOW.IMP[s.id], c.track ?? '')}`,
			think: [{ t: 'بفهم سؤالك', logs: [`أهم حاجة في ${s.short}`] }, trackStep(c.track ?? ''), { t: 'بقارن شكل الامتحان بالمراجعة', logs: ['اللي عليه درجات كتير', 'اللي بيتكرر'] }, { t: 'برتّبهم بالأولوية', logs: [] }],
			actions: askTrack(c.track ?? '') ?? [studyBtn(s)], follow: relate(s, 'اهم') };
	} },
	{ re: /(فاضل|باقي|ناقص) (يوم|يومين|تلات ايام|3 ايام|اسبوع)|مذاكرتش|ملحقتش/, r: (c) => {
		const s = nextExam(c.now);
		if (!s) return { who: 'sanad', text: 'الامتحانات خلصت 🎉' };
		const d = daysLeft(s.exam, c.now);
		return { who: 'sanad', text: `ولا يهمك${nm(c)}، لسه في وقت 🤍 ${s.short} ${whenText(d)}، وده اللي هنعمله:\n1) ${PLAN[s.id](c.track ?? '')}\n2) افتح <b>المراجعة النهائية</b> وامشي عليها بالترتيب.\n3) آخر يوم: <b>الامتحان المتوقع</b> وغلطك بس.\n\nووَنَس هتعدّ معاك 🔥`,
			think: [{ t: 'بشوف أقرب امتحان', logs: [`${s.short}: ${dateText(s.exam)}`] }, trackStep(c.track ?? ''), { t: 'بقسّم الوقت', logs: ['الأهم الأول', 'المراجعة', 'الامتحان المتوقع'] }],
			reaction: { who: 'wanas', emoji: '🫂' }, actions: [studyBtn(s)], follow: [`إيه أهم حاجة في ${s.short}؟`, 'حمّسيني'] };
	} },
	{ re: /(خطه|خطتي|ارتب|رتبلي)/, r: (c, t) => {
		const s = subjectIn(t);
		if (!s) return RULES_FIRST(c);
		return { who: 'sanad', text: `<b>خطتك في ${s.short}${c.track ? ' (' + TRN[c.track] + ')' : ''}</b> 🧭\n${PLAN[s.id](c.track ?? '')}\n\nوفي الآخر: المراجعة النهائية ← الامتحان المتوقع ← غلطك بس.`,
			think: [{ t: 'بفهم سؤالك', logs: [`خطة ${s.short}`] }, trackStep(c.track ?? ''), { t: 'برتّب حسب الدرجات', logs: [] }], actions: [studyBtn(s)], follow: relate(s, 'خطه') };
	} },
	{ re: /(اذاكر ايه|ابدا بايه|ابدا منين|اذاكر ازاي|اذاكر منين|اول حاجه)/, r: (c) => RULES_FIRST(c) },

	/* --- المواعيد --- */
	{ re: /(امتي|امتحاني|فاضل كام|جدول|ميعاد|معاد)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now);
		if (!s) return { who: 'sanad', text: 'الامتحانات خلصت خلاص 🎉 ألف مبروك!', reaction: { who: 'wanas', emoji: '🎉' } };
		const d = daysLeft(s.exam, c.now);
		const all = SUBJECTS.filter((x) => daysLeft(x.exam, c.now) >= 0).map((x) => `${x.emoji} ${x.short}: <b>${dateText(x.exam)}</b>`).join('\n');
		return { who: 'sanad', text: `امتحان ${s.short} <b>${whenText(d)}</b> (${dateText(s.exam)})، من 10 لـ 12 الضهر ⏰\n\nالجدول كله:\n${all}`,
			think: [{ t: 'بفتح جدول الفاينل الرسمي', logs: ['الفرقة التانية', 'انتظام وانتساب نفس الجدول'] }, { t: 'بحسب الأيام', logs: [`${s.short}: ${whenText(d)}`] }],
			reaction: { who: 'sanad', emoji: '🗓️' }, actions: [studyBtn(s)], follow: [`شكل امتحان ${s.short} إيه؟`, `إيه أهم حاجة في ${s.short}؟`] };
	} },

	/* --- الأخبار والمحاضرات --- */
	{ re: /(اخبار|خبر|ايه الجديد|الجروب قال)/, r: () => ({
		who: 'sanad', text: 'آخر الأخبار في صفحة <b>المذاكرة</b> تحت 📣 فيها شكل امتحانات كل المواد والجدول الرسمي.', actions: [{ to: 'study', label: '📣 افتح الأخبار' }],
		think: [{ t: 'بدوّر في الأخبار', logs: ['أخبار الدفعة', 'شكل الامتحانات'] }] }) },
	{ re: /(ابعت|ابعتها|ابعته).*(محمد)|ازاي ابعت/, r: () => ({
		who: 'sanad', text: 'سهلة 👇\n1) دوس 🎙️ واختار المادة.\n2) لما المحاضرة تخلص دوس ⏹️.\n3) اختار <b>«ابعت لمحمد»</b>، وهتتبعت على واتساب كملف ومعاها كود المحاضرة.\nولو اخترت <b>«ابعت واستنى»</b> هبعتلك إشعار أول ما الملخص والامتحان ينزلوا 🔔', actions: [{ to: 'record', label: '🎙️ ابدأ التسجيل' }] }) },
	{ re: /(جهزت|جاهزه|الملخص نزل)/, r: (c) => ({
		who: 'sanad', text: c.lectures ? 'بشوف كل ما تفتح دُفعة 👀 ولو أي محاضرة جهزت هتلاقيها في <b>محاضراتي</b> عليها ✨' : 'لسه مسجلتش محاضرات. سجّل واحدة وابعتها لمحمد وأنا أتابعهالك 🎙️',
		actions: [{ to: 'lectures', label: '📁 محاضراتي' }] }) },
	{ re: /(سجل|تسجيل|محاضره|المحاضره|الدكتور)/, r: () => ({ who: 'sanad', text: 'حط الموبايل قريب من الدكتور ودوس الزرار ده 🎙️ هكتب كل كلمة وهي بتتقال، وبعدها تبعتها لمحمد بدوسة.', reaction: { who: 'sanad', emoji: '🎙️' }, actions: [{ to: 'record', label: '🎙️ ابدأ التسجيل' }] }) },

	/* --- وَنَس --- */
	{ re: /(شكرا|متشكر|تسلم|ميرسي|thank|ربنا يخليك)/, r: (c) => ({ who: 'wanas', text: `العفو${nm(c)} 🤍 إحنا هنا عشانك!`, reaction: { who: 'wanas', emoji: '🫶' } }) },
	{ re: /(ههه|😂|🤣|lol|هاها)/, r: () => ({ who: 'wanas', text: 'هههههه 😂 ماشي يا عم الكوميدي… يلا نذاكر بقى 😌', reaction: { who: 'wanas', emoji: '😂' } }) },
	{ re: /(تعبان|زهقت|زهقان|مش قادر|خايف|قلقان|مضغوط|متوتر|مخنوق)/, r: (c) => ({ who: 'wanas', text: `تعالى هنا${nm(c)} 🫂 خد نفس عميق… كلنا بنتعب.\nذاكر <b>10 دقايق بس</b> دلوقتي، وأنا هفرح بيك أول ما تخلص ✨`, reaction: { who: 'wanas', emoji: '🫂' }, actions: [{ to: 'study', label: '📚 يلا 10 دقايق' }], follow: ['حمّسيني', 'فاضل 3 أيام ومذاكرتش'] }) },
	{ re: /(حمسني|حمسيني|شجعني|شجعيني|محتاج دفعه|عايز طاقه)/, r: (c, t) => ({ who: 'wanas', text: pick(CHEER, t.length + (c.xp ?? 0)), reaction: { who: 'wanas', emoji: '🔥' }, follow: ['امتحنّي', 'أنا عامل إيه؟'] }) },
	{ re: /(ليله الامتحان|قبل الامتحان|يوم الامتحان)/, r: () => ({ who: 'wanas', text: 'ليلة الامتحان 🌙\n• راجع <b>الملخص والمصايد</b> بس، مفيش حاجة جديدة.\n• نام بدري، المخ بيثبّت وإنت نايم.\n• افطر كويس، وخد قلمين وآلة حاسبة.\n• اقرا السؤال للآخر قبل ما تحل.\nوأنا واثقة فيك 🤍', reaction: { who: 'wanas', emoji: '🌙' } }) },
	{ re: /(خلصت|ذاكرت|حليت|قفلت)/, r: () => ({ who: 'wanas', text: 'عاااش!! 🔥 علّم ✓ عليها في المذاكرة عشان تاخد XP.', reaction: { who: 'wanas', emoji: '🔥' }, actions: [{ to: 'study', label: '✅ علّم عليها' }] }) },
	{ re: /(انا عامل ايه|مستوايا|مستوي|xp|نقط|ستريك|بادج)/, r: (c) => ({
		who: 'wanas', text: `إنت دلوقتي <b>«${c.level ?? 'مستجد'}»</b> ومعاك <b>${c.xp ?? 0} XP</b> ⭐${c.streak ? `\nوبقالك ${c.streak} ${c.streak > 2 ? 'أيام' : 'يوم'} بتذاكر ورا بعض 🔥 متقطعهاش!` : '\nذاكر حاجة النهارده وابدأ الستريك 🔥'}`,
		think: [{ t: 'بعدّ نقطك', logs: [`${c.xp ?? 0} XP`] }, { t: 'بشوف الستريك', logs: [c.streak ? `${c.streak} يوم` : 'لسه'] }],
		reaction: { who: 'wanas', emoji: '⭐' }, actions: [{ to: 'profile', label: '🏅 بادجاتي' }] }) },
	{ re: /(امتحني|اختبرني|اسئله|سؤال|امتحان تجريبي|امتحان متوقع|نموذج)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now);
		const quiz = s && s.items.find((i) => i.kind === 'quiz');
		const has = s && s.items.some((i) => i.kind === 'exam');
		return { who: 'wanas', text: quiz ? `يلا بينا 🎯 فيه <b>${quiz.title}</b>: 40 سؤال بتصحيح فوري، والمقالي إجابته بتظهر لما تدوس. حلّه وتعالى قولّي جبت كام!` : s ? (has ? `يلا بينا 🎯 فيه <b>امتحان ${s.short}</b> تفاعلي بشكل الامتحان بالظبط. حلّه وتعالى قولّي جبت كام!` : `${s.short} عليها مراجعة فيها الامتحان المتوقع 🎯 حلّه في ورقة وصحّح نفسك.`) : 'افتح المراجعات واختار أي امتحان 🎯',
			think: [{ t: 'بدوّر على امتحان حلو', logs: s ? [s.short] : [] }, { t: 'بجهّزلك', logs: [] }],
			reaction: { who: 'wanas', emoji: '🎯' }, actions: [{ to: 'study', label: '🎯 افتح الامتحان' }],
			then: quiz ? { who: 'sanad', text: 'ولو غلطت في أي سؤال، قولّي رقمه وأنا أشرحهولك خطوة خطوة 🧑‍🏫', follow: ['اشرحلي سؤال 15', 'اشرحلي سؤال 24', 'اشرحلي سؤال 35'] } : undefined };
	} },

	/* --- مراجعة مادة --- */
	{ re: /(مراجعه|ملخص|اذاكر|نذاكر|اراجع|محاسب|انتاج|قانون|تسويق|اقتصاد|احصا)/, r: (c, t) => {
		const s = subjectIn(t);
		if (s && !s.items.length) return { who: 'sanad', text: `مراجعة ${s.short} لسه بتتجهز 🛠️ أول ما تنزل هقولك.`, follow: relate(s, '') };
		return { who: 'sanad', text: s ? `مراجعة ${s.short} النهائية جاهزة 📚 فيها <b>${s.items.length} ${s.items.length > 2 ? 'حاجات' : 'حاجة'}</b>، امشي عليها بالترتيب وعلّم ✓ على اللي تخلصه.` : 'المراجعات النهائية لكل المواد جاهزة 📚 ابدأ بأقرب امتحان.',
			reaction: { who: 'sanad', emoji: '📚' }, actions: [studyBtn(s)], follow: s ? relate(s, '') : START.slice(0, 3) };
	} },
	{ re: /(السلام|سلام عليكم|اهلا|ازيك|هاي|hi|hello|صباح|مساء)/, r: (c) => ({ who: 'sanad', text: `أهلًا بيك${nm(c)} 🙌 عامل إيه؟ ناوي تذاكر إيه النهارده؟`, reaction: { who: 'sanad', emoji: '👋' }, follow: START.slice(0, 3) }) }
];

function RULES_FIRST(c: Ctx): Reply {
	const up = SUBJECTS.filter((s) => daysLeft(s.exam, c.now) >= 0);
	return { who: 'sanad', text: `رتّب كده${nm(c)} 👇\n1) ابدأ <b>بالأقرب:</b> ${up.slice(0, 2).map((s) => `${s.short} (${whenText(daysLeft(s.exam, c.now))})`).join(' ثم ')}.\n2) في كل مادة: <b>المراجعة النهائية</b> ← <b>الامتحان المتوقع</b> ← <b>غلطك بس</b>.\n3) الليلة الأخيرة: المصايد والقوانين بس.`,
		think: [{ t: 'بشوف الجدول', logs: up.slice(0, 3).map((s) => `${s.short}: ${dateText(s.exam)}`) }, { t: 'برتّب بالأقرب', logs: [] }],
		actions: [studyBtn(up[0])], follow: up[0] ? [`خطة ${up[0].short}`, `إيه أهم حاجة في ${up[0].short}؟`] : [] };
}

export function reply(text: string, ctx: Ctx | string = {}): Reply {
	const c: Ctx = typeof ctx === 'string' ? { name: ctx } : ctx;
	const t = norm(text);
	if (!/سؤال/.test(t)) { const g = grade(t); if (g) return g; }
	for (const rule of RULES) if (rule.re.test(t)) return duet(rule.r(c, t), t, c);
	return { who: 'sanad', text: 'مش متأكد فهمتك 😅 بس جرّب واحد من دول، أو افتح <b>القايمة</b> فيها كل الأسئلة اللي أعرفها 👇', follow: START.slice(0, 4), actions: [{ to: 'menu', label: '☰ القايمة' }] };
}

/* ---------- سند ووَنَس بيكمّلوا لبعض ---------- */
const WANAS_TAIL = [
	'وأنا هامتحنك فيها أول ما تخلص 🎯 قولّي «امتحنّي».',
	'شاطر إنك بتسأل 🤍 خلّص الحتة دي وتعالى خد XP ⭐',
	'سند قال اللي عنده 😌 وأنا عليّا الحماس… يلا 25 دقيقة وأنا معاك 🔥',
	'حلو كده! علّم ✓ على اللي تخلصه وأنا أعدّلك النقط 🌟'
];
const WORRY = /(تعبان|زهقت|زهقان|مش قادر|خايف|قلقان|مضغوط|متوتر|مخنوق|فاضل|مذاكرتش)/;
function duet(r: Reply, t: string, c: Ctx): Reply {
	if (r.then) return r;
	if (r.who === 'sanad' && r.think?.length)
		return { ...r, then: { who: 'wanas', text: pick(WANAS_TAIL, t.length + (c.xp ?? 0)), follow: [...(r.follow ?? []).slice(0, 2), 'امتحنّي'] } };
	if (r.who === 'wanas' && WORRY.test(t))
		return { ...r, then: { who: 'sanad', text: 'وأنا هسهّلها عليك 🧑‍🏫 قولّي المادة اللي قلقان منها، وأطلعلك <b>أهم حاجة فيها</b> بس.', follow: SUBJECTS.slice(0, 3).map((s) => `إيه أهم حاجة في ${s.short}؟`) } };
	return r;
}

/** مدة «بيكتب…» على قد طول الرد */
export const typingMs = (text: string) => Math.min(2200, 500 + text.length * 14);

/** بيحوّل <b>…</b> لقطع عريضة، ويشيل أي وسم تاني: مفيش innerHTML */
export function parts(s: string): { t: string; b: boolean }[] {
	const out: { t: string; b: boolean }[] = [];
	const clean = (x: string) => x.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
	String(s).split(/(<b>[\s\S]*?<\/b>)/g).forEach((p) => { if (p) out.push({ t: clean(p), b: p.startsWith('<b>') }); });
	return out;
}
/** النص من غير وسوم */
export const plain = (s: string) => parts(s).map((p) => p.t).join('');
