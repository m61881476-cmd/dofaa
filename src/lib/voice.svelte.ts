/* المكالمة الصوتية مع سَنَد ووَنَس: بتتكلم ← الموبايل يحوّل كلامك لكلام مكتوب ← الرد بيتكتب في الشات
   وبيتقري بصوت (سَنَد صوت أتقل، وَنَس أخف). التحويل بيستخدم خدمة الكلام اللي في الموبايل نفسه (جوجل أو أبل)،
   ودُفعة نفسها مش بتسجّل ولا بتبعت صوتك لأي حتة. */
import type { Who } from './chat.ts';
import { load, save } from './store.ts';
import { tutorWaiting } from './tutor.ts';
import { app } from './app.svelte.ts';

type Phase = 'off' | 'listen' | 'think' | 'speak' | 'paused';
type SR = { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number; start(): void; stop(): void; abort(): void;
	onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
	onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null; onspeechstart: (() => void) | null; onsoundend: (() => void) | null };

const W = typeof window !== 'undefined' ? (window as unknown as Record<string, unknown>) : {};
const SRC = (W.SpeechRecognition ?? W.webkitSpeechRecognition) as (new () => SR) | undefined;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** يجهّز الكلام للقراية: من غير إيموجي ورموز، والأرقام والعمليات تتقري صح */
export function spoken(s: string): string {
	return s
		.replace(/<[^>]+>/g, '')
		.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '')
		.replace(/[✓✗←→•«»]/g, ' ')
		.replace(/(\d),(?=\d{3})/g, '$1')
		.replace(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g, '$1 شهر $2 سنة $3')
		.replace(/\s+\+\s+/g, ' زائد ')
		.replace(/\s+[−–]\s+/g, ' ناقص ')
		.replace(/·/g, '،')
		.replace(/\((أ|ب|ج|د|هـ)\)/g, '$1،')
		.replace(/\s*×\s*/g, ' في ')
		.replace(/(\d)\s*[−-]\s*(?=\d)/g, '$1 ناقص ')
		.replace(/(\d)\s*\+\s*(?=\d)/g, '$1 زائد ')
		.replace(/\s*=\s*/g, ' يساوي ')
		.replace(/(\d+)\s*%/g, '$1 في المية')
		.replace(/(\d+)\/(\d+)(?!\/)/g, '$1 على $2')
		.replace(/^\s*(\d+)\)\s*/gm, '')
		.replace(/[ \t]+/g, ' ')
		.trim();
}

class Voice {
	phase = $state<Phase>('off');
	/** اللي بتقوله دلوقتي (قبل ما يخلص) */
	heard = $state('');
	/** مين بيتكلم دلوقتي، وقد إيه الصوت عالي (للموجة) */
	who = $state<Who>('sanad');
	level = $state(0);
	note = $state('');
	firstTime = $state(!load<boolean>('voiceSeen', false));
	readonly can = !!SRC;
	readonly canSpeak = typeof speechSynthesis !== 'undefined';
	private rec: SR | null = null;
	private send: ((t: string) => Promise<void>) | null = null;
	private misses = 0;

	private voices(): SpeechSynthesisVoice[] {
		const v = this.canSpeak ? speechSynthesis.getVoices() : [];
		const rank = (x: SpeechSynthesisVoice) => (x.lang === 'ar-EG' ? 0 : x.lang.startsWith('ar-SA') ? 1 : x.lang.startsWith('ar') ? 2 : 9);
		return v.filter((x) => rank(x) < 9).sort((a, b) => rank(a) - rank(b));
	}

	/** يفتح المكالمة (لازم من دوسة، عشان الموبايل يسمح بالصوت) */
	start(send: (t: string) => Promise<void>) {
		this.send = send;
		this.note = '';
		if (this.firstTime) { this.firstTime = false; save('voiceSeen', true); }
		if (this.canSpeak) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); speechSynthesis.getVoices(); }
		if (!this.can) { this.phase = 'paused'; this.note = 'الموبايل ده مش بيدعم التعرّف على الكلام 😕 جرّب كروم على أندرويد أو سفاري على آيفون.'; return; }
		this.phase = 'listen';
		this.loop();
	}

	stop() {
		this.phase = 'off';
		this.heard = '';
		this.level = 0;
		try { this.rec?.abort(); } catch { /* */ }
		if (this.canSpeak) speechSynthesis.cancel();
	}

	/** دوسة على الدايرة: لو بيتكلم يسكت ويسمعك، ولو واقف يرجع يسمع */
	tap() {
		if (this.phase === 'speak') { speechSynthesis.cancel(); this.cut = true; }
		else if (this.phase === 'paused' && this.can) { this.misses = 0; this.note = ''; this.phase = 'listen'; this.loop(); }
		else if (this.phase === 'listen') { try { this.rec?.stop(); } catch { /* */ } }
	}
	private cut = false;

	private now(): Phase { return this.phase; }
	private async loop() {
		while (this.now() === 'listen') {
			const t = await this.listen();
			if (this.now() === 'off') return;
			if (this.now() === 'paused') return;
			if (!t) {
				/* لو سَنَد مستني إجابة، يستنى أطول عشان تلحق تحسب */
				if (++this.misses >= (tutorWaiting() ? 8 : 2)) { this.phase = 'paused'; this.note = tutorWaiting() ? 'خد وقتك واحسبها 🧮 ولما تخلص دوس وقولّي الإجابة' : 'دوس على الدايرة وكلّمني 👆'; return; }
				continue;
			}
			this.misses = 0;
			this.phase = 'think';
			this.heard = '';
			await this.send?.(t);
			if (this.now() === 'off') return;
			this.phase = 'listen';
		}
	}

	private listen(): Promise<string> {
		return new Promise((res) => {
			const r = new SRC!();
			this.rec = r;
			r.lang = 'ar-EG';
			r.interimResults = true;
			r.continuous = false;
			r.maxAlternatives = 1;
			let final = '';
			this.heard = '';
			r.onspeechstart = () => (this.level = 0.5);
			r.onresult = (e) => {
				let interim = '';
				for (let i = e.resultIndex; i < e.results.length; i++) {
					const x = e.results[i];
					if (x.isFinal) final += x[0].transcript; else interim += x[0].transcript;
				}
				this.heard = (final + ' ' + interim).trim();
				this.level = 0.6 + Math.random() * 0.4;
			};
			r.onsoundend = () => (this.level = 0);
			r.onerror = (e) => {
				if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.phase = 'paused'; this.note = 'محتاج إذن المايك 🎙️ اسمحله من إعدادات المتصفح وجرّب تاني.'; }
				else if (e.error === 'network') { this.phase = 'paused'; this.note = 'التعرّف على الكلام محتاج نت 📶 اتأكد إنك متوصل وجرّب تاني.'; }
			};
			r.onend = () => { this.level = 0; res((final || this.heard).trim()); };
			try { r.start(); } catch { res(''); }
		});
	}

	/** يقرا الرد بصوت الشخصية، جملة جملة (عشان الموبايل مايقطعش الجمل الطويلة) */
	async speak(text: string, who: Who) {
		if (this.phase === 'off' || !this.canSpeak || !app.speakOn) return;
		const s = spoken(text);
		if (!s) return;
		const vs = this.voices();
		if (!vs.length && speechSynthesis.getVoices().length) { this.note = 'مفيش صوت عربي على الموبايل ده، فالرد هيتكتب بس ✍️'; return; }
		this.phase = 'speak';
		this.who = who;
		this.cut = false;
		const v = who === 'wanas' ? (vs.find((x) => /female|salma|laila|hoda|mariam|zariyah/i.test(x.name)) ?? vs[1] ?? vs[0]) : (vs.find((x) => /maged|majed|shakir|hamed/i.test(x.name)) ?? vs[0]);
		for (const line of s.split(/(?<=[.!؟?:\n])\s+/).filter((x) => x.trim())) {
			if (this.phase !== 'speak' || this.cut) break;
			await new Promise<void>((done) => {
				const u = new SpeechSynthesisUtterance(line);
				u.lang = v?.lang ?? 'ar-EG';
				if (v) u.voice = v;
				u.rate = (who === 'wanas' ? 1.05 : 0.98) * (app.fastVoice ? 1.25 : 1);
				u.pitch = who === 'wanas' ? 1.3 : 0.9;
				u.onboundary = () => (this.level = 0.55 + Math.random() * 0.45);
				u.onend = u.onerror = () => done();
				const guard = setTimeout(done, 1500 + line.length * 120); /* لو الموبايل نسي يقول خلصت */
				u.addEventListener('end', () => clearTimeout(guard));
				speechSynthesis.speak(u);
			});
		}
		this.level = 0;
		if (this.phase === 'speak') this.phase = 'think';
		await sleep(150);
	}
}

export const voice = new Voice();
