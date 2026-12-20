/* تخزين بسيط على الجهاز (localStorage) بمفاتيح dofaa:… — مفيش أي حاجة بتطلع برا الموبايل */
const P = 'dofaa:';

export function load<T>(key: string, fallback: T): T {
	try {
		const raw = localStorage.getItem(P + key);
		return raw == null ? fallback : (JSON.parse(raw) as T);
	} catch {
		return fallback;
	}
}

export function save(key: string, value: unknown): void {
	try {
		localStorage.setItem(P + key, JSON.stringify(value));
	} catch {
		/* التخزين مليان أو مقفول: نكمل من غيره */
	}
}

/** الاسم بعد التنضيف: من غير رموز ولا مسافات زيادة، وأقصاه 30 حرف */
export function cleanName(s: string): string {
	return String(s ?? '')
		.normalize('NFKC')
		.replace(/[\u0000-\u001f\u007f<>{}[\]\\/`"'$=;]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, 30);
}

/** أول كلمة في الاسم، للترحيب */
export const firstName = (s: string) => cleanName(s).split(' ')[0] ?? '';

/* المحادثة بس: بتتحفظ لحد ما تقفل التطبيق (sessionStorage). تفتح تاني تلاقي سَنَد ووَنَس بيرحبوا بيك من الأول.
   الـ XP والتقدّم والإجابات فاضلين في التخزين العادي زي ما هم. */
export function loadSession<T>(key: string, fallback: T): T {
	try {
		localStorage.removeItem(P + key); /* المحادثة القديمة اللي كانت بتتحفظ على طول */
		const raw = sessionStorage.getItem(P + key);
		return raw == null ? fallback : (JSON.parse(raw) as T);
	} catch {
		return fallback;
	}
}

export function saveSession(key: string, value: unknown): void {
	try {
		sessionStorage.setItem(P + key, JSON.stringify(value));
	} catch {
		/* */
	}
}
