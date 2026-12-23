/* «اسأل المنهج»: لو السؤال مش من القواعد الجاهزة، سَنَد بيدوّر في مراجعات المادة نفسها ويجيب الجزء اللي فيه الإجابة بنصّه ومصدره.
   مفيش ذكاء اصطناعي ومفيش اختراع: لو مالقاش جزء واضح بيقول مش لاقي. */
import { SUBJECTS, nextExam, type Item, type Subject } from './finals.ts';
import { norm } from './norm.ts';
import { reply, type Ctx, type Reply } from './chat.ts';
import { tutorWaiting } from './tutor.ts';

export type Block = { h: string; big?: boolean } | { p: string } | { row: string[] };
export type Sec = { h: string; body: string; item: Item; s: Subject; tf: Map<string, number>; ht: Set<string>; len: number };

const STOP = new Set('ايه اي هي هو يعني اشرح اشرحلي شرح لي سؤال عايز عاوز في من علي عن بين الفرق فرق قارن ما هل ده دي دا سند ونس ممكن قولي قول كام ازاي ليه امتي كل او ولا و يا انا انت مش بس لو كان هذا هذه التي الذي ان مع الي اذكر عرف وضح ماده القانون قانون الانتاج التسويق المحاسبه الاقتصاد الاحصاء تجاري'.split(' '));
/** جذر خفيف: من غير «ال» والعطف والنهايات الشائعة، عشان «شروط التاجر» تلاقي «شروط اكتساب صفة التاجر» */
export function stem(w: string): string {
	let x = w.replace(/^(وال|بال|فال|كال|لل|ال)(?=.{3})/, '').replace(/^و(?=.{4})/, '');
	x = x.replace(/(يات|ات|ين|ون|يه|ان|ها|ه|ي)$/, (m) => (x.length - m.length >= 3 ? '' : m));
	return x;
}
export const terms = (s: string) => norm(s).replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);

const FOOT = /·\s*\d+\s*\/\s*\d+\s*$|^مذاكِر$|m61881476/;
export function sections(blocks: Block[], s: Subject, item: Item): Sec[] {
	const out: Sec[] = [];
	let h = '', body: string[] = [];
	const push = () => {
		const text = body.join('\n').trim();
		if (h && text.length > 40 && !/(ضع علام|اختر الاجابه|اختار الاجابه|^الشكل|شكل الامتحان)/.test(norm(h))) {
			const ts = terms(text), tf = new Map<string, number>();
			ts.forEach((x) => tf.set(x, (tf.get(x) ?? 0) + 1));
			out.push({ h, body: text, item, s, tf, ht: new Set(terms(h)), len: ts.length });
		}
		body = [];
	};
	for (const b of blocks) {
		if ('h' in b) { if (body.length) push(); h = b.h.replace(/^\d+\.\s*/, ''); continue; }
		const line = 'p' in b ? b.p : b.row.filter((x) => x && x !== '←' && x !== '✓').join(': ');
		/* عبارات الامتحان اللي من غير إجابة «( )» مش شرح */
		if (!line || FOOT.test(line) || /\(\s*\)/.test(line)) continue;
		/* أسئلة المقالي المكتوبة في سطر واحد «س 3 …» بتبدأ جزء جديد */
		const m = line.match(/^س\s*\d+\s+(.{8,90}?)(?=\s(?:ينقسم|هي|هو|يقصد|تعد|يعد|لا |نص|عرف|اشترط|يشترط)|[.:]|$)/);
		if (m) { push(); h = m[1]; }
		body.push(line);
		if (body.join('').length > 1100) push();
	}
	push();
	return out;
}

/** أقرب جزء للسؤال (BM25 + وزن للعنوان). بيرجع null لو أغلب كلمات السؤال مش موجودة فيه */
export function best(q: string, secs: Sec[]): { sec: Sec; score: number; found: number } | null {
	const ts = [...new Set(terms(q))];
	if (!ts.length || !secs.length) return null;
	const N = secs.length, avg = secs.reduce((a, s) => a + s.len, 0) / N;
	const idf = new Map(ts.map((t) => { const n = secs.filter((s) => s.tf.has(t) || s.ht.has(t)).length; return [t, n ? Math.log(1 + (N - n + 0.5) / (n + 0.5)) : 0] as const; }));
	const known = ts.filter((t) => idf.get(t)! > 0);
	/* كلمة أو أكتر من كل اتنين في السؤال مش موجودة في المنهج خالص: ده مش سؤال من المنهج */
	if (known.length / ts.length < 0.6) return null;
	const mass = known.reduce((a, t) => a + idf.get(t)!, 0);
	let top: { sec: Sec; score: number; found: number } | null = null;
	for (const s of secs) {
		let sc = 0, cov = 0;
		for (const t of known) {
			const f = s.tf.get(t) ?? 0, hh = s.ht.has(t);
			if (!f && !hh) continue;
			cov += idf.get(t)!;
			sc += idf.get(t)! * ((f * 2.2) / (f + 1.2 * (0.25 + (0.75 * s.len) / avg)) + (hh ? 2.2 : 0));
		}
		if (cov / mass < 0.6) continue;
		if (!top || sc > top.score) top = { sec: s, score: sc, found: 0 };
	}
	if (top) top.found = secs.filter((s) => known.every((t) => s.tf.has(t) || s.ht.has(t))).length;
	return top;
}

const cache = new Map<string, Promise<Sec[]>>();
export type Loader = (file: string) => Promise<Block[]>;
export function corpus(s: Subject, load: Loader): Promise<Sec[]> {
	const hit = cache.get(s.id);
	if (hit) return hit;
	const p = Promise.all(s.items.filter((i) => i.kind === 'read').map(async (i) => { try { return sections(await load(i.file), s, i); } catch { return []; } })).then((x) => x.flat());
	cache.set(s.id, p);
	p.then((x) => { if (!x.length) cache.delete(s.id); }); /* مفيش نت: نجرّب تاني المرة الجاية */
	return p;
}

/** النص على قد الشاشة، ويقف عند آخر جملة كاملة */
export function clip(s: string, n = 620): string {
	if (s.length <= n) return s;
	const c = s.slice(0, n), k = Math.max(c.lastIndexOf('. '), c.lastIndexOf('\n'));
	return (k > n * 0.5 ? c.slice(0, k + 1) : c.slice(0, c.lastIndexOf(' '))).trim() + ' …';
}

const SUBJ: Record<string, RegExp> = { acc: /محاسب/, prod: /(انتاج|عمليات(?! (ال)?(بنوك|بنك)))/, law: /(قانون|(محكمه|محاكم) (ال)?اقتصادي|تجاري|تاجر|شركه|شركات)/, mkt: /(تسويق|ماركت)/, stat: /احصا/, eco: /(اقتصاد|ايكو|ماكرو)/ };
/** سؤال معرفة (مش زرار ولا موعد) */
const WH = /(اشرح|يعني ايه|عرف|تعريف|ما هو|ما هي|ماهو|ماهي|الفرق|فرق بين|قارن|اذكر|شروط|خصائص|اركان|انواع|اسباب|مزايا|عيوب|مبادئ|عناصر|نتائج|مفهوم|نظريه)/;

/** الرد النهائي: القواعد الأول، ولو الرد عام أو مش موجود بندوّر في المنهج */
export async function answer(text: string, ctx: Ctx, load: Loader): Promise<Reply> {
	const before = tutorWaiting();
	const r = reply(text, ctx);
	const t = norm(text);
	if (!r.weak || (before && t.split(' ').length <= 3 && !WH.test(t))) return r;
	if (!terms(text).length) return r;
	const named = SUBJECTS.find((s) => SUBJ[s.id].test(t));
	const cur = nextExam(ctx.now);
	/* القانون ليه إجابات مكتوبة في lawqa.ts، وسطور جداول الـPDF بتاعه بتطلع ملخبطة. فلو مش هناك نقول «مش لاقي» أحسن من رد قريب وغلط */
	if ((named ?? cur)?.id === 'law') return r;
	const list = named ? [named] : [cur, ...SUBJECTS.filter((s) => s !== cur && s.id !== 'law' && (!cur || s.exam > cur.exam))].filter((s): s is Subject => !!s);
	let hit: ReturnType<typeof best> = null, looked = 0;
	for (const s of list) {
		const secs = await corpus(s, load);
		looked += secs.length;
		const b = best(text, secs);
		/* مادة تانية وإنت ماسميتهاش: لازم العنوان نفسه يبقى عن سؤالك، عشان مانجيبش كلام مالوش علاقة */
		if (b && s !== cur && s !== named && !terms(text).every((x) => b.sec.ht.has(x) || b.sec.tf.has(x) && [...b.sec.ht].some((y) => terms(text).includes(y)))) continue;
		if (b && (!hit || b.score > hit.score * 1.35)) hit = b;
		if (hit && s === cur) break; /* مادة اليوم ليها الأولوية */
	}
	if (!hit) return r;
	const { sec } = hit;
	return {
		who: 'sanad',
		text: `<b>${sec.h}</b>\n${clip(sec.body).replace(/<\/?b>/g, '')}\n\n📖 من: ${sec.item.title} · ${sec.s.short}`,
		think: [
			{ t: 'بفهم سؤالك', logs: [`المادة: ${sec.s.short}`] },
			{ t: 'بدوّر في المراجعات', logs: [`بصّيت على ${looked} جزء`, ...(hit.found > 1 ? [`${hit.found} أجزاء فيها كلامك`] : [])] },
			{ t: 'اخترت أقرب جزء', logs: [sec.h] }
		],
		actions: [{ to: `item:${sec.item.id}`, label: '📖 افتح المراجعة كلها' }],
		follow: [`إيه أهم حاجة في ${sec.s.short}؟`, 'امتحنّي ' + sec.s.short]
	};
}
