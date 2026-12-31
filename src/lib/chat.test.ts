import { describe, it, expect } from 'vitest';
import { norm, reply, welcome, typingMs } from './chat.ts';
import { cleanName, firstName } from './store.ts';

describe('chat', () => {
	it('normalizes Arabic', () => {
		expect(norm('  إمتحِنّي  ')).toBe('امتحني');
		expect(norm('المحاضرة')).toBe('المحاضره');
	});
	it('answers by topic with a reaction', () => {
		expect(reply('شكرًا يا سند', 'مريم')).toMatchObject({ who: 'wanas', reaction: { emoji: '🫶' } });
		expect(reply('أنا تعبانة')).toMatchObject({ who: 'wanas', reaction: { emoji: '🫂' } });
		expect(reply('امتحنّي محاسبة').reaction?.emoji).toBe('🎯');
		expect(reply('عايز أسجّل المحاضرة').who).toBe('sanad');
		expect(reply('السلام عليكم', 'علي').text).toContain('علي');
	});
	it('opens the written marketing summary', () => {
		expect(reply('ملخص التسويق').actions?.[0]?.to).toBe('item:mkt-keys');
		expect(reply('عايز ملخص القانون').actions?.[0]?.to).not.toBe('item:mkt-keys');
	});
	it('opens the new marketing exams', () => {
		expect(reply('الامتحان المتوقع في التسويق').actions?.[0]?.to).toBe('item:mkt-exp100');
		expect(reply('بنك أسئلة التسويق').actions?.[1]?.to).toBe('item:mkt-bank100');
		expect(reply('امتحان متوقع محاسبة').actions?.[0]?.to).not.toBe('item:mkt-exp100');
		expect(reply('المقالي المتوقع في الإحصاء').actions?.map(x => x.to)).toContain('item:stat-reg-theory');
		expect(reply('قوانين الاحصاء').actions?.map(x => x.to)).toContain('item:stat-reg-laws');
		expect(reply('عايز برشام الإحصاء').actions?.[0]?.to).toBe('item:stat-laws');
		expect(reply('عايز امتحانات الإحصاء السابقة').actions?.[0]?.to).toBe('item:stat-y2026-reg');
		expect(reply('امتحان 2025 احصاء', { track: 'ext' }).actions?.[1]?.to).toBe('item:stat-y2025-ext');
		expect(reply('عبارات التصحيح في الإحصاء', { track: 'ext' }).actions?.map(x => x.to)).toContain('item:stat-ext-corr');
	});
	it('has a fallback without reaction', () => {
		expect(reply('xyz').reaction).toBeUndefined();
	});
	it('welcomes by name from both characters', () => {
		const w = welcome('يوسف');
		expect(w.map((x) => x.who)).toEqual(['sanad', 'wanas']);
		expect(w[0].text).toContain('يوسف');
	});
	it('typing time is bounded', () => {
		expect(typingMs('')).toBe(500);
		expect(typingMs('x'.repeat(1000))).toBe(2200);
	});
});

describe('names', () => {
	it('strips markup and trims', () => {
		expect(cleanName('  <b>محمد</b>   علي ')).toBe('bمحمدb علي');
		expect(cleanName('x'.repeat(50)).length).toBe(30);
		expect(firstName(' فاطمة الزهراء ')).toBe('فاطمة');
	});
});
it('القهوة والصبح: ستيكر القهوة والجرنال', () => {
	for (const t of ['صباح الخير', 'عايز قهوة', 'هعمل نسكافيه']) expect(reply(t, 'محمد').sticker).toBe('news');
	expect(reply('السلام عليكم', 'محمد').sticker).toBeUndefined();
});
it('ستيكرات الشيبي بتيجي في وقتها', () => {
	const want: [string, string][] = [['شكرا يا سند', 'hug'], ['هههه', 'five'], ['انا تعبان', 'comfort'], ['حمسني', 'wow'], ['ذاكرت الفصل', 'pat'], ['انا نعسان', 'sleepy'], ['الدنيا بتمطر', 'rain'], ['عطشان', 'boba'], ['يلا نذاكر', 'study']];
	for (const [t, s] of want) expect(reply(t, 'محمد').sticker, t).toBe(s);
});
