/* ستيكرز دُفعة: بكسل مرسوم بالكود وحواليه حد أبيض زي الستيكر الحقيقي. 52×52، وكل حاجة دالة في الوقت t. */
import { at, bubble, lens, marah, pen, sanad, wanas, type R } from './family.ts';

export type StickerId = 'cat' | 'pow' | 'fire' | 'heart' | 'tea' | 'cash' | 'apple' | 'clue';
export const N = 52;
export const STICKER: Record<StickerId, string> = { cat: 'مِشمِش القطة بتضحك', pow: 'POW! خد بالك', fire: 'مَرَح وسط النار', heart: 'مَرَح بيعمل قلب', tea: 'كوباية شاي سخنة', cash: 'فلوس بجناحات', apple: 'التفاحة الدهبي', clue: 'سَنَد ووَنَس بالعدسة' };
const INK = '#1b1418';
const rnd = (n: number) => { const s = Math.sin(n * 57.3 + 9.1) * 43758.5; return s - Math.floor(s); };
const disc = (r: R, c: string, cx: number, cy: number, a: number, b = a) => { for (let y = -b; y <= b; y++) { const w = Math.round(a * Math.sqrt(1 - (y / b) ** 2)); if (w) r(c, cx - w, cy + y, w * 2, 1); } };

const ART: Record<StickerId, (r: R, t: number) => void> = {
	/* مِشمِش بتضحك وبتشاور عليك ودموعها نازلة */
	cat(r0, t) {
		const o = '#f29a3f', d = '#cf7324', w = '#fff1dc', pk = '#f0909c', j = Math.round(Math.abs(Math.sin(t * 9)) * 2), r = at(r0, 0, j);
		disc(r, o, 25, 44, 15, 9); disc(r, w, 25, 46, 8, 7); // الجسم
		for (const [x, s] of [[10, 1], [40, -1]] as const) for (let i = 0; i < 9; i++) { r(o, s > 0 ? x : x - i, 4 + i, i + 1); if (i > 2) r(pk, s > 0 ? x + 1 : x - i + 1, 5 + i, i - 2); }
		disc(r, o, 25, 22, 18, 14); r(d, 24, 8, 3, 6); r(d, 18, 9, 2, 4); r(d, 31, 9, 2, 4); r(d, 7, 20, 4, 2); r(d, 40, 20, 4, 2); r(d, 8, 25, 4, 2); r(d, 39, 25, 4, 2);
		disc(r, w, 25, 27, 12, 9);
		for (const [x, s] of [[12, 1], [38, -1]] as const) { for (let i = 0; i < 4; i++) { r(INK, x + i * s, 15 + i, 2, 2); r(INK, x + i * s, 21 - i, 2, 2); } } // عينين مقفولة من الضحك
		r(pk, 23, 20, 5, 2); r('#d96f7e', 24, 22, 3);
		r(INK, 15, 24, 21, 2); r('#5a1622', 16, 25, 19, 7); r('#5a1622', 18, 32, 15, 2); r('#f3707f', 20, 30, 11, 4); r('#ff98a4', 21, 30, 6); r('#fff', 17, 25, 2, 3); r('#fff', 32, 25, 2, 3);
		const p = (t * 1.6) % 1; for (const s of [-1, 1]) { r('#6cc6f5', 25 + s * 15 - 1, 21 + p * 7, 3, 4); r('#bfe9ff', 25 + s * 15 - 1, 21 + p * 7); r('#6cc6f5', 25 + s * 18 - 1, 18 + ((p + 0.5) % 1) * 7, 2, 2); }
		const f = Math.round(Math.sin(t * 9) * 1.5); disc(r0, o, 9 - f, 41, 7, 5); r0(w, 0 - f + 2, 38, 6, 3); r0(d, 8 - f, 44, 6); r0(d, 12 - f, 41, 1, 3); // بتشاور
	},
	/* انفجار كوميكس. الحروف مرسومة بإيدينا */
	pow(r, t) {
		const a0 = Math.sin(t * 2.2) * 0.05, z = 1 + 0.05 * Math.max(0, Math.sin(t * 6)), pt = (k: number, i: number) => { const a = a0 + (i / 22) * Math.PI * 2, R0 = (i % 2 ? 15 + (i % 4) : 24 - ((i * 7) % 5)) * k * z; return [25.5 + Math.cos(a) * R0 * 1.02, 25.5 + Math.sin(a) * R0 * 0.94]; };
		const poly = (c: string, k: number, dx = 0, dy = 0, dot = '') => { const P = Array.from({ length: 22 }, (_, i) => pt(k, i)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let ins = false; for (let i = 0, j = 21; i < 22; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if (ay > y - dy !== by > y - dy && x - dx < ((bx - ax) * (y - dy - ay)) / (by - ay) + ax) ins = !ins; } if (ins) r(dot && (x + y) % 4 === 0 && (x - y + 80) % 4 === 0 ? dot : c, x, y); } };
		poly('#3a0f14', 1, 1, 2); poly('#d9252f', 1, 0, 0, '#a8141f'); poly('#ffce3a', 0.76, 0, 0, '#ffb01f');
		const L = [['#####.', '##..##', '##..##', '##..##', '#####.', '##....', '##....', '##....'], ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'], ['##...##', '##...##', '##...##', '##.#.##', '##.#.##', '#######', '###.###', '##...##'], ['##', '##', '##', '##', '##', '..', '##', '##']];
		for (const [c, dx, dy, grow] of [[INK, 0, 0, 1], ['#fff', 0, 0, 0]] as const) { let X = 13; L.forEach((g, li) => { const Y = 21 + [1, 0, -1, -2][li]; g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') r(c, X + x - grow + dx, Y + y - grow + dy, 1 + grow * 2, 1 + grow * 2 + (grow ? 1 : 0)); })); X += g[0].length + 1; }); }
	},
	/* مَرَح والدنيا ولعت */
	fire(r, t) {
		const T = Math.floor(t * 12) / 12;
		const flame = (n: number, base: number, amp: number, cols: string[]) => { for (let x = 2; x < 50; x++) { const e = Math.sin(((x - 2) / 48) * Math.PI), h = (base + amp * Math.sin(x * 0.55 + T * 7 + n) + amp * 0.7 * Math.sin(x * 1.3 - T * 11 + n * 2)) * (0.45 + 0.55 * e); r(cols[0], x, 50 - h, 1, h); r(cols[1], x, 50 - h * 0.72, 1, h * 0.72); } };
		flame(0, 36, 6, ['#e2381f', '#ff7a1f']);
		const sh = Math.round(Math.sin(t * 30)); marah(at(r, 13 + sh, 14 + Math.round(Math.sin(t * 13))), { eyes: 'wide', mouth: 'none', l: 'up', r: 'up' });
		const m = at(r, 13 + sh, 14 + Math.round(Math.sin(t * 13))); m('#5b1015', 10, 18, 7, 4); m('#e0705f', 11, 20, 5, 2); m('#fff', 11, 18, 5, 1);
		flame(3, 11, 4, ['#ff9a1f', '#ffe06b']);
		for (let i = 0; i < 7; i++) { const p = (t * 0.9 + rnd(i)) % 1; r(p > 0.6 ? '#e2381f' : '#ffb03a', 5 + rnd(i + 4) * 42 + Math.sin(p * 9) * 2, 26 - p * 24, 2, 2); }
	},
	/* مَرَح بيعمل قلب بكمّام الهودي */
	heart(r, t) {
		const b = 1 + 0.05 * Math.sin(t * 5), hit = (x: number, y: number, k: number) => { const X = (x - 25.5) / (15.5 * k * b), Y = -(y - 16) / (13.5 * k * b); return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 * 1.15 < 0; };
		for (let y = 0; y < 36; y++) for (let x = 0; x < N; x++) if (hit(x, y, 1.12)) r(hit(x, y, 0.84) ? (x + y < 28 ? '#ff9db3' : '#ff5f85') : x < 25 ? '#2fa79b' : '#27958a', x, y);
		r('#dd9264', 21, 6, 9, 4); r('#dd9264', 23, 9, 5, 2); r('#b86f45', 25, 6, 1, 5); // الإيدين بيتقابلوا
		marah(at(r, 12, 19 + Math.round(Math.sin(t * 5) * 0.6)), { eyes: 'happy', mouth: 'smile', l: 'up', r: 'up' });
		for (let i = 0; i < 4; i++) { const p = (t * 0.5 + i / 4) % 1, x = [3, 44, 7, 42][i], y = 44 - p * 30; if (p < 0.9) { r('#ff5f85', x, y, 2, 2); r('#ff5f85', x + 3, y, 2, 2); r('#ff5f85', x, y + 1, 5, 2); r('#ff5f85', x + 1, y + 3, 3); r('#ff5f85', x + 2, y + 4); } }
	},
	/* شاي بالنعناع في كوباية إزاز */
	tea(r, t) {
		for (const [x, k] of [[18, 0], [25, 1.7], [32, 3.1]]) for (let j = 0; j < 15; j++) { const y = 15 - j; if ((j + Math.floor(t * 8)) % 9 < 7) r(j > 10 ? '#d5dde6' : '#eef3f7', x + Math.sin(j * 0.5 - t * 4 + k) * 1.8, y, 2, 1); }
		disc(r, '#c9d2dc', 25, 47, 19, 3); disc(r, '#f4f7fa', 25, 46, 19, 3); disc(r, '#dde4ec', 25, 46, 12, 2);
		for (let y = 17; y < 46; y++) { const w = 13 - Math.round((y - 17) * 0.11); r('#dceaf2', 25 - w, y, w * 2); if (y > 20 && y < 44) { r('#b5471f', 25 - w + 2, y, w * 2 - 4); r(y < 26 ? '#e07a35' : '#cf5c28', 25 - w + 3, y, 5); r('#8f3415', 25 + w - 6, y, 4); } }
		r('#fff', 15, 19, 2, 20); r('#f4b06a', 14, 21, 22, 1); r('#fff', 12, 17, 26, 1);
		r('#3f8a4a', 28, 13, 8, 4); r('#57a85f', 26, 11, 7, 4); r('#7cc983', 28, 12, 4); r('#3f8a4a', 33, 9, 5, 5); r('#57a85f', 34, 10, 3, 2); // نعناع
	},
	/* رزمة فلوس بجناحات */
	cash(r0, t) {
		const f = Math.sin(t * 9), r = at(r0, 0, Math.round(-f * 2));
		const wing = (x: number, d: 1 | -1) => { for (let i = 0; i < 5; i++) { const l = 13 - i * 2, y = 23 + i * 2; for (let k = 0; k < l; k++) { const X = d > 0 ? x + k : x - k, Y = y - Math.round((0.5 + f * 0.6) * k * (1.25 - k / 26)); r(i % 2 ? '#dbe3f5' : '#fff', X, Y, 1, 3); if (k === l - 1) r('#a9b6d6', X, Y, 1, 3); } } };
		wing(13, -1); wing(38, 1);
		for (let i = 0; i < 6; i++) { const s = 13 + i, y = 34 - i * 2; r(i === 5 ? '#a6d79c' : i % 2 ? '#4f8f52' : '#7fbf7a', s - 2, y, 26, 3); }
		r('#a6d79c', 14, 20, 28, 9); r('#4f8f52', 14, 20, 28, 1); r('#4f8f52', 14, 28, 28, 1); r('#4f8f52', 14, 20, 1, 9); r('#4f8f52', 41, 20, 1, 9); r('#7fbf7a', 17, 22, 4, 5); r('#7fbf7a', 35, 22, 4, 5);
		r('#f2c04a', 25, 19, 6, 10); r('#ffe08a', 25, 19, 2, 10); r('#f2c04a', 22, 29, 8, 8); r('#c98f22', 28, 29, 2, 8);
		for (const [i, [x, y]] of [[6, 8], [44, 6], [47, 44], [5, 43]].entries()) if (Math.sin(t * 4 + i * 1.8) > 0) { r0('#ffd45e', x, y - 2, 1, 5); r0('#ffd45e', x - 2, y, 5, 1); }
	},
	/* جايزة: التفاحة الدهبي للي قفل الجزء كله */
	apple(r, t) {
		const y0 = Math.round(Math.sin(t * 3) * 1.2), q = at(r, 0, y0); for (let i = 0; i < 8; i++) { const a = t * 0.6 + (i * Math.PI) / 4; for (let d = 21; d < 25; d++) r('#ffe9a0', 25 + Math.cos(a) * d, 28 + Math.sin(a) * d, 2, 2); }
		disc(q, '#a4501c', 19, 30, 13, 14); disc(q, '#a4501c', 32, 30, 13, 14); disc(q, '#f2a52e', 19, 29, 12, 13); disc(q, '#f2a52e', 32, 29, 12, 13); disc(q, '#ffc84a', 20, 27, 10, 10); disc(q, '#ffc84a', 31, 27, 9, 9); disc(q, '#ffe487', 17, 24, 6, 6); q('#fff', 13, 21, 6, 2); q('#fff', 12, 23, 3, 4); q('#c9701f', 22, 17, 7, 2); q('#6b3a1c', 25, 9, 2, 9); q('#6b3a1c', 26, 7, 3, 2); q('#4f9a55', 28, 10, 8, 4); q('#7cc983', 29, 10, 5, 2);
		const p = (t * 0.6) % 1; for (let i = 0; i < 9; i++) q('#fff6cf', 8 + p * 34 + i * 0.4, 20 + i * 2, p < 0.7 ? 1 : 0, 2); for (const [i, [x, y]] of [[7, 9], [43, 12], [45, 40]].entries()) if (Math.sin(t * 4 + i * 2) > 0) { r('#ffd45e', x, y - 2, 1, 5); r('#ffd45e', x - 2, y, 5); }
	},
	/* مراجعة الغلطات: محققين متطقمين */
	clue(r, t) { const x = Math.round(Math.sin(t * 2) * 1.5); wanas(at(r, 24, 17), { wear: ['deer'], eyes: 'wink' }); sanad(at(r, 2, 17), { wear: ['deer'], eyes: 'open', mouth: 'smirk', r: 'front' }); lens(r, 21 + x, 33); }
};

/** «بيفكر»: اللي بيتكلم وفوقه بالونة نقط (34×40) */
export function thinker(el: HTMLCanvasElement, who: 'sanad' | 'wanas', t: number) {
	if (el.width !== 40) { el.width = 40; el.height = 40; }
	const g = el.getContext('2d')!, r = pen(g); g.clearRect(0, 0, 40, 40); (who === 'sanad' ? sanad : wanas)(at(r, 0, 12), { mouth: 'none', eyes: t % 3 < 0.16 ? 'shut' : 'side', r: 'front' }); bubble(at(r, 0, 0), 20, 0, t);
}

/** بيرسم الستيكر بحده الأبيض على لوحة كل بكسل فيها k بكسل حقيقي */
export class Sticker {
	private art = document.createElement('canvas'); private sil = document.createElement('canvas');
	constructor(private el: HTMLCanvasElement, private k = 5) { el.width = el.height = (N + 6) * k; for (const c of [this.art, this.sil]) { c.width = N; c.height = N; } }
	draw(id: StickerId, t: number) {
		const a = this.art.getContext('2d')!, s = this.sil.getContext('2d')!, g = this.el.getContext('2d')!, k = this.k, S = N * k;
		a.clearRect(0, 0, N, N); ART[id](pen(a), t);
		s.globalCompositeOperation = 'copy'; s.drawImage(this.art, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, N, N);
		g.imageSmoothingEnabled = false; g.clearRect(0, 0, this.el.width, this.el.height);
		for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (Math.abs(x) + Math.abs(y) < 4 && (x || y)) g.drawImage(this.sil, (3 + x) * k, (3 + y) * k, S, S);
		g.drawImage(this.art, 3 * k, 3 * k, S, S);
	}
}
