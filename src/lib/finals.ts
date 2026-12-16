/* المراجعات النهائية: منسوخة زي ما هي من مذاكِر (ملفات PDF وامتحانات وفيديوهات)، من غير أي تحويل.
   ومواعيد الامتحانات من جدول الفاينل الرسمي (الفرقة التانية، انتظام وانتساب، من 10 لـ 12 الضهر). */

export type Kind = 'pdf' | 'exam' | 'video';
export type Item = { id: string; kind: Kind; title: string; note: string; file: string; poster?: string };
export type Subject = { id: string; name: string; short: string; emoji: string; color: string; exam: string; items: Item[] };

export const SUBJECTS: Subject[] = [
	{
		id: 'acc', name: 'محاسبة شركات الأشخاص', short: 'المحاسبة', emoji: '🧾', color: '#34c759', exam: '2026-12-19T10:00:00+02:00',
		items: [
			{ id: 'acc-review', kind: 'video', title: 'سَنَد بيراجعلك المحاسبة', note: 'فيديو مراجعة', file: 'finals/video/acc-review.mp4', poster: 'finals/video/acc-review.jpg' },
			{ id: 'acc-final', kind: 'video', title: 'رحلة المراجعة النهائية', note: 'فيديو', file: 'finals/video/acc-final.mp4', poster: 'finals/video/acc-final.jpg' },
			{ id: 'acc-pdf', kind: 'pdf', title: 'المراجعة النهائية (انتظام)', note: 'PDF · 18 صفحة', file: 'finals/files/acc-reg-final.pdf' },
			{ id: 'acc-exam', kind: 'exam', title: 'الامتحان المتوقع', note: 'امتحان تفاعلي', file: 'finals/acc-exam.html' }
		]
	},
	{
		id: 'prod', name: 'إدارة الإنتاج والعمليات', short: 'الإنتاج', emoji: '🏭', color: '#ff9500', exam: '2026-12-22T10:00:00+02:00',
		items: [{ id: 'prod-pdf', kind: 'pdf', title: 'المراجعة والامتحان المتوقع', note: 'PDF · 12 صفحة', file: 'finals/files/prod-exam.pdf' }]
	},
	{
		id: 'law', name: 'قانون الأعمال (التجاري)', short: 'القانون', emoji: '⚖️', color: '#af52de', exam: '2026-12-26T10:00:00+02:00',
		items: [
			{ id: 'law-reg', kind: 'pdf', title: 'ملخص المراجعة (انتظام)', note: 'PDF · 7 صفحات', file: 'finals/files/law-reg-summary.pdf' },
			{ id: 'law-ext', kind: 'pdf', title: 'ملخص المراجعة (انتساب)', note: 'PDF · 15 صفحة', file: 'finals/files/law-ext-summary.pdf' },
			{ id: 'law-ext-exam', kind: 'pdf', title: 'الامتحان المتوقع (انتساب)', note: 'PDF · 11 صفحة', file: 'finals/files/law-ext-exam.pdf' },
			{ id: 'law-exam', kind: 'exam', title: 'امتحان تجريبي', note: 'امتحان تفاعلي', file: 'finals/law.html' }
		]
	},
	{
		id: 'mkt', name: 'إدارة التسويق', short: 'التسويق', emoji: '📣', color: '#ff2d55', exam: '2026-12-29T10:00:00+02:00',
		items: [
			{ id: 'mkt-pdf', kind: 'pdf', title: 'المراجعة والامتحان المتوقع', note: 'PDF · 12 صفحة', file: 'finals/files/mkt-exam.pdf' },
			{ id: 'mkt-exam', kind: 'exam', title: 'الامتحان النهائي التجريبي', note: 'امتحان تفاعلي بشكل الامتحان', file: 'finals/mkt-exam.html' },
			{ id: 'mkt-try', kind: 'exam', title: 'امتحان تسويق سريع', note: 'امتحان تفاعلي', file: 'finals/mkt.html' }
		]
	},
	{ id: 'stat', name: 'مبادئ الإحصاء', short: 'الإحصاء', emoji: '📊', color: '#5ac8fa', exam: '2027-01-02T10:00:00+02:00', items: [] },
	{
		id: 'eco', name: 'التحليل الاقتصادي الكلي', short: 'الاقتصاد', emoji: '📈', color: '#007aff', exam: '2027-01-05T10:00:00+02:00',
		items: [{ id: 'eco-pdf', kind: 'pdf', title: 'المراجعة والامتحان المتوقع', note: 'PDF · 11 صفحة', file: 'finals/files/eco-exam.pdf' }]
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

export const findItem = (id: string) => SUBJECTS.flatMap((s) => s.items.map((i) => ({ s, i }))).find((x) => x.i.id === id);
