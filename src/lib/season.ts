/* وضع المادة الجاية: الساعة 12 الضهر يوم كل امتحان، دُفعة كله بيقلب على المادة اللي بعدها (finals.nextExam)،
   وكارت «المادة الجاية بدأت» بيظهر مرة واحدة عند كل تبديل، بمشهد مختلف لكل مادة، وسَنَد ووَنَس بيقدّموه.
   بعد آخر امتحان: احتفال «6 من 6». الكلام والألوان والمشاهد هنا في مكان واحد. */
import { SUBJECTS, type Subject } from './finals.ts';

export type Scene = 'gavel' | 'board' | 'chart' | 'news' | 'party';
export type Season = { id: string; scene: Scene; title: string; sanad: string; wanas: string; c1: string; c2: string; ask: string };

export const SEASONS: Record<string, Season> = {
	law: { id: 'law', scene: 'gavel', title: 'الجلسة اتفتحت ⚖️', sanad: 'أهلًا بيك في المحكمة 🔨', wanas: 'وأنا جنبك نسمّع المقالي سوا 🤍', c1: '#3a1d5c', c2: '#af52de', ask: 'شكل امتحان القانون إيه؟' },
	mkt: { id: 'mkt', scene: 'board', title: 'الإعلان نزل 📣', sanad: 'من دلوقتي إحنا في التسويق', wanas: 'والمزيج التسويقي عليّا 😎', c1: '#5c0f24', c2: '#ff2d55', ask: 'شكل امتحان التسويق إيه؟' },
	stat: { id: 'stat', scene: 'chart', title: 'الأرقام بتتكلم 📊', sanad: 'هات المسائل وأنا أحلها معاك', wanas: 'وأنا أراجع القوانين وراك 📏', c1: '#0b3d47', c2: '#30b0c7', ask: 'شكل امتحان الإحصاء إيه؟' },
	eco: { id: 'eco', scene: 'news', title: 'عاجل: الاقتصاد 📈', sanad: 'آخر امتحان، ويلا نقفلها', wanas: 'والمنحنيات دي سهلة، هتشوف 📈', c1: '#0a2350', c2: '#007aff', ask: 'شكل امتحان الاقتصاد إيه؟' }
};

const HOUR = 3600_000;
const endsAt = (s: Subject) => new Date(s.exam).getTime() + 2 * HOUR;

/** المادة اللي شغالين عليها دلوقتي لو ليها كارت، أو 'end' بعد آخر امتحان، أو '' */
export function seasonNow(now = Date.now()): string {
	const cur = SUBJECTS.filter((s) => endsAt(s) > now).sort((a, b) => endsAt(a) - endsAt(b))[0];
	if (!cur) return 'end';
	return SEASONS[cur.id] ? cur.id : '';
}

/** المادة اللي قبلها (اللي امتحانها خلص الساعة 12 وقلب الكارت) */
export function before(id: string): Subject | undefined {
	const i = SUBJECTS.findIndex((s) => s.id === id);
	return i > 0 ? SUBJECTS[i - 1] : undefined;
}
