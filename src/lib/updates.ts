/* الجديد في التطبيق (امتحانات ومراجعات): ملف static/data/updates.json.
   بيتشيك لما التطبيق يفتح، وعلى أندرويد كمان في الخلفية (periodic sync) فيوصل إشعار حتى لو التطبيق مقفول.
   اللي اتشاف بيتحفظ في الكاش عشان الصفحة والـ service worker يشوفوا نفس القايمة. */
export type Update = { id: string; date: string; title: string; body: string; item?: string };

const META = 'dofaa-meta', SEEN = 'seen-updates';
const seenUrl = () => new URL(SEEN, (self as unknown as { registration?: { scope: string } }).registration?.scope ?? location.href).href;

async function getSeen(): Promise<string[] | null> {
	const r = await (await caches.open(META)).match(seenUrl());
	return r ? r.json() : null;
}
async function setSeen(ids: string[]) {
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
