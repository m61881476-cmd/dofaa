/* سَنَد ووَنَس بالبكسل على نفس نسب وألوان صورهم الأصلية (static/img).
   كله مرسوم بالكود. كل شخصية في مربع 26 عرض × 32 طول (رجليها على السطر 32)، وبتلبس وتمسك اللي المشهد عايزه. */
export type R = (c: string, x: number, y: number, w?: number, h?: number) => void;
export type Eyes = 'open' | 'shut' | 'joy' | 'happy' | 'side' | 'wide' | 'wink' | 'dot' | 'heart' | 'star' | 'cry' | 'sleepy';
export type Mouth = 'smile' | 'open' | 'flat' | 'o' | 'smirk' | 'none';
export type Arm = 'down' | 'up' | 'out' | 'front' | 'none';
/** لبس سَنَد: قميصه الزيتي (day)، والباقي أطقم مشتركة بيلبسها هو ووَنَس سوا */
export type Fit = 'day' | 'suit' | 'apron' | 'hoodie' | 'pajama' | 'jacket' | 'sweater' | 'banana' | 'coat' | 'varsity';
export type Wear = 'phones' | 'chef' | 'straw' | 'glasses' | 'cap' | 'pack' | 'wizard' | 'deer' | 'book' | 'night' | 'band' | 'towel' | 'scarf' | 'beanie' | 'flower' | 'muffs';
export type Look = { eyes?: Eyes; mouth?: Mouth; l?: Arm; r?: Arm; fit?: Fit; wear?: Wear[]; /** الرجلين: خطوة المشي 0..1 */ step?: number; /** قاعد: من غير رجلين */ sit?: boolean; /** مكسوف */ blush?: boolean };

export const pen = (g: CanvasRenderingContext2D): R => (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
/** نفس القلم بس كل حاجة متزحزحة */
export const at = (r: R, dx: number, dy: number): R => (c, x, y, w, h) => r(c, x + dx, y + dy, w, h);
/** بيرمش كل شوية، وكل واحد في وقت غير التاني */
/** مايل: الراس بتروح ناحية k والرجلين ثابتة (k سالب = شمال) */
export const lean = (r: R, k: number, py = 32): R => (c, x, y, w = 1, h = 1) => { for (let i = 0; i < h; i++) r(c, x + Math.round((py - (y + i)) * k), y + i, w, 1); };
/** نايم على ضهره: الراس على الشمال (المربع بيبقى 32 عرض × 26 طول) */
export const turn = (r: R): R => (c, x, y, w = 1, h = 1) => r(c, y, 25 - (x + w - 1), h, w);
/** الراس بتتزق لجنب ولتحت حتة واحدة (من غير ما تتشوّه): زي ما تسند راسها على كتف. neck السطر اللي فوقه بيتحرك */
export const nod = (r: R, dx: number, dy = 0, neck = 19): R => (c, x, y, w = 1, h = 1) => { if (y + h <= neck) r(c, x + dx, y + dy, w, h); else if (y >= neck) r(c, x, y, w, h); else { r(c, x + dx, y + dy, w, neck - y); r(c, x, neck, w, y + h - neck); } };
/** شيبي: الراس بحجمها والجسم مضغوط تحتها، والرجلين لسه على السطر 32 */
export const chibi = (r: R, neck = 19, k = 0.55): R => { const off = (32 - neck) * (1 - k), f = (y: number) => (y < neck ? y + off : neck + off + (y - neck) * k); return (c, x, y, w = 1, h = 1) => { const a = Math.round(f(y)), b = Math.round(f(y + h)); r(c, x, a, w, Math.max(1, b - a)); }; };
export const blink = (t: number, k: number, e: Eyes = 'open'): Eyes => ((t + k * 1.7) % 4.3 < 0.16 ? 'shut' : e);

const INK = '#141316', HAIR = '#1f1d21';

/** shine: لمعة العين. سَنَد عينيه سادة زي صورته */
function eyes(r: R, e: Eyes, a: number, b: number, y: number, shine = true) {
	if (e === 'open') { r(INK, a, y, 3, 3); r(INK, b, y, 3, 3); if (shine) { r('#fff', a + 2, y); r('#fff', b + 2, y); } }
	else if (e === 'shut') { r(INK, a - 1, y + 1, 4); r(INK, b, y + 1, 4); }
	else if (e === 'happy') { for (const x of [a - 1, b - 1]) { r(INK, x, y + 1, 1, 2); r(INK, x + 1, y, 3); r(INK, x + 4, y + 1, 1, 2); } }
	else if (e === 'wink') { r(INK, a, y, 3, 3); if (shine) r('#fff', a + 2, y); r(INK, b - 1, y + 1, 5); }
	else if (e === 'joy') { for (const [x, d] of [[a, 1], [b + 2, -1]] as const) { r(INK, x, y - 1); r(INK, x + d, y); r(INK, x + 2 * d, y + 1); r(INK, x + d, y + 2); r(INK, x, y + 3); } }
	else if (e === 'heart') for (const x of [a - 1, b - 1]) { r('#ff4f7b', x, y - 1, 2); r('#ff4f7b', x + 3, y - 1, 2); r('#ff4f7b', x, y, 5, 2); r('#ff4f7b', x + 1, y + 2, 3); r('#ff4f7b', x + 2, y + 3); r('#ffd0dc', x + 1, y - 1); }
	else if (e === 'star') for (const x of [a, b]) { r(INK, x - 1, y - 1, 5, 5); r('#3a2b52', x, y, 3, 3); r('#fff', x + 2, y - 1, 2, 2); r('#fff', x - 1, y + 2); r('#ffd45e', x + 1, y + 2); }
	else if (e === 'cry') { r(INK, a, y, 3, 3); r(INK, b, y, 3, 3); r('#fff', a + 2, y); r('#fff', b + 2, y); for (const x of [a, b + 2]) { r('#8fd3ff', x, y + 3, 1, 3); r('#bfe8ff', x, y + 3); } }
	else if (e === 'sleepy') { r(INK, a - 1, y + 1, 5); r(INK, b - 1, y + 1, 5); r(INK, a, y + 2, 3); r(INK, b, y + 2, 3); }
	else if (e === 'dot') { r(INK, a + 1, y, 2, 2); r(INK, b, y, 2, 2); }
	else if (e === 'side') { r(INK, a - 1, y, 5); r(INK, b - 1, y, 5); r(INK, a + 1, y + 1, 3, 2); r(INK, b + 1, y + 1, 3, 2); }
	else { r('#fff', a - 1, y - 1, 5, 5); r('#fff', b - 1, y - 1, 5, 5); r(INK, a + 1, y + 1, 2, 2); r(INK, b, y + 1, 2, 2); }
}
function mouth(r: R, m: Mouth, x: number, y: number, dark: string) {
	if (m === 'smile') { r(dark, x, y + 1, 4); r(dark, x - 1, y); r(dark, x + 4, y); }
	else if (m === 'open') { r('#5b2015', x, y, 4, 3); r('#fff', x, y, 4); r('#e0705f', x + 1, y + 2, 2); }
	else if (m === 'flat') r(dark, x, y + 1, 4);
	else if (m === 'o') { r('#5b2015', x + 1, y, 2, 3); r('#5b2015', x, y + 1, 4); }
	else if (m === 'smirk') { r(dark, x, y + 1, 4); r(dark, x + 4, y); }
}

/* ---------- لبس الراس (مشترك) ---------- */
type Head = { x: number; w: number; top: number; ear: number; a: number; b: number; ey: number };
function wear(r: R, h: Head, ws: Wear[]) {
	const cx = h.x + h.w / 2;
	for (const k of ws) {
		if (k === 'phones') {
			r('#2f6fa8', h.x + 2, h.top - 2, h.w - 4, 2); r('#5aa7e0', h.x + 4, h.top - 2, h.w - 9);
			r('#2f6fa8', h.x, h.top - 1, 3, 3); r('#2f6fa8', h.x + h.w - 3, h.top - 1, 3, 3);
			r('#2f6fa8', h.x - 1, h.top + 1, 2, h.ear - h.top - 2); r('#2f6fa8', h.x + h.w - 1, h.top + 1, 2, h.ear - h.top - 2);
			for (const x of [h.x - 3, h.x + h.w - 1]) { r('#5aa7e0', x, h.ear - 2, 4, 7); r('#1f4d78', x, h.ear + 3, 4, 2); r('#a8d8ff', x + 1, h.ear - 1, 1, 2); }
		} else if (k === 'chef') {
			r('#fff', cx - 8, h.top - 5, 16, 6); r('#dfe3ee', cx - 8, h.top, 16, 1);
			r('#fff', cx - 10, h.top - 10, 7, 6); r('#fff', cx - 4, h.top - 12, 9, 8); r('#fff', cx + 3, h.top - 10, 7, 6);
			r('#dfe3ee', cx - 5, h.top - 7, 1, 5); r('#dfe3ee', cx + 1, h.top - 8, 1, 6); r('#dfe3ee', cx + 5, h.top - 6, 1, 4);
		} else if (k === 'straw') {
			r('#e2bd80', cx - 15, h.top + 2, 30, 2); r('#f6dca8', cx - 13, h.top + 1, 27, 2); r('#c99b5c', cx - 11, h.top + 4, 22);
			r('#a8483f', cx - 9, h.top - 1, 18, 2); r('#f0cf94', cx - 8, h.top - 5, 16, 4); r('#f6dca8', cx - 6, h.top - 7, 12, 3); r('#fdeec6', cx - 5, h.top - 6, 5);
		} else if (k === 'glasses') {
			for (const x of [h.a, h.b]) { r('#8e3142', x - 2, h.ey - 2, 7); r('#8e3142', x - 2, h.ey + 4, 7); r('#8e3142', x - 2, h.ey - 1, 1, 5); r('#8e3142', x + 4, h.ey - 1, 1, 5); r('rgba(200,230,255,.55)', x + 2, h.ey - 1, 2, 1); }
			r('#8e3142', h.a + 5, h.ey, h.b - h.a - 7);
		} else if (k === 'cap') {
			r('#5b6fd6', cx - 9, h.top, 18, 4); r('#e9ecff', cx - 10, h.top + 3, 20, 2); r('#5b6fd6', cx - 5, h.top - 3, 14, 3); r('#4557b5', cx + 3, h.top - 5, 8, 3); r('#4557b5', cx + 9, h.top - 3, 4, 5); r('#e9ecff', cx + 10, h.top + 2, 4, 4);
			r('#ffd45e', cx - 5, h.top + 1); r('#ffd45e', cx + 1, h.top - 1);
		} else if (k === 'wizard') {
			r('#16295e', cx - 13, h.top + 2, 26, 2); r('#2b4a9b', cx - 11, h.top + 1, 24, 2); r('#f3dba4', cx - 8, h.top - 1, 17, 2); r('#d9b872', cx - 8, h.top - 1, 3, 2);
			for (let i = 0; i < 9; i++) { const w = 15 - Math.round(i * 1.35), x = cx - 7 + Math.round(i * 0.35); r('#2b4a9b', x, h.top - 2 - i, w); r('#16295e', x, h.top - 2 - i, 3); }
			r('#16295e', cx - 6, h.top - 11, 6, 2); r('#16295e', cx - 7, h.top - 10, 2, 3); r('#ffd45e', cx + 2, h.top - 5); r('#ffd45e', cx - 1, h.top - 8);
		} else if (k === 'deer') {
			r('#2b2827', cx - 13, h.top + 3, 26, 2); r('#7a6a5e', cx - 12, h.top + 2, 24, 2); r('#2b2827', cx - 9, h.top, 19, 2);
			r('#7a6a5e', cx - 9, h.top - 3, 18, 4); r('#8f7e70', cx - 7, h.top - 6, 14, 4); r('#5c4f47', cx - 9, h.top - 3, 4, 4); r('#5c4f47', cx - 7, h.top - 6, 3, 3); for (const [x, y] of [[-3, -5], [2, -4], [4, -2], [0, -2], [5, -5]]) r('#6a5b50', cx + x, h.top + y, 2);
			r('#2b2827', cx - 3, h.top - 7, 6); r('#2b2827', cx - 5, h.top - 8, 3); r('#2b2827', cx + 2, h.top - 8, 3);
		} else if (k === 'night') {
			r('#f4f1ea', h.x + 1, h.top + 2, h.w - 2, 3); r('#dfe3ee', h.x + 1, h.top + 4, h.w - 2, 1);
			for (let i = 0; i < 7; i++) r('#6d86c9', h.x + 3 + i, h.top + 1 - i, h.w - 6 - i * 1.4, 1);
			r('#6d86c9', cx + 3, h.top - 6, 4, 2); r('#6d86c9', cx + 6, h.top - 5, 3, 3); r('#6d86c9', cx + 8, h.top - 3, 3, 3); r('#4f68ad', h.x + 3, h.top + 1, h.w - 6, 1);
			r('#f4f1ea', cx + 9, h.top, 4, 4); r('#fff', cx + 9, h.top, 2, 2); for (const [x, y] of [[-4, -1], [1, -3], [3, 0]]) r('#fff', cx + x, h.top + y);
		} else if (k === 'band') {
			r('#f4f1ea', h.x + 1, h.top + 5, h.w - 2, 2); r('#e0523f', cx - 1, h.top + 5, 2, 2); r('#f4f1ea', h.x + h.w - 1, h.top + 6, 3, 2); r('#f4f1ea', h.x + h.w + 1, h.top + 8, 2, 3);
		} else if (k === 'towel') {
			r('#f4f1ea', cx - 8, h.top - 2, 16, 4); r('#fff', cx - 6, h.top - 3, 12, 1); r('#d9d2c2', cx - 8, h.top + 1, 16, 1); r('#8fb3c2', cx - 7, h.top - 1, 14, 1);
		} else if (k === 'beanie') {
			r('#c94a3f', h.x + 1, h.top - 1, h.w - 2, 5); r('#a8352c', h.x + 1, h.top + 3, h.w - 2, 2); r('#e8735f', h.x + 3, h.top - 3, h.w - 6, 3); r('#c94a3f', h.x + 5, h.top - 4, h.w - 10, 1);
			for (let x = h.x + 2; x < h.x + h.w - 2; x += 3) r('#8e2a22', x, h.top + 3, 1, 2); r('#f4f1ea', cx - 2, h.top - 7, 4, 4); r('#fff', cx - 1, h.top - 7, 2, 1);
		} else if (k === 'flower') {
			const fx = h.x + h.w - 3, fy = h.top + 3; for (const [x, y] of [[0, -2], [-2, 0], [2, 0], [0, 2]]) r('#ff8fa8', fx + x, fy + y, 2, 2); r('#ffd45e', fx, fy, 2, 2); r('#7cbf6a', fx - 3, fy + 3, 2, 1);
		} else if (k === 'muffs') {
			r('#f4f1ea', h.x + 2, h.top - 2, h.w - 4, 1); for (const x of [h.x - 3, h.x + h.w - 2]) { r('#f4c2d0', x, h.ear - 3, 5, 6); r('#fff', x + 1, h.ear - 2, 2, 2); r('#e7a3b6', x, h.ear + 2, 5, 1); }
		} else if (k === 'book') {
			r('#a86a24', cx - 14, h.top + 1, 28, 2); r('#7a4a14', cx - 14, h.top + 3, 28); r('#fdf1d8', cx - 12, h.top - 2, 11, 3); r('#fdf1d8', cx + 1, h.top - 2, 11, 3); r('#fffaf0', cx - 10, h.top - 3, 9); r('#fffaf0', cx + 1, h.top - 3, 9); r('#e2c79a', cx - 1, h.top - 2, 2, 3);
			for (const x of [cx - 10, cx + 3]) { r('#d6bf98', x, h.top - 1, 7); }
		}
	}
}

function legs(r: R, c: string, shoe: string, a: number, b: number, y: number, w: number, step?: number) {
	const k = step === undefined ? 0 : Math.sin(step * Math.PI * 2);
	const la = k > 0.3 ? 1 : 0, lb = k < -0.3 ? 1 : 0;
	r(c, a + la, y, w, 32 - y - la); r(c, b - lb, y, w, 32 - y - lb); r(shoe, a + la, 31 - la, w); r(shoe, b - lb, 31 - lb, w);
}
function arm(r: R, p: Arm, side: -1 | 1, x: number, y: number, c: string, dk: string, sk: string, w = 3) {
	/* x: أول عمود لازق في الجسم من برا. w: عرض الكم. none: الدراع بيترسم لوحده في المشهد (حضن أو طبطبة) */
	if (p === 'none') return;
	if (p === 'down') { const X = side < 0 ? x - w : x; r(c, X, y, w, 6); r(dk, X, y + 4, w); r(sk, X, y + 6, w, 2); }
	else if (p === 'up') { const X = side < 0 ? x - 3 : x, X2 = X + side * 2; r(c, X, y - 2, 3, 4); r(c, X2, y - 6, 3, 5); r(sk, X2, y - 9, 3, 3); }
	else if (p === 'out') { const X = side < 0 ? x - 6 : x; r(c, X, y + 1, 6, 3); r(dk, X, y + 3, 6); r(sk, side < 0 ? X - 2 : X + 6, y + 1, 2, 3); }
	else { const X = side < 0 ? x - 2 : x - 1; r(c, X, y, 3, 5); r(c, side < 0 ? X + 2 : X - 3, y + 3, 4, 3); r(sk, side < 0 ? X + 6 : X - 5, y + 3, 2, 3); }
}

/* ---------- سَنَد: شعر أسود، سماعة بيضا، قميص زيتي غامق بزرارين، ومن غير بُق ---------- */
const SK = '#ca794f';
export function sanad(r: R, o: Look = {}) {
	const ws = o.wear ?? [], f = o.fit ?? 'day';
	/* لون القماش، والغامق، والفاتح (الياقة وطرف الكم) */
	const [c, d, hi] = f === 'suit' ? ['#2a2d3a', '#191b24', '#3d4254'] : f === 'hoodie' ? ['#6b4a5c', '#4d3341', '#8a6478'] : f === 'pajama' ? ['#5b6fd6', '#4557b5', '#8c9cf0'] : f === 'jacket' ? ['#7d4a9c', '#5a3275', '#a06cc0'] : f === 'sweater' ? ['#efe3cf', '#d6c4a6', '#fff6e6'] : f === 'banana' ? ['#f6d34a', '#d9aa2a', '#ffe98a'] : f === 'coat' ? ['#b98a5a', '#8f6640', '#d9ad7c'] : f === 'varsity' ? ['#2c3a66', '#1d2747', '#f1e6cf'] : ['#3b3c28', '#2b2c1d', '#5e5f45'];
	const leg = f === 'pajama' ? '#4557b5' : f === 'sweater' ? '#8a6fa8' : f === 'banana' ? '#e8b830' : '#242328';
	if (ws.includes('pack')) { r('#7a5542', 1, 18, 24, 10); r('#5d3f30', 1, 26, 24, 2); r('#9a705a', 1, 18, 3, 7); }
	if (!o.sit) { legs(r, leg, f === 'pajama' || f === 'sweater' ? leg : '#1b1a1e', 7, 14, 28, 5, o.step); if (o.step === undefined) r(leg, 12, 28, 2); }
	r(c, 5, 19, 16, 2); r(c, 7, 20, 12, 8);
	if (f === 'suit') { r('#fff', 11, 19, 4, 7); r('#b3353f', 12, 19, 2, 7); r('#d9505a', 12, 19, 2); r(d, 10, 19, 1, 6); r(d, 15, 19, 1, 6); r('#ffd45e', 13, 27); }
	else if (f === 'hoodie') { r('#ecd9bf', 5, 19, 16, 2); r('#ecd9bf', 10, 21, 1, 4); r('#ecd9bf', 15, 21, 1, 4); r(d, 9, 25, 8, 2); }
	else if (f === 'jacket') { r('#e3c4ee', 11, 19, 4, 4); r(d, 9, 19, 2, 4); r(d, 15, 19, 2, 4); r('#d9a9ea', 13, 25); r('#d9a9ea', 13, 27); }
	else if (f === 'pajama') { for (const [x, y] of [[8, 21], [12, 24], [16, 21], [9, 26], [17, 25]]) r('#ffd45e', x, y); }
	else if (f === 'sweater') { r(hi, 5, 19, 16, 2); for (const y of [22, 25]) for (let x = 8; x < 18; x += 2) r(d, x, y); r(d, 7, 27, 12); }
	else if (f === 'coat') { r(d, 12, 19, 2, 9); r(hi, 7, 19, 4, 2); r(hi, 15, 19, 4, 2); for (const y of [21, 24]) { r('#3a2a1c', 10, y); r('#3a2a1c', 15, y); } r(d, 7, 25, 12, 1); }
	else if (f === 'varsity') { r('#f1e6cf', 11, 19, 4, 2); r('#c94a3f', 7, 27, 12, 1); for (const y of [21, 23, 25]) r('#f1e6cf', 13, y); r('#c94a3f', 8, 21, 3, 3); r('#f1e6cf', 9, 22); }
	else if (f === 'banana') { r('#a86a24', 12, 26, 2, 2); r(d, 9, 21, 1, 6); r(d, 16, 21, 1, 6); peel(r, 3, 17, -1); peel(r, 21, 17, 1); }
	else { r(hi, 9, 19, 2, 2); r(hi, 10, 21, 2); r(hi, 15, 19, 2, 2); r(hi, 14, 21, 2); r(hi, 12, 22, 1, 6); r('#f6f4ee', 13, 23); r('#f6f4ee', 13, 26); if (f === 'apron') { r('#f3efe6', 8, 22, 10, 6); r('#f3efe6', 9, 19, 1, 3); r('#f3efe6', 16, 19, 1, 3); r('#d9d2c2', 10, 25, 6); } }
	const sl = f === 'varsity' ? '#f1e6cf' : c, sh = f === 'varsity' ? '#d6c8ac' : hi;
	arm(r, o.l ?? 'down', -1, 7, 20, sl, sh, SK, 4); arm(r, o.r ?? 'down', 1, 19, 20, sl, sh, SK, 4);
	if (ws.includes('scarf')) { r('#c94a3f', 5, 17, 16, 3); r('#ee7a5c', 5, 17, 16, 1); r('#c94a3f', 15, 20, 4, 6); for (const x of [15, 17]) r('#ee7a5c', x, 26, 1, 2); }
	r(HAIR, 7, 1, 13); r(HAIR, 4, 2, 18, 2); r(HAIR, 3, 4, 20, 5); r(HAIR, 2, 8, 3, 4); r(HAIR, 21, 8, 4, 4);
	r(SK, 7, 6, 11); r(SK, 5, 7, 15, 2); r(SK, 3, 9, 19, 8); r(SK, 5, 17, 15, 2); r(HAIR, 2, 9, 1, 3); r(SK, 22, 12, 3, 3); r(SK, 22, 15, 1, 2);
	r('#fff', 22, 13, 1, 4); r('#fff', 23, 13, 1, 2);
	r('#3a3842', 8, 2, 6); r('#3a3842', 6, 3, 3); r('#2c2a31', 15, 3, 4); // لمعة الشعر
	eyes(r, o.eyes ?? 'open', 6, 15, 11, false);
	if (o.blush) { r('#e8806a', 4, 14, 4); r('#e8806a', 16, 14, 4); }
	if (f === 'banana') hood(r, 13, 1, 12);
	wear(r, { x: 2, w: 22, top: 1, ear: 12, a: 6, b: 15, ey: 11 }, ws);
}

/* ---------- وَنَس: طرحة بيج بطرف نازل، خط حوالين الوش، بلوزة ورد غامقة وجيبة بيج. أقصر من سَنَد ---------- */
const WK = '#f4b797';
export function wanas(r: R, o: Look = {}) {
	const ws = o.wear ?? [], f = o.fit ?? 'day', Y = 3;
	const ban = f === 'banana', hj = ban ? '#f6d34a' : '#ecd8c6', hd = ban ? '#d9aa2a' : '#cfb49d', hl = ban ? '#ffe98a' : '#f8eadd', ln = '#33231f';
	const [c, d] = ban ? ['#f6d34a', '#d9aa2a'] : f === 'sweater' ? ['#efe3cf', '#d6c4a6'] : f === 'suit' ? ['#2a2d3a', '#191b24'] : f === 'hoodie' ? ['#6b4a5c', '#4d3341'] : f === 'pajama' ? ['#5b6fd6', '#4557b5'] : f === 'jacket' ? ['#7d4a9c', '#5a3275'] : f === 'coat' ? ['#b98a5a', '#8f6640'] : f === 'varsity' ? ['#2c3a66', '#1d2747'] : ['#2e272a', '#1b1719'];
	if (ws.includes('pack')) { r('#7a5542', 3, 19, 20, 9); r('#5d3f30', 3, 26, 20, 2); }
	const k = o.step === undefined ? 0 : Math.sin(o.step * Math.PI * 2);
	if (!o.sit) { r('#2b2326', 8, 31 - (k > 0.3 ? 1 : 0), 4); r('#2b2326', 14, 31 - (k < -0.3 ? 1 : 0), 4); }
	r(c, 7, 19, 12, 7); r(d, 7, 25, 12);
	if (!o.sit) { r(hj, 7, 26, 12); r(hj, 6, 27, 14, 4); for (const x of [8, 12, 16]) r(hd, x + (k > 0.3 ? 1 : 0), 27, 1, 4); r(hl, 10, 27, 1, 3); }
	if (f === 'day' || f === 'apron') for (const [x, y] of [[8, 21], [12, 21], [10, 23], [14, 23], [8, 25], [12, 25]]) { r('#cdb09b', x, y); r('#6d5a52', x + 1, y); }
	if (f === 'apron') { r('#f3efe6', 9, 22, 8, 7); r('#d9d2c2', 10, 25, 6); }
	if (f === 'suit') { r('#fff', 11, 20, 4, 5); r('#b3353f', 12, 20, 2, 5); r(d, 10, 20, 1, 5); r(d, 15, 20, 1, 5); }
	if (f === 'hoodie') { r('#ecd9bf', 7, 20, 12); r('#ecd9bf', 10, 21, 1, 3); r('#ecd9bf', 15, 21, 1, 3); }
	if (f === 'jacket') { r('#e3c4ee', 11, 20, 4, 3); r('#d9a9ea', 13, 24); }
	if (f === 'pajama') for (const [x, y] of [[9, 22], [13, 24], [16, 22]]) r('#ffd45e', x, y);
	if (f === 'coat') { r(d, 12, 19, 2, 7); for (const y of [21, 24]) { r('#3a2a1c', 10, y); r('#3a2a1c', 15, y); } }
	if (f === 'varsity') { r('#f1e6cf', 11, 19, 4, 1); r('#c94a3f', 7, 25, 12, 1); r('#c94a3f', 8, 21, 3, 3); r('#f1e6cf', 9, 22); }
	if (f === 'sweater') { r('#fff6e6', 7, 19, 12, 1); for (const y of [21, 24]) for (let x = 8; x < 18; x += 2) r(d, x, y); }
	if (ban) { r('#a86a24', 12, 25, 2, 1); peel(r, 4, 18, -1); peel(r, 19, 18, 1); }
	const sl = f === 'varsity' ? '#f1e6cf' : c, sd = f === 'varsity' ? '#d6c8ac' : d;
	arm(r, o.l ?? 'down', -1, 7, 19, sl, sd, WK); arm(r, o.r ?? 'down', 1, 19, 19, sl, sd, WK);
	if (ws.includes('scarf')) { r('#c94a3f', 6, Y + 15, 14, 3); r('#ee7a5c', 6, Y + 15, 14, 1); r('#c94a3f', 15, Y + 18, 4, 6); for (const x of [15, 17]) r('#ee7a5c', x, Y + 24, 1, 2); }
	if (f === 'day' && (o.l ?? 'down') === 'down') { r('#cdb09b', 5, 21); r('#cdb09b', 4, 23); } if (f === 'day' && (o.r ?? 'down') === 'down') r('#cdb09b', 20, 23);
	r(hj, 10, Y, 6); r(hj, 8, Y + 1, 10); r(hj, 6, Y + 2, 14, 2); r(hj, 5, Y + 4, 16, 8); r(hj, 6, Y + 12, 14, 2); r(hj, 7, Y + 14, 12, 2); r(hj, 9, Y + 16, 8); // الطرحة
	r(hl, 10, Y + 1, 5); r(hd, 9, Y + 2, 2); r(hd, 15, Y + 2, 2); r(hd, 6, Y + 4, 1, 8); r(hd, 20, Y + 5, 1, 6); r(hd, 8, Y + 15, 9);
	if (f === 'day' && o.r !== 'front') { r(hj, 16, Y + 15, 3, 5); r(hj, 17, Y + 20, 2, 2); r(hd, 16, Y + 16, 1, 4); r(hl, 18, Y + 16, 1, 4); } // طرفها النازل
	r(ln, 9, Y + 4, 8); r(ln, 8, Y + 5, 10); r(ln, 7, Y + 6, 12, 7); r(ln, 8, Y + 13, 10); // خط الوش والبندانة
	r(WK, 9, Y + 6, 8); r(WK, 8, Y + 7, 10, 6); r(WK, 9, Y + 13, 8); r('#ef9a88', 8, Y + 12, 2); r('#ef9a88', 16, Y + 12, 2);
	const e = o.eyes ?? 'open'; if (e !== 'wide' && e !== 'joy') { r('#c78a70', 8, Y + 7, 3); r('#c78a70', 15, Y + 7, 3); }
	eyes(r, e, 8, 15, Y + 9);
	if (o.blush) { r('#ff6f7d', 7, Y + 11, 3, 2); r('#ff6f7d', 16, Y + 11, 3, 2); r('#fff', 8, Y + 11); r('#fff', 17, Y + 11); }
	if (ban) hood(r, 13, Y, 8);
	wear(r, { x: 5, w: 16, top: Y, ear: 12, a: 8, b: 15, ey: Y + 9 }, ws);
}

/* ---------- بدلة الموزة: قشرة نازلة على الجنبين وطرطور فوق الراس ---------- */
function peel(r: R, x: number, y: number, d: -1 | 1) { for (let i = 0; i < 9; i++) r(i < 7 ? '#f6d34a' : '#d9aa2a', x + d * Math.round(i * 0.35) - (d > 0 ? 0 : 2), y + i, 3, 1); r('#a86a24', x + d * 3 - (d > 0 ? 0 : 1), y + 9, 2); }
function hood(r: R, cx: number, top: number, w: number) { for (let i = 0; i < 7; i++) { const q = Math.round(w * (i / 7)); r(i % 3 ? '#f6d34a' : '#ffe98a', cx - q, top - 7 + i, q * 2 + 1, 1); } r('#7a4a14', cx - 1, top - 10, 3, 3); r('#a86a24', cx, top - 8, 1); }

/* ---------- دراع وإيد لوحدهم (حضن وطبطبة) ---------- */
/** خط سميك من نقطة لنقطة (دراع أو عصاية) */
export function line(r: R, x1: number, y1: number, x2: number, y2: number, c: string, w = 3) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) r(c, x1 + ((x2 - x1) * i) / n - w / 2, y1 + ((y2 - y1) * i) / n - w / 2, w, w); }
/** دراع بكوع: كم وتحته ضل. الإيد بتترسم لوحدها بـ hand */
export function limb(r: R, p: number[][], c: string, dk: string) {
	for (let i = 0; i < p.length - 1; i++) { line(r, p[i][0], p[i][1] + 1, p[i + 1][0], p[i + 1][1] + 1, dk, 3); line(r, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, 3); }
}
/** الإيد لوحدها (بتترسم فوق الراس بعد ما الدراع يستخبى وراها) */
export function hand(r: R, x: number, y: number, t = 0, patting = false, sk = SK) { const d = patting ? Math.round(Math.abs(Math.sin(t * 6)) * 2) : 0, Y = y - d; r(sk, x - 2, Y - 2, 5, 3); r(sk, x - 1, Y - 3, 3, 1); r('#a85f3c', x - 2, Y, 5, 1); }

/* ---------- حاجات بيمسكوها ---------- */
/** لابتوب ضهره لينا، عليه علامة دُفعة (3 عواميد طالعة) */
export function laptop(r: R, x: number, y: number, c = '#2a2a33', mark = '#f0a582') { r('#4a4a58', x, y, 20); r(c, x, y + 1, 20, 10); r('#17171d', x - 1, y + 11, 22, 1); r(mark, x + 7, y + 6, 1, 2); r(mark, x + 9, y + 5, 1, 3); r(mark, x + 11, y + 3, 1, 5); }
export function mug(r: R, x: number, y: number, t: number) { r('#fdf1d8', x, y, 8, 8); r('#dcb98a', x, y + 6, 8, 2); r('#4a2716', x + 1, y + 1, 6, 1); r('#fdf1d8', x + 8, y + 2, 2); r('#fdf1d8', x + 9, y + 3, 1, 2); r('#fdf1d8', x + 8, y + 5, 2); for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; if (p < 0.85) r(`rgba(253,241,216,${1 - p})`, x + 2 + i * 2 + Math.sin(p * 6 + i) * 1.4, y - 2 - p * 9, 2, 2); } }
export function lens(r: R, x: number, y: number) { r('#2b2827', x + 2, y, 6, 10); r('#2b2827', x, y + 2, 10, 6); r('#2b2827', x + 1, y + 1, 8, 8); r('#cfe6ee', x + 2, y + 2, 6, 6); r('#fff', x + 5, y + 3, 2, 1); r('#fff', x + 4, y + 4, 1, 2); r('#5c4433', x + 3, y + 10, 3, 5); }
export function wand(r: R, x: number, y: number, t: number) { for (let i = 0; i < 6; i++) r('#5b3a2e', x + i, y - i * 2, 2, 2); const c = '#ffd45e', k = Math.sin(t * 6); r(c, x + 7, y - 16, 2, 6); r(c, x + 5, y - 14, 6, 2); for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.257, d = 6 + k * 1.5; r(c, x + 7 + Math.cos(a) * d, y - 13 + Math.sin(a) * d, 2, 2); } }
export function chute(r: R, x: number, y: number, c = '#3a5a97', d = '#223f74') { for (let i = 0; i < 13; i++) { const w = Math.round(22 * Math.sqrt(1 - ((12 - i) / 13) ** 2)); r(c, x - w, y + i, w * 2); } r('#fbe7c6', x - 9, y + 2, 18, 2); r('#fbe7c6', x - 12, y + 4, 24, 4); r(d, x - 22, y + 12, 44, 2); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { r('#d8d6de', x + s * (20 - i * 0.9), y + 14 + i, 1, 1); r('#d8d6de', x + s * (9 - i * 0.15), y + 14 + i * 0.7, 1, 1); } }
export function bubble(r: R, x: number, y: number, t: number) { r('#141316', x + 3, y, 14); r('#141316', x + 1, y + 1, 18, 10); r('#141316', x, y + 3, 20, 6); r('#141316', x + 3, y + 11, 14); r('#fff', x + 3, y + 1, 14, 10); r('#fff', x + 1, y + 3, 18, 6); r('#fff', x + 2, y + 2, 16, 8); r('#141316', x + 2, y + 13, 4, 4); r('#fff', x + 3, y + 14, 2, 2); r('#fff', x, y + 18, 2, 2); for (let i = 0; i < 3; i++) r('#e0764f', x + 5 + i * 4, y + 5 - (Math.floor(t * 4) % 3 === i ? 2 : 0), 2, 2); }
