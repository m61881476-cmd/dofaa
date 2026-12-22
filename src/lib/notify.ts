/* الإشعارات: بتشتغل بس لو الطالب سمح. على الآيفون لازم التطبيق يبقى متثبّت على الشاشة الرئيسية الأول. */

export const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isStandalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
export const supported = () => typeof Notification !== 'undefined' && 'serviceWorker' in navigator;

/* مفتاح الإشعارات (static/data/focus.json → notify): طول ما هو مش true مفيش ولا إشعار بيطلع للطلبة لوحده.
   إشعار الترحيب اللي بيطلع وإنت بتفعّل الإشعارات بإيدك مش داخل في ده. */
let quiet = true;
export const setQuiet = (q: boolean | null) => { if (q !== null) quiet = q; };

export type NotifyState = 'granted' | 'denied' | 'default' | 'install-first' | 'unsupported';

export function state(): NotifyState {
	if (isIOS() && !isStandalone()) return 'install-first';
	if (!supported()) return 'unsupported';
	return Notification.permission;
}

async function reg(): Promise<ServiceWorkerRegistration | null> {
	try {
		return await Promise.race([navigator.serviceWorker.ready, new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
	} catch {
		return null;
	}
}

/** بنعرض إشعار من الموبايل نفسه (شاشة القفل)، ونحط الرقم الأحمر على الأيقونة */
export async function show(title: string, body: string, badge = 1, always = false): Promise<void> {
	if (quiet && !always) return;
	if (!supported() || Notification.permission !== 'granted') return;
	const r = await reg();
	const opts: NotificationOptions = { body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'ar', dir: 'rtl', tag: 'dofaa' };
	if (r) await r.showNotification(title, opts);
	else new Notification(title, opts);
	try { await navigator.setAppBadge?.(badge); } catch { /* مش مدعوم */ }
}

/** بيسأل الطالب، ولو وافق يوصله إشعار ترحيب على طول */
export async function ask(name = ''): Promise<NotifyState> {
	const s = state();
	if (s !== 'default') return s;
	const res = await Notification.requestPermission();
	if (res === 'granted') await show('دُفعة', `تمام${name ? ' يا ' + name : ''}! من هنا هنفكّرك بالامتحانات والمحاضرات 🔔`, 1, true);
	return res;
}

/** لما الطالب يرجع للتطبيق، الرقم الأحمر بيتمسح */
export function clearBadgeOnReturn(): () => void {
	const f = () => { if (document.visibilityState === 'visible') navigator.clearAppBadge?.().catch(() => {}); };
	document.addEventListener('visibilitychange', f);
	return () => document.removeEventListener('visibilitychange', f);
}
