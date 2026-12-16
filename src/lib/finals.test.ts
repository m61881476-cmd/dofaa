import { describe, it, expect } from 'vitest';
import { SUBJECTS, daysLeft, nextExam, whenText, findItem } from './finals.ts';
import { reply } from './chat.ts';
import { levelOf } from './xp.svelte.ts';
import { existsSync } from 'node:fs';

describe('finals', () => {
	it('every review file exists in static/', () => {
		for (const s of SUBJECTS) for (const i of s.items) {
			expect(existsSync('static/' + i.file), i.file).toBe(true);
			if (i.poster) expect(existsSync('static/' + i.poster)).toBe(true);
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
		expect(r.action?.to).toBe('study');
		expect(reply('عايز أراجع تسويق').action?.to).toBe('study');
		expect(reply('سجل المحاضرة').action?.to).toBe('record');
		expect(reply('أنا عامل إيه؟', { xp: 120, level: 'طالب' }).text).toContain('120');
	});
	it('levels go up with xp', () => {
		expect(levelOf(0).cur.name).toBe('مستجد');
		expect(levelOf(120).cur.name).toBe('طالب');
		expect(levelOf(5000).next).toBeUndefined();
	});
});
