/* واتساب: بنجهّز الرسالة بس، والطالب هو اللي بيختار يبعتها لمين ويدوس إرسال. مفيش دخول على حسابه ولا قراية من شاته. */
import { nextExam } from './finals.ts';
import { planShare } from './plan.ts';
import { ESSAYS } from './essay.ts';
import type { Track } from './chat.ts';

export function waText(what: 'plan' | 'essay', track: Track, now: Date): string {
	const s = nextExam(now);
	if (!s) return '';
	const e = ESSAYS[s.id];
	if (what === 'essay' && e) return `*مقالي ${s.short} بالإجابة النموذجية*\n\n${e.q}\n\n${e.secs.map((x) => `*${x.t}*\n${x.x.replace(/<\/?b>/g, '')}`).join('\n\n')}\n\nمن دُفعة: https://m61881476-cmd.github.io/dofaa/`;
	return planShare(s, track, now);
}
export function shareWa(what: 'plan' | 'essay', track: Track, now: Date) {
	const t = waText(what, track, now);
	if (t) open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
}
