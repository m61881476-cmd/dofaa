/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/* بيخلي دُفعة تشتغل من غير نت: أول فتحة بتنزّل كل حاجة، وبعدها كله من الموبايل.
   وكمان بيستقبل الإشعارات (push) ويحط الرقم الأحمر على الأيقونة. */
import { findItem } from '#lib/finals.ts';
import { immutable, assets } from '$app/manifest';
import { version } from '$app/env';
import { fresh, headline } from '#lib/updates.ts';
import { examCard, notice, notified, markNotified, savedName } from '#lib/brief.ts';

const sw = self as unknown as ServiceWorkerGlobalScope;
const CACHE = `dofaa-${version}`;
/* الفيديوهات والـ PDF والامتحانات الكبيرة مش بتتنزل مع أول فتحة؛ بتتحفظ أول ما تفتحها بس */
const BIG = /\.(mp4|pdf|jpg)$|^finals\/|^data\//;
const ASSETS = [...immutable, ...assets].map((x) => x.path).filter((f) => !f.endsWith('.DS_Store') && !BIG.test(f.replace(/^\.?\//, '')));

sw.addEventListener('install', (e) => {
	e.waitUntil(caches.open(CACHE).then((c) => c.addAll([...ASSETS, './'])).then(() => sw.skipWaiting()));
});

sw.addEventListener('activate', (e) => {
	e.waitUntil(
		caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== 'dofaa-meta').map((k) => caches.delete(k)))).then(() => sw.clients.claim())
	);
});

sw.addEventListener('fetch', (e) => {
	const req = e.request;
	if (req.method !== 'GET') return;
	const url = new URL(req.url);
	if (url.origin !== sw.location.origin) return;
	/* الصفحة نفسها: من النت عشان التحديثات، بس لو النت بطيء (أكتر من ثانية ونص) أو مقطوع
	   بتفتح من الموبايل على طول ومش بتستنى، والنسخة الجديدة بتتحفظ في الخلفية للفتحة الجاية */
	if (req.mode === 'navigate') {
		const net = fetch(req, { cache: 'no-cache' }).then((r) => {
			if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put('./', c))); }
			return r;
		});
		e.waitUntil(net.catch(() => {}));
		e.respondWith((async () => {
			const saved = await caches.match('./');
			if (!saved) return net.catch(() => Response.error());
			const slow = new Promise<Response>((ok) => setTimeout(() => ok(saved), 1500));
			return Promise.race([net.then((r) => (r.ok ? r : saved)), slow]).catch(() => saved);
		})());
		return;
	}
	/* الأخبار والمحاضرات الجاهزة: من النت دايمًا، ولو مفيش نت آخر نسخة */
	if (url.pathname.includes('/data/')) {
		e.respondWith(fetch(req).then((r) => { const c = r.clone(); if (r.ok) caches.open(CACHE).then((x) => x.put(req, c)); return r; }).catch(async () => (await caches.match(req)) ?? Response.error()));
		return;
	}
	/* الفيديو بيطلب حتت (Range): سيبه للنت على طول */
	if (req.headers.has('range')) return;
	e.respondWith(caches.match(req).then((hit) => hit ?? fetch(req).then((r) => {
		/* المراجعات (PDF وامتحانات): أول ما تفتحها تتحفظ وتشتغل من غير نت بعد كده */
		if (r.ok && url.pathname.includes('/finals/') && !url.pathname.endsWith('.mp4')) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); }
		return r;
	})));
});

sw.addEventListener('push', (e) => {
	let data: { title?: string; body?: string; badge?: number } = {};
	try { data = e.data?.json() ?? {}; } catch { data = { body: e.data?.text() }; }
	e.waitUntil(Promise.all([
		sw.registration.showNotification(data.title ?? 'دُفعة', { body: data.body ?? '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'ar', dir: 'rtl' }),
		(navigator as unknown as { setAppBadge?: (n?: number) => Promise<void> }).setAppBadge?.(data.badge ?? 1)
	]));
});

/* أندرويد (التطبيق متثبّت): بيشيك على الجديد كل كام ساعة حتى لو التطبيق مقفول،
   وكمان لو امتحان خلص من غير ما تفتح التطبيق: إشعار «خلّصت … 👏» مرة واحدة */
const opt = (body: string, tag: string): NotificationOptions => ({ body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'ar', dir: 'rtl', tag, data: { tab: 'chat' } });
sw.addEventListener('periodicsync', (e) => {
	const ev = e as ExtendableEvent & { tag?: string };
	if (ev.tag !== 'dofaa-updates') return;
	ev.waitUntil((async () => {
		if (Notification.permission !== 'granted') return;
		/* مفتاح الإشعارات: لحد ما محمد يفتحه في focus.json مفيش إشعار بيطلع لوحده (ولو مش عارفين نقراه يبقى مقفول) */
		const f = await fetch(new URL('data/focus.json', sw.registration.scope).href, { cache: 'no-store' }).then((r) => r.json()).catch(() => null);
		if (f?.notify !== true) return;
		const c = examCard(await savedName(), []);
		if (c && !(await notified()).includes(c.id)) {
			const n = notice(c);
			await sw.registration.showNotification(n.title, opt(n.body, 'dofaa-brief'));
			await markNotified(c.id);
		}
		/* مادة امتحانها خلص مابنبعتش عنها */
		const u = (await fresh(new URL('data/updates.json', sw.registration.scope).href)).filter((x) => { if (x.big) return false; const i = x.item ? findItem(x.item) : undefined; return !i || new Date(i.s.exam).getTime() + 2 * 3600_000 > Date.now(); });
		if (!u.length) return;
		const h = headline(u);
		await sw.registration.showNotification(h.title, { ...opt(h.body, 'dofaa-updates'), data: { tab: 'study' } });
		await (navigator as unknown as { setAppBadge?: (n?: number) => Promise<void> }).setAppBadge?.(u.length);
	})());
});

sw.addEventListener('notificationclick', (e) => {
	e.notification.close();
	e.waitUntil(sw.clients.matchAll({ type: 'window' }).then((list) => (list[0] ? list[0].focus() : sw.clients.openWindow(e.notification.data?.tab ? './?tab=' + e.notification.data.tab : './'))));
});
