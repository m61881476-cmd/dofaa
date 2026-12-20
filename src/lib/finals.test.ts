import { describe, it, expect } from 'vitest';
import { SUBJECTS, daysLeft, nextExam, whenText, findItem } from './finals.ts';
import { reply } from './chat.ts';
import { levelOf } from './xp.svelte.ts';
import { existsSync } from 'node:fs';
import { EXAMS } from './exams/acc-a.ts';

describe('exam acc-a', () => {
	it('has 40 numbered questions with valid answers', () => {
		const qs = EXAMS['acc-a'].parts.flatMap((p) => p.qs);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
		for (const q of qs) expect(q.a).toBeLessThan(q.o ? q.o.length : 2);
	});
});

describe('finals', () => {
	it('every review file exists in static/', () => {
		for (const s of SUBJECTS) for (const i of s.items) {
			if (i.kind === 'paper' || i.kind === 'quiz') expect(EXAMS[i.file], i.file).toBeTruthy();
			else expect(existsSync('static/' + i.file), i.file).toBe(true);
		}
	});
	it('ids are unique', () => {
		const ids = SUBJECTS.flatMap((s) => s.items.map((i) => i.id));
		expect(new Set(ids).size).toBe(ids.length);
		expect(findItem('mkt-exam')?.s.id).toBe('mkt');
	});
	it('counts down to the next exam', () => {
		const now = new Date('2026-12-16T12:00:00+02:00');
		expect(nextExam(now)?.id).toBe('acc');
		expect(daysLeft('2026-12-19T10:00:00+02:00', now)).toBe(3);
		expect(nextExam(new Date('2026-12-20T09:00:00+02:00'))?.id).toBe('prod');
		expect(nextExam(new Date('2027-02-01'))).toBeUndefined();
		expect(whenText(1)).toBe('بكرة');
	});
	it('answers exam dates and points to the reviews', () => {
		const now = new Date('2026-12-16T12:00:00+02:00');
		const r = reply('امتحان القانون امتى؟', { now });
		expect(r.text).toContain('القانون');
		expect(r.actions?.[0].to).toBe('study');
		expect(reply('عايز أراجع تسويق').actions?.[0].to).toBe('study');
		expect(reply('سجل المحاضرة').actions?.[0].to).toBe('record');
		expect(reply('أنا عامل إيه؟', { xp: 120, level: 'طالب' }).text).toContain('120');
	});
	it('levels go up with xp', () => {
		expect(levelOf(0).cur.name).toBe('مستجد');
		expect(levelOf(120).cur.name).toBe('طالب');
		expect(levelOf(5000).next).toBeUndefined();
	});
});

import { menu, START, parts } from './chat.ts';
describe('brain', () => {
	const fallback = reply('xyz').text;
	it('answers every question in the menu and the start chips', () => {
		const qs = [...menu().flatMap((g) => g.q), ...START];
		for (const q of qs) expect(reply(q, { track: 'reg' }).text, q).not.toBe(fallback);
	});
	it('menu questions go to the right character', () => {
		for (const g of menu()) for (const q of g.q) if (g.who === 'wanas') expect(reply(q).who, q).toBe('wanas');
	});
	it('uses the track and asks for it when missing', () => {
		const r = reply('شكل امتحان القانون إيه؟');
		expect(r.text).toContain('انتظام');
		expect(r.text).toContain('انتساب');
		expect(r.actions?.map((a) => a.to)).toEqual(['track:reg', 'track:ext']);
		const e = reply('شكل امتحان القانون إيه؟', { track: 'ext' });
		expect(e.text).not.toContain('<b>انتظام:</b>');
		expect(e.think?.length).toBeGreaterThan(1);
		expect(e.follow?.length).toBeGreaterThan(0);
	});
	it('renders only <b> as bold, no other markup', () => {
		expect(parts('a <b>b</b> <i>c</i><script>x</script>')).toEqual([{ t: 'a ', b: false }, { t: 'b', b: true }, { t: ' cx', b: false }]);
	});
});

describe('duet', () => {
	it('explains an exam question and hands off to wanas', () => {
		const r = reply('اشرحلي حل سؤال ١٥');
		expect(r.who).toBe('sanad');
		expect(r.text).toContain('(ب) 12,720');
		expect(r.then?.who).toBe('wanas');
	});
	it('tutor: reads the question, waits, then corrects step by step', () => {
		const a = reply('اشرحلي سؤال 15');
		expect(a.text).toContain('احسبها إنت الأول');
		expect(a.text).toContain('12,720');
		const w = reply('ألف 14,000');
		expect(w.text).toContain('والصح <b>(ب) 12,720 دائن</b>');
		expect(w.text).toContain('خطوة خطوة');
		const n = reply('كمل');
		expect(n.text).toContain('سؤال 16');
		const ok = reply('15730');
		expect(ok.text).toContain('صح ✓');
		const tf = reply('سؤال 2');
		expect(tf.text).toContain('صح ولا خطأ');
		expect(reply('خطأ').text).toContain('صح ✓');
		reply('سؤال 10');
		expect(reply('مش عارف').text).toContain('45,000');
		reply('سؤال 13');
		expect(reply('بي').text).toContain('والصح');
	});
	it('quiz request opens the interactive model and sanad follows', () => {
		const r = reply('امتحنّي محاسبة');
		expect(r.who).toBe('wanas');
		expect(r.then?.who).toBe('sanad');
	});
});

import { spoken } from './voice.svelte.ts';
describe('voice', () => {
	it('reads numbers and math aloud cleanly', () => {
		expect(spoken('والصح <b>(ب) 12,720 دائن</b> ✓')).toBe('والصح ب، 12720 دائن');
		expect(spoken('15,000 + 20,000 = 35,000')).toBe('15000 زائد 20000 يساوي 35000');
		expect(spoken('16,000 × 12% × 8/12')).toBe('16000 في 12 في المية في 8 على 12');
		expect(spoken('في 31/12/2026 🔥')).toBe('في 31 شهر 12 سنة 2026');
	});
});

import { PROD_A } from './exams/prod-a.ts';
describe('prod exam', () => {
	it('has 46 statements, 70 counted points, essay first', () => {
		const qs = PROD_A.parts.flatMap((p) => p.qs);
		expect(qs.length).toBe(46);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 46 }, (_, i) => i + 1));
		expect(PROD_A.parts.reduce((a, p) => a + (p.extra ? 0 : (p.pts ?? 1) * p.qs.length), 0)).toBe(70);
		expect(qs.map((q) => q.a).join('')).toBe('0110101001' + '010110' + '011001' + '011100' + '010101' + '010011' + '001110');
	});
	it('sanad tutors production questions too', () => {
		const a = reply('اشرحلي سؤال 18 انتاج');
		expect(a.text).toContain('13,333');
		expect(reply('صح').text).toContain('7,500');
		expect(reply('اشرحلي حل سؤال 34 إنتاج').text).toContain('60');
	});
});

import { PROD_B } from './exams/prod-b.ts';
describe('prod expected exam (2023 style)', () => {
	it('has 82 statements numbered 1..82, 70 counted points, essay first', () => {
		const qs = PROD_B.parts.flatMap((p) => p.qs);
		expect(qs.length).toBe(82);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 82 }, (_, i) => i + 1));
		expect(PROD_B.parts.reduce((a, p) => a + (p.extra ? 0 : (p.pts ?? 1) * p.qs.length), 0)).toBe(70);
		expect(qs.map((q) => q.a).join('')).toBe('1111101000010101000011010101001100011001100010100110001001010110101001101010011000');
		expect(PROD_B.essayFirst).toBe(true);
	});
	it('sanad tutors the expected exam when asked', () => {
		const a = reply('اشرحلي سؤال 34 الامتحان المتوقع');
		expect(a.text).toContain('38');
	});
});

import { PROD_C } from './exams/prod-c.ts';
describe('prod real 2023 exam', () => {
	it('keeps the paper numbers, 45 counted statements and the checked key', () => {
		const qs = PROD_C.parts.flatMap((p) => p.qs);
		expect(qs.length).toBe(51);
		expect(new Set(qs.map((q) => q.n)).size).toBe(51);
		expect(PROD_C.parts.reduce((a, p) => a + (p.extra ? 0 : (p.pts ?? 1) * p.qs.length), 0)).toBe(45);
		expect(qs.map((q) => q.a).join('')).toBe('111111111010011110111000111101011111101000010010010');
	});
	it('sanad tutors it', () => {
		expect(reply('اشرحلي سؤال 71 امتحان 2023').text).toContain('55');
	});
});

describe('quiz «sanad explain» button picks the right exam', () => {
	it('routes by the exam tag', () => {
		expect(reply('اشرحلي حل سؤال 71 إنتاج امتحان 2023').text).toContain('55');
		expect(reply('اشرحلي حل سؤال 34 إنتاج الامتحان المتوقع').text).toContain('38');
	});
});
