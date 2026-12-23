/* الجديد في التطبيق (امتحانات ومراجعات): ملف static/data/updates.json.
   بيتشيك لما التطبيق يفتح، وعلى أندرويد كمان في الخلفية (periodic sync) فيوصل إشعار حتى لو التطبيق مقفول.
   اللي اتشاف بيتحفظ في الكاش عشان الصفحة والـ service worker يشوفوا نفس القايمة. */
export type Update = { id: string; date: string; title: string; body: string; item?: string; cap?: string; art?: string; big?: Big };

/** إطلاق كبير: شيت كامل بلقطات سريعة بدل الكارت العادي. gift = فيه هدية، فبيفتح على الزحليقة على طول */
export type Big = { /** اسم النسخة بالإنجليزي: بيفتح على غلافها */ name?: string; cta?: string; gift?: boolean; points: { icon: 'mic' | 'check' | 'gift' | 'book' | 'star'; text: string }[] };

const META = 'dofaa-meta', SEEN = 'seen-updates';
const seenUrl = () => new URL(SEEN, (self as unknown as { registration?: { scope: string } }).registration?.scope ?? location.href).href;

/* بنحفظها في مكانين: الكاش (يشوفه الـ service worker) والتخزين المحلي (مابيتمسحش مع التحديثات) */
const LS = 'dofaa:seenUpdates';
const ls = () => (typeof localStorage === 'undefined' ? null : localStorage);
async function getSeen(): Promise<string[] | null> {
	const a = ls()?.getItem(LS);
	const r = await (await caches.open(META)).match(seenUrl());
	const b: string[] | null = r ? await r.json() : null;
	if (a == null && b == null) return null;
	return [...(a ? (JSON.parse(a) as string[]) : []), ...(b ?? [])];
}
async function setSeen(ids: string[]) {
	try { ls()?.setItem(LS, JSON.stringify(ids.slice(-200))); } catch { /* */ }
	await (await caches.open(META)).put(seenUrl(), new Response(JSON.stringify(ids.slice(-200)), { headers: { 'content-type': 'application/json' } }));
}

/** بيرجّع الجديد اللي لسه متشافش ويعلّمه إنه اتشاف. أول مرة خالص: بنعتبر بس آخر 3 أيام جديد. */
export async function fresh(url: string, now = Date.now()): Promise<Update[]> {
	if (typeof caches === 'undefined') return [];
	const res = await fetch(url, { cache: 'no-store' }).catch(() => null);
	if (!res?.ok) return [];
	const items: Update[] = (await res.json()).items ?? [];
	const seen = await getSeen();
	const isNew = (u: Update) => (seen ? !seen.includes(u.id) : now - new Date(u.date).getTime() < 3 * 86_400_000);
	const out = items.filter(isNew);
	await setSeen([...(seen ?? []), ...items.map((u) => u.id)].filter((x, i, a) => a.indexOf(x) === i));
	return out;
}

/** عنوان واحد لو أكتر من خبر */
export const headline = (u: Update[]) => (u.length === 1 ? { title: u[0].title, body: u[0].body } : { title: `${u.length} حاجات جديدة في دُفعة ✨`, body: u.map((x) => x.title).join(' · ') });

/* شيت «الجديد»: بيظهر كل ما التطبيق يتفتح لحد ما تدوس «تمام» في آخره. اللي دوست عليه «تمام» بيتحفظ هنا بس. */
const ACK = 'dofaa:ackUpdates';
/** اللي لسه ماتدستش عليه «تمام»: آخر 14 يوم، الأحدث الأول، 5 بالكتير */
export const unacked = (items: Update[], acked: string[], now = Date.now()) =>
	items.filter((u) => !acked.includes(u.id) && now - new Date(u.date).getTime() < 14 * 86_400_000).slice(0, 5);
export function acked(): string[] {
	try { return JSON.parse(ls()?.getItem(ACK) ?? '[]'); } catch { return []; }
}
export function ack(ids: string[]) {
	try { ls()?.setItem(ACK, JSON.stringify([...acked(), ...ids].filter((x, i, a) => a.indexOf(x) === i).slice(-200))); } catch { /* */ }
}
export async function pending(url: string, now = Date.now()): Promise<Update[]> {
	const res = await fetch(url, { cache: 'no-store' }).catch(() => null);
	if (!res?.ok) return [];
	return unacked((await res.json()).items ?? [], acked(), now);
}
