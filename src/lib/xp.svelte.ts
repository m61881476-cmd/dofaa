/* النقط (XP) والمستويات والبادجات والستريك: كلها متخزنة على الموبايل بس. وَنَس هي اللي بتفرح بيك. */
import { load, save } from './store.ts';

export const LEVELS = [
	{ min: 0, name: 'مستجد', emoji: '🌱' },
	{ min: 100, name: 'طالب', emoji: '📘' },
	{ min: 300, name: 'مذاكِر', emoji: '✏️' },
	{ min: 650, name: 'شاطر', emoji: '⭐' },
	{ min: 1100, name: 'دحّيح', emoji: '🧠' },
	{ min: 1800, name: 'أسطورة الدفعة', emoji: '👑' }
] as const;

export const BADGES = {
	hello: { e: '👋', t: 'أول خطوة', d: 'فتحت دُفعة واتعرفت على سَنَد ووَنَس' },
	first: { e: '📖', t: 'أول مراجعة', d: 'فتحت أول مراجعة نهائية' },
	done: { e: '✅', t: 'خلّصت حاجة', d: 'علّمت على أول مراجعة إنك خلصتها' },
	exam: { e: '🎯', t: 'دخلت امتحان', d: 'جرّبت امتحان تجريبي' },
	rec: { e: '🎙️', t: 'المسجّل', d: 'سجّلت أول محاضرة' },
	sent: { e: '📤', t: 'بعتها لمحمد', d: 'بعت محاضرة لمحمد' },
	streak3: { e: '🔥', t: '3 أيام ورا بعض', d: 'ذاكرت 3 أيام متتالية' },
	streak7: { e: '💎', t: 'أسبوع كامل', d: 'ذاكرت 7 أيام متتالية' },
	owl: { e: '🦉', t: 'بومة الليل', d: 'ذاكرت بعد نص الليل' },
	subject: { e: '🏅', t: 'قفلت مادة', d: 'خلصت كل مراجعات مادة' }
} as const;
export type BadgeId = keyof typeof BADGES;

/** الهدية: مستوى جديد أو بادج كبير، بتتفتح بمشهد سَنَد ووَنَس بيتزحلقوا */
export type Gift = { level?: number; badge?: BadgeId };
const BIG: BadgeId[] = ['streak3', 'streak7', 'subject'];

export type Gain = { n: number; why: string; badge?: BadgeId; level?: string };

const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const yesterday = () => today(new Date(Date.now() - 86_400_000));

export function levelOf(xp: number) {
	let i = 0;
	for (let k = 0; k < LEVELS.length; k++) if (xp >= LEVELS[k].min) i = k;
	const cur = LEVELS[i], next = LEVELS[i + 1];
	return { i, cur, next, pct: next ? (xp - cur.min) / (next.min - cur.min) : 1 };
}

export class XP {
	xp = $state<number>(load('xp', 0));
	streak = $state<number>(load('streak', 0));
	day = $state<string>(load('day', ''));
	badges = $state<BadgeId[]>(load('badges', []));
	done = $state<string[]>(load('done', []));
	seen = $state<string[]>(load('seen', []));
	/** آخر مكسب، عشان الإشعار الصغير اللي بيطلع فوق */
	last = $state<Gain | null>(null);
	/** هدية مستنية تتفتح (متخزنة عشان ماتضيعش لو التطبيق اتقفل) */
	gift = $state<Gift | null>(load<Gift | null>('gift', null));
	openGift() { this.gift = null; save('gift', null); }
	#t: ReturnType<typeof setTimeout> | undefined;

	#persist() {
		save('xp', this.xp); save('streak', this.streak); save('day', this.day);
		save('badges', this.badges); save('done', this.done); save('seen', this.seen);
	}
	#show(g: Gain) {
		this.last = g;
		clearTimeout(this.#t);
		this.#t = setTimeout(() => (this.last = null), 2600);
	}
	badge(id: BadgeId): boolean {
		if (this.badges.includes(id)) return false;
		this.badges.push(id);
		this.#persist();
		return true;
	}
	/** نقط على حاجة عملتها؛ بتحدّث الستريك والمستوى والبادجات */
	add(n: number, why: string, badge?: BadgeId) {
		const before = levelOf(this.xp).i;
		this.xp += n;
		const t = today();
		if (this.day !== t) {
			this.streak = this.day === yesterday() ? this.streak + 1 : 1;
			this.day = t;
		}
		let b = badge && this.badge(badge) ? badge : undefined;
		if (!b && this.streak >= 3 && this.badge('streak3')) b = 'streak3';
		if (!b && this.streak >= 7 && this.badge('streak7')) b = 'streak7';
		const h = new Date().getHours();
		if (!b && h >= 0 && h < 4 && this.badge('owl')) b = 'owl';
		const after = levelOf(this.xp).i;
		if (after > before) this.gift = { level: after };
		else if (b && BIG.includes(b)) this.gift = { badge: b };
		if (this.gift) save('gift', this.gift);
		this.#persist();
		this.#show({ n, why, badge: b, level: after > before ? LEVELS[after].name : undefined });
	}
	/** أول مرة تفتح حاجة: +10 */
	open(id: string, kind: string) {
		if (this.seen.includes(id)) return;
		this.seen.push(id);
		const ex = kind === 'exam' || kind === 'quiz';
		this.add(ex ? 15 : 10, ex ? 'دخلت امتحان' : 'فتحت مراجعة', ex ? 'exam' : 'first');
	}
	toggleDone(id: string, subjectItems: string[]) {
		if (this.done.includes(id)) { this.done = this.done.filter((x) => x !== id); this.#persist(); return; }
		this.done.push(id);
		const all = subjectItems.every((x) => this.done.includes(x));
		this.add(all ? 60 : 25, all ? 'قفلت المادة كلها!' : 'خلّصت مراجعة', all ? 'subject' : 'done');
	}
	/** الستريك يتصفّر لو فات يوم من غير مذاكرة */
	get liveStreak() {
		return this.day === today() || this.day === yesterday() ? this.streak : 0;
	}
}

export const xp = new XP();
