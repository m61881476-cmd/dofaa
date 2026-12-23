/* سَنَد ووَنَس بيعملوا راجل تلج: بينزلوا، يلمّوا التلج ويحدفوه، والكور تقعد فوق بعض، وبعدها البرنيطة والجزرة والكوفية والزراير.
   دالة في الوقت بس، فبتترسم فوق الشاشة لما تسحب لتحت، وكمشهد في المحادثة. */
import { at, blink, sanad, wanas, type R } from './family.ts';
export const SW = 90, SH = 62;
/** امتى كل حاجة خلصت (ثواني) */
export const BUILT = 3.5;
const G = 60, CX = 45;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
/** من 0 لـ 1 بين وقتين */
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = '#eef6ff', M = '#cfe4fb', D = '#9cc6f5';
/** كورة تلج: نصها الشمال منوّر واليمين في الضل */
function ball(r: R, cx: number, cy: number, w: number, h: number) {
	for (let j = 0; j < h; j++) {
		const k = Math.sqrt(Math.max(0, 1 - ((j + 0.5 - h / 2) / (h / 2)) ** 2)), q = Math.max(2, Math.round((w * k) / 2)), y = cy - h / 2 + j;
		r(M, cx - q, y, q * 2); r(L, cx - q, y, Math.round(q * 1.1)); r(D, cx + q - Math.ceil(q * 0.4), y, Math.ceil(q * 0.4)); if (j > h - 3) r(D, cx - q + 1, y, q * 2 - 1);
	}
}
const puff = (r: R, k: number, y: number, w: number) => { if (k > 0 && k < 1) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) r(`rgba(238,246,255,${1 - k})`, CX + s * (w / 2 + k * (5 + i * 3)), y - Math.sin(k * 3) * (2 + i * 2), 2, 2); };
/** ls: الكورة، بتقع من فوق وتتفلطح لحظة */
const B = [{ at: 1.0, y: 53, w: 24, h: 15 }, { at: 1.35, y: 42, w: 18, h: 12 }, { at: 1.7, y: 32, w: 14, h: 11 }];
const hat = (r: R, x: number, y: number) => { r('#3a3d4a', x - 4, y - 7, 8, 7); r('#555a6b', x - 4, y - 7, 2, 7); r('#c4574b', x - 4, y - 2, 8, 2); r('#2a2c36', x - 7, y, 14, 2); };
const carrot = (r: R, x: number, y: number) => { r('#f08a3c', x, y, 5, 2); r('#f7a560', x, y, 3); r('#f08a3c', x + 5, y, 2); };

/** pad: مساحة زيادة على الجنبين للأرض والتلج. mode: fall وهو نازل · build من أول ما يحط رجله · joy لما كله يخلص */
export function snow(r: R, t: number, mode: 'fall' | 'build' | 'joy' = 'build', pad = 0) {
	const fall = mode === 'fall', joy = mode === 'joy', T = fall ? -1 : joy ? 99 : t;
	const land = !fall && !joy && t < 0.22 ? 2 : 0, scoop = T > 0.22 && T < 0.8, toss = T >= 0.8 && T < 1.15;
	const hop = (k: number) => (joy ? Math.abs(Math.round(Math.sin(t * 9 + k) * 4)) : 0), bob = (k: number) => (T > 4 && !joy ? Math.round(Math.sin(t * 2.4 + k) * 0.6) : 0);
	const dig = scoop ? Math.round(Math.abs(Math.sin(T * 14)) * 2) : 0;

	/* تلج نازل وراهم */
	const wide = SW + pad * 2;
	for (let i = 0; i < 22; i++) { const p = (t * (0.16 + (i % 4) * 0.04) + i * 0.29) % 1; r('rgba(238,246,255,.8)', (i * 23 + Math.sin(t + i) * 3 + wide) % wide - pad, p * SH, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
	/* التلج على الأرض، والكومة اللي بيلمّوها */
	if (!fall) { for (let x = -pad; x < SW + pad; x++) { const h = 1 + Math.round(Math.abs(Math.sin(x * 0.7) + Math.sin(x * 0.31)) * 0.6); r(L, x, G - h + 1, 1, h); } r(D, -pad, G + 1, wide); }
	const heap = seg(T, 0.25, 0.8);
	if (scoop) ball(r, CX, G - heap * 6, 8 + heap * 16, 4 + heap * 10);

	/* راجل التلج: كل كورة بتطير لفوق وتقع مكانها */
	for (const [i, b] of B.entries()) {
		if (T < 0.8) break;
		const up = seg(T, 0.8, b.at), dn = seg(T, b.at, b.at + 0.28), sq = Math.sin(seg(T, b.at + 0.28, b.at + 0.5) * Math.PI) * 2, top = -4 - i * 7;
		const y = T < b.at ? G - 8 + (top - G + 8) * (1 - (1 - up) ** 2) : top + (b.y - top) * dn * dn, x = CX + (T < b.at ? Math.sin(up * 3 + i * 2) * 3 : Math.sin(3 + i * 2) * 3 * (1 - dn));
		ball(r, x, y + sq / 2, b.w + sq * 1.5, b.h - sq); puff(r, seg(T, b.at + 0.28, b.at + 0.65), b.y + b.h / 2, b.w);
	}
	const hatK = seg(T, 2.15, 2.6), carK = seg(T, 2.55, 2.95), done = T > 2.0;
	if (done) { const e = T > 4 && blink(t, 2) === 'shut'; for (const x of [CX - 4, CX + 2]) r('#23242c', x, e ? 31 : 30, 2, e ? 1 : 2); }
	if (T > 2.9) { r('#c4574b', CX - 7, 36, 14, 3); r('#e07a6c', CX - 7, 36, 14, 1); r('#c4574b', CX + 3, 39, 3, 6); r('#e07a6c', CX + 3, 43, 3, 1); }
	for (let i = 0; i < 3; i++) if (T > 3.05 + i * 0.15) r('#23242c', CX - 1, 42 + i * 5, 2, 2);
	if (T > 3.4) for (const [x, y] of [[-3, 34], [-1, 35], [1, 35], [3, 34]]) r('#4b5a75', CX + x - 1, y);

	/* وَنَس شمال راجل التلج بتحط الجزرة، وسَنَد يمينه (الأطول) بيلبّسه البرنيطة */
	const sReach = T > 2.15 && T < 2.75, wReach = T > 2.55 && T < 3.1, sPat = T > 3.05 && T < 3.5;
	const air = fall ? 'up' as const : undefined, face = fall ? 'wide' as const : joy ? 'happy' as const : undefined, m = fall ? 'o' as const : joy || T > 3.4 ? 'open' as const : 'smile' as const;
	const wx = 9, sx = 56, y0 = G - 32;
	const cut = (y: number): R => (c, x, y1, w = 1, h = 1) => { if (y1 < y) r(c, x, y1, w, Math.min(h, y - y1)); };
	wanas(at(land ? cut(G) : r, wx, y0 + land + dig - hop(0) + bob(0)), { fit: 'hoodie', eyes: face ?? (T < 2 && T > 0.8 ? 'happy' : blink(t, 1)), mouth: m, l: air ?? (joy || toss ? 'up' : 'down'), r: air ?? (joy || toss || wReach ? 'up' : scoop ? 'out' : T > 1 && T < 2 ? 'out' : 'down') });
	sanad(at(land ? cut(G) : r, sx, y0 + land + dig - hop(1.4) + bob(1.2)), { fit: 'hoodie', eyes: face ?? blink(t, 0), l: air ?? (joy || toss || sReach ? 'up' : scoop || sPat ? 'out' : T > 1 && T < 2 ? 'out' : 'down'), r: air ?? (joy || toss ? 'up' : 'down') });

	if (hatK > 0) { const k = 1 - (1 - hatK) ** 2; hat(r, 58 + (CX - 58) * k, 38 + (26 - 38) * k - Math.sin(k * Math.PI) * 12 - (joy ? hop(0.7) : 0)); }
	if (carK > 0) carrot(r, 34 + (CX - 1 - 34) * carK, 40 + (32 - 40) * carK - Math.sin(carK * Math.PI) * 3);
	if (joy) for (let i = 0; i < 8; i++) { const p = (t * 0.9 + i / 8) % 1, a = i * 0.785; r(['#ffd45e', '#ff8fa8', '#7fd6ff'][i % 3], CX + Math.cos(a) * (12 + p * 28), 30 + Math.sin(a) * (10 + p * 20), 2, 2); }
}
