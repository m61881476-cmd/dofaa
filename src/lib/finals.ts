/* المراجعات النهائية من مذاكِر: كلام ملفات الـ PDF بيتعرض جوه التطبيق بخط الآيفون (scripts/pdf2text.py)، والامتحانات التفاعلية زي ما هي.
   ومواعيد الامتحانات من جدول الفاينل الرسمي (الفرقة التانية، انتظام وانتساب، من 10 لـ 12 الضهر). */

export type Kind = 'read' | 'exam' | 'paper' | 'quiz' | 'essay' | 'court' | 'cards';
/** track: لشعبة واحدة بس. الانتساب بيظهر للانتساب بس، والانتظام لأي حد مش انتساب */
export type Item = { id: string; kind: Kind; title: string; note: string; file: string; track?: 'reg' | 'ext' };
export type Subject = { id: string; name: string; short: string; emoji: string; color: string; exam: string; items: Item[] };

export const SUBJECTS: Subject[] = [
	{
		id: 'acc', name: 'محاسبة شركات الأشخاص', short: 'المحاسبة', emoji: '🧾', color: '#34c759', exam: '2026-12-19T10:00:00+02:00',
		items: [
			{ id: 'acc-2027', kind: 'quiz', title: 'محاكاة امتحان 2027', note: 'جاوب، ولو غلطت هيقولك غلط ليه ويشرحلك', file: 'acc-a' },
			{ id: 'acc-pdf', kind: 'read', title: 'المراجعة النهائية (انتظام)', note: 'مراجعة مكتوبة', file: 'finals/text/acc-reg-final.json' }
		]
	},
	{
		id: 'prod', name: 'إدارة الإنتاج والعمليات', short: 'الإنتاج', emoji: '🏭', color: '#ff9500', exam: '2026-12-22T10:00:00+02:00',
		items: [
			{ id: 'prod-expected', kind: 'quiz', title: 'الامتحان المتوقع 2027 (أسلوب امتحان 2023)', note: '70 عبارة ومقالي: جاوب، وبعد كل عبارة هيقولك صح ولا غلط وليه وإزاي تحسبها', file: 'prod-b' },
			{ id: 'prod-essay', kind: 'essay', title: 'المقالي بالإجابة النموذجية', note: 'اقراه، وخبّي الكلام المهم، وبعدين سمّعه لسَنَد', file: 'prod' },
			{ id: 'prod-theory', kind: 'quiz', title: 'السؤال التاني: صح وخطأ نظري', note: '45 عبارة من بنكنا بتعليل كل واحدة', file: 'prod-t' },
			{ id: 'prod-2023', kind: 'quiz', title: 'امتحان يناير 2023 الحقيقي (الجزء المقرر)', note: 'نفس عبارات الدكتور وأرقامه، وبعد كل عبارة الشرح وطريقة الحل', file: 'prod-c' },
			{ id: 'prod-2027', kind: 'quiz', title: 'محاكاة امتحان إدارة الإنتاج 2027', note: 'الامتحان كامل: جاوب، ولو غلطت هيقولك غلط ليه ويشرحلك', file: 'prod-a' },
			{ id: 'prod-pdf', kind: 'read', title: 'المراجعة والامتحان المتوقع', note: 'مراجعة مكتوبة', file: 'finals/text/prod-exam.json' }
		]
	},
	{
		id: 'law', name: 'قانون الأعمال (التجاري)', short: 'القانون', emoji: '⚖️', color: '#af52de', exam: '2026-12-26T10:00:00+02:00',
		items: [
			{ id: 'law-court', kind: 'court', title: 'محكمة القانون ⚖️', note: 'المراجعة النهائية الكاملة + الخطة كاملة + المقالي العشرة، مع سَنَد ووَنَس', file: 'court' },
			{ id: 'law-expected-reg', kind: 'quiz', title: 'الامتحان المتوقع 2027 · انتظام', note: '50 اختيار بأسلوب امتحان 2026، و3 مقالي من العشرة تختار 2', file: 'law-exp-reg', track: 'reg' },
			{ id: 'law-expected-ext', kind: 'quiz', title: 'الامتحان المتوقع 2027 · انتساب', note: '50 صح وغلط + 50 اختيار بأسلوب امتحان 2026، من المقرر عليك بس', file: 'law-exp-ext', track: 'ext' },
			{ id: 'law-2026', kind: 'court', title: 'امتحان 2026 والحل بتاعه', note: 'ورقة السنة اللي فاتت، انتظام وانتساب، بالإجابة النموذجية', file: 'court' },
			{ id: 'law-can', kind: 'quiz', title: 'يجوز ولا لا يجوز؟', note: '15 موقف بتصحيح فوري، أول 5 من امتحان 2026', file: 'law-can' },
			{ id: 'law-mock-reg', kind: 'quiz', title: 'محاكاة امتحان القانون 2027 · انتظام', note: '50 اختيار بتصحيح فوري + المقاليين بالإجابة النموذجية', file: 'law-reg', track: 'reg' },
			{ id: 'law-mock-ext', kind: 'quiz', title: 'محاكاة امتحان القانون 2027 · انتساب', note: '50 صح وغلط + 50 اختيار بتصحيح فوري وليه', file: 'law-ext', track: 'ext' },
			{ id: 'law-reg', kind: 'read', title: 'ملخص المراجعة (انتظام)', note: 'مراجعة مكتوبة', file: 'finals/text/law-reg-summary.json', track: 'reg' },
			{ id: 'law-ext', kind: 'read', title: 'ملخص المراجعة (انتساب)', note: 'مراجعة مكتوبة', file: 'finals/text/law-ext-summary.json', track: 'ext' },
			{ id: 'law-ext-exam', kind: 'read', title: 'أهم 8 موضوعات بشرحها (انتساب)', note: 'للفهم: الامتحان بقى 50 صح وغلط و50 اختيار', file: 'finals/text/law-ext-exam.json', track: 'ext' },
			{ id: 'law-exam', kind: 'exam', title: 'امتحان تجريبي', note: 'امتحان تفاعلي', file: 'finals/law.html' }
		]
	},
	{
		id: 'mkt', name: 'إدارة التسويق', short: 'التسويق', emoji: '📣', color: '#ff2d55', exam: '2026-12-29T10:00:00+02:00',
		items: [
			{ id: 'mkt-rescue', kind: 'read', title: '🚨 خطة الإنقاذ: المنهج كله منظم', note: 'الخطة (البيت والمترو والكلية) + الفصل الأول والترويج + المهم من كل فصل + أسئلة يوسف + المتكرر + الهكرات + أعلى 5 مقالي', file: 'finals/text/mkt-rescue.json' },
			{ id: 'mkt-rescue-quiz', kind: 'quiz', title: '🚨 امتحان الإنقاذ (100 سؤال)', note: 'أغلبه من بنك الأسئلة + الفصل الأول والترويج + المتكرر في 2022 و2023، بالتصحيح والشرح', file: 'mkt-rescue' },
			{ id: 'mkt-keys', kind: 'read', title: 'الملخص: مفاتيح التسويق', note: 'لو جت الجملة كذا ← اختار كذا، وكلمات الفخ، والمقالي مرتب بالاحتمال', file: 'finals/text/mkt-keys.json' },
			{ id: 'mkt-y2022', kind: 'quiz', title: 'امتحان يناير 2022 الحقيقي', note: '50 صح وخطأ + 50 اختيار: حلّه وهيتصحح فورًا مع سبب كل إجابة', file: 'mkt-2022' },
			{ id: 'mkt-y2023', kind: 'quiz', title: 'امتحان يناير 2023 الحقيقي', note: 'نفس بنك أسئلة 2022 بترتيب تاني وكلمات متقلوبة', file: 'mkt-2023' },
			{ id: 'mkt-exp100', kind: 'quiz', title: 'الامتحان المتوقع (100 سؤال)', note: 'أهم أسئلة 2022 و2023 من غير تكرار: 50 صح وخطأ + 50 اختيار بالشرح', file: 'mkt-exp100' },
			{ id: 'mkt-bank100', kind: 'quiz', title: 'بنك الأسئلة: مراجعة نهائية', note: '50 صح وخطأ + 50 اختيار على المنهج كله، وكل سؤال بشرحه', file: 'mkt-bank100' },
			{ id: 'mkt-final', kind: 'quiz', title: 'المحاكاة النهائية 2027', note: '100 سؤال بنفس شكل 2022 و2023، وكل إجابة بشرحها من ملفات الدكتور', file: 'mkt-final' },
			{ id: 'mkt-essay', kind: 'essay', title: 'المقالي بالإجابة النموذجية', note: 'الاتصال والبيعي والتسويقي ومراحل التطور ودورة الحياة: اقراه وبعدين سمّعه لسَنَد', file: 'mkt' },
			{ id: 'mkt-mock', kind: 'quiz', title: 'محاكاة امتحان التسويق 2027', note: '50 صح وخطأ + 30 اختيار بتصحيح فوري، ورسم ومقارنة بالإجابة النموذجية', file: 'mkt-2027' },
			{ id: 'mkt-pdf', kind: 'read', title: 'المراجعة والامتحان المتوقع', note: 'مراجعة مكتوبة', file: 'finals/text/mkt-exam.json' },
			{ id: 'mkt-exam', kind: 'exam', title: 'الامتحان النهائي التجريبي', note: 'امتحان تفاعلي بشكل الامتحان', file: 'finals/mkt-exam.html' },
			{ id: 'mkt-try', kind: 'exam', title: 'امتحان تسويق سريع', note: 'امتحان تفاعلي', file: 'finals/mkt.html' }
		]
	},
	{ id: 'stat', name: 'مبادئ الإحصاء', short: 'الإحصاء', emoji: '📊', color: '#5ac8fa', exam: '2027-01-02T10:00:00+02:00', items: [
			{ id: 'stat-laws', kind: 'cards', title: 'ورقة القوانين (برشام)', note: 'دوس على اسم القانون يتقلب ويوريك القانون · انتظام وانتساب', file: 'finals/text/stat-laws.json' },
			{ id: 'stat-reg-plan', kind: 'read', title: '🗓️ خطة الإحصاء · انتظام', note: 'للانتظام بس: يوم بيوم لحد السبت + تقسيم وقت اللجنة', file: 'finals/text/stat-reg-plan.json', track: 'reg' },
			{ id: 'stat-reg-theory', kind: 'read', title: '📖 النظري والمقالي المتوقع · انتظام', note: 'للانتظام بس: نظام الامتحان كامل + ملخص الفصل الأول + المقالي المتوقع كله بالإجابة النموذجية', file: 'finals/text/stat-reg-theory.json', track: 'reg' },
			{ id: 'stat-theory-reg', kind: 'quiz', title: '🧠 بنك النظري 118 سؤال · انتظام', note: 'للانتظام بس: الفصل الأول كله من المحاضرة + نظري امتحانات 2022 و2025 و2026، بالتصحيح والسبب', file: 'stat-theory-reg', track: 'reg' },
			{ id: 'stat-reg-laws', kind: 'read', title: '📐 كل القوانين بمثال محلول · انتظام', note: 'للانتظام بس: 27 فكرة، كل واحدة بالقانون ومثال وحل خطوة بخطوة والفخ', file: 'finals/text/stat-reg-laws.json', track: 'reg' },
			{ id: 'stat-reg-hacks', kind: 'read', title: '🛠️ الملخص والتهكيرات · انتظام', note: 'للانتظام بس: شكل الامتحان + طريقة الدكتورة + جدول القوانين + إجابات أسئلة المحاضرات 1–11', file: 'finals/text/stat-reg-hacks.json', track: 'reg' },
			{ id: 'stat-reg-exam', kind: 'quiz', title: '📝 الإحصاء فائق التوقع · انتظام', note: 'للانتظام بس: مقالي الفصل الأول بإجابته + 35 اختيار على المسائل بالتصحيح والشرح', file: 'stat-reg', track: 'reg' },
			{ id: 'stat-sim27-reg', kind: 'quiz', title: '🎯 محاكاة 2027 بشكل الامتحانات السابقة · انتظام', note: 'للانتظام بس: 70 اختيار على المسائل + مقالي الباب الأول بإجابته، بالتصحيح والحل بالخطوات', file: 'stat-sim27-reg', track: 'reg' },
			{ id: 'stat-ext-plan', kind: 'read', title: '🗓️ خطة الإحصاء · انتساب', note: 'للانتساب بس: يوم بيوم لحد السبت + إزاي تحل الجزئين في اللجنة', file: 'finals/text/stat-ext-plan.json', track: 'ext' },
			{ id: 'stat-ext-sum', kind: 'read', title: '📘 الملخص والشرح · انتساب', note: 'للانتساب بس: نظام الامتحان + الأبواب التمانية من شرائح د. أمل فؤاد بالتعريفات والقوانين وأمثلتها', file: 'finals/text/stat-ext-sum.json', track: 'ext' },
			{ id: 'stat-ext-laws', kind: 'read', title: '📐 القوانين بأمثلة الدكتورة · انتساب', note: 'للانتساب بس: 28 فكرة، كل واحدة بالقانون ومثال الدكتورة وحله خطوة بخطوة والفخ', file: 'finals/text/stat-ext-laws.json', track: 'ext' },
			{ id: 'stat-ext-hacks', kind: 'read', title: '🛠️ التهكيرات · انتساب', note: 'للانتساب بس: إزاي تحل عبارات التصحيح + جدول الأزواج + فخاخ المسائل', file: 'finals/text/stat-ext-hacks.json', track: 'ext' },
			{ id: 'stat-ext-corr', kind: 'read', title: '✍️ عبارات التصحيح المتوقعة · انتساب', note: 'للانتساب بس: 48 عبارة فيها كلمة غلط، والبديل الصحيح', file: 'finals/text/stat-ext-corr.json', track: 'ext' },
			{ id: 'stat-ext-exam', kind: 'quiz', title: '📝 الإحصاء المتوقع · انتساب', note: 'للانتساب بس: 40 اختيار + 15 تصحيح عبارات بالتصحيح والشرح', file: 'stat-ext', track: 'ext' },
			{ id: 'stat-sim27-ext', kind: 'quiz', title: '🎯 محاكاة 2027 بشكل الامتحانات السابقة · انتساب', note: 'للانتساب بس: 60 اختيار + 15 تصحيح عبارات، بالتصحيح والحل بالخطوات', file: 'stat-sim27-ext', track: 'ext' },
			{ id: 'stat-y2026-reg', kind: 'quiz', title: '📜 امتحان يناير 2026 الحقيقي · انتظام', note: '70 سؤال + المقالي بإجابته بالتصحيح وطريقة الحل · كان موحد للانتظام والانتساب', file: 'stat-y2026-reg', track: 'reg' },
			{ id: 'stat-y2026-ext', kind: 'quiz', title: '📜 امتحان يناير 2026 الحقيقي · انتساب', note: '70 سؤال + المقالي بإجابته بالتصحيح وطريقة الحل · كان موحد للانتظام والانتساب', file: 'stat-y2026-ext', track: 'ext' },
			{ id: 'stat-y2025-reg', kind: 'quiz', title: '📜 امتحان يناير 2025 الحقيقي · انتظام', note: '75 سؤال بالتصحيح وطريقة الحل · الملغي من منهجك متشال (5)', file: 'stat-y2025-reg', track: 'reg' },
			{ id: 'stat-y2025-ext', kind: 'quiz', title: '📜 امتحان يناير 2025 الحقيقي · انتساب', note: '77 سؤال بالتصحيح وطريقة الحل · الملغي من منهجك متشال (3)', file: 'stat-y2025-ext', track: 'ext' },
			{ id: 'stat-y2023-reg', kind: 'quiz', title: '📜 امتحان يناير 2023 الحقيقي · انتظام', note: '39 سؤال بالتصحيح وطريقة الحل · الملغي من منهجك متشال (11)', file: 'stat-y2023-reg', track: 'reg' },
			{ id: 'stat-y2023-ext', kind: 'quiz', title: '📜 امتحان يناير 2023 الحقيقي · انتساب', note: '50 سؤال بالتصحيح وطريقة الحل · مفيش ملغي', file: 'stat-y2023-ext', track: 'ext' },
			{ id: 'stat-y2022-reg', kind: 'quiz', title: '📜 امتحان يناير 2022 الحقيقي · انتظام', note: '80 سؤال بالتصحيح وطريقة الحل · مفيش ملغي', file: 'stat-y2022-reg', track: 'reg' },
			{ id: 'stat-y2022-ext', kind: 'quiz', title: '📜 امتحان يناير 2022 الحقيقي · انتساب', note: '80 سؤال بالتصحيح وطريقة الحل · مفيش ملغي', file: 'stat-y2022-ext', track: 'ext' }
		] },
	{
		id: 'eco', name: 'التحليل الاقتصادي الكلي', short: 'الاقتصاد', emoji: '📈', color: '#007aff', exam: '2027-01-05T10:00:00+02:00',
		items: [{ id: 'eco-pdf', kind: 'read', title: 'المراجعة والامتحان المتوقع', note: 'مراجعة مكتوبة', file: 'finals/text/eco-exam.json' }]
	}
];

const DAY = 86_400_000;

/** فاضل كام يوم (بالتقويم) على الامتحان */
export function daysLeft(iso: string, now = new Date()): number {
	const a = new Date(iso), b = new Date(now);
	a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0);
	return Math.round((a.getTime() - b.getTime()) / DAY);
}

/** أقرب امتحان لسه مجاش (أو النهارده قبل ما يخلص) */
export function nextExam(now = new Date()): Subject | undefined {
	return SUBJECTS.filter((s) => new Date(s.exam).getTime() + 2 * 3600_000 > now.getTime()).sort((a, b) => a.exam.localeCompare(b.exam))[0];
}

export function whenText(d: number): string {
	if (d <= 0) return 'النهارده';
	if (d === 1) return 'بكرة';
	if (d === 2) return 'بعد بكرة';
	if (d <= 10) return `بعد ${d} أيام`;
	return `بعد ${d} يوم`;
}

const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
export function dateText(iso: string): string {
	const d = new Date(iso);
	return `${DAYS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
}

/** حاجات المادة اللي تخص شعبتك */
export const forTrack = (items: Item[], track: string = '') => items.filter((i) => !i.track || (i.track === 'ext' ? track === 'ext' : track !== 'ext'));

export const findItem = (id: string) => SUBJECTS.flatMap((s) => s.items.map((i) => ({ s, i }))).find((x) => x.i.id === id);
