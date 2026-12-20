/* المكتبة: كل اللي نزل على دُفعة (ملخصات وامتحانات) في شبكة واحدة، مع «مقترحة» و«المفضلة». */
import { SUBJECTS, nextExam, type Item, type Subject } from './finals.ts';

export type Entry = { s: Subject; i: Item };
export const ALL: Entry[] = SUBJECTS.flatMap((s) => s.items.map((i) => ({ s, i })));

/** اسم النوع اللي بيتكتب تحت الكارت */
export const kindLabel = (k: Item['kind']) => (k === 'read' ? 'ملخص مكتوب' : k === 'quiz' ? 'امتحان بالشرح' : k === 'paper' ? 'ورقة امتحان' : 'امتحان تفاعلي');
/** الكلمة اللي جوه الورقة على الكارت */
export const badge = (k: Item['kind']) => (k === 'read' ? 'ملخص' : k === 'quiz' ? 'تفاعلي' : k === 'paper' ? 'ورقة' : 'امتحان');

/** مقترحة: حاجات أقرب امتحان (اللي لسه ماخلصتهاش الأول)، وبعدها الجديد في المواد التانية */
export function suggest(done: string[], fresh: string[] = [], now = new Date()): Entry[] {
	const n = nextExam(now);
	const near = n ? ALL.filter((e) => e.s.id === n.id) : [];
	const open = (e: Entry) => new Date(e.s.exam).getTime() + 2 * 3600_000 > now.getTime();
	const rest = ALL.filter((e) => e.s.id !== n?.id && fresh.includes(e.i.id) && open(e));
	const order = (a: Entry, b: Entry) => Number(done.includes(a.i.id)) - Number(done.includes(b.i.id));
	return [...near.sort(order), ...rest];
}

/** الجديد: اللي اتضاف في updates.json آخر 4 أيام */
export const recent = (items: { item?: string; date: string }[], now = Date.now()) =>
	items.filter((u) => u.item && now - new Date(u.date).getTime() < 4 * 86_400_000).map((u) => u.item as string);
