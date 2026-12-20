/* رسالة «بعد الامتحان»: كارت بسيط برسمة بخط الإيد، عنوان، سطرين، ونقطة واحدة بالخطوة الجاية.
   بيظهر في الشات أول ما تفتح التطبيق بعد ما امتحان يخلص (الساعة 12)، مرة واحدة لكل امتحان،
   وكمان إشعار للي مثبّت التطبيق. نفس الكارت بيتستخدم للجديد في دُفعة.
   الملف ده من غير DOM عشان الـ service worker يستخدمه برضه. */
import { SUBJECTS, whenText, dateText, type Subject } from './finals.ts';

export type Art = 'done' | 'book' | 'spark' | 'flag';
export type Bullet = { t: string; d: string; item?: string; tab?: 'study' | 'lectures' };
export type Card = { id: string; art: Art; title: string; text: string; bullets: Bullet[]; at: number; ask?: boolean; tag?: string; color?: string; status?: 'ready' | 'prep' };

const HOUR = 3600_000;
/** الامتحان بيخلص بعد ساعتين من بدايته (10 → 12) */
export const endsAt = (s: Subject) => new Date(s.exam).getTime() + 2 * HOUR;
/** الكارت بيفضل مستنيك 3 أيام بعد الامتحان، بعد كده مالوش لازمة */
const KEEP = 3 * 24 * HOUR;

/** آخر امتحان خلص (في آخر 3 أيام) */
export function lastDone(now = Date.now()): Subject | undefined {
	return SUBJECTS.filter((s) => endsAt(s) <= now && now - endsAt(s) < KEEP).sort((a, b) => endsAt(b) - endsAt(a))[0];
}

/** الامتحان اللي بعده */
export function after(s: Subject): Subject | undefined {
	return SUBJECTS.filter((x) => endsAt(x) > endsAt(s)).sort((a, b) => endsAt(a) - endsAt(b))[0];
}

/** كارت «خلّصت امتحان …» للامتحان اللي خلص، أو مفيش لو اتشاف قبل كده */
export function examCard(name: string, seen: string[], now = Date.now(), force?: string): Card | undefined {
	const s = force ? SUBJECTS.find((x) => x.id === force) : lastDone(now);
	if (!s) return;
	const id = 'done-' + s.id;
	if (!force && seen.includes(id)) return;
	const nm = name ? ` يا ${name}` : '';
	const nx = after(s);
	if (!nx) {
		return { id, art: 'flag', at: now, title: `خلّصت الترم كله${nm}! 🎉`, text: `${s.short} كان آخر امتحان. ارتاح وافرح بنفسك، إنت تعبت وتستاهل.`, bullets: [] };
	}
	const d = Math.max(0, Math.round((new Date(nx.exam).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / (24 * HOUR)));
	const first = nx.items[0];
	const when = d <= 0 ? 'النهارده الساعة 10' : `${whenText(d)}، ${dateText(nx.exam)} الساعة 10`;
	return {
		id, art: 'done', at: now,
		title: `خلّصت ${s.short}${nm}! 👏`,
		text: `امتحان ${s.short} خلص خلاص. خد ساعة راحة واتغدّى، وبعدها نبدأ ${nx.short} على مهلنا.`,
		bullets: [first
			? { t: `ابدأ ${nx.short}: ${first.title}`, d: `امتحان ${nx.short} ${when}. ${first.note}.`, item: first.id }
			: { t: `ابدأ مذاكرة ${nx.short}`, d: `امتحان ${nx.short} ${when}. اسأل سَنَد أي سؤال فيه وهو يشرحلك.` }]
	};
}

/** المادة اللي شغالين عليها دلوقتي: أقرب امتحان لسه ماخلصش */
export function current(now = Date.now()): Subject | undefined {
	return SUBJECTS.filter((s) => endsAt(s) > now).sort((a, b) => endsAt(a) - endsAt(b))[0];
}

/** «جاهز» لكل مادة جاي من static/data/focus.json (الروتين بيقلبه true أول ما الخطة والمحاكاة يترفعوا).
    لو الملف مش موجود: المادة اللي فيها حاجات للمذاكرة تعتبر جاهزة. */
export const isReady = (s: Subject, ready: Record<string, boolean>) => ready[s.id] ?? s.items.length > 0;

/** الكارت اللي فوق الشات على طول: المادة الحالية بعلامتها وحالتها (جاهزة ولا بتتجهز)،
    ويوم الامتحان «بالتوفيق»، وبعد الساعة 12 «خلّصت … يلا نجهز للي بعدها». */
export function focusCard(name: string, ready: Record<string, boolean>, now = Date.now()): Card | undefined {
	const nm = name ? ` يا ${name}` : '';
	const cur = current(now), done = lastDone(now);
	if (!cur) return done ? { id: 'end', art: 'flag', at: now, title: `خلّصت الترم كله${nm}! 🎉`, text: `${done.short} كان آخر امتحان. ارتاح وافرح بنفسك، إنت تعبت وتستاهل.`, bullets: [] } : undefined;
	const ok = isReady(cur, ready);
	const d = Math.max(0, Math.round((new Date(cur.exam).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / (24 * HOUR)));
	const when = d <= 0 ? 'النهارده الساعة 10' : `${whenText(d)}، ${dateText(cur.exam)} الساعة 10`;
	const first = cur.items[0];
	const bullets: Bullet[] = first ? [{ t: first.title, d: first.note + '.', item: first.id }] : [{ t: `اسأل سَنَد عن ${cur.short}`, d: 'شكل الامتحان، والملغي، وأهم الأسئلة المتوقعة.', tab: 'study' }];
	const base = { at: now, tag: `${cur.emoji} امتحان ${cur.short} · ${dateText(cur.exam)}`, color: cur.color, status: (ok ? 'ready' : 'prep') as 'ready' | 'prep', bullets };
	if (d <= 0) return { ...base, id: `luck-${cur.id}`, art: 'spark', title: `بالتوفيق النهارده${nm} 🍀`, text: `امتحان ${cur.short} الساعة 10. بص على غلطاتك بس، واشرب مية، وانزل بدري.` };
	const prep = ok ? `${cur.short} جاهز: الخطة والمحاكاة والأسئلة المتوقعة مستنياك. الامتحان ${when}.` : `يلا نجهز لامتحان ${cur.short} (${when}). بجهزلك الخطة والمحاكاة والأسئلة المتوقعة، وأول ما يخلصوا هتلاقيهم هنا.`;
	if (done) return { ...base, id: `after-${done.id}-${cur.id}-${ok ? 1 : 0}`, art: 'done', title: `خلّصت ${done.short}${nm}! 👏`, text: prep };
	return { ...base, id: `now-${cur.id}-${ok ? 1 : 0}`, art: 'book', title: ok ? `${cur.short} جاهز${nm} ✅` : `يلا نجهز لامتحان ${cur.short}`, text: ok ? `الخطة والمحاكاة والأسئلة المتوقعة مستنياك. الامتحان ${when}.` : prep };
}

/** كارت «جديد في دُفعة» من الأخبار */
export function newsCard(items: { id: string; title: string; body: string; item?: string }[], now = Date.now()): Card | undefined {
	if (!items.length) return;
	return {
		id: 'news-' + items.map((u) => u.id).join('+'), art: 'spark', at: now,
		title: 'جديد في دُفعة ✨',
		text: items.length === 1 ? 'نزلت حاجة جديدة تساعدك في المذاكرة.' : `نزلت ${items.length} حاجات جديدة تساعدك في المذاكرة.`,
		bullets: items.slice(0, 3).map((u) => ({ t: u.title, d: u.body, item: u.item, tab: u.item ? undefined : 'study' }))
	};
}

/** نص الإشعار من الكارت: العنوان، وتحته أول نقطة */
export const notice = (c: Card) => ({ title: c.title, body: c.bullets[0] ? `${c.text.split('.')[0]}. الجاي: ${c.bullets[0].t}` : c.text });

/* الإشعارات اللي اتبعتت (عشان الصفحة والـ service worker مايبعتوش نفس الإشعار مرتين) في كاش dofaa-meta */
const META = 'dofaa-meta';
const metaUrl = (k: string) => new URL(k, (self as unknown as { registration?: { scope: string } }).registration?.scope ?? location.href).href;
export async function notified(): Promise<string[]> {
	try { const r = await (await caches.open(META)).match(metaUrl('notified-briefs')); return r ? await r.json() : []; } catch { return []; }
}
export async function markNotified(id: string): Promise<void> {
	try { const l = [...(await notified()), id].slice(-30); await (await caches.open(META)).put(metaUrl('notified-briefs'), new Response(JSON.stringify(l))); } catch { /* */ }
}
export async function savedName(): Promise<string> {
	try { const r = await (await caches.open(META)).match(metaUrl('profile')); return r ? ((await r.json()).name ?? '') : ''; } catch { return ''; }
}
export async function saveName(name: string): Promise<void> {
	try { await (await caches.open(META)).put(metaUrl('profile'), new Response(JSON.stringify({ name }))); } catch { /* */ }
}
