/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/* بيخلي دُفعة تشتغل من غير نت: أول فتحة بتنزّل كل حاجة، وبعدها كله من الموبايل.
   وكمان بيستقبل الإشعارات (push) ويحط الرقم الأحمر على الأيقونة. */
import { immutable, assets } from '$app/manifest';
import { version } from '$app/env';

const sw = self as unknown as ServiceWorkerGlobalScope;
const CACHE = `dofaa-${version}`;
const ASSETS = [...immutable, ...assets].map((x) => x.path).filter((f) => !f.endsWith('.DS_Store'));

sw.addEventListener('install', (e) => {
	e.waitUntil(caches.open(CACHE).then((c) => c.addAll([...ASSETS, './'])).then(() => sw.skipWaiting()));
});

sw.addEventListener('activate', (e) => {
	e.waitUntil(
		caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => sw.clients.claim())
	);
});

sw.addEventListener('fetch', (e) => {
	const req = e.request;
	if (req.method !== 'GET') return;
	const url = new URL(req.url);
	if (url.origin !== sw.location.origin) return;
	/* الصفحة نفسها: من النت الأول عشان التحديثات، ولو مفيش نت من الموبايل */
	if (req.mode === 'navigate') {
		e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put('./', c)); return r; }).catch(async () => (await caches.match('./')) ?? Response.error()));
		return;
	}
	e.respondWith(caches.match(req).then((hit) => hit ?? fetch(req)));
});

sw.addEventListener('push', (e) => {
	let data: { title?: string; body?: string; badge?: number } = {};
	try { data = e.data?.json() ?? {}; } catch { data = { body: e.data?.text() }; }
	e.waitUntil(Promise.all([
		sw.registration.showNotification(data.title ?? 'دُفعة', { body: data.body ?? '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'ar', dir: 'rtl' }),
		(navigator as unknown as { setAppBadge?: (n?: number) => Promise<void> }).setAppBadge?.(data.badge ?? 1)
	]));
});

sw.addEventListener('notificationclick', (e) => {
	e.notification.close();
	e.waitUntil(sw.clients.matchAll({ type: 'window' }).then((list) => (list[0] ? list[0].focus() : sw.clients.openWindow('./'))));
});
