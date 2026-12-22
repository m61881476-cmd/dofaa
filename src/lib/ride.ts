/* مشهد الزحليقة: سَنَد على مسطرة ووَنَس على قلم رصاص، لابسين شتوي، بيتزحلقوا على تلج قدام الهرم وبرج القاهرة.
   كله بكسل مرسوم بالكود (من غير صور). كل حاجة دالة في الوقت t، فالمشهد بيقف ويكمّل ويتصوّر من أي لحظة.
   السيناريو (كل LOOP ثانية): نازلين ← سَنَد يطلع من المنط ويتشقلب مرتين ← وَنَس وراه تخطف الهدية في الهوا ← تتفتح وهي نازلة. */
type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
export const LOOP = 8;
const V = 74, L = V * LOOP; // سرعة الأرض، وطول اللفة
const X0 = L * 0.4, X1 = X0 + V * 1.9; // أول المنط وآخره
const GAP = 50; // وَنَس ورا سَنَد بكام بكسل
export const PEAK = (X0 + X1) / 2 / V + 0.15; // أحلى لحظة، للصورة الثابتة

const mod = (a: number, n: number) => ((a % n) + n) % n;
const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
const clamp = (p: number) => Math.max(0, Math.min(1, p));
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/** ارتفاع التلج عند x (بيتكرر كل L)، ومعاه المنط */
export function ground(x: number) {
	const u = mod(x, L);
	const wave = 11 * Math.sin((TAU * u) / L + 1.9) + 4 * Math.sin((TAU * 3 * u) / L);
	const k = u - (X0 - 62);
	const kick = k > 0 && k <= 62 ? 20 * (k / 62) ** 2 : k > 62 && k < 70 ? 20 * (1 - (k - 62) / 8) : 0;
	return wave + kick;
}
/** مكان المتزحلق: على الأرض أو طاير، ولفّته */
export function rider(x: number, turns: number, high: number) {
	const u = mod(x, L);
	if (u > X0 && u < X1) {
		const p = (u - X0) / (X1 - X0);
		const y = ground(X0) * (1 - p) + ground(X1) * p + high * 4 * p * (1 - p);
		const tilt = 0.42 * (1 - p) - 0.2 * p;
		return { y, a: tilt + TAU * turns * ease(clamp((p - 0.08) / 0.8)), air: true, p };
	}
	const land = u >= X1 ? Math.max(0, 1 - (u - X1) / 26) : 0;
	return { y: ground(x), a: Math.atan2(ground(x + 5) - ground(x - 5), 10), air: false, p: land };
}

function make(w: number, h: number, f: (r: (c: string, x: number, y: number, w?: number, h?: number) => void, g: C) => void) {
	const el = document.createElement('canvas');
	el.width = w; el.height = h;
	const g = el.getContext('2d')!;
	f((c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, g);
	return el;
}

/* ---------- الشخصيات (26×32) ---------- */
const sanad = (up: boolean) => make(26, 32, (r) => {
	const sk = '#ca794f', skd = '#a95f3b', ol = '#444a35', old = '#31361f', or = '#e0764f', ord = '#b95536', cr = '#f7ead6', bk = '#1b1a1d';
	r(cr, 11, 0, 4, 3); r('#d9c6aa', 11, 2, 1); r('#d9c6aa', 14, 2, 1); // البوم بوم
	r(or, 8, 3, 10); r(or, 5, 4, 16, 2); r(or, 4, 6, 18, 4); // الطاقية
	for (let x = 6; x < 21; x += 3) r(ord, x, 4, 1, 5);
	r(bk, 3, 6, 20, 1); r(bk, 5, 5, 16, 5); r('#5cc3e8', 6, 6, 6, 3); r('#5cc3e8', 14, 6, 6, 3); r('#d8f5ff', 7, 6, 2, 1); r('#d8f5ff', 15, 6, 2, 1); r('#2f86b8', 6, 8, 6, 1); r('#2f86b8', 14, 8, 6, 1); // النضارة فوق
	r(cr, 3, 10, 20, 2); for (let x = 4; x < 23; x += 2) r('#dcc7a8', x, 10, 1, 2);
	r(bk, 3, 12, 20, 2); r(bk, 2, 12, 2, 5); r(bk, 22, 12, 2, 5);
	r(sk, 4, 13, 18, 9); r(sk, 2, 17, 2, 3); r(sk, 22, 17, 2, 3);
	r('#fff', 22, 17, 1, 4); // السماعة
	r('#09090a', 7, 15, 3, 3); r('#09090a', 16, 15, 3, 3);
	r('#dd8d62', 5, 19, 2, 1); r('#dd8d62', 19, 19, 2, 1);
	if (up) { r('#5b2015', 11, 18, 4, 3); r('#fff', 11, 18, 4, 1); } else { r('#7a3a22', 11, 20, 4, 1); r('#7a3a22', 10, 19, 1, 1); r('#7a3a22', 15, 19, 1, 1); }
	r(skd, 5, 21, 16, 1);
	r(ol, 6, 24, 14, 5); r(old, 12, 24, 1, 5); r('#5d654a', 6, 24, 2, 5); r(cr, 13, 25, 1); r(cr, 13, 27, 1);
	r(or, 5, 22, 16, 2); r(cr, 7, 22, 2, 2); r(cr, 12, 22, 2, 2); r(cr, 17, 22, 2, 2); // الكوفية
	if (up) { r(ol, 3, 21, 3, 4); r(ol, 20, 21, 3, 4); r(ol, 1, 18, 2, 5); r(ol, 23, 20, 2, 3); r(or, 0, 15, 3, 3); r(or, 23, 17, 3, 3); }
	else { r(ol, 3, 24, 3, 3); r(ol, 20, 24, 3, 3); r(or, 1, 26, 3, 3); r(or, 22, 26, 3, 3); }
	r('#23232a', 7, 29, 5, 2); r('#23232a', 14, 29, 5, 2); r(ord, 6, 31, 6); r(ord, 14, 31, 6);
});
const wanas = (up: boolean) => make(26, 32, (r) => {
	const hj = '#ecdac8', hd = '#cdb39c', hl = '#fbf0e4', sk = '#f4b797', bk = '#1f1a1d', pk = '#e9718c', pd = '#bd4a68', te = '#3fa7a0';
	r(hj, 9, 1, 8); r(hj, 6, 2, 14, 2); r(hj, 5, 4, 16, 3); r(hj, 4, 7, 18, 10); r(hj, 5, 17, 16, 4); // الطرحة
	r(hl, 9, 2, 7); r(hl, 7, 3, 3); r(hd, 8, 5, 10); r(hd, 5, 8, 1, 9); r(hd, 20, 8, 1, 9);
	r(bk, 9, 6, 8); r(bk, 8, 7, 10, 2); // البندانة
	r(sk, 7, 9, 12, 8); r(sk, 8, 17, 10);
	r(bk, 8, 11, 3, 4); r(bk, 15, 11, 3, 4); r('#fff', 8, 11, 1, 2); r('#fff', 15, 11, 1, 2); r(bk, 7, 12); r(bk, 18, 12);
	r('#ef8f86', 7, 15, 2); r('#ef8f86', 17, 15, 2);
	if (up) { r('#8d2b3d', 11, 15, 4, 2); r('#fff', 11, 15, 4, 1); } else { r('#b85a55', 12, 16, 2); r('#b85a55', 11, 15); r('#b85a55', 14, 15); }
	r(pd, 9, 0, 8); r(pd, 6, 1, 3); r(pd, 17, 1, 3); r(pd, 4, 2, 2, 2); r(pd, 20, 2, 2, 2); r(pd, 3, 4, 1, 5); r(pd, 22, 4, 1, 5); // غطا الودان
	r(pk, 1, 9, 4, 6); r(pk, 21, 9, 4, 6); r('#ffa9ba', 2, 9, 2, 2); r('#ffa9ba', 22, 9, 2, 2); r(pd, 1, 14, 4); r(pd, 21, 14, 4);
	r(bk, 6, 22, 14, 5); for (const [x, y] of [[8, 23], [16, 24], [11, 25], [18, 22], [7, 26]]) { r(hj, x, y); r('#d9b9a0', x + 1, y + 1 > 26 ? 26 : y + 1); }
	r(te, 6, 20, 14, 2); r('#c9f0e6', 8, 20, 2, 2); r('#c9f0e6', 12, 20, 2, 2); r('#c9f0e6', 16, 20, 2, 2); // الكوفية
	if (up) { r(bk, 3, 19, 3, 5); r(bk, 20, 19, 3, 5); r(bk, 2, 16, 2, 4); r(bk, 22, 16, 2, 4); r(te, 1, 13, 3, 3); r(te, 22, 13, 3, 3); }
	else { r(bk, 3, 22, 3, 4); r(bk, 20, 22, 3, 4); r(te, 2, 25, 3, 3); r(te, 21, 25, 3, 3); }
	r(hj, 6, 27, 14, 3); r(hd, 9, 27, 1, 3); r(hd, 13, 27, 1, 3); r(hd, 17, 27, 1, 3); r(hl, 6, 27, 2, 3);
	r('#5a3140', 8, 30, 4, 2); r('#5a3140', 14, 30, 4, 2);
});
const ruler = () => make(38, 5, (r) => {
	r('#ffd45e', 2, 1, 34, 3); r('#ffd45e', 0, 0, 3, 2); r('#ffd45e', 35, 0, 3, 2); r('#fff0b8', 3, 1, 32); r('#c98a1f', 2, 4, 34);
	for (let x = 4; x < 35; x += 3) r('#7a4b10', x, 2, 1, x % 2 ? 1 : 2);
});
const pencil = () => make(38, 5, (r) => {
	r('#ff9bb0', 0, 1, 4, 3); r('#c9ced6', 4, 1, 3, 3); r('#8f97a3', 5, 1, 1, 3); r('#47b8ad', 7, 1, 23, 3); r('#9be8dd', 7, 1, 23); r('#2b7f78', 7, 3, 23); r('#2b7f78', 7, 4, 23);
	r('#f3cfa0', 30, 1, 4, 3); r('#f3cfa0', 34, 1, 2, 2); r('#2a2a2e', 36, 0, 2, 2);
});
const giftBox = () => make(13, 13, (r) => {
	r('#e0523f', 1, 5, 11, 8); r('#b53a2c', 1, 11, 11, 2); r('#f0705c', 0, 3, 13, 3); r('#ffd45e', 5, 3, 3, 10); r('#ffd45e', 2, 0, 3, 2); r('#ffd45e', 8, 0, 3, 2); r('#ffd45e', 4, 1, 5, 2); r('#fff0b8', 5, 3, 1, 10);
});

/* ---------- الخلفية ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const SKY = ['#0d0c0b', '#110f0e', '#161413', '#1c1917', '#231f1c', '#2c2723', '#38312b', '#463c34']; // فحمي دافي: اللي ملوّن بس سَنَد ووَنَس والهدية
const sky = (W: number, H: number, hz: number) => make(W, H, (r) => {
	for (let y = 0; y < H; y++) {
		const p = clamp(y / hz) ** 1.15 * (SKY.length - 1), i = Math.min(SKY.length - 2, Math.floor(p)), f = p - i;
		for (let x = 0; x < W; x++) r(f > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? SKY[i + 1] : SKY[i], x, y);
	}
	const R = 21, sx = Math.round(W * 0.6), sy = hz - 17; // الشمس نازلة
	for (let y = -R; y <= R; y++) { const w = Math.floor(Math.sqrt(R * R - y * y)); r(y < -6 ? '#efe6d6' : y < 6 ? '#dccfba' : '#c4b59e', sx - w, sy + y, w * 2); }
	for (let i = 0; i < 4; i++) r('#463c34', sx - R, sy + 5 + i * 4, R * 2);
});
const pyramid = (r: (c: string, x: number, y: number, w?: number, h?: number) => void, cx: number, base: number, h: number) => {
	for (let i = 0; i < h; i++) {
		const y = base - h + i, w = Math.floor(i * 0.95) + 1, snow = i < h * 0.3 + (rnd(i + cx) * 4 - 2);
		const edge = Math.floor(w * 0.35);
		r(snow ? '#b5aa9a' : i % 4 === 3 ? '#4a423a' : '#574e45', cx - w, y, w + edge);
		r(snow ? '#6d655b' : i % 4 === 3 ? '#24201d' : '#2b2622', cx + edge, y, w - edge);
	}
};
const FAR = 330, MID = 260, NEAR = 230;
const far = () => make(FAR, 90, (r) => {
	pyramid(r, 96, 90, 58); pyramid(r, 160, 90, 44); pyramid(r, 200, 90, 26);
	// برج القاهرة
	const x = 24;
	for (let y = 22; y < 90; y++) { const w = 2 + Math.floor(Math.max(0, y - 66) / 9); r(y % 3 ? '#4a423a' : '#38322c', x - w, y, w * 2 + 1); }
	r('#5d544a', x - 5, 18, 11, 5); r('#d9ccb4', x - 4, 20, 9); r('#b5aa9a', x - 5, 17, 11); r('#38322c', x, 4, 1, 13); r('#d9ccb4', x, 3);
});
const mid = () => make(MID, 60, (r) => {
	let x = 0, i = 0;
	while (x < MID) {
		const w = 13 + Math.floor(rnd(i) * 14), h = 14 + Math.floor(rnd(i + 40) * 24), ww = Math.min(w, MID - x);
		r('#1d1a18', x, 60 - h, ww, h); r('#7d7468', x, 59 - h, ww); r('#48413a', x, 60 - h, ww);
		for (let y = 64 - h; y < 56; y += 5) for (let k = x + 2; k < x + ww - 2; k += 4) r(rnd(k * 7 + y) > 0.55 ? '#a08c6c' : '#141211', k, y, 2, 2);
		if (i % 4 === 2) { const c = x + (ww >> 1); r('#1d1a18', c - 5, 53 - h, 11, 6); r('#1d1a18', c - 3, 50 - h, 7, 3); r('#7d7468', c - 2, 49 - h, 5); r('#a08c6c', c, 45 - h, 1, 4); }
		x += w; i++;
	}
});
const near = () => make(NEAR, 52, (r) => {
	const palm = (x: number, h: number) => {
		for (let y = 0; y < h; y++) r(y % 3 ? '#110f0e' : '#2a2622', x + Math.round(Math.sin(y / 9) * 2), 52 - y, 3);
		const tx = x + Math.round(Math.sin(h / 9) * 2) + 1, ty = 52 - h;
		for (const [dx, bend] of [[-1, 0.16], [1, 0.16], [-1, 0.03], [1, 0.03], [-0.6, 0.4], [0.6, 0.4]])
			for (let k = 0; k < 12; k++) { const px = Math.round(tx + dx * k), py = Math.round(ty - 3 + k * k * bend * 0.5 - (k < 5 ? k * 0.5 : 2)); r('#171513', px, py, 2, 2); r('#948a7c', px, py - 1, 2); }
	};
	palm(34, 34); palm(52, 24); palm(168, 30);
	r('#0f0d0c', 110, 14, 2, 38); r('#0f0d0c', 106, 13, 10, 2); r('#dccfba', 107, 15, 8, 3); r('#948a7c', 106, 12, 10); // عمود نور
});

export class Ride {
	#g: C; #el: HTMLCanvasElement;
	#W = 0; #H = 0; #hz = 0; #sky!: HTMLCanvasElement;
	#a = { far: far(), mid: mid(), near: near(), s: sanad(false), su: sanad(true), w: wanas(false), wu: wanas(true), ruler: ruler(), pencil: pencil(), gift: giftBox() };
	constructor(el: HTMLCanvasElement) { this.#el = el; this.#g = el.getContext('2d')!; }
	/** مقاس الخانة بالبكسل العادي؛ كل بكسل رسم = 2 */
	size(w: number, h: number) {
		const W = Math.max(120, Math.round(w / 2)), H = Math.max(80, Math.round(h / 2));
		if (W === this.#W && H === this.#H) return;
		this.#W = this.#el.width = W; this.#H = this.#el.height = H;
		this.#hz = Math.round(H * (H > W ? 0.76 : 0.83)) - 22;
		this.#sky = sky(W, H, this.#hz);
	}
	draw(t: number) {
		const g = this.#g, W = this.#W, H = this.#H, A = this.#a;
		if (!W) return;
		const tall = H > W, high = tall ? 74 : 44, x = t * V;
		const S = rider(x, 2, high), N = rider(x - GAP, 0, high * 0.86);
		const camX = x - W * 0.56, base = Math.round(H * (tall ? 0.76 : 0.83));
		const camY = Math.max(S.y, N.y) * (tall ? 0.25 : 0.3);
		const sx = (wx: number) => Math.round(wx - camX), sy = (h: number) => Math.round(base - h + camY);
		g.imageSmoothingEnabled = false;
		g.setTransform(-1, 0, 0, 1, W, 0); // بيتزحلقوا من اليمين للشمال زي الكتابة
		g.drawImage(this.#sky, 0, 0);
		for (let i = 0; i < 46; i++) { const tw = Math.sin(t * 2 + i * 9); if (tw > -0.3) { g.fillStyle = tw > 0.7 ? '#fff' : '#7a7165'; g.fillRect(Math.floor(rnd(i) * W), Math.floor(rnd(i + 90) ** 1.4 * this.#hz * 0.62), 1, 1); } }
		const layer = (im: HTMLCanvasElement, k: number, y: number) => { for (let px = -mod(Math.floor(camX * k), im.width); px < W; px += im.width) g.drawImage(im, px, Math.round(y)); };
		layer(A.far, 0.1, this.#hz - 86 + camY * 0.2);
		layer(A.mid, 0.24, this.#hz - 46 + camY * 0.35);
		g.fillStyle = '#1d1a18'; g.fillRect(0, Math.round(this.#hz + 13 + camY * 0.35), W, 40);
		// تل بعيد ورا
		for (let px = 0; px < W; px++) { const y = Math.round(base - 15 - 7 * Math.sin((px + camX * 0.5) / 41) + camY * 0.6); g.fillStyle = '#5a5248'; g.fillRect(px, y, 1, 1); g.fillStyle = '#29251f'; g.fillRect(px, y + 1, 1, H - y); }
		layer(A.near, 0.7, base - 58 + camY * 0.8);
		// التلج
		for (let px = 0; px < W; px++) {
			const wx = Math.floor(px + camX), y = sy(ground(wx));
			g.fillStyle = '#f7f3ea'; g.fillRect(px, y, 1, 2);
			g.fillStyle = '#6a6258'; g.fillRect(px, y + 2, 1, 5);
			g.fillStyle = '#332e29'; g.fillRect(px, y + 7, 1, H - y);
			for (let k = 0; k < 4; k++) if ((wx + k) % 2) { g.fillStyle = '#6a6258'; g.fillRect(px, y + 7 + k * 2, 1, 1); }
			const q = rnd(mod(wx, L)); if (q > 0.72) { g.fillStyle = q > 0.88 ? '#fff' : '#4d463e'; g.fillRect(px, y + 12 + Math.floor(rnd(mod(wx, L) + 7) * 60), 2, 1); }
		}
		this.#spray(t, 0, sx, sy, high); this.#spray(t, GAP, sx, sy, high);
		this.#rider(sx(x - GAP), sy(N.y), N, A.pencil, N.air ? A.wu : A.w, ['#3fa7a0', '#c9f0e6'], t + 1, 19);
		this.#rider(sx(x), sy(S.y), S, A.ruler, S.air ? A.su : A.s, ['#e0764f', '#f7ead6'], t, 21);
		this.#gift(t, sx, sy, high);
		// تلج نازل قدام
		for (let i = 0; i < 44; i++) {
			const sp = 13 + rnd(i) * 26, near = i % 5 === 0;
			const fx = mod(rnd(i + 3) * W * 2 - camX * (near ? 0.9 : 0.4) + Math.sin(t + i) * 5, W), fy = mod(rnd(i + 50) * H + t * sp, H);
			g.fillStyle = near ? '#fff' : 'rgba(255,255,255,.65)'; g.fillRect(Math.floor(fx), Math.floor(fy), near ? 2 : 1, near ? 2 : 1);
		}
	}
	#rider(x: number, y: number, r: ReturnType<typeof rider>, board: HTMLCanvasElement, body: HTMLCanvasElement, scarf: string[], t: number, sy: number) {
		const g = this.#g;
		const bob = r.air ? 0 : Math.round(Math.sin(t * 9) * 0.6), sq = r.air ? 0 : Math.round(r.p * 6);
		g.save();
		g.translate(x, y - (r.air ? 18 : 0)); g.rotate(-r.a); g.translate(0, r.air ? 18 : 0);
		g.drawImage(board, -19, -4);
		const top = -34 + sq + bob;
		// طرف الكوفية بيرفرف ورا
		for (let i = 0; i < 9; i++) { g.fillStyle = scarf[(i >> 1) % 2]; g.fillRect(-8 - i * 2, Math.round(top + sy + 1 - i * 0.5 + Math.sin(t * 13 - i * 0.8) * (0.6 + i * 0.28)), 2, 3); }
		g.drawImage(body, -13, top, 26, 32 - sq);
		g.restore();
	}
	/** رشّة التلج: كل حبة طلعت من مكان المتزحلق من شوية */
	#spray(t: number, gap: number, sx: (x: number) => number, sy: (y: number) => number, high: number) {
		const g = this.#g;
		for (let k = 0; k < 54; k++) {
			const born = Math.floor(t * 60 - k) / 60, age = t - born, wx = born * V - gap, r = rider(wx, 0, high);
			if (r.air) continue;
			const n = Math.floor(born * 60), burst = 1 + r.p * 2.4, up = (18 + rnd(n) * 40) * burst, back = (rnd(n + 9) * 34 - 8) * burst;
			const py = ground(wx) + up * age - 95 * age * age;
			if (py < ground(wx - back * age) - 1) continue;
			const s = rnd(n + 4) > 0.6 && age < 0.45 ? 2 : 1;
			g.fillStyle = rnd(n + 2) > 0.35 ? '#fff' : '#b5aa9a'; g.fillRect(sx(wx - 15 - back * age), sy(py), s, s);
		}
	}
	/** الهدية: مستنية في الهوا، وَنَس تخطفها، وتتفتح لما تنزل */
	#gift(t: number, sx: (x: number) => number, sy: (y: number) => number, high: number) {
		const g = this.#g, wx = t * V - GAP, lap = Math.floor((wx - 30) / L), gx = lap * L + (X0 + X1) / 2 + 6;
		const open = lap * L + X1 + 34, top = rider(gx, 0, high * 0.86).y + 47;
		if (wx < gx) {
			const y = sy(top) + Math.round(Math.sin(t * 4) * 2), px = sx(gx);
			g.fillStyle = '#fff3cf';
			for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + t * 1.4, d = 13 + Math.sin(t * 6 + i) * 2; g.fillRect(Math.round(px + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), i % 2 ? 1 : 2, i % 2 ? 1 : 2); }
			g.drawImage(this.#a.gift, px - 6, y - 7);
			return;
		}
		if (wx < open) {
			const r = rider(wx, 0, high * 0.86), h = 47 - (r.air ? 0 : 3);
			g.drawImage(this.#a.gift, sx(wx - Math.sin(r.a) * h) - 6, sy(r.y + Math.cos(r.a) * h) - 7);
			return;
		}
		const age = (wx - open) / V;
		if (age > 2.6) return;
		const col = ['#ffd45e', '#e0523f', '#3fa7a0', '#fff', '#e9718c', '#5cc3e8'];
		for (let i = 0; i < 90; i++) {
			const a = Math.PI * (0.12 + rnd(i + 5) * 0.76), v = 55 + rnd(i + 30) * 95, drag = (1 - Math.exp(-2.2 * age)) / 2.2;
			const px = open + V * drag * 1.6 + Math.cos(a) * v * drag, py = rider(open, 0, high).y + 44 + Math.sin(a) * v * 1.5 * drag - 24 * age * age;
			if (age > 1.5 + rnd(i) * 1.1) continue;
			const flip = Math.sin(t * 12 + i) > 0;
			g.fillStyle = col[i % 6]; g.fillRect(sx(px), sy(py), flip ? 3 : 1, flip ? 1 : 3);
		}
	}
}
