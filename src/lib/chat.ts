/* عقل سَنَد ووَنَس: قواعد مكتوبة (زي مذاكِر)، بس الرد بيطلع بشكل ذكاء اصطناعي: بيفكر بخطوات، وبيكتب كلمة كلمة.
   سَنَد: الشارح والمنظّم. هادي وواثق، بيرتب الكلام نقط، ومعاه الامتحانات والمقرر والخطة والمحاضرات والأخبار.
   وَنَس: المشجعة والممتحِنة. خفيفة وكلامها قصير وبحماس، ومعاها الامتحانات التجريبية والنقط والستريك والفضفضة.
   مين بيرد إمتى:
   • سَنَد لوحده: الشرح، شكل الامتحان والمواعيد والمقرر والملغي، الخطة، المحاضرات، وتصحيح الإجابة الغلط خطوة خطوة.
   • وَنَس لوحدها: «امتحنّي»، النقط والمستوى والستريك، الحماس، والكلام العادي الخفيف.
   • الاتنين: الترحيب؛ شرح طويل من سَنَد ← وَنَس تشجّع وتقولك تمتحنك؛ لما تقلق/تزهق ← وَنَس تطمّنك وسَنَد يدّيك خطوة؛
     إجابة صح ← سَنَد يأكدها ووَنَس تفرح؛ طلب امتحان ← وَنَس تفتحه وسَنَد يقولك إنه هيشرح أي غلطة. */
import type { StickerId } from './px/stickers.ts';
import { SUBJECTS, nextExam, daysLeft, whenText, dateText, forTrack, type Subject } from './finals.ts';
import { KNOW } from './know.ts';
import { PROD_T, EXAMS } from './exams/acc-a.ts';
import { ask, grade, examFor, nudge, recite, tutorPark, tutorWaiting } from './tutor.ts';
import { topicIn } from './prod.ts';
import { ESSAYS } from './essay.ts';
import { LAW10, ESSAY_IDS, essayAsked, essayText, pointed } from './law.ts';
import { lawTopic, type LawQ } from './lawqa.ts';
import { asked26, text26, LAW26 } from './law26.ts';
import { examToday, examDayTasks, planText, hoursLeft, LAWS } from './plan.ts';
import { norm } from './norm.ts';
export { norm };

export type Who = 'sanad' | 'wanas';
export type Track = 'reg' | 'ext' | '';
export type Action = 'study' | 'record' | 'lectures' | 'profile' | 'menu' | 'track:reg' | 'track:ext' | 'wa:plan' | 'wa:essay' | `item:${string}`;
export type Step = { t: string; logs: string[] };
export type Reply = {
	who: Who;
	/** ستيكر بيتبعت مع الكلام */
	sticker?: StickerId;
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
	/** الرد ده عام: لو المنهج فيه إجابة أدق، هي اللي تتقال */
	weak?: boolean;
};
export type Ctx = { name?: string; xp?: number; level?: string; streak?: number; track?: Track; now?: Date; lectures?: number };

/** سطور «بيفكر» اللي بتتغير وهو شغال، عربي وإنجليزي، لكل شخصية بأسلوبها */
export const THINK_LINES: Record<Who, string[]> = {
	sanad: ['بيفكر…', 'Thinking…', 'بيدوّر في المراجعات…', 'Looking something up…', 'بيراجع الأرقام…', 'Checking the model answer…', 'بيرتّب الشرح خطوة خطوة…', 'Almost there…'],
	wanas: ['بتفكر…', 'Thinking…', 'بتختار سؤال حلو…', 'Looking for your streak…', 'بتجهّز الحماس…', 'Getting ready…', 'بتعدّ النقط…', 'One sec…']
};
/** كلمات «بيفكر» اللي بتلف، لكل شخصية بأسلوبها */
export const THINK_WORDS: Record<Who, string[]> = {
	sanad: ['بيفكر', 'بيراجع', 'بيقارن', 'بيرتّب', 'بيتأكد', 'بيدوّر'],
	wanas: ['بتفكر', 'بتدوّر', 'بتختار', 'بتجهّز', 'بتتحمس']
};

const TRN = { reg: 'انتظام', ext: 'انتساب' } as const;
const nm = (c: Ctx) => (c.name ? ' يا ' + c.name : '');

export function welcome(name: string, now?: Date): Reply[] {
	const n = name ? ` يا ${name}` : '';
	const ex = nextExam(now), day = examToday(now);
	/* يوم الامتحان: كلام قليل وعلى مادة النهارده بس */
	if (day) {
		if (hoursLeft(day, now) <= 0) return [{ who: 'wanas', text: `الامتحان شغال دلوقتي${n} 🤍 اقفل الموبايل وركّز في ورقتك.`, follow: [] }];
		return [
			{ who: 'sanad', text: `أهلًا${n} 👋 النهارده <b>${day.short}</b> وبس. ${day.id === 'prod' ? 'المقالي بإجابته، وبنك السؤال التاني، والامتحان المتوقع كلهم هنا.' : 'المراجعة وأهم الأسئلة هنا.'} اسألني في أي حتة مش واضحة.` },
			{ who: 'wanas', text: 'وأنا معاك لحد باب اللجنة 🤍 نبدأ بإيه؟', follow: start(now) }
		];
	}
	return [
		{ who: 'sanad', text: `أهلًا${n} 👋 أنا <b>سَنَد</b>، الشارح والمنظّم. أقولك شكل كل امتحان والمقرر والملغي، وأرتبلك مذاكرتك، وأكتبلك محاضراتك وإنت قاعد فيها 🎙️` },
		{ who: 'wanas', text: 'وأنا <b>وَنَس</b> ✨ همتحنك وأحمّسك، وأفرح بكل XP تاخده. ولو زهقت قولّي 🤍' + (ex ? `\nوعلى فكرة… ${ex.short} ${whenText(daysLeft(ex.exam, now))}! يلا بينا 🔥` : ''), follow: start(now) }
	];
}

/** الاقتراحات اللي بتظهر أول ما تفتح */
export function start(now = new Date()): string[] {
	const ex = nextExam(now);
	if (!ex) return ['أنا عامل إيه؟', 'سجّل محاضرة', 'مين سَنَد ومين وَنَس؟'];
	if (hoursLeft(ex, now) <= 0) return []; /* هو في اللجنة دلوقتي */
	/* يوم امتحان الإنتاج: اقتراحات اليوم ده وبس */
	if (ex.id === 'prod') return ['المقالي بالإجابة', 'صح وخطأ س2', 'امتحنّي', 'سمّعلي المقالي', 'قوانين الإنتاج', 'الدكتور هيجيب إيه؟'];
	if (ex.id === 'law') return [`خطة ${ex.short}`, 'أسئلة القانون العشرة', `شكل امتحان ${ex.short} إيه؟`, 'امتحنّي', 'أرقام القانون'];
	return [`خطة ${ex.short}`, `شكل امتحان ${ex.short} إيه؟`, `إيه أهم حاجة في ${ex.short}؟`, 'امتحنّي'];
}

/* ---------- القايمة: أسئلة جاهزة متقسمة ---------- */
export type MenuGroup = { t: string; e: string; who: Who; q: string[] };
export function menu(now = new Date()): MenuGroup[] {
	const today = examToday(now), next = nextExam(now);
	/* يوم الامتحان مفيش غير مادته، وفي الأيام العادية المواد اللي لسه جاية بس */
	const s = today ? [today] : SUBJECTS.filter((x) => daysLeft(x.exam, now) >= 0 && (!next || x.exam >= next.exam));
	const prod: MenuGroup[] = next?.id === 'prod' ? [
		{ t: 'امتحان الإنتاج', e: '🏭', who: 'sanad', q: ['المقالي بالإجابة', 'سمّعلي المقالي', 'صح وخطأ س2', 'قوانين الإنتاج', 'الدكتور هيجيب إيه؟'] },
		{ t: 'اشرحلي موضوع', e: '🧑‍🏫', who: 'sanad', q: ['اشرحلي نظرية القرارات', 'اشرحلي اختيار الموقع', 'اشرحلي التخصيص', 'اشرحلي النقل والتوزيع', 'اشرحلي شبكات الأعمال', 'اشرحلي الإنتاجية', 'يعني إيه JIT؟', 'اشرحلي ستة سيجما', 'اشرحلي الجودة الشاملة', 'اشرحلي سلاسل الإمداد'] }
	] : [];
	const law: MenuGroup[] = next?.id === 'law' ? [{ t: 'القانون', e: '⚖️', who: 'sanad', q: ['أسئلة القانون العشرة', 'امتحان القانون 2026', 'أرقام القانون', 'اشرحلي أركان عقد الشركة في القانون', 'اشرحلي شروط اكتساب صفة التاجر في القانون'] }] : [];
	const quiz = next?.items.some((i) => i.kind === 'quiz');
	return [
		...prod, ...law,
		{ t: 'مواعيد الامتحانات', e: '🗓️', who: 'sanad', q: ['امتحاني امتى؟', 'الجدول كله', 'فاضل كام يوم؟'] },
		{ t: 'شكل الامتحان', e: '📝', who: 'sanad', q: s.map((x) => `شكل امتحان ${x.short} إيه؟`) },
		{ t: 'المقرر والملغي', e: '✂️', who: 'sanad', q: s.map((x) => `الملغي في ${x.short} إيه؟`) },
		{ t: 'أهم حاجة', e: '⭐', who: 'sanad', q: s.map((x) => `إيه أهم حاجة في ${x.short}؟`) },
		{ t: 'خطة المذاكرة', e: '🧭', who: 'sanad', q: ['أذاكر إيه الأول؟', 'فاضل 3 أيام ومذاكرتش', ...s.map((x) => `خطة ${x.short}`)] },
		...(quiz ? [{ t: 'ذاكر مع سَنَد سؤال سؤال', e: '🎙️', who: 'sanad' as Who, q: ['اشرحلي سؤال 1', 'اشرحلي سؤال 7', 'اشرحلي سؤال 17', 'اشرحلي حل سؤال 15'] }] : []),
		...(next?.id === 'acc' ? [{ t: 'المحاسبة', e: '🧾', who: 'sanad' as Who, q: ['الفرق بين الانضمام والانفصال', 'إزاي أحل اختيارات على تمرين كبير؟'] }] : []),
		{ t: 'مع وَنَس', e: '🎯', who: 'wanas', q: ['امتحنّي', 'أنا عامل إيه؟', 'حمّسيني', 'زهقت', 'نصيحة ليلة الامتحان'] },
		{ t: 'المحاضرات', e: '🎙️', who: 'sanad', q: ['سجّل محاضرة', 'إزاي أبعت المحاضرة لمحمد؟', 'محاضرتي جهزت؟'] },
		{ t: 'الدفعة والأخبار', e: '📣', who: 'sanad', q: ['آخر الأخبار', 'الفرق بين الانتظام والانتساب', 'غيّر مساري'] },
		{ t: 'عن دُفعة', e: '💬', who: 'sanad', q: ['مين سَنَد ومين وَنَس؟', 'بياناتي بتتحفظ فين؟', 'الاشتراك بكام؟'] }
	];
}

/* ---------- أدوات ---------- */
const SUBJ_RE: Record<string, RegExp> = { acc: /محاسب/, prod: /(انتاج|عمليات(?! (ال)?(بنوك|بنك)))/, law: /(قانون|تجاري|(محكمه|محاكم) (ال)?اقتصادي)/, mkt: /(تسويق|ماركت)/, stat: /احصا/, eco: /(اقتصاد|ايكو|ماكرو)/ };
const subjectIn = (t: string) => SUBJECTS.find((s) => SUBJ_RE[s.id].test(t));
/** المادة اللي في الكلام، ولو مفيش: اللي عليها الدور */
const target = (c: Ctx, t: string) => subjectIn(t) ?? nextExam(c.now);
/** موضوع من الإنتاج، بس لو الطلب شرح مش (شكل الامتحان / خطة / موعد…) */
const topic = (c: Ctx, t: string) => {
	if (/(شكل|ملغي|خطه|امتحني|امتي|(^| )اهم|سجل|اخبار|مراجعه|ملخص|انضمام)/.test(t)) return undefined;
	const s = subjectIn(t);
	if (s && s.id !== 'prod' && !(s.id === 'law' && !/(القانون|تجاري)/.test(t))) return undefined;
	return topicIn(t, target(c, t)?.id === 'prod' || (s?.id === 'law' && nextExam(c.now)?.id === 'prod'));
};
/** «سؤال 3 قانون»: المادة دي أسئلتها مش مترقمة كامتحان سؤال سؤال، فمابنردش بسؤال من مادة تانية */
function noSet(s: Subject | undefined, n: number, c: Ctx): Reply {
	if (s?.id === 'law' && LAW10[n - 1]) return essay(n - 1, c);
	if (!s) return { who: 'sanad', text: 'الامتحانات خلصت 🎉' };
	const i = s.items.find((y) => y.kind === 'exam') ?? s.items[0];
	return { who: 'sanad', text: i ? `أسئلة ${s.short} موجودة جوه <b>${i.title}</b>. افتحه، ولو وقفت في حاجة اكتبلي الموضوع نفسه وأنا أشرحه.` : `لسه مفيش أسئلة ${s.short} عندي 🛠️ بس اسألني عن شكل الامتحان والمقرر.`, actions: i ? [{ to: `item:${i.id}`, label: `🎯 افتح ${i.title}` }] : [], follow: relate(s, '') };
}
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
type Rule = { re: RegExp; ok?: (c: Ctx, t: string) => boolean; r: (c: Ctx, t: string) => Reply };
const RULES: Rule[] = [
	/* نص سؤال من المقالي العشرة زي ما بييجي في الامتحان */
	{ re: /تحدث|اكتب|ناقش|اشرح/, ok: (_, t) => essayAsked(t) >= 0, r: (c, t) => essay(essayAsked(t), c) },
	/* نص سؤال من امتحان القانون 2026، أو الامتحان نفسه */
	{ re: /./, ok: (_, t) => !!asked26(t), r: (c, t) => { const q = asked26(t)!; return q.essay !== undefined ? essay(q.essay, c) : { who: 'sanad', text: text26(q), think: [{ t: 'بفتح امتحان القانون 2026', logs: ['الإجابة النموذجية'] }], actions: [{ to: 'item:law-2026', label: '📄 افتح امتحان 2026' }], follow: ['امتحان القانون 2026', 'أسئلة القانون العشرة'] }; } },
	{ re: /(امتحان|ورقه|اسئله).*(2026(?! ?\/ ?2027)|السنه اللي فاتت|العام الماضي)/, ok: (c, t) => target(c, t)?.id === 'law', r: (c) => {
		const w = LAW26.find((x) => x.track === (c.track || 'reg'))!; let i = 0;
		return { who: 'sanad', text: `<b>امتحان القانون 2026 · ${w.t}</b> 📄\n${w.parts.map((s) => `\n<b>${s.t}</b>\n${s.qs.map((q) => `${++i}) ${q.full}`).join('\n')}`).join('\n')}\n\nالحل النموذجي لكل سؤال جوه. وخد بالك: <b>شكل السنة دي مختلف</b>.`,
			think: [{ t: 'بفتح امتحان القانون 2026', logs: [w.t, w.meta] }], actions: [{ to: 'item:law-2026', label: '📄 افتح الامتحان بالحل' }, { to: 'item:law-can', label: '⚖️ يجوز ولا لا يجوز؟' }], follow: ['شكل امتحان القانون إيه؟', 'أسئلة القانون العشرة'] };
	} },
	/* مواقف «هل يجوز»: قبل قواعد المواد، عشان «المحاسب» مايتقريش مادة المحاسبة */
	{ re: /./, ok: (_, t) => /^(can-|cap-)/.test(lawTopic(t)?.id ?? ''), r: (c, t) => lawReply(lawTopic(t)!, c) },
	{ re: /(اشرح|شرح|سؤال|رقم)\s*(لي\s*)?(سؤال\s*)?(رقم\s*)?\d{1,3}\b/, r: (c, t) => {
		const n = Number(t.match(/\d{1,3}/)?.[0]);
		const ex = examFor(t, c.now);
		if (!ex) return noSet(subjectIn(t) ?? nextExam(c.now), n, c);
		const q = ex.parts.flatMap((p) => p.qs).find((x) => x.n === n);
		if (!q) return { who: 'sanad', text: `${ex.title} فيه ${ex.parts.flatMap((p) => p.qs).length} سؤال بس 😅`, follow: ['اشرحلي سؤال 15', 'اشرحلي سؤال 35'] };
		/* «اشرحلي سؤال 10» ← سَنَد يقرا السؤال ويخليك تحسب الأول. «اشرحلي حل سؤال 10» ← الحل على طول */
		if (!/(^|\s)(حل|الحل|اجابه|الاجابه)(\s|$)/.test(t)) return ask(n);
		const part = ex.parts.find((p) => p.qs.includes(q))!;
		const ans = q.o ? `(${'أبجد'[q.a]}) ${q.o[q.a]}` : (ex.tf ?? ['(أ) صح', '(هـ) خطأ'])[q.a];
		return { who: 'sanad', text: `<b>سؤال ${n}</b> من ${part.title.split(' (')[0]}:\n${q.q}\n\nالإجابة: <b>${ans}</b>\nليه؟ ${q.why}`,
			think: [{ t: `بفتح ${ex.title}`, logs: [`سؤال ${n}`] }, { t: 'بحل خطوة خطوة', logs: [] }],
			then: { who: 'wanas', text: pick(['فهمتها؟ 😌 يلا كمّل الامتحان التفاعلي وأنا بعدّلك ✅', 'برافو إنك بتسأل في غلطك 🤍 ده اللي بيفرق!'], n), actions: [{ to: 'study', label: '✅ كمّل الامتحان' }], follow: [`اشرحلي سؤال ${n < ex.parts.flatMap((p) => p.qs).length ? n + 1 : 1}`, 'حمّسيني'] } };
	} },
	/* --- المقالي والتسميع والسؤال التاني والقوانين --- */
	{ re: /(سمعلي|سمعني|سمعيلي|اسمعلك|هسمع|نسمع)/, ok: (c, t) => !!ESSAYS[target(c, t)?.id ?? ''], r: (c, t) => recite(target(c, t)!.id) },
	{ re: /(مقالي|الاجابه النموذجيه|النموذجيه)/, ok: (c, t) => !/(شكل|نظام|ولا|اختيار|كام)/.test(t) && !!ESSAYS[target(c, t)?.id ?? ''], r: (c, t) => {
		const e = ESSAYS[target(c, t)!.id];
		return { who: 'sanad', text: `<b>${e.id === 'prod' ? 'السؤال الأول (مقالي)' : 'المقالي'}</b> ✍️\n${e.q}\n\n${e.secs.map((x) => `<b>${x.t}</b>\n${x.x.replace(/<\/?b>/g, '')}`).join('\n\n')}`,
			think: [{ t: 'بفتح الإجابة النموذجية', logs: [e.src] }, { t: 'بقسّمها أجزاء تتحفظ', logs: e.secs.map((x) => `${x.t}: ${x.hint}`) }],
			actions: [{ to: `item:${e.id}-essay`, label: '🧠 احفظها جزء جزء' }, { to: 'wa:essay', label: '💬 ابعتها على واتساب' }],
			then: { who: 'wanas', text: 'مش لازم تحفظها حرف حرف. افتكر عنوان كل جزء والباقي بييجي لوحده 😌 تحب تسمّعها؟', follow: e.id === 'prod' ? ['سمّعلي المقالي', 'صح وخطأ س2', 'قوانين الإنتاج'] : ['سمّعلي المقالي', 'امتحنّي', 'شكل الامتحان إيه؟'] } };
	} },
	{ re: /(صح (وخطا|وغلط|و خطا|و غلط|ولا غلط|ولا خطا|او خطا)|السؤال (التاني|الثاني)|(^| )س ?2( |$)|بنك النظري)/, ok: (c, t) => target(c, t)?.id === 'prod' && !/(شكل|نظام|اختيار)/.test(t), r: () => ({
		who: 'wanas', text: 'السؤال التاني 10 عبارات نظري بـ 10 درجات 🎯 ومعانا <b>45 عبارة</b> من بنكنا. ناخدهم هنا واحدة واحدة، أو افتحهم كلهم.',
		think: [{ t: 'بفتح بنك النظري', logs: PROD_T.parts.map((p) => `${p.title}: ${p.qs.length}`) }],
		actions: [{ to: 'item:prod-theory', label: '✅ افتح الـ45 عبارة' }], then: ask(1, PROD_T) }) },
	{ re: /(قوانين|كل القوانين)/, ok: (c, t) => target(c, t)?.id === 'prod', r: () => ({ who: 'sanad', text: LAWS, think: [{ t: 'بجمع قوانين الموضوعات الستة', logs: ['الموقع', 'القرارات', 'النقل', 'التخصيص', 'الإنتاجية', 'الشبكات'] }], follow: ['اشرحلي نظرية القرارات', 'اشرحلي اختيار الموقع', 'امتحنّي'] }) },
	{ re: /(الاسئله العشره|اسئله القانون|عشر اسئله)/, r: (c) => ({
		who: 'sanad', text: `<b>أسئلة القانون العشرة</b> ⚖️${c.track === 'ext' ? '\n(امتحان الانتساب 50 صح وغلط و50 اختيار، فدي عشان تفهم أهم الموضوعات)' : '\nالمقالي بييجي منها. احفظ العناوين واكتب تحتها بأسلوبك، ودوس على رقم السؤال أجيبلك إجابته كاملة.'}\n\n${LAW10.map((x, i) => `${i + 1}) <b>${x.t}</b>\n${x.k.join(' · ')}`).join('\n')}`,
		think: [{ t: 'بفتح ملخص القانون', logs: ['أسئلة المقالي العشرة', 'عناوين كل إجابة'] }], actions: [{ to: 'item:law-reg', label: '📖 افتح الملخص' }], follow: LAW10.map((_, i) => `سؤال ${i + 1} قانون`) }) },
	{ re: /(ارقام|فخاخ).*القانون|القانون.*(ارقام|فخاخ)/, r: () => ({
		who: 'sanad', text: '<b>أرقام القانون</b> 🔢\n• 505 مدني: تعريف الشركة (بالرقم والنص)\n• 17 لسنة 1999: قانون التجارة\n• 1000 جنيه: حد الإثبات المدني من غير كتابة\n• 3 شركاء: المساهمة\n• 50 شريك: ذات المسئولية المحدودة\n• 18 و21 سنة: الأهلية\n• 2008: المحاكم الاقتصادية\n• 5 و15 سنة: التقادم\n\n<b>الفخاخ</b> ⚠️\n• القانون المدني <b>آخر</b> مصادر القانون التجاري\n• العرف ملزم، والعادة لأ\n• النقل البحري والجوي منفرد، والبري احتراف\n• التوريد تجاري ولو من غير شراء\n• الكفالة مدنية، إلا كفالة الأوراق التجارية\n• المحاصة مالهاش شخصية معنوية',
		think: [{ t: 'بفتح ملخص القانون', logs: ['أرقام يجب حفظها', 'فخاخ مشهورة'] }], follow: ['أسئلة القانون العشرة', 'خطة القانون'] }) },
	/* --- سؤال في منهج القانون: قبل القواعد العامة، عشان «التضامن» مايتقريش «ضامن» --- */
	{ re: /./, ok: (c, t) => target(c, t)?.id === 'law' && !!lawTopic(t), r: (c, t) => { const q = lawTopic(t)!, i = ESSAY_IDS.indexOf(q.id); return i >= 0 && !pointed(t) ? essay(i, c) : lawReply(q, c); } },
	{ re: /(^|\s)(هنجح|هانجح|انجح|هسقط|اسقط|هرسب|هشيل|هعدي|اعدي|ضامن|اضمن)/, r: (c) => {
		const s = nextExam(c.now);
		if (s?.id !== 'prod') return { who: 'wanas', text: `${s ? `خطوة خطوة 🤍 ${s.short} ${whenText(daysLeft(s.exam, c.now))}، والخطة متقسمة على قد الأيام دي بالظبط.` : 'خلّصت كل اللي عليك 🤍'}`, reaction: { who: 'wanas', emoji: '🤍' }, follow: s ? [`خطة ${s.short}`, 'امتحنّي'] : [] };
		return { who: 'wanas', text: 'تعالى نبص على الورقة سوا 🤍\n• <b>المقالي 10:</b> سؤاله معاك وإجابته معاك.\n• <b>النظري 10:</b> معاك 45 عبارة بتعليلها.\n• <b>المسائل 60:</b> 5 من 6 موضوعات، وكل موضوع خطواته ثابتة.\nيعني شكل الورقة كله معروف ليك من دلوقتي.', reaction: { who: 'wanas', emoji: '🤍' },
			then: { who: 'sanad', text: 'نبدأ باللي بيثبت أسرع: المقالي.', follow: ['المقالي بالإجابة', 'صح وخطأ س2', 'قوانين الإنتاج'] } };
	} },
	{ re: /(واتساب|واتس|whatsapp)/, r: (c) => {
		const s = nextExam(c.now);
		return { who: 'sanad', text: s ? `أجهّزلك رسالة واتساب فيها خطة ${s.short}، وإنت تختار تبعتها لمين: لنفسك أو لصحابك 💬\nأنا مابدخلش على واتساب بتاعك ومابقراش منه حاجة.` : 'مفيش امتحانات جاية أبعتلك خطتها 🎉', actions: s ? [{ to: 'wa:plan', label: `💬 ابعت خطة ${s.short}` }, ...(ESSAYS[s.id] ? [{ to: 'wa:essay' as Action, label: '✍️ ابعت المقالي' }] : [])] : [] };
	} },
	/* --- شرح موضوع من الإنتاج --- */
	{ re: /./, ok: (c, t) => !!topic(c, t), r: (c, t) => {
		const x = topic(c, t)!, n = x.q[1];
		return { who: 'sanad', text: `<b>${x.t}</b>\n${x.x}`, think: [{ t: 'بفتح مراجعة الإنتاج', logs: [x.t] }, { t: 'بلخّص اللي بييجي منه', logs: [] }],
			then: { who: 'wanas', text: 'وصلت؟ جرّبها على عبارة من الامتحان 🎯', follow: [`سؤال ${n} إنتاج ${x.q[0] === 'b' ? 'متوقع' : 'بنك'}`, 'قوانين الإنتاج', 'المقالي بالإجابة'] } };
	} },
	/* --- مين إحنا --- */
	{ re: /(مين سند|مين ونس|مين انتم|انتو مين|انتم مين|عرفني بيكم|دور سند|دور ونس)/, r: (c) => ({
		who: 'sanad', text: `إحنا اتنين${nm(c)} 👇\n\n🧑‍🏫 <b>سَنَد (أنا):</b> الشارح والمنظّم. بشرح، وبقولك شكل الامتحان والمقرر والملغي، وبرتبلك خطة، وبكتبلك المحاضرة، وبصحّحلك غلطك خطوة خطوة.\n\n🧕 <b>وَنَس:</b> المشجعة والممتحِنة. بتمتحنك، وبتعدّ نقطك وستريكك، وبتطبطب عليك لما تتعب.\n\n<b>إمتى الاتنين؟</b> لما أشرح حاجة طويلة هي تشجعك، لما تقلق هي تطمّنك وأنا أديك خطوة، ولما تجاوب صح أنا أأكد وهي تفرح 🤍\n\n🎙️ ودوس المايك وكلّمنا بصوتك: قول «اشرحلي سؤال 10» وأنا أقرالك السؤال وأستنى إجابتك.`,
		reaction: { who: 'wanas', emoji: '👋' }, follow: ['امتحنّي', 'أذاكر إيه الأول؟', 'حمّسيني'] }) },
	{ re: /(بياناتي|خصوصيه|بتتحفظ فين|بتشوفوا|مين بيشوف)/, r: () => ({
		who: 'sanad', text: 'كل حاجة بتتحفظ <b>على موبايلك بس</b> 🔒: اسمك، والشات، والنقط، والمحاضرات.\nمفيش حاجة بتطلع غير في حالتين: لما تدوس <b>«ابعت لمحمد»</b>، ووإنت بتسجّل محاضرة أو بتكلمنا في المكالمة الصوتية، الكلام بيعدّي على خدمة الكتابة في الموبايل (Google أو Apple). دُفعة نفسها مش بتسجّل صوتك.',
		think: [{ t: 'براجع إيه اللي بيتحفظ', logs: ['الاسم والشات والنقط: على الموبايل', 'المحاضرات: على الموبايل'] }, { t: 'بشوف إيه اللي بيطلع برا', logs: ['ابعت لمحمد: بإيدك', 'الكتابة الحية: خدمة المتصفح'] }] }) },
	{ re: /(ethos|logos|pharos|ايثوس|لوجوس|فاروس|اسم النسخه)/, r: () => ({
		who: 'sanad', text: 'إنت معاك <b>Ethos 0.7</b>، ومعناها روح الدُفعة 🤍\nوالعيلة:\n• <b>Logos</b>: الكلمة والمنطق\n• <b>Ethos</b>: الروح والمبادئ\n• <b>Pharos</b>: منارة الإسكندرية', follow: ['مين سَنَد ومين وَنَس؟', 'امتحنّي'] }) },
	{ re: /(اشتراك|بكام|سعر|vip|ادفع)/, r: () => ({
		who: 'sanad', sticker: 'cash', text: 'الاشتراك زي مذاكِر بالظبط: <b>99 جنيه</b> للترم، و<b>VIP بـ 200</b> 💎\nونظام الكود نازل في التحديث الجاي. ولحد ما ينزل، المراجعات النهائية اللي هنا كلها مفتوحة.' }) },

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
	{ re: /متوقع/, ok: (c, t) => target(c, t)?.id === 'law', r: (c) => {
		const open = (e: 'reg' | 'ext') => ({ to: `item:law-expected-${e}` as Action, label: `🔮 افتح متوقع ${e === 'ext' ? 'الانتساب' : 'الانتظام'}` });
		return { who: 'sanad', text: `<b>الامتحان المتوقع للقانون 2027</b> 🔮\n${byTrack({ reg: '50 اختيار + 3 مقالي من العشرة، تختار 2.', ext: '50 صح وغلط + 50 اختيار، ومفيش مقالي.' }, c.track ?? '')}\n\nمواقف بأسلوب امتحان 2026، وكل سؤال احتماله عالي عليه علامة. ده <b>توقّع</b> مش ورقة مسرّبة.`,
			think: [{ t: 'براجع المقرر وامتحان 2026', logs: ['المواقف اللي جت', 'المقالي العشرة'] }], actions: c.track ? [open(c.track)] : [open('reg'), open('ext')], follow: ['امتحان القانون 2026', 'الملغي في القانون إيه؟'] };
	} },
	{ re: /(^| )اهم( |$)|ه(ي|ت)?جي(ب)? (ايه|اي)|هييجي ايه|هيسال في ايه|المتوقع|توقعاتك|اركز علي ايه|اركز في ايه/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now) ?? SUBJECTS[0];
		if (s.id === 'prod') return { who: 'sanad', text: '<b>الورقة 7 أسئلة إجباري، 80 درجة</b> 🏭\n\n<b>س1 مقالي (10):</b> مفهوم إدارة الإنتاج والعمليات + 3 اتجاهات حديثة. ده الدكتور قاله بنفسه.\n<b>س2 صح وخطأ نظري (10):</b> الفصل الأول، والمنتجات، والاتجاهات الحديثة.\n<b>س3 لـ س7 مسائل صح وخطأ (60):</b> 5 من الستة دول: القرارات · الموقع · التخصيص · النقل · الإنتاجية · الشبكات.\n\n❌ ملغي: البرمجة الخطية والرقابة على الجودة.',
			think: [{ t: 'براجع كلام الدكتور', logs: ['7 أسئلة كلها إجباري', 'المقالي متحدد'] }, { t: 'بقارن بامتحان 2023', logs: ['نفس أسلوب العبارات'] }, { t: 'برتّبهم بالدرجات', logs: ['60 مسائل', '10 مقالي', '10 نظري'] }],
			actions: [{ to: 'item:prod-expected', label: '🎯 افتح الامتحان المتوقع' }], follow: ['المقالي بالإجابة', 'صح وخطأ س2', 'قوانين الإنتاج'] };
		return { who: 'sanad', text: `<b>أهم حاجة في ${s.short}</b> ⭐\n${byTrack(KNOW.IMP[s.id], c.track ?? '')}`,
			think: [{ t: 'بفهم سؤالك', logs: [`أهم حاجة في ${s.short}`] }, trackStep(c.track ?? ''), { t: 'بقارن شكل الامتحان بالمراجعة', logs: ['اللي عليه درجات كتير', 'اللي بيتكرر'] }, { t: 'برتّبهم بالأولوية', logs: [] }],
			actions: askTrack(c.track ?? '') ?? [studyBtn(s)], follow: relate(s, 'اهم') };
	} },
	{ re: /(فاضل|باقي|ناقص) (يوم|يومين|تلات ايام|3 ايام|اسبوع)|مذاكرتش|ملحقتش/, r: (c) => {
		const s = nextExam(c.now);
		if (!s) return { who: 'sanad', text: 'الامتحانات خلصت 🎉' };
		const d = daysLeft(s.exam, c.now);
		if (d <= 0) return today(c, s);
		return { who: 'sanad', text: `ولا يهمك${nm(c)}، لسه في وقت 🤍 ${s.short} ${whenText(d)}، وده اللي هنعمله:\n1) ${PLAN[s.id](c.track ?? '')}\n2) افتح <b>المراجعة النهائية</b> وامشي عليها بالترتيب.\n3) آخر يوم: <b>الامتحان المتوقع</b> وغلطك بس.\n\nووَنَس هتعدّ معاك 🔥`,
			think: [{ t: 'بشوف أقرب امتحان', logs: [`${s.short}: ${dateText(s.exam)}`] }, trackStep(c.track ?? ''), { t: 'بقسّم الوقت', logs: ['الأهم الأول', 'المراجعة', 'الامتحان المتوقع'] }],
			reaction: { who: 'wanas', emoji: '🫂' }, actions: [studyBtn(s)], follow: [`إيه أهم حاجة في ${s.short}؟`, 'حمّسيني'] };
	} },
	{ re: /(خطه|خطتي|ارتب|رتبلي)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now);
		if (!s) return RULES_FIRST(c);
		const d = daysLeft(s.exam, c.now);
		if (d === 0 && hoursLeft(s, c.now) > -2) return today(c, s);
		const days = planText(s, c.track ?? '', c.now);
		return { who: 'sanad', text: `<b>خطتك في ${s.short}${c.track ? ' (' + TRN[c.track] + ')' : ''}</b> 🧭\n${PLAN[s.id](c.track ?? '')}${days ? `\n\n${days}` : ''}`,
			think: [{ t: 'بحسب الوقت اللي فاضل', logs: [`${s.short}: ${d < 0 ? 'خلص' : whenText(d)}`] }, trackStep(c.track ?? ''), { t: 'برتّب حسب الدرجات', logs: [] }, { t: 'بقسّمها على الأيام', logs: [] }], actions: [studyBtn(s), ...(days ? [{ to: 'wa:plan' as Action, label: '💬 ابعتها على واتساب' }] : [])], follow: relate(s, 'خطه') };
	} },
	{ re: /(اذاكر ايه|ابدا بايه|ابدا منين|اذاكر ازاي|اذاكر منين|اول حاجه|اعمل ايه|الاحق ايه)/, r: (c) => { const s = examToday(c.now); return s ? today(c, s) : RULES_FIRST(c); } },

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
	{ re: /(^| )(سجل|سجلي|سجللي|اسجل|نسجل|تسجيل|التسجيل|محاضره|المحاضره|المحاضرات)( |$)/, r: () => ({ who: 'sanad', text: 'حط الموبايل قريب من الدكتور ودوس الزرار ده 🎙️ هكتب كل كلمة وهي بتتقال، وبعدها تبعتها لمحمد بدوسة.', reaction: { who: 'sanad', emoji: '🎙️' }, actions: [{ to: 'record', label: '🎙️ ابدأ التسجيل' }] }) },

	/* --- وَنَس --- */
	{ re: /(شكرا|متشكر|تسلم|ميرسي|thank|ربنا يخليك)/, r: (c) => ({ who: 'wanas', text: `العفو${nm(c)} 🤍 إحنا هنا عشانك!`, reaction: { who: 'wanas', emoji: '🫶' } }) },
	{ re: /(ههه|😂|🤣|lol|هاها)/, r: () => ({ who: 'wanas', text: 'هههههه 😂 ماشي يا عم الكوميدي… يلا نذاكر بقى 😌', reaction: { who: 'wanas', emoji: '😂' } }) },
	{ re: /(خايف|قلقان|متوتر|مرعوب|مضغوط|مش قادر)/, ok: (c) => !!examToday(c.now), r: (c) => {
		const s = examToday(c.now)!;
		return { who: 'wanas', text: `التوتر ده معناه إنك مهتم 🫂 خد نفس من بطنك 4 عدّات، وطلّعه في 6.\n${s.id === 'prod' ? 'المقالي سؤاله معاك، والنظري بنكه معاك، والمسائل خطواتها ثابتة. ناخدهم حتة حتة.' : `هناخد أهم حاجة في ${s.short} حتة حتة.`}`, reaction: { who: 'wanas', emoji: '🫂' },
			then: { who: 'sanad', text: 'حاجة واحدة بس دلوقتي، وبعدها هتحس بالفرق.', follow: s.id === 'prod' ? ['المقالي بالإجابة', 'صح وخطأ س2', 'قوانين الإنتاج'] : [`إيه أهم حاجة في ${s.short}؟`] } };
	} },
	{ re: /(تعبان|زهقت|زهقان|مش قادر|خايف|قلقان|مضغوط|متوتر|مخنوق)/, r: (c) => ({ who: 'wanas', text: `تعالى هنا${nm(c)} 🫂 خد نفس عميق… كلنا بنتعب.\nذاكر <b>10 دقايق بس</b> دلوقتي، وأنا هفرح بيك أول ما تخلص ✨`, reaction: { who: 'wanas', emoji: '🫂' }, actions: [{ to: 'study', label: '📚 يلا 10 دقايق' }], follow: ['حمّسيني', 'فاضل 3 أيام ومذاكرتش'] }) },
	{ re: /(حمسني|حمسيني|شجعني|شجعيني|محتاج دفعه|عايز طاقه)/, r: (c, t) => ({ who: 'wanas', text: pick(CHEER, t.length + (c.xp ?? 0)), reaction: { who: 'wanas', emoji: '🔥' }, follow: ['امتحنّي', 'أنا عامل إيه؟'] }) },
	{ re: /(ليله الامتحان|قبل الامتحان|يوم الامتحان)/, r: () => ({ who: 'wanas', text: 'ليلة الامتحان 🌙\n• راجع <b>الملخص والمصايد</b> بس، مفيش حاجة جديدة.\n• نام بدري، المخ بيثبّت وإنت نايم.\n• افطر كويس، وخد قلمين وآلة حاسبة.\n• اقرا السؤال للآخر قبل ما تحل.\nوأنا واثقة فيك 🤍', reaction: { who: 'wanas', emoji: '🌙' } }) },
	{ re: /(خلصت|طلعت من|عملت) (ال)?(امتحان|لجنه|انتاج|اللجنه)/, ok: (c) => !examToday(c.now), r: (c) => { const s = nextExam(c.now); return { who: 'wanas', text: `حمد لله على السلامة${nm(c)} 👏 اللي فات قفلناه.${s ? ` كُل وارتاح ساعة، وبعدها ${s.short} (${whenText(daysLeft(s.exam, c.now))}) على مهلنا.` : ' وكده الترم كله خلص 🎉'}`, reaction: { who: 'wanas', emoji: '👏' }, follow: s ? [`خطة ${s.short}`, `شكل امتحان ${s.short} إيه؟`] : [] }; } },
	{ re: /(خلصت|ذاكرت|حليت|قفلت)/, r: () => ({ who: 'wanas', text: 'عاااش!! 🔥 علّم ✓ عليها في المذاكرة عشان تاخد XP.', reaction: { who: 'wanas', emoji: '🔥' }, actions: [{ to: 'study', label: '✅ علّم عليها' }] }) },
	{ re: /(انا عامل ايه|مستوايا|مستوي|xp|نقط|ستريك|بادج)/, r: (c) => ({
		who: 'wanas', text: `إنت دلوقتي <b>«${c.level ?? 'مستجد'}»</b> ومعاك <b>${c.xp ?? 0} XP</b> ⭐${c.streak ? `\nوبقالك ${c.streak} ${c.streak > 2 ? 'أيام' : 'يوم'} بتذاكر ورا بعض 🔥 متقطعهاش!` : '\nذاكر حاجة النهارده وابدأ الستريك 🔥'}`,
		think: [{ t: 'بعدّ نقطك', logs: [`${c.xp ?? 0} XP`] }, { t: 'بشوف الستريك', logs: [c.streak ? `${c.streak} يوم` : 'لسه'] }],
		reaction: { who: 'wanas', emoji: '⭐' }, actions: [{ to: 'profile', label: '🏅 بادجاتي' }] }) },
	{ re: /(امتحني|اختبرني|اسئله|سؤال|امتحان تجريبي|امتحان متوقع|نموذج)/, r: (c, t) => {
		const s = subjectIn(t) ?? nextExam(c.now);
		const quiz = s && forTrack(s.items, c.track ?? '').find((i) => i.kind === 'quiz');
		const qx = quiz && EXAMS[quiz.file], qn = qx ? qx.parts.filter((p) => !p.extra).reduce((a, p) => a + p.qs.length, 0) : 0;
		const has = s && s.items.find((i) => i.kind === 'exam');
		const open = quiz ?? has ?? s?.items[0];
		return { who: 'wanas', text: quiz ? `يلا بينا 🎯 <b>${quiz.title}</b>\n${qn} ${qx?.essayFirst ? 'عبارة' : 'سؤال'} بتصحيح فوري${qx?.noEssay ? '' : '، والمقالي إجابته بتظهر لما تدوس'}. حلّه وتعالى قولّي جبت كام!` : s ? (has ? `يلا بينا 🎯 فيه <b>امتحان ${s.short}</b> تفاعلي بشكل الامتحان بالظبط. حلّه وتعالى قولّي جبت كام!` : `${s.short} عليها مراجعة فيها الامتحان المتوقع 🎯 حلّه في ورقة وصحّح نفسك.`) : 'افتح المراجعات واختار أي امتحان 🎯',
			think: [{ t: 'بدوّر على امتحان حلو', logs: s ? [s.short] : [] }, { t: 'بجهّزلك', logs: [] }],
			reaction: { who: 'wanas', emoji: '🎯' }, actions: [open ? { to: `item:${open.id}`, label: '🎯 افتح الامتحان' } : { to: 'study', label: '🎯 افتح الامتحان' }],
			then: quiz ? { who: 'sanad', text: 'ولو غلطت في أي سؤال، قولّي رقمه وأنا أشرحهولك خطوة خطوة 🧑‍🏫', follow: [15, 24, 35].map((n) => `اشرحلي ${s!.id === 'law' ? 'حل ' : ''}سؤال ${n}${s!.id === 'law' && qx?.tag ? ' ' + qx.tag : ''}`) } : undefined };
	} },

	/* --- مراجعة مادة --- */
	{ re: /(ملخص|مفاتيح|لو جت الجمله)/, ok: (c, t) => target(c, t)?.id === 'mkt', r: () => ({
		who: 'sanad', text: '<b>ملخص التسويق</b> 📖\nمكتوب كلام، مش PDF: <b>لو جت الجملة كذا ← اختار كذا</b> فصل فصل، وكلمات الفخ في الصح والخطأ، والمقالي مرتب بالاحتمال.\nاقراه الأول، وبعدين حل امتحان 2022 و2023، وبعدهم المحاكاة النهائية 💪',
		think: [{ t: 'بفتح ملخص التسويق', logs: ['لو جت الجملة كذا ← اختار كذا', 'كلمات الفخ', 'المقالي مرتب بالاحتمال'] }],
		actions: [{ to: 'item:mkt-keys', label: '📖 افتح الملخص' }, { to: 'item:mkt-y2022', label: '📜 امتحان 2022' }], follow: ['امتحنّي التسويق', 'مقالي التسويق', 'شكل امتحان التسويق إيه؟'] }) },
	{ re: /(مراجعه|ملخص|اذاكر|نذاكر|اراجع|محاسب|انتاج|قانون|تسويق|اقتصاد|احصا)/, r: (c, t) => {
		const s = subjectIn(t);
		if (s && !s.items.length) return { who: 'sanad', text: `مراجعة ${s.short} لسه بتتجهز 🛠️ أول ما تنزل هقولك.`, follow: relate(s, '') };
		return { weak: !!s, who: 'sanad', text: s ? `مراجعة ${s.short} النهائية جاهزة 📚 فيها <b>${s.items.length} ${s.items.length > 2 ? 'حاجات' : 'حاجة'}</b>، امشي عليها بالترتيب وعلّم ✓ على اللي تخلصه.` : 'المراجعات النهائية لكل المواد جاهزة 📚 ابدأ بأقرب امتحان.',
			reaction: { who: 'sanad', emoji: '📚' }, actions: [studyBtn(s)], follow: s ? relate(s, '') : start().slice(0, 3) };
	} },
	{ re: /(السلام|سلام عليكم|اهلا|ازيك|هاي|hi|hello|صباح|مساء)/, r: (c) => ({ who: 'sanad', text: `أهلًا بيك${nm(c)} 🙌 عامل إيه؟ ناوي تذاكر إيه النهارده؟`, reaction: { who: 'sanad', emoji: '👋' }, follow: start().slice(0, 3) }) }
];

/** سؤال من المقالي العشرة: الإجابة النموذجية بالحرف زي «محكمة القانون» */
function essay(i: number, c: Ctx): Reply {
	const x = LAW10[i], ext = c.track === 'ext';
	return { who: 'sanad', text: essayText(i), think: [{ t: 'بفتح المقالي العشرة', logs: [x.t] }],
		actions: [{ to: ext ? 'item:law-ext' : 'item:law-court', label: ext ? '📖 افتح المراجعة' : '⚖️ افتح محكمة القانون' }],
		follow: [LAW10[i + 1] ? `سؤال ${i + 2} قانون` : 'أسئلة القانون العشرة', 'أرقام القانون', 'امتحنّي القانون'] };
}

/** رد على موضوع في القانون، ومعاه تنبيه لو مش مقرر على شعبتك */
function lawReply(q: LawQ, c: Ctx): Reply {
	const off = q.cut && (!c.track || c.track === q.cut) ? `\n\n✂️ الجزء ده <b>مش مقرر على ${TRN[q.cut]}</b>.` : '';
	const item = c.track === 'reg' ? 'law-reg' : c.track === 'ext' ? (q.eight ? 'law-ext-exam' : 'law-ext') : 'law-court';
	return { who: 'sanad', text: `<b>${q.t}</b>\n${q.x}${off}\n\n📖 من: مراجعة القانون`, think: [{ t: 'بفتح مراجعة القانون', logs: [q.t] }],
		actions: [{ to: `item:${item}`, label: '📖 افتح المراجعة' }], follow: [...(ESSAY_IDS.includes(q.id) ? [`سؤال ${ESSAY_IDS.indexOf(q.id) + 1} قانون`] : []), 'أسئلة القانون العشرة', 'أرقام القانون'] };
}

function RULES_FIRST(c: Ctx): Reply {
	const up = SUBJECTS.filter((s) => daysLeft(s.exam, c.now) >= 0);
	return { who: 'sanad', text: `رتّب كده${nm(c)} 👇\n1) ابدأ <b>بالأقرب:</b> ${up.slice(0, 2).map((s) => `${s.short} (${whenText(daysLeft(s.exam, c.now))})`).join(' ثم ')}.\n2) في كل مادة: <b>المراجعة النهائية</b> ← <b>الامتحان المتوقع</b> ← <b>غلطك بس</b>.\n3) الليلة الأخيرة: المصايد والقوانين بس.`,
		think: [{ t: 'بشوف الجدول', logs: up.slice(0, 3).map((s) => `${s.short}: ${dateText(s.exam)}`) }, { t: 'برتّب بالأقرب', logs: [] }],
		actions: [studyBtn(up[0])], follow: up[0] ? [`خطة ${up[0].short}`, `إيه أهم حاجة في ${up[0].short}؟`] : [] };
}

export function reply(text: string, ctx: Ctx | string = {}): Reply {
	const c: Ctx = typeof ctx === 'string' ? { name: ctx } : ctx;
	const t = norm(text);
	if (!/سؤال \d/.test(t)) { const g = grade(t); if (g) return g; }
	const waiting = tutorWaiting();
	for (const rule of RULES) if (rule.re.test(t) && (!rule.ok || rule.ok(c, t))) {
		if (waiting) tutorPark(); /* سألت حاجة تانية: نرد عليها، و«كمّل» ترجعك للسؤال */
		return duet(rule.r(c, t), t, c);
	}
	const hint = nudge();
	if (hint) return { ...hint, weak: true };
	return { weak: true, who: 'sanad', text: 'مش لاقي إجابة مؤكدة للسؤال ده عندي 😅 اكتبه بكلمات تانية، أو جرّب واحد من دول 👇', follow: start(c.now).slice(0, 4), actions: [{ to: 'menu', label: '☰ القايمة' }] };
}

/** يوم الامتحان: على قد الساعات اللي فاضلة */
function today(c: Ctx, s: Subject): Reply {
	const h = hoursLeft(s, c.now), ts = examDayTasks(s, c.now, c.track ?? '');
	if (h <= 0) return { who: 'wanas', text: `الامتحان شغال دلوقتي 🤍 اقفل الموبايل وركّز في ورقتك. مستنياك بعد 12.` };
	const n = Math.round(h), left = h < 0.9 ? `${Math.max(5, Math.round((h * 60) / 5) * 5)} دقيقة` : n <= 1 ? 'ساعة' : n === 2 ? 'ساعتين' : n <= 10 ? `${n} ساعات` : `${n} ساعة`;
	return { who: 'sanad', text: `امتحان ${s.short} الساعة 10، يعني فاضل حوالي <b>${left}</b>. ده ترتيبك:\n${ts.map((x, i) => `${i + 1}) <b>${x.t}</b>\n${x.d}`).join('\n')}${h > 5 ? '\n\nوبعد أول اتنين نام ولو ساعتين، دماغك هتشتغل أحسن في اللجنة.' : h > 1.25 ? '\n\nوافطر، وخد آلة حاسبة وقلمين.' : '\n\nوبعدها اقفل كل حاجة وانزل. اللي في دماغك كفاية.'}`,
		think: [{ t: 'بشوف الساعة', logs: [`فاضل حوالي ${left}`] }, { t: 'بختار اللي يفرق في الوقت ده', logs: ts.map((x) => x.t) }],
		actions: ts[0]?.item ? [{ to: `item:${ts[0].item}`, label: `ابدأ: ${ts[0].t}` }] : undefined, follow: start(c.now).slice(0, 4) };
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
	/* يوم الامتحان: نرد على السؤال، ونرجّعك لمادة النهارده */
	const ex = examToday(c.now), other = subjectIn(t);
	if (ex && other && other.id !== ex.id) return { ...r, then: { who: 'wanas', text: `امتحان ${other.short} دوره لسه جاي 😉 النهارده <b>${ex.short}</b> وبس. نكمّل؟`, follow: start(c.now).slice(0, 4) } };
	if (ex) return r; /* يوم الامتحان كلام أقل */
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
