/* سَنَد المدرّس: «اشرحلي سؤال 10» ← يقرا السؤال والاختيارات، ويقولك احسبها إنت الأول،
   وبعدين يصحّحلك: صح؟ برافو. غلط؟ يقولك ليه ويمشيها معاك خطوة خطوة. وبعدها «نكمّل؟».
   الحالة في الذاكرة بس (السؤال اللي مستني إجابته). */
import { slip, silly, fixed, REACT } from './slip.ts';
import { ACC_A, PROD_A, PROD_B, PROD_C, PROD_T, LAW_REG, LAW_EXT, LAW_CAN, LAW_EXP_REG, LAW_EXP_EXT, type Exam, type Q } from './exams/acc-a.ts';
import { ESSAYS, hits, type Essay } from './essay.ts';
import { nextExam } from './finals.ts';
import type { Reply } from './chat.ts';

/* الامتحان اللي شغالين عليه. لو ماقلتش اسم مادة: امتحان المادة اللي عليها الدور في الجدول.
   ولو قلت مادة لسه مالهاش أسئلة مترقمة (القانون…) بيرجع null، وماينفعش يرد بسؤال من مادة تانية. */
let EX: Exam = ACC_A;
let ALL = ACC_A.parts.flatMap((p) => p.qs);
let chosen = false;
const OTHER = /(قانون|تجاري|تسويق|ماركت|احصا|اقتصاد|ايكو|ماكرو)/;
function use(ex: Exam) { if (ex !== EX) { EX = ex; ALL = ex.parts.flatMap((p) => p.qs); lastPart = -1; } return ex; }
export function examFor(t: string, now?: Date): Exam | null {
	const ex = /قانون يجوز ولا لا/.test(t) ? LAW_CAN : /قانون/.test(t) && /متوقع/.test(t) ? (/انتساب/.test(t) ? LAW_EXP_EXT : LAW_EXP_REG) : /قانون/.test(t) && /انتساب/.test(t) ? LAW_EXT : /قانون/.test(t) && /انتظام/.test(t) ? LAW_REG : /2023/.test(t) ? PROD_C : /(بنك|النظري)/.test(t) ? PROD_T : /متوقع/.test(t) ? PROD_B : /(انتاج|عمليات)/.test(t) ? PROD_A : /محاسب/.test(t) ? ACC_A : null;
	if (ex) { chosen = true; return use(ex); }
	if (OTHER.test(t)) return null;
	if (chosen) return EX;
	const cur = nextExam(now)?.id;
	return cur === 'acc' ? use(ACC_A) : cur === 'prod' ? use(PROD_B) : null;
}
const L = 'أبجد';
let wait: Q | null = null;
let last = 0;
let lastPart = -1;
/* التسميع: أنهي مقالي، وفي أنهي جزء، والكلمات اللي اتقالت منه لحد دلوقتي */
let rec: { e: Essay; i: number; got: boolean[]; tries: number } | null = null;

export const tutorReset = () => { wait = null; last = 0; lastPart = -1; rec = null; chosen = false; use(ACC_A); };
export const tutorWaiting = () => (rec ? -1 : (wait?.n ?? 0));
/** سألت حاجة تانية وإحنا في نص سؤال: السؤال بيستنى، و«كمّل» بترجعله */
export function tutorPark() { if (wait) { last = wait.n - 1; parked = true; wait = null; } rec = null; }
let parked = false;

/** كلمتين الإجابة: صح/خطأ، أو يجوز/لا يجوز في تدريب القانون */
const tf = () => (EX.tf?.[0] === 'يجوز' ? EX.tf : ['صح', 'خطأ']);
const ansText = (q: Q) => (q.o ? `(${L[q.a]}) ${q.o[q.a]}` : tf()[q.a]);
const steps = (why: string) => why.split(/(?<=[.؛])\s+|\.\s*$/).map((s) => s.trim()).filter(Boolean);
const partOf = (q: Q) => EX.parts.findIndex((p) => p.qs.includes(q));

/** يقرا السؤال ويستنى إجابتك */
export function ask(n: number, ex?: Exam): Reply {
	if (ex) { chosen = true; use(ex); }
	rec = null; parked = false;
	const q = ALL.find((x) => x.n === n);
	if (!q) return { who: 'sanad', text: `${EX.title} فيه ${ALL.length} سؤال بس 😅 قولّي رقم من 1 لـ ${ALL.length}.`, follow: ['سؤال 1', 'سؤال 15'] };
	wait = q; last = n;
	const pi = partOf(q), part = EX.parts[pi];
	const stem = pi !== lastPart ? `${part.title.split(' (')[0]}:\n${part.stem.join('\n')}\n\n` : '';
	lastPart = pi;
	const opts = q.o ? '\n' + q.o.map((o, i) => `(${L[i]}) ${o}`).join('\n') : `\n${tf().join(' ولا ')}؟`;
	return { who: 'sanad', text: `${stem}<b>سؤال ${n}:</b> ${q.q}${opts}\n\n${q.o || /\d/.test(q.q) ? 'احسبها إنت الأول 🧠 وقولّي اخترت إيه' : 'فكّر فيها إنت الأول 🧠 وقولّي رأيك'}. ولو مش عارف قول «مش عارف» وأنا أشرحهالك.`,
		follow: q.o ? q.o.map((_, i) => `(${L[i]})`).concat('مش عارف') : [...tf(), 'مش عارف'] };
}

/** إجابتك: رقم الاختيار، أو -1 لو «مش عارف»، أو null لو الكلام ده مش إجابة أصلًا (سؤال أو طلب تاني) */
export function parseAnswer(t: string, q: Q): number | null {
	const short = t.split(' ').length <= 4;
	if (/(مش عارف|معرفش|ماعرفش|مش فاهم|قولي الحل|الحل ايه|مستسلم)/.test(t) || /^اشرح(لي|هالي|ها|هولي)?( الحل)?$/.test(t)) return -1;
	if (!q.o) {
		if (tf()[0] === 'يجوز' && short && !/(^| )هل /.test(t)) { if (/(لا يجوز|مايجوزش|ما يجوزش|مش جايز)/.test(t)) return 1; if (/(^| )(يجوز|جايز)( |$)/.test(t)) return 0; }
		if (/صح.*(خطا|غلط)|شكل|امتحان/.test(t)) return null; /* «عايز صح وخطأ» ده طلب مش إجابة */
		if (/^(خطا|غلط|خاطئ|مش صح|لا|هـ?)(\s|$)/.test(t) || (short && /(خطا|غلط|خاطئ|مش صح)/.test(t))) return 1;
		if (/^(صح|صحيح|ايوه|اه|تمام)(\s|$)/.test(t) || (short && /صح/.test(t))) return 0;
		return null;
	}
	if (!short && !/(اخترت|الاجابه|اجابتي|طلع|حرف)/.test(t)) return null;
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

const GO = /^(كمل|نكمل|كملي|التالي|اللي بعده|بعده|يلا|ايوه|اه|تمام|ماشي|اوك)( .*)?$/;
/** لو سَنَد مستني إجابة، يصححها. لو الكلام مش إجابة بيرجع null والشات يرد عليه عادي */
export function grade(t: string): Reply | null {
	if (rec) return reciteGrade(t);
	if (!wait) {
		if ((last || parked) && GO.test(t) && t.split(' ').length <= 3) return ask(last < ALL.length ? last + 1 : 1);
		return null;
	}
	const q = wait, i = parseAnswer(t, q);
	if (i === null) return null;
	wait = null;
	const next = q.n < ALL.length ? q.n + 1 : 1;
	const more = { follow: [`كمّل بسؤال ${next}`, 'كفاية كده'] };
	const how = steps(q.why).map((s, k) => `${k + 1}) ${s}`).join('\n');
	const re = i === q.a ? (fixed(EX.id, q.n), null) : i < 0 ? null : slip(EX.id, q.n, i);
	if (i === q.a) return { who: 'sanad', text: `صح ✓ برافو! الإجابة <b>${ansText(q)}</b>.\n${q.why}`, then: { who: 'wanas', text: ['جامد 🔥 نكمّل؟', 'إيوه كده 😎 اللي بعده؟', 'شاطر 🤍 يلا التالي؟'][q.n % 3], ...more } };
	const said = i < 0 ? '' : `إنت قلت ${q.o ? `(${L[i]}) ${q.o[i]}` : tf()[i]}، `;
	return { who: 'sanad', sticker: re === 'cat' ? 'banana' : re ?? undefined, text: `${i < 0 ? 'ولا يهمك 🤍 ' : re ? `<b>${REACT[re].b}</b> ` : 'قربت 😅 '}${said}${re === 'cat' ? `\n<b>غبي ليه؟</b> ${silly(EX.id, q.n, i)}\n` : ''}والصح <b>${ansText(q)}</b>.\nتعالى نمشيها خطوة خطوة:\n${how}\n\nفهمتها؟ تحب نكمّل بسؤال ${next}؟`, ...more };
}

/** مش فاهم الرد وإحنا مستنيين إجابة: نفكّره بشكل الإجابة */
export function nudge(): Reply | null {
	if (!wait) return null;
	const q = wait;
	return { who: 'sanad', text: q.o ? 'قولّي الحرف (أ، ب، ج، د) أو الرقم اللي طلعلك 🙂 ولو مش عارف قول «مش عارف».' : `${tf().join(' ولا ')}؟ 🙂 ولو مش عارف قول «مش عارف».`, follow: q.o ? q.o.map((_, k) => `(${L[k]})`).concat('مش عارف') : [...tf(), 'مش عارف'] };
}

/* ---------- التسميع: المقالي جزء جزء، كتابة أو صوت ---------- */
const say = (r: NonNullable<typeof rec>): string => `<b>الجزء ${r.i + 1} من ${r.e.secs.length}: ${r.e.secs[r.i].t}</b>\n💡 ${r.e.secs[r.i].hint}`;
export function recite(id: string): Reply {
	wait = null;
	rec = { e: ESSAYS[id], i: 0, got: ESSAYS[id].secs[0].keys.map(() => false), tries: 0 };
	return { who: 'sanad', text: `سمّعني المقالي جزء جزء، اكتب أو اتكلم، وأنا أقولك ناقصك إيه 👂\n\n${say(rec)}`, follow: ['مش فاكر', 'كفاية كده'] };
}
function reciteGrade(t: string): Reply | null {
	const r = rec!, s = r.e.secs[r.i];
	if (/^(كفايه|خلاص|بس كده|وقف)/.test(t)) { rec = null; return { who: 'wanas', text: 'تمام 🤍 اللي سمّعته ثبت، وترجع تكمّل وقت ما تحب.', follow: ['سمّعلي المقالي', 'المقالي بالإجابة'] }; }
	const lost = /(مش فاكر|نسيت|مش عارف|معرفش|قولي)/.test(t);
	const h = hits(t, s);
	/* ولا كلمة من الجزء ده: يبقى غالبًا بيسأل عن حاجة تانية */
	if (!lost && !h.some(Boolean)) return null;
	r.got = r.got.map((x, i) => x || h[i]);
	r.tries++;
	const n = r.got.filter(Boolean).length, all = r.got.length;
	const miss = s.keys.filter((_, i) => !r.got[i]).map((x) => x.k);
	const good = n / all >= 0.7;
	if (!good && !lost && r.tries < 2) return { who: 'sanad', text: `جبت <b>${n} من ${all}</b> 👏 ناقصك: ${miss.join(' · ')}.\nقولهم ونقفل الجزء ده.`, follow: ['مش فاكر', 'كفاية كده'] };
	const head = good ? (miss.length ? `حلو 👏 <b>${n} من ${all}</b>. زوّد بس: ${miss.join(' · ')}.` : `<b>${n} من ${all}</b> ✓ كامل!`) : `ولا يهمك 🤍 ده نصّه:\n${s.x}`;
	if (r.i + 1 < r.e.secs.length) {
		r.i++; r.got = r.e.secs[r.i].keys.map(() => false); r.tries = 0;
		return { who: 'sanad', text: `${head}\n\n${say(r)}`, follow: ['مش فاكر', 'كفاية كده'] };
	}
	rec = null;
	return { who: 'sanad', text: `${head}\n\nكده سمّعت المقالي كله من أوله لآخره ✓`, then: { who: 'wanas', text: 'شفت؟ السؤال ده بقى في جيبك 🔥', follow: r.e.id === 'prod' ? ['صح وخطأ س2', 'سمّعلي المقالي'] : ['امتحنّي', 'سمّعلي المقالي'] } };
}
