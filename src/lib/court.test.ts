import { describe, it, expect } from 'vitest';
import C from './court.json';
import { LAW10 } from './law.ts';

const txt = (i: number) => C.essays[i].a.map((l) => l.h + ' ' + l.x).join('\n');
describe('المقالي العشرة', () => {
	it('10 أسئلة: 4 من الكتاب الأول و6 من التاني، وكل سؤال بنصه وإجابته واللي يزوّده', () => {
		expect(C.essays.map((e) => e.b)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 2, 2]);
		for (const e of C.essays) { expect(e.full.startsWith('تحدث عن')).toBe(true); expect(e.a.length).toBeGreaterThan(1); expect(e.m.length).toBeGreaterThan(1); }
		expect(C.essays.length).toBe(LAW10.length);
	});
	it('الجمل اللي اتصلّحت من الملف', () => {
		expect(txt(0)).toContain('منقولًا ماديًا أو معنويًا');
		expect(txt(1)).toContain('1000 جنيه');
		expect(txt(4)).toContain('أيًا كان غرضها');
		expect(txt(5)).toContain('اقتسام ما ينشأ عنه من ربح أو خسارة');
		expect(txt(7)).toContain('المستقلة عن أموال الشركاء');
	});
});
