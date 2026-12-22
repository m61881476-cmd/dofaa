/* خطة كل مادة: يوم الامتحان بالساعات اللي فاضلة، والمادة الجاية يوم بيوم لحد امتحانها.
   كل خطوة بتفتح حاجة موجودة فعلًا في التطبيق (item) أو بتسأل سَنَد (ask). */
import { SUBJECTS, dateText, daysLeft, whenText, nextExam, forTrack, type Subject } from './finals.ts';
import type { Track } from './chat.ts';

export type Task = { id: string; t: string; d: string; item?: string; ask?: string };
export type Day = { t: string; date: string; today: boolean; tasks: Task[] };

const HOUR = 3600_000, DAY = 24 * HOUR;
export const hoursLeft = (s: Subject, now = new Date()) => (new Date(s.exam).getTime() - now.getTime()) / HOUR;
/** امتحان النهارده (لحد ما يخلص الساعة 12) */
export function examToday(now = new Date()): Subject | undefined {
	const s = nextExam(now);
	return s && daysLeft(s.exam, now) <= 0 ? s : undefined;
}

const PROD: Record<string, Task> = {
	essay: { id: 'p-essay', t: 'المقالي بالإجابة النموذجية', d: '10 درجات وسؤاله معاك. اقراه، وبعدين سمّعه جزء جزء.', item: 'prod-essay' },
	q2: { id: 'p-q2', t: 'السؤال التاني: صح وخطأ نظري', d: '45 عبارة من بنكنا، وبعد كل عبارة تعرف ليه.', item: 'prod-theory' },
	full: { id: 'p-full', t: 'الامتحان المتوقع كامل', d: 'مقالي و70 عبارة بنفس تقسيم الدرجات: القرارات والتخصيص والنقل والموقع والشبكات.', item: 'prod-expected' },
	laws: { id: 'p-laws', t: 'قوانين المسائل في دقيقتين', d: 'التعادل والسواء والأمثلية والأسف وشرط الخلايا.', ask: 'قوانين الإنتاج' }
};
export const LAWS = '<b>قوانين الإنتاج كلها</b> 🧮\n\n<b>الموقع</b>\n• التعادل = الثابتة ÷ (السعر − المتغيرة)، والأقل أحسن\n• السواء = فرق الثابتة ÷ فرق المتغيرة\n<b>القرارات</b>\n• المخاطرة = مجموع (النتيجة × الاحتمال)\n• الأمثلية = المعامل × الأكبر + (1 − المعامل) × الأصغر\n• الأسف = أكبر العمود − الخانة، وخد أدنى أقصى أسف\n<b>النقل</b>\n• أرخص خلية الأول، والخلايا = الصفوف + الأعمدة − 1\n<b>التخصيص</b>\n• صف ← عمود ← خصّص ← التكلفة من الجدول الأصلي\n<b>الإنتاجية</b>\n• المبيعات ÷ التكاليف، والقيمة المضافة = المبيعات − التكاليف\n<b>الشبكات</b>\n• المسار الحرج = الأطول = زمن المشروع';

/** يوم الامتحان: على قد الوقت اللي فاضل */
export function examDayTasks(s: Subject, now = new Date(), track: Track = ''): Task[] {
	const h = hoursLeft(s, now);
	if (h <= 0) return [];
	if (s.id === 'prod') return h > 3 ? [PROD.essay, PROD.q2, PROD.full] : h > 1.25 ? [PROD.essay, PROD.q2, PROD.laws] : [PROD.essay, PROD.laws];
	const its = forTrack(s.items, track), quiz = its.find((i) => i.kind === 'quiz' || i.kind === 'exam'), read = its.find((i) => i.kind === 'read');
	return [read, h > 3 ? quiz : undefined].filter((x) => !!x).map((i) => ({ id: 'd-' + i!.id, t: i!.title, d: i!.note + '.', item: i!.id }));
}

/* الخطوات بالترتيب لكل مادة. آخر خطوة دايمًا ليلة الامتحان. */
const B: Record<string, (t: Track) => Task[]> = {
	law: (t) => (t === 'ext' ? [
		{ id: 'le1', t: 'الأساسيات والمصادر، والفروق بين المدني والتجاري', d: 'من أكتر الحتت اللي بتيجي صح وغلط.', item: 'law-ext' },
		{ id: 'le2', t: 'الأعمال التجارية وشروط التاجر', d: 'المنفردة والاحتراف، والاعتياد والاستقلال والارتزاق.', ask: 'اشرحلي شروط اكتساب صفة التاجر في القانون' },
		{ id: 'le3', t: 'السجل التجاري والدفاتر التجارية', d: 'مين ملزم بالقيد، وأنواع الدفاتر وحجيتها.', item: 'law-ext-exam' },
		{ id: 'le4', t: 'الشركات: الأركان والشخصية المعنوية', d: 'والمادة 505 مدني بنصها.', ask: 'اشرحلي أركان عقد الشركة في القانون' },
		{ id: 'le5', t: 'المساهمة وذات المسئولية المحدودة والانقضاء', d: 'الخصائص والأرقام: 3 و50.', ask: 'خصائص شركة المساهمة في القانون' },
		{ id: 'le6', t: 'محاكاة الانتساب 2027', d: '50 صح وغلط + 50 اختيار، حلّه كله مرة واحدة زي اللجنة.', item: 'law-mock-ext' },
		{ id: 'le7', t: 'الأرقام والفخاخ، وتنام بدري', d: '505، و3، و50، و18 و21 سنة.', ask: 'أرقام القانون' }
	] : [
		{ id: 'lr1', t: 'الأساسيات والمصادر، والفروق التسعة', d: 'أول بابين في الملخص.', item: 'law-reg' },
		{ id: 'lr2', t: 'الأعمال التجارية وشروط التاجر', d: 'المنفردة والتبعية والاحتراف.', ask: 'اشرحلي شروط اكتساب صفة التاجر في القانون' },
		{ id: 'lr3', t: 'الشركات: الأركان والشخصية المعنوية والانقضاء', d: 'والمادة 505 مدني بالرقم والنص.', ask: 'اشرحلي أركان عقد الشركة في القانون' },
		{ id: 'lr4', t: 'مقالي 1 لـ 5: الأعمال التجارية والتاجر', d: 'العناوين الأول، وبعدين تكتبها بأسلوبك.', ask: 'أسئلة القانون العشرة' },
		{ id: 'lr5', t: 'مقالي 6 لـ 10: الشركات', d: 'التعدد، والحصص، والشخصية، والتضامن، والتوصية.', ask: 'أسئلة القانون العشرة' },
		{ id: 'lr6', t: 'محاكاة الانتظام 2027', d: '50 اختيار + المقاليين، حلّه كله مرة واحدة زي اللجنة.', item: 'law-mock-reg' },
		{ id: 'lr7', t: 'الأرقام والفخاخ، وتنام بدري', d: '505، و3، و50، و18 و21 سنة.', ask: 'أرقام القانون' }
	]),
	mkt: () => [
		{ id: 'm1', t: 'الفصل الأول: مفهوم التسويق', d: 'ده والترويج أهم فصلين.', item: 'mkt-pdf' },
		{ id: 'm2', t: 'الرسومات والمقارنات', d: 'مقالي 20 درجة من قايمة محددة.', item: 'mkt-pdf' },
		{ id: 'm3', t: 'الترويج، وامتحان سريع', d: 'وبعده باقي الفصول للصح والخطأ.', item: 'mkt-try' },
		{ id: 'm4', t: 'الامتحان النهائي التجريبي', d: 'بشكل الامتحان بالظبط، وتنام بدري.', item: 'mkt-exam' }
	],
	stat: () => [
		{ id: 's1', t: 'أهم حاجة في الإحصاء', d: 'القوانين والأبواب المقررة.', ask: 'إيه أهم حاجة في الإحصاء؟' },
		{ id: 's2', t: 'شكل الامتحان', d: 'على مسارك.', ask: 'شكل امتحان الإحصاء إيه؟' }
	],
	eco: () => [
		{ id: 'e1', t: 'القوانين وشكل الامتحان', d: 'أول المراجعة.', item: 'eco-pdf' },
		{ id: 'e2', t: 'أهم حاجة في الاقتصاد', d: 'على مسارك.', ask: 'إيه أهم حاجة في الاقتصاد؟' },
		{ id: 'e3', t: 'بنك الاختيارات والمقالي المحلول', d: 'حلّهم في ورقة وصحّح نفسك.', item: 'eco-pdf' }
	],
	prod: () => [PROD.full, PROD.q2, PROD.essay],
	acc: () => [{ id: 'a1', t: 'التمارين الأربعة', d: 'التكوين والتوزيع والانضمام والانفصال.', item: 'acc-pdf' }, { id: 'a2', t: 'محاكاة الامتحان', d: '40 سؤال بالتصحيح.', item: 'acc-2027' }]
};

/** الخطة من النهارده لحد ليلة الامتحان، متقسمة على الأيام اللي فاضلة فعلًا */
export function planDays(s: Subject, track: Track, now = new Date()): Day[] {
	const left = daysLeft(s.exam, now);
	if (left < 0) return [];
	if (left === 0) { const t = examDayTasks(s, now, track); return t.length ? [{ t: 'النهارده قبل الامتحان', date: dateText(s.exam), today: true, tasks: t }] : []; }
	const tasks = B[s.id](track);
	const main = tasks.slice(0, -1), end = tasks[tasks.length - 1];
	const out: Day[] = Array.from({ length: Math.min(left, 7) }, (_, i) => {
		const d = new Date(now.getTime() + i * DAY);
		return { t: i === 0 ? 'النهارده' : i === 1 ? 'بكرة' : '', date: dateText(d.toISOString()), today: i === 0, tasks: [] as Task[] };
	});
	out.forEach((x) => (x.t ||= x.date));
	main.forEach((x, i) => out[Math.min(out.length - 1, Math.floor((i * out.length) / main.length))].tasks.push(x));
	out[out.length - 1].tasks.push(end);
	return out.filter((x) => x.tasks.length);
}

export function planText(s: Subject, track: Track, now = new Date()): string {
	const ds = planDays(s, track, now);
	return ds.map((d) => `<b>${d.t}${d.today || d.t === d.date ? '' : ` (${d.date})`}</b>\n${d.tasks.map((t) => `• ${t.t}`).join('\n')}`).join('\n\n');
}
/** للواتساب: نفس الخطة نص عادي */
export function planShare(s: Subject, track: Track, now = new Date()): string {
	return `خطة ${s.short} (الامتحان ${whenText(daysLeft(s.exam, now))}، ${dateText(s.exam)} الساعة 10)\n\n${planText(s, track, now).replace(/<\/?b>/g, '*')}\n\nمن دُفعة: https://m61881476-cmd.github.io/dofaa/`;
}
export const subjectById = (id: string) => SUBJECTS.find((x) => x.id === id);
