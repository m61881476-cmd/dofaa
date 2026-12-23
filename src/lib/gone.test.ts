import { describe, it, expect, beforeEach } from 'vitest';
import { close, closed, isClosed, meaning } from './gone.ts';
import { focusCard } from './brief.ts';

const at = (s: string) => new Date(s).getTime();
beforeEach(() => {
	const m = new Map<string, string>();
	(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) };
});
describe('الكارت اللي اتقفل مابيرجعش', () => {
	it('«خلّصت الإنتاج» مابترجعش لو القانون بقى جاهز أو العكس', () => {
		const t = at('2026-12-23T12:00:00+02:00'), a = focusCard('محمد', { law: false }, t)!, b = focusCard('محمد', { law: true }, t)!;
		expect(a.id).not.toBe(b.id);
		close(a.id);
		expect(isClosed(b.id)).toBe(true);
		expect(isClosed('done-prod')).toBe(true);
	});
	it('قفل كارت تاني مابينسّيش الأولاني', () => {
		close('after-prod-law-1'); close('now-law-1'); close('news-x');
		expect(['after-prod-law-0', 'now-law-0', 'news-x'].every((x) => isClosed(x))).toBe(true);
	});
	it('امتحان تاني كارته بيظهر عادي', () => {
		close('after-prod-law-1');
		expect(isClosed('after-law-mkt-0')).toBe(false);
		expect(isClosed('luck-law-m')).toBe(false);
	});
	it('اللي اتقفل بالنسخة القديمة لسه مقفول', () => {
		localStorage.setItem('dofaa:focusHide', '"after-prod-law-0"');
		expect(closed()).toEqual(['exam-prod']);
		close('news-y');
		expect(isClosed('after-prod-law-1')).toBe(true);
		expect(meaning('end')).toBe('end');
	});
});
