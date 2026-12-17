/* الربط: حالة كل حاجة اتربطت، ومشتركة بين شاشات البداية والإعدادات.
   «اتربط» بيظهر بس للحاجة اللي بتشتغل فعلًا: التقويم (ملف مواعيد حقيقي)، الإشعارات والمايك (سماح حقيقي من الموبايل)،
   وواتساب (بيجهّز «ابعت لمحمد» من غير ما يدخل على حساب حد). */
import { SUBJECTS } from './finals.ts';
import { ask, state as nState } from './notify.ts';
import { load, save } from './store.ts';

export type LinkId = 'wa' | 'cal' | 'notif' | 'mic';
export type LinkSt = 'idle' | 'busy' | 'ok' | 'no';
export const LINKS: { id: LinkId; e: string; c: string; t: string; d: string; steps: string[]; ok: string }[] = [
	{ id: 'cal', e: '🗓️', c: '#007aff', t: 'التقويم', d: 'مواعيد الامتحانات وتذكير قبلها بيوم', steps: ['بيجمع مواعيد الامتحانات…', 'بيضيف تذكير قبلها بيوم…'], ok: '6 امتحانات اتضافت' },
	{ id: 'notif', e: '🔔', c: '#ff3b30', t: 'الإشعارات', d: 'الامتحانات الجديدة والمحاضرات الجاهزة', steps: ['بيستأذن الموبايل…'], ok: 'هيوصلك الجديد' },
	{ id: 'wa', e: '💬', c: '#25d366', t: 'واتساب', d: 'تبعت المحاضرة لمحمد بدوسة', steps: ['بيفتح واتساب…', 'بيجهّز رقم محمد…'], ok: 'جاهز: تبعت لمحمد بدوسة' },
	{ id: 'mic', e: '🎙️', c: '#ff9500', t: 'المايك', d: 'سَنَد يكتب المحاضرة وهي بتتقال', steps: ['بيستأذن المايك…'], ok: 'جاهز للتسجيل' }
];
export const SOON = [
	{ e: '📁', t: 'Google Drive', d: 'drive.google.com' },
	{ e: '📨', t: 'Gmail', d: 'mail.google.com' },
	{ e: '👥', t: 'جروب الدفعة', d: 'whatsapp.com' },
	{ e: '🏫', t: 'موقع الكلية', d: 'helwan.edu.eg' }
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ملف تقويم حقيقي (.ics) بمواعيد الامتحانات وتذكير قبلها بيوم */
export function calendar() {
	const z = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
	const ev = SUBJECTS.map((s) => {
		const a = new Date(s.exam), b = new Date(a.getTime() + 2 * 3600_000);
		return ['BEGIN:VEVENT', `UID:dofaa-${s.id}@dofaa`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(a)}`, `DTEND:${z(b)}`, `SUMMARY:امتحان ${s.name}`, 'DESCRIPTION:دُفعة · بالتوفيق 🤍', 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:بكرة امتحان ${s.short}`, 'END:VALARM', 'END:VEVENT'].join('\r\n');
	});
	const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//dofaa//ar', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n');
	const a = document.createElement('a');
	a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
	a.download = 'dofaa-exams.ics';
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

class Links {
	st = $state<Record<LinkId, LinkSt>>({ wa: 'idle', cal: 'idle', notif: 'idle', mic: 'idle', ...load<Partial<Record<LinkId, LinkSt>>>('links', {}) });
	line = $state<Record<LinkId, string>>({ wa: '', cal: '', notif: '', mic: '' });
	constructor() {
		for (const k of Object.keys(this.st) as LinkId[]) if (this.st[k] === 'busy') this.st[k] = 'idle';
	}
	/** الحالة الحقيقية من الموبايل (لو اتغيرت من الإعدادات بتاعته) */
	sync() {
		if (typeof window === 'undefined') return;
		const n = nState();
		if (n === 'granted') this.st.notif = 'ok';
		else if (this.st.notif === 'ok') this.st.notif = 'idle';
		navigator.permissions?.query({ name: 'microphone' as PermissionName }).then((p) => { if (p.state === 'granted') this.st.mic = 'ok'; }).catch(() => {});
	}
	async link(id: LinkId) {
		const r = LINKS.find((x) => x.id === id)!;
		if (this.st[id] === 'busy' || this.st[id] === 'ok') return;
		this.st[id] = 'busy';
		for (const s of r.steps) { this.line[id] = s; await sleep(650); }
		let ok = true, why = '';
		if (id === 'cal') calendar();
		if (id === 'notif') { const n = await ask().catch(() => 'denied' as const); ok = n === 'granted'; why = n === 'install-first' ? 'ثبّت التطبيق الأول (مشاركة ← الشاشة الرئيسية)' : 'مقفولة من إعدادات الموبايل'; }
		if (id === 'mic') {
			try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); }
			catch { ok = false; why = 'المايك مقفول من إعدادات الموبايل'; }
		}
		this.st[id] = ok ? 'ok' : 'no';
		this.line[id] = ok ? '' : why;
		save('links', this.st);
	}
	unlink(id: LinkId) {
		if (id === 'notif' || id === 'mic') return; /* دول بيتقفلوا من إعدادات الموبايل نفسه */
		this.st[id] = 'idle';
		save('links', this.st);
	}
	get count() { return Object.values(this.st).filter((x) => x === 'ok').length; }
}
export const links = new Links();
