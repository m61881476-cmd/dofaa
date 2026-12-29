import { describe, it, expect } from 'vitest';
import { sceneFor, LINES, CLOSET, nextLook } from './scenes.ts';
import { judge, silly, isVital, keyOf } from './slip.ts';
import { EXAMS } from './exams/acc-a.ts';

const at = (s: string) => new Date(`${s}:00`);
describe('المشهد المناسب في وقته', () => {
	it('الأهم بيكسب', () => {
		expect(sceneFor(at('2026-12-23T20:00'), { first: true })).toBe('sky');
		expect(sceneFor(at('2026-12-24T20:00'))).toBe('tea');
		expect(sceneFor(at('2026-12-25T20:00'))).toBe('wizard');
		expect(sceneFor(at('2026-12-26T08:00'))).toBe('suit');
		expect(sceneFor(at('2026-12-26T13:00'))).toBe('disco');
		expect(sceneFor(at('2026-12-27T09:00'))).toBe('rocket');
		expect(sceneFor(at('2026-12-27T12:00'), { prep: true })).toBe('laptop');
		expect(sceneFor(at('2026-12-24T20:00'), { gap: 3 })).toBe('hoodie');
		expect(sceneFor(at('2026-12-25T15:30'))).toBe('ball');
	});
	it('كل مشهد مرسوم بييجي فعلًا', () => {
		const got = new Set<string>(['clue', 'wallet']);
		for (const m of [11, 13, 18]) for (let d = 1; d < 32; d++) for (let h = 0; h < 24; h++) for (const c of [{}, { first: true }, { gap: 2 }, { prep: true }]) got.add(sceneFor(new Date(2026, m, d, h), c));
		expect([...got].sort()).toEqual(Object.keys(LINES).sort());
	});
});
it('«غيّر اللبس» بيلفّ على كل الأطقم ويرجع للأول، ومن أي مشهد', () => {
	let x = CLOSET[0]; const got = new Set([x]);
	for (let i = 1; i < CLOSET.length; i++) got.add((x = nextLook(x)));
	expect(got.size).toBe(CLOSET.length); expect(nextLook(x)).toBe(CLOSET[0]); expect(nextLook('tea')).toBe(CLOSET[0]);
});
describe('رد الفعل على الغلط', () => {
	it('القطة للاختيار الغبي بس، ومعاها السبب', () => {
		expect(judge('law-reg', 21, 3, 1)).toBe('cat');
		expect(judge('law-reg', 21, 0, 1)).toBeNull();
		expect(silly('law-reg', 21, 3)).toContain('مرة واحدة');
		expect(silly('law-reg', 21, 0)).toBeUndefined();
	});
	it('المرة التانية نار، والمهم POW', () => {
		expect(judge('law-reg', 7, 0, 1)).toBe('pow');
		expect(judge('law-reg', 7, 0, 2)).toBe('fire');
		expect(judge('acc-a', 3, 0, 2)).toBe('fire');
		expect(keyOf('law-ext', 26)).toBe(keyOf('law-ext', 92));
	});
	it('مفيش قطة على إجابة صح، وأقلية بس من الأسئلة ليها حركة من أول غلطة', () => {
		for (const id of ['law-reg', 'law-ext']) {
			const qs = EXAMS[id].parts.flatMap((p) => p.qs); let n = 0;
			for (const q of qs) { expect(judge(id, q.n, q.a, 1) === 'cat').toBe(false); if (isVital(id, q.n) || [0, 1, 2, 3].some((i) => judge(id, q.n, i, 1) === 'cat')) n++; }
			expect(n / qs.length).toBeLessThan(0.35);
		}
	});
});
