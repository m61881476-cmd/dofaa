import { describe, it, expect } from 'vitest';
import { unacked } from './updates.ts';

const it3 = [
	{ id: 'a', date: '2026-12-20', title: '', body: '' },
	{ id: 'b', date: '2026-12-19', title: '', body: '' },
	{ id: 'c', date: '2026-11-01', title: '', body: '' }
];
describe('شيت الجديد', () => {
	const now = new Date('2026-12-20T03:00:00+02:00').getTime();
	it('بيظهر لحد «تمام»: اللي ماتدسش عليه بس، وآخر 14 يوم', () => {
		expect(unacked(it3, [], now).map((u) => u.id)).toEqual(['a', 'b']);
		expect(unacked(it3, ['a'], now).map((u) => u.id)).toEqual(['b']);
		expect(unacked(it3, ['a', 'b'], now)).toEqual([]);
	});
});
