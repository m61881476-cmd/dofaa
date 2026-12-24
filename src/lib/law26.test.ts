import { describe, it, expect } from 'vitest';
import { LAW26, asked26 } from './law26.ts';
import { LAW_CAN } from './exams/law-can.ts';
import { answer } from './ask.ts';
import { reply, plain } from './chat.ts';
import { ask, grade, tutorReset } from './tutor.ts';
import { essayText } from './law.ts';

const now = new Date('2026-12-24T18:00:00+02:00'), none = async () => { throw new Error('من غير ملفات'); };
/* الأسئلة بإملاء الورق نفسه: «الت»، «مسؤولية»، ومن غير همزات */
const PAPER: [string, string][] = [
	['هل يجوز اعتبار بيع سيارة، الت إلى البائع بطريق الميراث، بثمن يزيد عن ضعف ثمن شراؤها عملا تجاريا', 'مدني'],
	['اعتبار عمل المحاسب الذي يحقق ايرادا شهريا يزيد على مليون جنيها عملا مدنيا', 'مهنة حرة'],
	['دخول ناقص الأهلية شريكا في شركة توصية بسيطة', 'أهلية الاتجار'],
	['ان يتضمن عقد شركة التضامن اعفاء أحد الشركاء من تحمل نصيب في الخسائر', 'شرط الأسد'],
	['انقضاء شركة ذات المسؤولية المحدودة بسبب وفاة أحد الشركاء', 'ورث'],
	['تحدث عن الأهلية التجارية كشرط لاكتساب صفة التاجر موضحا مراحل الأهلية', '21 سنة'],
	['تحدث عن الخصائص المميزة للشركة ذات المسؤولية المحدودة', 'خمسين']
];
describe('امتحان القانون 2026', () => {
	it('الورقتين كاملين: 5 + 2 انتظام، و3 انتساب من العشرة', () => {
		expect(LAW26.map((p) => p.parts.map((x) => x.qs.length))).toEqual([[5, 2], [3]]);
		expect(LAW26[0].parts[0].qs.map((q) => q.v)).toEqual(['لا يجوز', 'يجوز', 'يجوز بشرط', 'لا يجوز', 'لا يجوز']);
		expect(LAW26[1].parts[0].qs.map((q) => q.essay)).toEqual([2, 8, 1]);
	});
	it('سَنَد بيجاوب على السؤال زي ما هو مكتوب في الورقة، للشعبتين', async () => {
		for (const [q, w] of PAPER) for (const track of ['reg', 'ext', ''] as const) { tutorReset(); const r = await answer(q, { now, track }, none); expect(plain(r.text), q).toContain(w); expect(r.weak, q).toBeFalsy(); }
		for (const q of LAW26[1].parts[0].qs) expect(reply(q.full, { now }).text).toBe(essayText(q.essay!));
		for (const p of LAW26) for (const s of p.parts) for (const q of s.qs) expect(asked26('هل ' + q.full)).toBe(q);
	});
	it('«امتحان القانون 2026» بيفتح الورقة، وامتحان مادة تانية لأ', () => {
		expect(reply('امتحان القانون 2026', { now, track: 'ext' }).text).toContain('ورقة الانتساب');
		expect(reply('امتحان التسويق 2026', { now }).text).not.toContain('ورقة');
		expect(reply('مراجعة المحاسبة', { now }).text).toContain('المحاسبة');
	});
	it('تدريب يجوز ولا لا: 15 موقف، والإجابة في الشات بنفس الكلمتين', () => {
		const qs = LAW_CAN.parts.flatMap((p) => p.qs);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
		tutorReset(); expect(ask(1, LAW_CAN).follow).toEqual(['يجوز', 'لا يجوز', 'مش عارف']);
		expect(grade('لا يجوز')!.text).toContain('برافو'); ask(2, LAW_CAN); expect(grade('يجوز')!.text).toContain('برافو');
		ask(3, LAW_CAN); expect(plain(grade('لا يجوز')!.text)).toContain('والصح يجوز'); tutorReset();
		expect(reply('اشرحلي حل سؤال 4 قانون يجوز ولا لا', { now }).text).toContain('شرط الأسد'); tutorReset();
	});
});
