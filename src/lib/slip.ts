/* رد فعل العيلة على الغلط. مش كل غلطة ليها حركة:
   🔥 نار  = غلطت مرتين في نفس الحاجة.
   💥 POW = معلومة مينفعش تتنسي (أرقام المواد والقواعد اللي بتيجي على طول).
   😹 مِشمِش = اختيار مش منطقي خالص (مكتوب بإيدنا سؤال سؤال)، ومرة كل دقيقتين بالكتير.
   والشرح بيظهر دايمًا مع أي واحدة فيهم. */
import { load, save } from './store.ts';
export type React = 'fire' | 'pow' | 'cat';

/** الاختيارات اللي مش منطقية: رقم السؤال ← أرقام الاختيارات (0 = أ) */
const SILLY: Record<string, Record<number, number[]>> = {
	'law-reg': { 9: [3], 21: [3], 22: [0], 27: [0], 36: [2], 49: [2] },
	'law-ext': { 14: [0], 62: [0], 71: [0], 83: [0, 2], 85: [3], 88: [1] }
};
/** المهم جدًا جدًا */
const VITAL: Record<string, number[]> = {
	'law-reg': [7, 8, 28, 32, 39, 41, 50],
	'law-ext': [5, 42, 52, 53, 55, 56, 75, 78, 97, 98]
};
/** أسئلة مختلفة بتسأل عن نفس المعلومة */
const SAME: Record<string, number[][]> = {
	'law-reg': [[27, 28, 29]],
	'law-ext': [[26, 92], [39, 88], [31, 80], [34, 84], [36, 86], [14, 62]]
};
export const isVital = (ex: string, n: number) => !!VITAL[ex]?.includes(n);
export const keyOf = (ex: string, n: number) => { const g = SAME[ex]?.findIndex((x) => x.includes(n)) ?? -1; return g >= 0 ? `${ex}:g${g}` : `${ex}:${n}`; };

/** times: غلط في الحاجة دي كام مرة ومعاهم دي. catAgo: من كام ثانية مِشمِش ضحكت آخر مرة */
export function judge(ex: string, n: number, pick: number, times: number, catAgo: number): React | null {
	if (times >= 2) return 'fire';
	if (isVital(ex, n)) return 'pow';
	if (SILLY[ex]?.[n]?.includes(pick) && catAgo > 120) return 'cat';
	return null;
}
/** بيسجّل الغلطة على الموبايل ويرجّع رد الفعل */
export function slip(ex: string, n: number, pick: number, now = Date.now()): React | null {
	const all = load<Record<string, number>>('slips', {}), k = keyOf(ex, n);
	all[k] = (all[k] ?? 0) + 1; save('slips', all);
	const r = judge(ex, n, pick, all[k], (now - load<number>('catAt', 0)) / 1000);
	if (r === 'cat') save('catAt', now);
	return r;
}
/** جاوبها صح: اتقفلت، والعدّاد بيرجع صفر */
export function fixed(ex: string, n: number) { const all = load<Record<string, number>>('slips', {}), k = keyOf(ex, n); if (k in all) { delete all[k]; save('slips', all); } }

export const REACT: Record<React, { b: string; s: string }> = {
	fire: { b: 'تاني مرة في نفس الحتة!', s: 'مَرَح ولّع 🔥 نطفّيها سوا: اقرا السبب ده براحة وقوله بصوتك.' },
	pow: { b: 'دي مينفعش تتنسي', s: 'معلومة مهمة جدًا. احفظها قبل ما تكمّل.' },
	cat: { b: 'مِشمِش مش قادرة 😹', s: 'بتهزّر معاك بس. بصّ على السبب وهتضحك إنت كمان.' }
};
