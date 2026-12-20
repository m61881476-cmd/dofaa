import { describe, it, expect } from 'vitest';
import { ALL, suggest, recent, kindLabel } from './library.ts';

describe('المكتبة', () => {
	it('فيها كل حاجات المواد', () => {
		expect(ALL.some((e) => e.i.id === 'prod-2023')).toBe(true);
		expect(new Set(ALL.map((e) => e.i.id)).size).toBe(ALL.length);
	});
	it('مقترحة = مادة أقرب امتحان، واللي خلص يتأخر', () => {
		const now = new Date('2026-12-20T12:00:00+02:00');
		const s = suggest(['prod-expected'], [], now);
		expect(s.every((e) => e.s.id === 'prod')).toBe(true);
		expect(s.at(-1)?.i.id).toBe('prod-expected');
	});
	it('الجديد آخر 4 أيام بس', () => {
		const now = new Date('2026-12-20T12:00:00+02:00').getTime();
		expect(recent([{ item: 'a', date: '2026-12-19' }, { item: 'b', date: '2026-12-10' }, { date: '2026-12-20' }], now)).toEqual(['a']);
	});
	it('أسماء الأنواع', () => expect(kindLabel('quiz')).toBe('امتحان بالشرح'));
});
