import { describe, it, expect } from 'vitest';
import { examCard, lastDone, newsCard, notice } from './brief.ts';

const at = (s: string) => new Date(s).getTime();
describe('رسالة بعد الامتحان', () => {
	it('مفيش رسالة قبل الساعة 12 يوم الامتحان', () => {
		expect(lastDone(at('2026-12-22T11:30:00+02:00'))?.id).toBe('acc');
		expect(examCard('محمد', ['done-acc'], at('2026-12-22T11:30:00+02:00'))).toBeUndefined();
	});
	it('بعد 12: «خلّصت الإنتاج» والجاي القانون', () => {
		const c = examCard('محمد', ['done-acc'], at('2026-12-22T12:05:00+02:00'))!;
		expect(c.id).toBe('done-prod');
		expect(c.title).toContain('الإنتاج');
		expect(c.title).toContain('محمد');
		expect(c.bullets[0].t).toContain('القانون');
		expect(c.bullets[0].d).toContain('بعد 4 أيام');
		expect(c.bullets[0].item).toBe('law-reg');
	});
	it('مرة واحدة بس لكل امتحان', () => {
		expect(examCard('محمد', ['done-prod'], at('2026-12-23T09:00:00+02:00'))).toBeUndefined();
	});
	it('بعد 3 أيام مابتظهرش', () => {
		expect(examCard('', [], at('2026-12-25T13:00:00+02:00'))).toBeUndefined();
	});
	it('آخر امتحان: «خلّصت الترم كله»', () => {
		const c = examCard('', [], at('2027-01-05T12:30:00+02:00'))!;
		expect(c.art).toBe('flag');
		expect(c.bullets).toEqual([]);
	});
	it('مادة من غير مراجعات (الإحصاء) ليها نقطة برضه', () => {
		const c = examCard('', [], at('2026-12-29T12:30:00+02:00'))!;
		expect(c.bullets[0].t).toContain('الإحصاء');
		expect(c.bullets[0].item).toBeUndefined();
	});
	it('نص الإشعار', () => {
		const n = notice(examCard('محمد', [], at('2026-12-22T12:05:00+02:00'))!);
		expect(n.body).toContain('الجاي');
	});
	it('كارت الجديد', () => {
		expect(newsCard([])).toBeUndefined();
		expect(newsCard([{ id: 'a', title: 'ت', body: 'ب', item: 'x' }])!.bullets[0].item).toBe('x');
	});
});
