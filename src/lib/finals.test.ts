import { describe, it, expect } from 'vitest';
import { SUBJECTS, daysLeft, nextExam, whenText, findItem } from './finals.ts';
import { reply } from './chat.ts';
import { levelOf } from './xp.svelte.ts';
import { existsSync } from 'node:fs';
import { EXAMS } from './exams/acc-a.ts';
import { ESSAYS, hits } from './essay.ts';
import { tutorReset } from './tutor.ts';

describe('exam acc-a', () => {
	it('has 40 numbered questions with valid answers', () => {
		const qs = EXAMS['acc-a'].parts.flatMap((p) => p.qs);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
		for (const q of qs) expect(q.a).toBeLessThan(q.o ? q.o.length : 2);
	});
});

describe('finals', () => {
	it('every review file exists in static/', () => {
		for (const s of SUBJECTS) for (const i of s.items) {
			if (i.kind === 'paper' || i.kind === 'quiz') expect(EXAMS[i.file], i.file).toBeTruthy();
			else if (i.kind === 'essay') expect(ESSAYS[i.file], i.file).toBeTruthy();
			else if (i.kind === 'court') expect(i.file).toBe('court');
			else expect(existsSync('static/' + i.file), i.file).toBe(true);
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
		expect(r.actions?.[0].to).toBe('study');
		expect(reply('عايز أراجع تسويق').actions?.[0].to).toBe('study');
		expect(reply('سجل المحاضرة').actions?.[0].to).toBe('record');
		expect(reply('أنا عامل إيه؟', { xp: 120, level: 'طالب' }).text).toContain('120');
	});
	it('levels go up with xp', () => {
		expect(levelOf(0).cur.name).toBe('مستجد');
		expect(levelOf(120).cur.name).toBe('طالب');
		expect(levelOf(5000).next).toBeUndefined();
	});
});

import { menu, start, parts } from './chat.ts';
/* كل مرحلة في الجدول: قبل المحاسبة، يوم الإنتاج، بعده، وكل مادة، وبعد الآخر */
const DAYS = ['2026-12-16T12:00', '2026-12-22T04:30', '2026-12-22T09:20', '2026-12-22T12:30', '2026-12-28T20:00', '2026-12-30T12:00', '2027-01-03T12:00', '2027-02-01T12:00'].map((d) => new Date(d + ':00+02:00'));
describe('brain', () => {
	const fallback = reply('xyz').text;
	it('answers every question in the menu and the start chips', () => {
		for (const now of DAYS) for (const q of [...menu(now).flatMap((g) => g.q), ...start(now)]) {
			tutorReset();
			expect(reply(q, { track: 'reg', now }).text, `${now.toISOString()} ${q}`).not.toBe(fallback);
		}
	});
	it('menu questions go to the right character', () => {
		for (const now of DAYS) for (const g of menu(now)) for (const q of g.q) if (g.who === 'wanas') { tutorReset(); expect(reply(q, { now }).who, q).toBe('wanas'); }
	});
	it('uses the track and asks for it when missing', () => {
		const r = reply('شكل امتحان القانون إيه؟');
		expect(r.text).toContain('انتظام');
		expect(r.text).toContain('انتساب');
		expect(r.actions?.map((a) => a.to)).toEqual(['track:reg', 'track:ext']);
		const e = reply('شكل امتحان القانون إيه؟', { track: 'ext' });
		expect(e.text).not.toContain('<b>انتظام:</b>');
		expect(e.think?.length).toBeGreaterThan(1);
		expect(e.follow?.length).toBeGreaterThan(0);
	});
	it('renders only <b> as bold, no other markup', () => {
		expect(parts('a <b>b</b> <i>c</i><script>x</script>')).toEqual([{ t: 'a ', b: false }, { t: 'b', b: true }, { t: ' cx', b: false }]);
	});
});

describe('duet', () => {
	it('explains an exam question and hands off to wanas', () => {
		const r = reply('اشرحلي حل سؤال ١٥ محاسبة');
		expect(r.who).toBe('sanad');
		expect(r.text).toContain('(ب) 12,720');
		expect(r.then?.who).toBe('wanas');
	});
	it('tutor: reads the question, waits, then corrects step by step', () => {
		const a = reply('اشرحلي سؤال 15 محاسبة');
		expect(a.text).toContain('احسبها إنت الأول');
		expect(a.text).toContain('12,720');
		const w = reply('ألف 14,000');
		expect(w.text).toContain('والصح <b>(ب) 12,720 دائن</b>');
		expect(w.text).toContain('خطوة خطوة');
		const n = reply('كمل');
		expect(n.text).toContain('سؤال 16');
		const ok = reply('15730');
		expect(ok.text).toContain('صح ✓');
		const tf = reply('سؤال 2');
		expect(tf.text).toContain('صح ولا خطأ');
		expect(reply('خطأ').text).toContain('صح ✓');
		reply('سؤال 10');
		expect(reply('مش عارف').text).toContain('45,000');
		reply('سؤال 13');
		expect(reply('بي').text).toContain('والصح');
	});
	it('quiz request opens the interactive model and sanad follows', () => {
		const r = reply('امتحنّي محاسبة');
		expect(r.who).toBe('wanas');
		expect(r.then?.who).toBe('sanad');
	});
});

import { spoken } from './voice.svelte.ts';
describe('voice', () => {
	it('reads numbers and math aloud cleanly', () => {
		expect(spoken('والصح <b>(ب) 12,720 دائن</b> ✓')).toBe('والصح ب، 12720 دائن');
		expect(spoken('15,000 + 20,000 = 35,000')).toBe('15000 زائد 20000 يساوي 35000');
		expect(spoken('16,000 × 12% × 8/12')).toBe('16000 في 12 في المية في 8 على 12');
		expect(spoken('في 31/12/2026 🔥')).toBe('في 31 شهر 12 سنة 2026');
	});
});

import { PROD_A } from './exams/prod-a.ts';
describe('prod exam', () => {
	it('has 46 statements, 70 counted points, essay first', () => {
		const qs = PROD_A.parts.flatMap((p) => p.qs);
		expect(qs.length).toBe(46);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 46 }, (_, i) => i + 1));
		expect(PROD_A.parts.reduce((a, p) => a + (p.extra ? 0 : (p.pts ?? 1) * p.qs.length), 0)).toBe(70);
		expect(qs.map((q) => q.a).join('')).toBe('0110101001' + '010110' + '011001' + '011100' + '010101' + '010011' + '001110');
	});
	it('sanad tutors production questions too', () => {
		const a = reply('اشرحلي سؤال 18 انتاج');
		expect(a.text).toContain('13,333');
		expect(reply('صح').text).toContain('7,500');
		expect(reply('اشرحلي حل سؤال 34 إنتاج').text).toContain('60');
	});
});

import { PROD_B } from './exams/prod-b.ts';
describe('prod expected exam (2023 style)', () => {
	it('has 82 statements numbered 1..82, 70 counted points, essay first', () => {
		const qs = PROD_B.parts.flatMap((p) => p.qs);
		expect(qs.length).toBe(82);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 82 }, (_, i) => i + 1));
		expect(PROD_B.parts.reduce((a, p) => a + (p.extra ? 0 : (p.pts ?? 1) * p.qs.length), 0)).toBe(70);
		expect(qs.map((q) => q.a).join('')).toBe('1111101000010101000011010101001100011001100010100110001001010110101001101010011000');
		expect(PROD_B.essayFirst).toBe(true);
	});
	it('sanad tutors the expected exam when asked', () => {
		const a = reply('اشرحلي سؤال 34 الامتحان المتوقع');
		expect(a.text).toContain('38');
	});
});

import { PROD_C } from './exams/prod-c.ts';
describe('prod real 2023 exam', () => {
	it('keeps the paper numbers, 45 counted statements and the checked key', () => {
		const qs = PROD_C.parts.flatMap((p) => p.qs);
		expect(qs.length).toBe(51);
		expect(new Set(qs.map((q) => q.n)).size).toBe(51);
		expect(PROD_C.parts.reduce((a, p) => a + (p.extra ? 0 : (p.pts ?? 1) * p.qs.length), 0)).toBe(45);
		expect(qs.map((q) => q.a).join('')).toBe('111111111010011110111000111101011111101000010010010');
	});
	it('sanad tutors it', () => {
		expect(reply('اشرحلي سؤال 71 امتحان 2023').text).toContain('55');
	});
});

describe('quiz «sanad explain» button picks the right exam', () => {
	it('routes by the exam tag', () => {
		expect(reply('اشرحلي حل سؤال 71 إنتاج امتحان 2023').text).toContain('55');
		expect(reply('اشرحلي حل سؤال 34 إنتاج الامتحان المتوقع').text).toContain('38');
	});
});

import { PROD_T } from './exams/prod-t.ts';
import { answer, type Block } from './ask.ts';
import { readFileSync } from 'node:fs';
import { planDays, planShare, subjectById } from './plan.ts';
import { waText } from './share.ts';
const load = async (f: string): Promise<Block[]> => JSON.parse(readFileSync('static/' + f, 'utf8'));
const EXAM = new Date('2026-12-22T04:30:00+02:00'), AFTER = new Date('2026-12-22T12:30:00+02:00');

describe('بنك السؤال التاني', () => {
	it('45 عبارة مترقمة وكل واحدة بتعليلها', () => {
		const qs = PROD_T.parts.flatMap((p) => p.qs);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
		for (const q of qs) { expect(q.a, q.q).toBeLessThan(2); expect(q.why.length, q.q).toBeGreaterThan(5); }
	});
	it('الإجابات مطابقة لملف البنك', async () => {
		const raw = norm2(JSON.stringify(await load('finals/text/prod-exam.json')));
		for (const q of PROD_T.parts.flatMap((p) => p.qs)) expect(raw.includes(norm2(q.q).slice(0, 28)), q.q).toBe(true);
	});
});
const norm2 = (x: string) => x.replace(/[^\u0621-\u064A0-9]/g, '').replace(/[أإآ]/g, 'ا');

describe('يوم امتحان الإنتاج', () => {
	const say = (q: string, now = EXAM) => reply(q, { now, track: 'reg' });
	it('الإجابة النموذجية بتغطي كل الكلمات المهمة', () => {
		for (const e of Object.values(ESSAYS)) for (const s of e.secs) expect(hits(s.x, s).every(Boolean), s.t).toBe(true);
	});
	it('التسميع: بيعدّ اللي قلته ويكمّل للجزء اللي بعده، و«كفاية» بتقفل', () => {
		tutorReset();
		expect(say('سمّعلي المقالي').text).toContain('الجزء 1 من 5');
		const a = say('تخطيط وتنظيم');
		expect(a.text).toContain('2 من 11'); expect(a.text).toContain('رقابة');
		expect(say('مش فاكر').text).toContain('الجزء 2 من 5');
		expect(say('كفاية كده').who).toBe('wanas');
		expect(say('هنجح؟').text).toContain('المقالي 10');
	});
	it('سؤال مادة تانية مايجيبش سؤال من المحاسبة', () => {
		tutorReset();
		const r = say('اشرحلي سؤال 3 قانون');
		expect(r.text).toContain('الاحتراف');
		expect(r.then?.text).toContain('الإنتاج');
	});
	it('مش محبوس في «صح ولا خطأ؟»: أي سؤال بيترد عليه وبعدين «كمّل» ترجع', () => {
		tutorReset();
		say('صح وخطأ س2');
		expect(say('يعني إيه JIT؟').text).toContain('بدون مخزون');
		expect(say('كمّل').text).toContain('سؤال 1:');
	});
	it('«الدكتور هيجيب إيه» مش تسجيل محاضرة، والتسجيل لسه شغال', () => {
		tutorReset();
		expect(say('الدكتور هيجيب إيه بكرة').actions?.[0].to).toBe('item:prod-expected');
		expect(say('سجّل محاضرة').actions?.[0].to).toBe('record');
	});
	it('كلام اليوم كله عن الإنتاج', () => {
		expect(JSON.stringify([start(EXAM), menu(EXAM)])).not.toMatch(/القانون|التسويق|الإحصاء|الاقتصاد|المحاسبة/);
		expect(start(AFTER)[0]).toBe('خطة القانون');
	});
	it('مفيش وعد بالنجاح', () => { for (const q of ['هنجح؟', 'خايف أسقط']) expect(say(q).text + say(q).then?.text).not.toMatch(/مضمون|100|هتنجح|أكيد/); });
});

describe('الخطة', () => {
	it('كل خطوة بتفتح حاجة موجودة أو سؤال ليه إجابة، وآخر خطوة ليلة الامتحان', async () => {
		for (const s of SUBJECTS) for (const track of ['reg', 'ext'] as const) for (const back of [6, 3, 1]) {
			const now = new Date(new Date(s.exam).getTime() - back * 86_400_000), ds = planDays(s, track, now);
			expect(ds.length, s.id).toBeGreaterThan(0);
			expect(ds.length).toBeLessThanOrEqual(back);
			for (const t of ds.flatMap((d) => d.tasks)) {
				if (t.item) expect(findItem(t.item), t.item).toBeTruthy();
				else { tutorReset(); const r = await answer(t.ask!, { now, track }, load); expect(r.weak, t.ask).toBeFalsy(); }
			}
		}
	});
	it('رسالة الواتساب نص عادي من غير وسوم', () => {
		const t = planShare(subjectById('law')!, 'reg', AFTER);
		expect(t).toContain('*النهارده*'); expect(t).not.toMatch(/<|&/);
		expect(waText('essay', 'reg', EXAM)).not.toMatch(/<\/?b>/);
	});
});

describe('اسأل المنهج', () => {
	const q = async (x: string, now = AFTER) => { tutorReset(); return answer(x, { now, track: 'reg' }, load); };
	it('بيجيب الجزء الصح بمصدره', async () => {
		expect((await q('خصائص شركة المساهمة')).text).toContain('خصائص شركة المساهمة');
		expect((await q('الفرق بين الشركة المدنية والتجارية')).text).toContain('أهمية التفرقة بين الشركة المدنية والتجارية');
		expect((await q('شروط اكتساب صفة التاجر')).text).toContain('📖 من');
	});
	it('اللي مش في المنهج بيقول مش لاقي', async () => {
		for (const x of ['عاصمة فرنسا إيه', 'اشرحلي نظرية العرض والطلب']) expect((await q(x, EXAM)).text, x).not.toContain('📖 من');
	});
});

import { LAW_REG } from './exams/law-reg.ts';
import { LAW_EXT } from './exams/law-ext.ts';
import { forTrack } from './finals.ts';
const sb = subjectById;
describe('محاكاة القانون 2027', () => {
	it('الانتظام: 50 اختيار بـ4 اختيارات + مقاليين بإجابة نموذجية', () => {
		const qs = LAW_REG.parts.flatMap((p) => p.qs);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
		for (const q of qs) { expect(q.o?.length).toBe(4); expect(q.a).toBeGreaterThanOrEqual(0); expect(q.a).toBeLessThan(4); expect(q.why.length).toBeGreaterThan(5); }
		expect(LAW_REG.essay.q.join(' ')).toContain('الاحتراف');
		expect(LAW_REG.essay.answer.join(' ')).toContain('505');
		expect(LAW_REG.head.join(' ')).toContain('انتظام');
	});
	it('الانتساب: 50 صح وغلط + 50 اختيار ومفيش مقالي', () => {
		const qs = LAW_EXT.parts.flatMap((p) => p.qs);
		expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
		expect(qs.filter((q) => !q.o).length).toBe(50);
		expect(qs.slice(50).every((q) => q.o?.length === 4)).toBe(true);
		expect(LAW_EXT.noEssay).toBe(true);
		expect(LAW_EXT.head.join(' ')).toContain('انتساب');
	});
	it('كل شعبة بتشوف نسختها بس', () => {
		const law = sb('law')!;
		const ids = (t: string) => forTrack(law.items, t).map((i) => i.id);
		expect(ids('ext')).toContain('law-mock-ext');
		expect(ids('ext')).not.toContain('law-mock-reg');
		expect(ids('reg')).toContain('law-mock-reg');
		expect(ids('reg')).not.toContain('law-mock-ext');
		expect(ids('')).not.toContain('law-mock-ext');
	});
});
