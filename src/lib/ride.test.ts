import { describe, it, expect } from 'vitest';
import { LOOP, ground, rider } from './ride.ts';
import { XP } from './xp.svelte.ts';
import updates from '../../static/data/updates.json';

describe('مشهد الزحليقة', () => {
	const L = 74 * LOOP;
	it('الأرض بتتكرر من غير قطع', () => { for (let x = 0; x < L; x += 13) expect(ground(x + L)).toBeCloseTo(ground(x), 6); });
	it('مفيش نطّة مفاجئة في مكان المتزحلق ولا هو طاير ولا وهو نازل', () => {
		for (let x = 1; x < L; x++) expect(Math.abs(rider(x, 2, 44).y - rider(x - 1, 2, 44).y)).toBeLessThan(4);
	});
});
describe('الهدية', () => {
	it('بتيجي مع مستوى جديد بس، مش مع كل نقطة', () => {
		const x = new XP();
		x.xp = 0; x.badges = ['owl', 'exam'];
		x.add(10, 'أي حاجة'); expect(x.gift).toBeNull();
		x.add(95, 'امتحان'); expect(x.gift).toEqual({ level: 1 });
		x.openGift(); expect(x.gift).toBeNull();
	});
	it('كل إطلاق كبير فيه 2 لـ 4 سطور', () => {
		for (const u of updates.items as { big?: { points: unknown[] } }[]) if (u.big) { expect(u.big.points.length).toBeGreaterThan(1); expect(u.big.points.length).toBeLessThan(5); }
	});
});
