import { describe, it, expect } from 'vitest';
import { LAW_EXP_REG, LAW_EXP_EXT, LAW_REG, LAW_EXT, type Exam } from './exams/acc-a.ts';
import { reply, plain } from './chat.ts';
import { tutorReset } from './tutor.ts';
import { findItem, forTrack, SUBJECTS } from './finals.ts';
import { norm } from './norm.ts';

const now = new Date('2026-12-24T18:00:00+02:00');
const qs = (e: Exam) => e.parts.flatMap((p) => p.qs);
const words = (e: Exam) => norm(JSON.stringify(e.parts));
describe('الامتحان المتوقع للقانون', () => {
	it('شكل السنة دي: انتظام 50 اختيار + 3 مقالي، وانتساب 50 + 50 من غير مقالي', () => {
		expect(qs(LAW_EXP_REG).map((q) => [q.n, q.o?.length])).toEqual(Array.from({ length: 50 }, (_, i) => [i + 1, 4]));
		expect(qs(LAW_EXP_EXT).map((q) => [q.n, q.o?.length])).toEqual(Array.from({ length: 100 }, (_, i) => [i + 1, i < 50 ? undefined : 4]));
		expect(LAW_EXP_EXT.noEssay).toBe(true);
		expect(LAW_EXP_REG.essay.q).toHaveLength(4);
		expect(LAW_EXP_REG.essay.answer.filter((x) => x.startsWith('<b>إجابة السؤال')).map(plain)).toEqual([expect.stringContaining('المدني'), expect.stringContaining('الاعتبارية'), expect.stringContaining('التضامن')]);
	});
	it('الإجابات موزعة بالتساوي ومفيش سؤال متكرر، ولا في المحاكاة القديمة', () => {
		for (const [e, old] of [[LAW_EXP_REG, LAW_REG], [LAW_EXP_EXT, LAW_EXT]] as const) {
			const m = qs(e).filter((q) => q.o), c = [0, 1, 2, 3].map((k) => m.filter((q) => q.a === k).length);
			expect(Math.max(...c) - Math.min(...c)).toBeLessThanOrEqual(4);
			for (const q of m) expect(new Set(q.o).size, q.q).toBe(4);
			const all = [...qs(e), ...qs(old)].map((q) => norm(q.q));
			expect(all.filter((x, i) => all.indexOf(x) !== i)).toEqual([]);
		}
		expect(qs(LAW_EXP_EXT).slice(0, 50).filter((q) => q.a === 0)).toHaveLength(25);
	});
	it('مفيش ولا سؤال من الملغي على كل شعبة', () => {
		expect(words(LAW_EXP_REG)).not.toMatch(/تاميم|اممت|التقادم الخمسي|السجل التجاري|دفتر|دفاتر/);
		expect(words(LAW_EXP_EXT)).not.toMatch(/مختلطا|القناصل|الفعليه للشركه|شركه الواقع|القرض البحري|بطلان نسبي/);
	});
	it('سَنَد بيفتحه لكل شعبة، وبيشرح أسئلته هو مش المحاكاة ولا الإنتاج', () => {
		expect(reply('الامتحان المتوقع للقانون', { now, track: 'ext' }).actions?.map((a) => a.to)).toEqual(['item:law-expected-ext']);
		expect(reply('الامتحان المتوقع', { now }).actions).toHaveLength(2);
		for (const id of ['law-expected-reg', 'law-expected-ext']) expect(findItem(id)).toBeTruthy();
		const law = SUBJECTS.find((s) => s.id === 'law')!;
		expect(forTrack(law.items, 'ext').some((i) => i.id === 'law-expected-reg')).toBe(false);
		for (const e of [LAW_EXP_REG, LAW_EXP_EXT]) for (const q of qs(e)) { tutorReset(); expect(plain(reply(`اشرحلي حل سؤال ${q.n} ${e.tag}`, { now }).text), q.q).toContain(plain(q.q)); }
		tutorReset();
	});
});
