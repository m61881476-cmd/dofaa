import { describe, it, expect } from 'vitest';
import { seasonNow, SEASONS } from './season.ts';
const at = (s: string) => Date.parse(s);
describe('وضع المادة الجاية', () => {
	it('بعد الإنتاج الساعة 12 بيقلب قانون', () => {
		expect(seasonNow(at('2026-12-22T11:59:00+02:00'))).toBe('');
		expect(seasonNow(at('2026-12-22T12:00:00+02:00'))).toBe('law');
	});
	it('كل امتحان بيقلب على اللي بعده الساعة 12', () => {
		expect(seasonNow(at('2026-12-26T11:00:00+02:00'))).toBe('law');
		expect(seasonNow(at('2026-12-26T12:00:00+02:00'))).toBe('mkt');
		expect(seasonNow(at('2026-12-29T12:01:00+02:00'))).toBe('stat');
		expect(seasonNow(at('2027-01-02T12:01:00+02:00'))).toBe('eco');
		expect(seasonNow(at('2027-01-05T12:01:00+02:00'))).toBe('end');
	});
	it('كل مادة ليها مشهد مختلف', () => {
		const sc = Object.values(SEASONS).map((s) => s.scene);
		expect(new Set(sc).size).toBe(sc.length);
	});
});
