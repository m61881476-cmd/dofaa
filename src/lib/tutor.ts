/* سَنَد المدرّس: «اشرحلي سؤال 10» ← يقرا السؤال والاختيارات، ويقولك احسبها إنت الأول،
   وبعدين يصحّحلك: صح؟ برافو. غلط؟ يقولك ليه ويمشيها معاك خطوة خطوة. وبعدها «نكمّل؟».
   الحالة في الذاكرة بس (السؤال اللي مستني إجابته). */
import { ACC_A, PROD_A, PROD_B, PROD_C, type Exam, type Q } from './exams/acc-a.ts';
import type { Reply } from './chat.ts';

/* الامتحان اللي شغالين عليه: المحاسبة، ولو قلت «إنتاج» ينقل لامتحان الإنتاج ويفضل عليه */
let EX: Exam = ACC_A;
let ALL = ACC_A.parts.flatMap((p) => p.qs);
export function examFor(t: string): Exam {
	const ex = /2023|٢٠٢٣/.test(t) ? PROD_C : /متوقع/.test(t) ? PROD_B : /(انتاج|عمليات)/.test(t) ? PROD_A : /محاسب/.test(t) ? ACC_A : EX;
	if (ex !== EX) { EX = ex; ALL = ex.parts.flatMap((p) => p.qs); lastPart = -1; }
	return EX;
}
const L = 'أبجد';
let wait: Q | null = null;
let last = 0;
let lastPart = -1;

export const tutorReset = () => { wait = null; last = 0; lastPart = -1; EX = ACC_A; ALL = ACC_A.parts.flatMap((p) => p.qs); };
export const tutorWaiting = () => wait?.n ?? 0;

const ansText = (q: Q) => (q.o ? `(${L[q.a]}) ${q.o[q.a]}` : q.a === 0 ? 'صح' : 'خطأ');
const steps = (why: string) => why.split(/(?<=[.؛])\s+|\.\s*$/).map((s) => s.trim()).filter(Boolean);
const partOf = (q: Q) => EX.parts.findIndex((p) => p.qs.includes(q));

/** يقرا السؤال ويستنى إجابتك */
export function ask(n: number): Reply {
	const q = ALL.find((x) => x.n === n);
	if (!q) return { who: 'sanad', text: `${EX.title} فيه ${ALL.length} سؤال بس 😅 قولّي رقم من 1 لـ ${ALL.length}.`, follow: ['سؤال 1', 'سؤال 15'] };
	wait = q; last = n;
	const pi = partOf(q), part = EX.parts[pi];
	const stem = pi !== lastPart ? `${part.title.split(' (')[0]}:\n${part.stem.join('\n')}\n\n` : '';
	lastPart = pi;
	const opts = q.o ? '\n' + q.o.map((o, i) => `(${L[i]}) ${o}`).join('\n') : '\nصح ولا خطأ؟';
	return { who: 'sanad', text: `${stem}<b>سؤال ${n}:</b> ${q.q}${opts}\n\nاحسبها إنت الأول 🧠 وقولّي اخترت إيه. ولو مش عارف قول «مش عارف» وأنا أشرحهالك.`,
		follow: q.o ? q.o.map((_, i) => `(${L[i]})`).concat('مش عارف') : ['صح', 'خطأ', 'مش عارف'] };
}

/** إجابتك: رقم الاختيار، أو -1 لو «مش عارف»، أو null لو مش فاهم */
export function parseAnswer(t: string, q: Q): number | null {
	if (/(مش عارف|معرفش|ماعرفش|مش فاهم|اشرح|قولي الحل|الحل ايه|مستسلم)/.test(t)) return -1;
	if (!q.o) {
		if (/(خطا|غلط|خاطئ|مش صح|^لا(\s|$)|^هـ?$)/.test(t)) return 1;
		if (/(صح|^(ايوه|اه|تمام)(\s|$))/.test(t)) return 0;
		return null;
	}
	const nums = (t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g) ?? []).map(Number);
	for (const x of nums) {
		const i = q.o.findIndex((o) => Number(o.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0]) === x);
		if (i >= 0) return i;
	}
	if (/(لا شيء|ولا واحده|ولا حاجه|مفيش)/.test(t)) return q.o.findIndex((o) => o.startsWith('لا شيء'));
	const W: [RegExp, number][] = [[/(^|\s)\(?(ا|الف|اليف|alef|a)\)?(\s|$)|الاول|اولاني/, 0], [/(^|\s)\(?(ب|باء|با|بي|b)\)?(\s|$)|التاني|الثاني/, 1], [/(^|\s)\(?(ج|جيم|جيه|c)\)?(\s|$)|التالت|الثالث/, 2], [/(^|\s)\(?(د|دال|d)\)?(\s|$)|الرابع|الاخير/, 3]];
	for (const [re, i] of W) if (re.test(t)) return i;
	return null;
}

/** لو سَنَد مستني إجابة، يصححها. وإلا null */
export function grade(t: string): Reply | null {
	if (!wait) {
		if (last && /^(كمل|نكمل|كملي|التالي|اللي بعده|بعده|يلا|ايوه|اه|تمام|ماشي|اوك)( .*)?$/.test(t)) return ask(last < ALL.length ? last + 1 : 1);
		return null;
	}
	const q = wait, i = parseAnswer(t, q);
	if (i === null) return { who: 'sanad', text: q.o ? 'قولّي الحرف (أ، ب، ج، د) أو الرقم اللي طلعلك 🙂 ولو مش عارف قول «مش عارف».' : 'صح ولا خطأ؟ 🙂 ولو مش عارف قول «مش عارف».', follow: q.o ? q.o.map((_, k) => `(${L[k]})`).concat('مش عارف') : ['صح', 'خطأ', 'مش عارف'] };
	wait = null;
	const next = q.n < ALL.length ? q.n + 1 : 1;
	const more = { follow: [`كمّل بسؤال ${next}`, 'سؤال 15'] };
	const how = steps(q.why).map((s, k) => `${k + 1}) ${s}`).join('\n');
	if (i === q.a) return { who: 'sanad', text: `صح ✓ برافو! الإجابة <b>${ansText(q)}</b>.\n${q.why}`, then: { who: 'wanas', text: ['جامد 🔥 نكمّل؟', 'إيوه كده 😎 اللي بعده؟', 'شاطر 🤍 يلا التالي؟'][q.n % 3], ...more } };
	const said = i < 0 ? '' : `إنت قلت ${q.o ? `(${L[i]}) ${q.o[i]}` : i === 0 ? 'صح' : 'خطأ'}، `;
	return { who: 'sanad', text: `${i < 0 ? 'ولا يهمك 🤍 ' : 'قربت 😅 '}${said}والصح <b>${ansText(q)}</b>.\nتعالى نمشيها خطوة خطوة:\n${how}\n\nفهمتها؟ تحب نكمّل بسؤال ${next}؟`, ...more };
}
