import { describe, it, expect } from 'vitest';
import { answer } from './ask.ts';
import { reply } from './chat.ts';
import { norm } from './norm.ts';
import { LAWQ, lawTopic } from './lawqa.ts';
import { LAW10, ESSAY_IDS, essayText, pointed } from './law.ts';
import C from './court.json';
import { tutorReset } from './tutor.ts';

const now = new Date('2026-12-23T18:00:00+02:00');
const load = async () => { throw new Error('القانون مايحتاجش ملفات'); };
/* سؤال زي ما الطالب بيكتبه ← الموضوع الصح */
const Q: [string, string][] = [
	['هل يجوز بيع سيارة ورثتها ويبقى عمل تجاري', 'can-inherit'], ['بعت عربية جاتلي بالميراث، تجاري؟', 'can-inherit'], ['المحاسب تاجر ولا لا', 'can-accountant'], ['عمل المحاسب مدني ولا تجاري', 'can-accountant'],
	['هل يجوز للقاصر يكون شريك في شركة توصية', 'can-minor'], ['ناقص الأهلية ينفع يبقى شريك متضامن', 'can-minor'], ['ينفع شريك يتعفي من الخسارة', 'can-loss'], ['إعفاء الشريك من الخسائر', 'can-loss'],
	['لو شريك مات في شركة ذات مسئولية محدودة', 'can-llc-death'], ['هل تنقضي الشركة ذات المسؤولية المحدودة بموت الشريك', 'can-llc-death'], ['مراحل الأهلية', 'cap-stages'],
	['ايه هي شركات الأموال؟', 'money'], ['ايه هي شركات الأشخاص؟', 'persons'], ['الفرق بين شركات الأشخاص وشركات الأموال', 'persons-money'],
	['يعني ايه شركة التضامن؟', 'solid'], ['خصائص شركة التضامن', 'solid'], ['شركة التوصية البسيطة', 'limited'], ['التوصية بالأسهم', 'by-shares'],
	['الفرق بين التضامن والتوصية البسيطة', 'solid-limited'], ['الفرق بين الشريك المتضامن والشريك الموصي', 'partners'], ['لو الموصي اتدخل في الإدارة؟', 'partners'],
	['يعني ايه شركة المحاصة', 'silent'], ['خصائص شركة المساهمة', 'stock'], ['الشركة ذات المسئولية المحدودة', 'llc'], ['شركة ذات مسؤولية محدودة', 'llc'],
	['الفرق بين المساهمة وذات المسئولية المحدودة', 'stock-llc'], ['الفرق بين السهم والسند', 'share-bond'], ['انواع الاسهم', 'share'], ['شركة الشخص الواحد', 'solo'],
	['شرط الأسد يعني ايه', 'lion'], ['اركان الشركة', 'pillars'], ['الأركان الموضوعية العامة لعقد الشركة', 'pillars-general'], ['الأركان الموضوعية الخاصة', 'pillars-special'],
	['الأركان الشكلية', 'pillars-form'], ['جزاء تخلف الأركان', 'sanction'], ['الشخصية المعنوية للشركة', 'personality'], ['نتائج الشخصية الاعتبارية', 'personality'],
	['موطن الشركة', 'domicile'], ['عنوان الشركة', 'firm-name'], ['الذمة المالية المستقلة', 'patrimony'], ['اسباب انقضاء الشركة', 'end'], ['انقضاء شركات الأشخاص', 'end-persons'],
	['موت الشريك', 'end-persons'], ['التصفية والقسمة', 'liquidation'], ['التقادم الخمسي', 'prescription'], ['التأميم', 'nation'], ['اندماج الشركات', 'merge'],
	['الفرق بين البطلان والفسخ', 'null-rescind'], ['الحصة بالعمل', 'stakes'], ['نية المشاركة', 'intent'], ['تعدد الشركاء', 'plurality'], ['تقسيم الشركات', 'types'], ['انواع الشركات', 'types'],
	['تعريف الشركة', 'def'], ['المادة 505', 'def'], ['الشركة المدنية والتجارية', 'civil-company'], ['النظرية العقدية', 'contract-theory'], ['تأسيس الشركات', 'founding'],
	['يعني ايه التاجر', 'trader'], ['شروط اكتساب صفة التاجر', 'trader'], ['الاحتراف', 'profession'], ['أهلية التاجر', 'capacity'], ['القاصر ممكن يتاجر؟', 'capacity'],
	['الأجنبي يتاجر من سن كام', 'capacity'], ['الموظف العام والتجارة', 'banned'], ['الحرفي تاجر؟', 'craftsman'], ['رئيس مجلس الإدارة تاجر؟', 'not-trader'],
	['التزامات التاجر', 'duties'], ['الدفاتر التجارية', 'books'], ['الدفاتر الإلزامية ايه هي', 'books'], ['حجية الدفاتر في الإثبات', 'books-proof'], ['السجل التجاري', 'register'], ['القيد في السجل خلال كام', 'register'],
	['الأعمال التجارية المنفردة', 'single'], ['شراء المنقولات بقصد البيع', 'buy'], ['الأعمال التجارية بالتبعية', 'ancillary'], ['الأعمال المختلطة', 'mixed'], ['الأعمال التجارية على سبيل الاحتراف', 'pro-acts'],
	['التوريد', 'supply'], ['الوكالة بالعمولة', 'agency'], ['السمسرة', 'broker'], ['النقل البري والبحري', 'transport'], ['عمليات البنوك', 'bank'], ['التأمين', 'insurance'], ['الكفالة', 'bail'],
	['هل يجوز التنازل عن الحصة', 'transfer'], ['ينفع حد يدخل بنفوذه بس', 'stakes'], ['ايه اللي بيحصل لو العقد مش مكتوب', 'pillars-form'], ['لو اشتريت عربية وبعتها ابقى تاجر؟', 'buy'],
	['لو شريك مات الشركة بتخلص؟', 'end-persons'], ['النقل البحري منفرد ولا احتراف', 'transport'], ['حكم توريد المزارع محصوله', 'supply'], ['السمسار ياخد عمولته امتى', 'broker'],
	['امتى الشركة بتاخد الشخصية المعنوية', 'personality'], ['ايه هي المحكمة الاقتصادية', 'courts'], ['الدكتور بيتعبر تاجر؟', 'free-pro'], ['استئجار سيارات لتأجيرها', 'single'],
	['قانون 17 لسنة 1999', 'laws'], ['قانون 159', 'laws'], ['الفرق بين الضم والمزج', 'merge'], ['اشرح الربح والخسارة', 'lion'], ['هل الشركة الزراعية تجارية', 'civil-company'], ['العقار', 'property'], ['م 47', 'joint-debt'], ['الغلط في شخص الشريك', 'pillars-general'], ['لخصلي الشركات', 'types'], ['تعريف العمل التجاري', 'theories'],
	['مصادر القانون التجاري', 'sources'], ['الفرق بين العرف والعادة', 'custom'], ['العرف التجاري', 'custom'], ['نظرية المضاربة', 'theories'], ['نظرية الحرفة', 'theories'],
	['الفروق بين العمل المدني والتجاري', 'nine'], ['سعر الفائدة القانونية', 'interest'], ['الإعذار', 'notice'], ['النفاذ المعجل', 'enforce'], ['الرهن التجاري', 'pledge'], ['الإفلاس', 'bankrupt'],
	['التضامن المفترض', 'joint-debt'], ['حرية الإثبات', 'proof'], ['الاختصاص القضائي', 'courts'], ['المهلة القضائية', 'grace'], ['تطور القانون التجاري', 'history'], ['يعني ايه القانون التجاري', 'public-private']
];

describe('ردود سَنَد على القانون', () => {
	it('كل سؤال بيروح لموضوعه، انتظام وانتساب', async () => {
		const bad: string[] = [];
		for (const [q, id] of Q) for (const track of ['reg', 'ext'] as const) {
			tutorReset();
			const want = LAWQ.find((x) => x.id === id)!, r = await answer(q, { now, track }, load);
			const i = ESSAY_IDS.indexOf(id), head = i >= 0 && !pointed(norm(q)) ? essayText(i) : `<b>${want.t}</b>`;
			if (!r.text.startsWith(head)) bad.push(`${q} ← ${r.text.slice(0, 60)} (المفروض ${want.t})`);
		}
		expect(bad).toEqual([]);
	});
	it('كل موضوع عليه سؤال أو عنوانه بيوصّله', () => {
		const ids = LAWQ.map((x) => x.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(LAWQ.filter((x) => !Q.some(([, i]) => i === x.id) && lawTopic(norm(x.t)) !== x).map((x) => x.t)).toEqual([]);
	});
	it('من غير lookbehind: بيوقّع التطبيق كله على iOS أقدم من 16.4', () => {
		for (const x of LAWQ) expect(x.re.source, x.id).not.toContain('(?<');
	});
	it('الأسئلة العشرة: «اشرحلي … في القانون» بترد بالموضوع نفسه', () => {
		const want = ['buy', 'nine', 'profession', 'capacity', 'civil-company', 'plurality', 'stakes', 'personality', 'solid', 'limited'];
		expect(LAW10.map((x) => lawTopic(norm(`اشرحلي ${x.t} في القانون`))?.id)).toEqual(want);
	});
	it('المقالي العشرة: نفس الإجابة بالحرف، بنص السؤال أو برقمه أو باسم الموضوع', async () => {
		const bad: string[] = [];
		for (const track of ['reg', 'ext', ''] as const) for (const [i, e] of C.essays.entries()) for (const q of [e.full, `سؤال ${i + 1} قانون`, `اشرحلي ${LAW10[i].t} في القانون`]) {
			tutorReset();
			const r = await answer(q, { now, track }, load);
			if (r.text !== essayText(i) || !e.a.every((l) => r.text.includes(l.x))) bad.push(`${q} ← ${r.text.slice(0, 50)}`);
		}
		expect(bad).toEqual([]);
	});
	it('السؤال المحدد جوه الموضوع إجابته قصيرة ومعاها زرار المقالي', () => {
		const r = reply('لو اشتريت عربية وبعتها ابقى تاجر؟', { now });
		expect(r.text.length).toBeLessThan(700); expect(r.follow).toContain('سؤال 1 قانون');
	});
	it('الملغي بيتقال لشعبته بس', () => {
		const f = (q: string, track: 'reg' | 'ext') => reply(q, { now, track }).text;
		expect(f('التأميم', 'reg')).toContain('مش مقرر على انتظام'); expect(f('التأميم', 'ext')).not.toContain('مش مقرر');
		expect(f('الأعمال المختلطة', 'ext')).toContain('مش مقرر على انتساب'); expect(f('الأعمال المختلطة', 'reg')).not.toContain('مش مقرر');
	});
	it('أسئلة الامتحان والكلام العادي مابتتلخبطش بالمنهج', () => {
		for (const q of ['شكل امتحان القانون إيه؟', 'الملغي في القانون إيه؟', 'خطة القانون', 'إيه أهم حاجة في القانون؟', 'أسئلة القانون العشرة', 'أرقام القانون', 'امتحنّي القانون', 'مين سَنَد ومين وَنَس؟', 'أذاكر إيه الأول؟', 'امتحاني امتى؟', 'هنجح؟', 'الاشتراك بكام؟', 'سجّل محاضرة', 'يا سند', 'حمّسيني', 'شكرا يا سند', 'الفرق بين الانتظام والانتساب', 'مراجعة القانون', 'آخر الأخبار', 'بياناتي بتتحفظ فين؟', 'إزاي أبعت المحاضرة لمحمد؟', 'نصيحة ليلة الامتحان'])
			expect(lawTopic(norm(q)), q).toBeUndefined();
		tutorReset();
		expect(reply('هنجح؟', { now }).who).toBe('wanas');
	});
	it('سؤال مش في المنهج: بيقول مش لاقي، مش بيألّف', async () => {
		for (const q of ['ايه هي عقوبة السرقة بالإكراه', 'الاسم التجاري', 'المحل التجاري', 'الكمبيالة', 'الشركة الفعلية', 'البيع بالتقسيط']) {
			tutorReset();
			expect((await answer(q, { now, track: 'reg' }, load)).weak, q).toBe(true);
		}
	});
});
