/* المحاضرات: التسجيل بالكتابة الحية (Web Speech، محتاج نت)، والحفظ على الموبايل، والبعت لمحمد،
   و«محاضرتك جاهزة» لما محمد ينشر الملخص والامتحان في static/data/lectures.json (بأداة tools/lecture.cjs). */
import { load, save } from './store.ts';

export const MOHAMED_WA = '201206580045';

export type Status = 'draft' | 'sent' | 'waiting' | 'ready';
export type Q = { q: string; o: string[]; a: number };
export type Lecture = { id: string; subject: string; date: string; text: string; status: Status; summary?: string; quiz?: Q[]; best?: number };
export type Published = { code: string; subject?: string; summary: string; quiz: Q[] };

export const STATUS: Record<Status, { t: string; c: string }> = {
	draft: { t: 'متسجلة', c: 'var(--fg2)' },
	sent: { t: 'اتبعتت لمحمد', c: 'var(--accent)' },
	waiting: { t: 'مستنية الملخص', c: 'var(--orange)' },
	ready: { t: 'جاهزة ✨', c: 'var(--green)' }
};

/** كود قصير للمحاضرة بيتبعت مع الكلام، ومحمد بينشر الملخص عليه */
export function code(): string {
	const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	const r = crypto.getRandomValues(new Uint8Array(4));
	return 'L-' + Array.from(r, (x) => A[x % A.length]).join('');
}

type SR = {
	lang: string; continuous: boolean; interimResults: boolean;
	start(): void; stop(): void; abort(): void;
	onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
	onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null;
};
const SRClass = () => (globalThis as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition
	?? (globalThis as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition;

class Lectures {
	list = $state<Lecture[]>(load('lectures', []));
	/* التسجيل الحالي */
	recording = $state(false);
	finalText = $state('');
	interim = $state('');
	error = $state('');
	seconds = $state(0);
	#sr: SR | null = null;
	#tick: ReturnType<typeof setInterval> | undefined;
	#want = false;

	get supported() { return !!SRClass(); }
	persist() { save('lectures', this.list); }

	start() {
		const C = SRClass();
		this.error = '';
		if (!C) { this.error = 'المتصفح ده مش بيدعم الكتابة الحية. جرّب Chrome أو Safari على الموبايل.'; return false; }
		if (!navigator.onLine) { this.error = 'الكتابة الحية محتاجة نت. شغّل النت وجرّب تاني.'; return false; }
		this.finalText = ''; this.interim = ''; this.seconds = 0;
		this.#want = true;
		this.recording = true;
		this.#tick = setInterval(() => this.seconds++, 1000);
		this.#run(C);
		return true;
	}
	#run(C: new () => SR) {
		const sr = new C();
		sr.lang = 'ar-EG'; sr.continuous = true; sr.interimResults = true;
		sr.onresult = (e) => {
			let live = '';
			for (let i = e.resultIndex; i < e.results.length; i++) {
				const r = e.results[i], t = r[0].transcript;
				if (r.isFinal) this.finalText = (this.finalText + ' ' + t).trim(); else live += t;
			}
			this.interim = live;
		};
		sr.onerror = (e) => {
			if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.error = 'محتاج إذن المايك. اسمح بيه من إعدادات المتصفح.'; this.#want = false; }
			else if (e.error === 'network') this.error = 'النت فصل. بحاول أكمّل…';
		};
		/* المتصفح بيقفل التسجيل لوحده كل شوية: نرجّعه طول ما إنت لسه بتسجل */
		sr.onend = () => { if (this.#want) setTimeout(() => this.#want && this.#run(C), 250); else this.#finish(); };
		this.#sr = sr;
		try { sr.start(); } catch { /* اشتغل خلاص */ }
	}
	stop() {
		this.#want = false;
		this.#sr?.stop();
		setTimeout(() => this.recording && this.#finish(), 1200);
	}
	#finish() {
		clearInterval(this.#tick);
		if (this.interim) { this.finalText = (this.finalText + ' ' + this.interim).trim(); this.interim = ''; }
		this.recording = false;
	}
	cancel() { this.#want = false; this.#sr?.abort(); clearInterval(this.#tick); this.recording = false; this.finalText = ''; this.interim = ''; }

	add(subject: string, text: string): Lecture {
		const l: Lecture = { id: code(), subject, date: new Date().toISOString(), text, status: 'draft' };
		this.list.unshift(l);
		this.persist();
		return l;
	}
	get(id: string) { return this.list.find((l) => l.id === id); }
	set(id: string, patch: Partial<Lecture>) {
		const l = this.get(id);
		if (l) { Object.assign(l, patch); this.persist(); }
	}
	remove(id: string) { this.list = this.list.filter((l) => l.id !== id); this.persist(); }

	/** بيبعت الكلام لمحمد على واتساب كملف (لو الموبايل بيدعم)، وإلا كرسالة نصية */
	async sendToMohamed(l: Lecture, name: string) {
		const head = `محاضرة ${l.subject} · ${new Date(l.date).toLocaleDateString('ar-EG')}\nمن: ${name}\nكود المحاضرة: ${l.id}\n\n`;
		const body = head + l.text;
		const file = new File([body], `محاضرة-${l.subject}-${l.id}.txt`, { type: 'text/plain' });
		const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
		try {
			if (nav.canShare?.({ files: [file] })) {
				await navigator.share({ files: [file], title: `محاضرة ${l.subject}`, text: `محاضرة ${l.subject} · كود ${l.id}` });
				return true;
			}
		} catch (e) {
			if ((e as Error).name === 'AbortError') return false;
		}
		const short = body.length > 3500 ? body.slice(0, 3500) + '\n…(الباقي طويل، هبعته ملف)' : body;
		open(`https://wa.me/${MOHAMED_WA}?text=${encodeURIComponent(short)}`, '_blank', 'noopener');
		return true;
	}

	/** بيشوف محمد نشر ملخص لأي محاضرة مستنية ولا لأ؛ بيرجع المحاضرات اللي بقت جاهزة */
	async check(url: string): Promise<Lecture[]> {
		const pending = this.list.filter((l) => l.status === 'sent' || l.status === 'waiting');
		if (!pending.length) return [];
		try {
			const r = await fetch(url, { cache: 'no-cache' });
			if (!r.ok) return [];
			const pub = (await r.json()) as { items?: Published[] };
			const ready: Lecture[] = [];
			for (const l of pending) {
				const p = pub.items?.find((x) => x.code === l.id);
				if (p && typeof p.summary === 'string' && Array.isArray(p.quiz)) {
					this.set(l.id, { status: 'ready', summary: p.summary, quiz: p.quiz.filter((q) => q && typeof q.q === 'string' && Array.isArray(q.o)) });
					ready.push(l);
				}
			}
			return ready;
		} catch { return []; }
	}
}

export const lectures = new Lectures();
