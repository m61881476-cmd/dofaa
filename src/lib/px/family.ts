/* عيلة دُفعة بالبكسل: سَنَد ووَنَس وأخوهم الصغير مَرَح، ومِشمِش القطة. كله مرسوم بالكود من غير صور.
   كل شخصية بتترسم في مربع 26 عرض × 32 طول (رجليها على السطر 32)، وبتلبس وتمسك اللي المشهد عايزه. */
export type R = (c: string, x: number, y: number, w?: number, h?: number) => void;
export type Eyes = 'open' | 'shut' | 'joy' | 'happy' | 'side' | 'wide' | 'wink';
export type Mouth = 'smile' | 'open' | 'flat' | 'o' | 'smirk' | 'none';
export type Arm = 'down' | 'up' | 'out' | 'front';
/** لبس سَنَد: قميصه الزيتي (day)، والباقي أطقم مشتركة بيلبسها هو ووَنَس سوا */
export type Fit = 'day' | 'suit' | 'apron' | 'hoodie' | 'pajama' | 'jacket';
export type Wear = 'phones' | 'chef' | 'straw' | 'glasses' | 'cap' | 'pack' | 'cat' | 'wizard' | 'deer' | 'book';
export type Look = { eyes?: Eyes; mouth?: Mouth; l?: Arm; r?: Arm; fit?: Fit; wear?: Wear[]; /** الرجلين: خطوة المشي 0..1 */ step?: number; /** قاعد: من غير رجلين */ sit?: boolean };

export const pen = (g: CanvasRenderingContext2D): R => (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
/** نفس القلم بس كل حاجة متزحزحة */
export const at = (r: R, dx: number, dy: number): R => (c, x, y, w, h) => r(c, x + dx, y + dy, w, h);
/** بيرمش كل شوية، وكل واحد في وقت غير التاني */
export const blink = (t: number, k: number, e: Eyes = 'open'): Eyes => ((t + k * 1.7) % 4.3 < 0.16 ? 'shut' : e);

const INK = '#141316', HAIR = '#1f1d21';

function eyes(r: R, e: Eyes, a: number, b: number, y: number) {
	if (e === 'open') { r(INK, a, y, 3, 3); r(INK, b, y, 3, 3); r('#fff', a, y); r('#fff', b, y); }
	else if (e === 'shut') { r(INK, a - 1, y + 1, 4); r(INK, b, y + 1, 4); }
	else if (e === 'happy') { for (const x of [a - 1, b - 1]) { r(INK, x, y + 1, 1, 2); r(INK, x + 1, y, 3); r(INK, x + 4, y + 1, 1, 2); } }
	else if (e === 'wink') { r(INK, a, y, 3, 3); r('#fff', a, y); r(INK, b - 1, y + 1, 5); }
	else if (e === 'joy') { for (const [x, d] of [[a, 1], [b + 2, -1]] as const) { r(INK, x, y - 1); r(INK, x + d, y); r(INK, x + 2 * d, y + 1); r(INK, x + d, y + 2); r(INK, x, y + 3); } }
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
		} else if (k === 'book') {
			r('#a86a24', cx - 14, h.top + 1, 28, 2); r('#7a4a14', cx - 14, h.top + 3, 28); r('#fdf1d8', cx - 12, h.top - 2, 11, 3); r('#fdf1d8', cx + 1, h.top - 2, 11, 3); r('#fffaf0', cx - 10, h.top - 3, 9); r('#fffaf0', cx + 1, h.top - 3, 9); r('#e2c79a', cx - 1, h.top - 2, 2, 3);
			for (const x of [cx - 10, cx + 3]) { r('#d6bf98', x, h.top - 1, 7); }
		} else if (k === 'cat') { // مِشمِش نايمة على الراس
			const o = '#f29a3f', d = '#cf7324', w = '#fff1dc';
			r(o, cx - 9, h.top - 4, 18, 5); r(o, cx - 7, h.top - 6, 13, 2); r(o, cx - 8, h.top - 7, 3, 2); r(o, cx - 1, h.top - 7, 3, 2); r(d, cx + 3, h.top - 6, 1, 4); r(d, cx + 6, h.top - 5, 1, 4);
			r(w, cx - 7, h.top - 3, 7, 3); r(INK, cx - 7, h.top - 4, 2); r(INK, cx - 2, h.top - 4, 2); r('#ef7f8a', cx - 4, h.top - 3); r(o, cx - 10, h.top, 3, 3); r(o, cx + 7, h.top, 3, 4); r(d, cx + 8, h.top + 4, 2, 3);
		}
	}
}

function legs(r: R, c: string, shoe: string, a: number, b: number, y: number, w: number, step?: number) {
	const k = step === undefined ? 0 : Math.sin(step * Math.PI * 2);
	const la = k > 0.3 ? 1 : 0, lb = k < -0.3 ? 1 : 0;
	r(c, a + la, y, w, 32 - y - la); r(c, b - lb, y, w, 32 - y - lb); r(shoe, a + la, 31 - la, w); r(shoe, b - lb, 31 - lb, w);
}
function arm(r: R, p: Arm, side: -1 | 1, x: number, y: number, c: string, dk: string, sk: string) {
	/* x: أول عمود لازق في الجسم من برا */
	if (p === 'down') { const X = side < 0 ? x - 3 : x; r(c, X, y, 3, 6); r(dk, X, y + 5, 3); r(sk, X, y + 6, 3, 2); }
	else if (p === 'up') { const X = side < 0 ? x - 3 : x, X2 = X + side * 2; r(c, X, y - 2, 3, 4); r(c, X2, y - 6, 3, 5); r(sk, X2, y - 9, 3, 3); }
	else if (p === 'out') { const X = side < 0 ? x - 6 : x; r(c, X, y + 1, 6, 3); r(dk, X, y + 3, 6); r(sk, side < 0 ? X - 2 : X + 6, y + 1, 2, 3); }
	else { const X = side < 0 ? x - 2 : x - 1; r(c, X, y, 3, 5); r(c, side < 0 ? X + 2 : X - 3, y + 3, 4, 3); r(sk, side < 0 ? X + 6 : X - 5, y + 3, 2, 3); }
}

/* ---------- سَنَد ---------- */
const SK = '#ca794f', SKD = '#a95f3b';
export function sanad(r: R, o: Look = {}) {
	const ws = o.wear ?? [], f = o.fit ?? 'day';
	const [c, d, hi] = f === 'suit' ? ['#2a2d3a', '#191b24', '#3d4254'] : f === 'apron' ? ['#5a6242', '#414830', '#737c57'] : f === 'hoodie' ? ['#6b4a5c', '#4d3341', '#8a6478'] : f === 'pajama' ? ['#5b6fd6', '#4557b5', '#8c9cf0'] : f === 'jacket' ? ['#7d4a9c', '#5a3275', '#a06cc0'] : ['#5a6242', '#414830', '#737c57'];
	if (ws.includes('pack')) { r('#7a5542', 1, 18, 24, 10); r('#5d3f30', 1, 26, 24, 2); r('#9a705a', 1, 18, 3, 7); }
	if (!o.sit) legs(r, f === 'pajama' ? '#4557b5' : '#242328', f === 'suit' ? '#0f0f12' : '#111', 7, 14, 28, 5, o.step);
	r(c, 6, 20, 14, 9); r(hi, 6, 20, 2, 9); r(d, 6, 28, 14);
	if (f === 'suit') { r('#fff', 11, 20, 4, 6); r('#b3353f', 12, 20, 2, 6); r('#d9505a', 12, 20, 2); r(d, 10, 20, 1, 5); r(d, 15, 20, 1, 5); r('#ffd45e', 13, 27); }
	else if (f === 'apron') { r('#f3efe6', 8, 22, 10, 7); r('#f3efe6', 9, 20, 1, 2); r('#f3efe6', 16, 20, 1, 2); r('#d9d2c2', 10, 25, 6, 1); }
	else if (f === 'hoodie') { r('#ecd9bf', 4, 19, 18, 2); r('#ecd9bf', 10, 21, 1, 4); r('#ecd9bf', 15, 21, 1, 4); r(d, 9, 26, 8, 2); }
	else if (f === 'jacket') { r('#e3c4ee', 11, 20, 4, 4); r(d, 9, 20, 2, 3); r(d, 15, 20, 2, 3); r('#d9a9ea', 13, 25); r('#d9a9ea', 13, 27); }
	else if (f === 'pajama') { for (const [x, y] of [[8, 22], [12, 25], [16, 22], [9, 27], [17, 26]]) r('#ffd45e', x, y); }
	else { r(d, 12, 20, 2, 8); r(hi, 9, 20, 3, 2); r(hi, 14, 20, 3, 2); r('#f3efe6', 13, 23); r('#f3efe6', 13, 26); }
	arm(r, o.l ?? 'down', -1, 6, 20, c, d, SK); arm(r, o.r ?? 'down', 1, 20, 20, c, d, SK);
	r(HAIR, 7, 1, 13, 2); r(HAIR, 4, 2, 18, 3); r(HAIR, 3, 4, 20, 5); r(HAIR, 2, 6, 3, 5); r(HAIR, 21, 6, 3, 6);
	r(SK, 4, 9, 18, 11); r(SK, 6, 6, 13, 3); r(SK, 3, 11, 20, 7); r(SK, 22, 12, 2, 5); r(SKD, 5, 19, 16);
	r('#fff', 22, 14, 1, 4); r('#dd8d62', 5, 16, 2); r('#dd8d62', 19, 16, 2);
	eyes(r, o.eyes ?? 'open', 7, 16, 11);
	mouth(r, o.mouth ?? 'smile', 11, 15, '#7a3a22');
	wear(r, { x: 2, w: 22, top: 1, ear: 11, a: 7, b: 16, ey: 11 }, ws);
}

/* ---------- وَنَس (أقصر بسطرين) ---------- */
const WK = '#f4b797';
export function wanas(r0: R, o: Look = {}) {
	const r = r0, ws = o.wear ?? [], f = o.fit ?? 'day', Y = 2;
	const hj = '#ecdac8', hd = '#cdb39c', hl = '#fbf0e4';
	const [c, d] = f === 'suit' ? ['#2a2d3a', '#191b24'] : f === 'hoodie' ? ['#6b4a5c', '#4d3341'] : f === 'pajama' ? ['#5b6fd6', '#4557b5'] : f === 'jacket' ? ['#7d4a9c', '#5a3275'] : ['#2e272c', '#1b1719'];
	if (ws.includes('pack')) { r('#7a5542', 2, 19, 22, 9); r('#5d3f30', 2, 26, 22, 2); }
	if (!o.sit) { r('#3a2f35', 8, 30, 4, 2); r('#3a2f35', 14, 30, 4, 2); }
	if (o.step !== undefined && !o.sit) { const k = Math.sin(o.step * Math.PI * 2); r(hj, 7 + (k > 0 ? 1 : 0), 29, 12, 2); }
	r(c, 7, 20, 12, 7); r(d, 7, 26, 12);
	if (!o.sit) { r(hj, 6, 27, 14, 4); for (const x of [9, 13, 17]) r(hd, x, 27, 1, 4); r(hl, 6, 27, 1, 4); }
	if (f === 'day' || f === 'apron') for (const [x, y] of [[8, 22], [11, 24], [15, 22], [17, 25], [9, 25]]) { r('#e8cdb8', x, y); r('#b08f80', x + 1, y + 1); }
	if (f === 'apron') { r('#f3efe6', 9, 23, 8, 7); r('#d9d2c2', 10, 26, 6); }
	if (f === 'suit') { r('#fff', 11, 21, 4, 5); r('#b3353f', 12, 21, 2, 5); r(d, 10, 21, 1, 5); r(d, 15, 21, 1, 5); }
	if (f === 'hoodie') { r('#ecd9bf', 7, 21, 12); r('#ecd9bf', 10, 22, 1, 3); r('#ecd9bf', 15, 22, 1, 3); }
	if (f === 'jacket') { r('#e3c4ee', 11, 21, 4, 3); r('#d9a9ea', 13, 25); }
	if (f === 'pajama') for (const [x, y] of [[9, 23], [13, 25], [16, 23]]) r('#ffd45e', x, y);
	arm(r, o.l ?? 'down', -1, 7, 21, c, d, WK); arm(r, o.r ?? 'down', 1, 19, 21, c, d, WK);
	r(hj, 9, Y, 8); r(hj, 6, Y + 1, 14, 2); r(hj, 5, Y + 3, 16, 3); r(hj, 4, Y + 5, 18, 10); r(hj, 5, Y + 14, 16, 5); r(hj, 8, Y + 19, 10, 1);
	r(hl, 9, Y + 1, 7); r(hl, 7, Y + 2, 3); r(hd, 5, Y + 7, 1, 8); r(hd, 20, Y + 7, 1, 8); r(hd, 7, Y + 17, 12); r(hd, 9, Y + 19, 8);
	r(HAIR, 9, Y + 5, 8); r(HAIR, 8, Y + 6, 10); r(WK, 7, Y + 7, 12, 8); r(WK, 8, Y + 15, 10);
	r('#ef8f86', 7, Y + 13, 2); r('#ef8f86', 17, Y + 13, 2);
	const e = o.eyes ?? 'open'; eyes(r, e, 8, 15, Y + 9); if (e === 'open') { r(INK, 7, Y + 9); r(INK, 18, Y + 9); }
	mouth(r, o.mouth ?? 'smile', 11, Y + 13, '#b85a55');
	wear(r, { x: 4, w: 18, top: Y, ear: 11, a: 8, b: 15, ey: Y + 9 }, ws);
}

/* ---------- مَرَح: أصغر واحد، شعره كيرلي وهوديه أوسع منه ---------- */
const MK = '#dd9264';
export function marah(r: R, o: Look = {}) {
	const ws = o.wear ?? [], f = o.fit ?? 'day';
	const [c, d, hi] = f === 'pajama' ? ['#5b6fd6', '#4557b5', '#8c9cf0'] : f === 'jacket' ? ['#7d4a9c', '#5a3275', '#a06cc0'] : f === 'suit' ? ['#2a2d3a', '#191b24', '#3d4254'] : ['#2fa79b', '#1f7a72', '#63d1c4'];
	if (ws.includes('pack')) { r('#7a5542', 4, 22, 18, 7); r('#5d3f30', 4, 27, 18, 2); }
	if (!o.sit) legs(r, '#3c4a6b', '#f4f1ea', 9, 14, 29, 3, o.step);
	r(c, 7, 22, 12, 8); r(hi, 7, 22, 1, 7); r(d, 7, 29, 12); r(d, 10, 26, 6, 2);
	if (f === 'suit') { r('#fff', 11, 22, 4, 4); r('#e0764f', 11, 23, 4, 2); } else { r('#fff', 11, 23, 1, 2); r('#fff', 14, 23, 1, 2); }
	arm(r, o.l ?? 'down', -1, 7, 22, c, d, MK); arm(r, o.r ?? 'down', 1, 19, 22, c, d, MK);
	const h = '#4a2a1c', hh = '#6e4230';
	r(h, 6, 9, 14, 5); r(h, 5, 11, 16, 6); for (const [x, y] of [[6, 8], [9, 7], [12, 6], [15, 7], [18, 8], [4, 11], [20, 11]]) r(h, x, y, 3, 3); for (const [x, y] of [[8, 9], [12, 8], [16, 9], [6, 11]]) r(hh, x, y, 2);
	r(MK, 6, 14, 14, 8); r(MK, 5, 16, 16, 4); r('#bd744a', 7, 21, 12); r('#f0a07c', 6, 19, 2); r('#f0a07c', 18, 19, 2);
	eyes(r, o.eyes ?? 'open', 8, 15, 15);
	const m = o.mouth ?? 'open'; mouth(r, m, 11, 18, '#7a3a22'); if (m === 'open') r('#5b2015', 13, 18);
	wear(r, { x: 5, w: 16, top: 8, ear: 16, a: 8, b: 15, ey: 15 }, ws);
}

/* ---------- مِشمِش (16×13، بتبص شمال) ---------- */
export function cat(r: R, t: number, o: { eyes?: Eyes; walk?: boolean } = {}) {
	const c = '#f29a3f', d = '#cf7324', w = '#fff1dc', tw = Math.round(Math.sin(t * 3) * 1.4);
	r(c, 14, 3 + tw, 2, 5); r(d, 14 - (tw > 0 ? 1 : 0), 2 + tw, 2, 2); r(c, 12, 7, 3, 2);
	r(c, 5, 6, 9, 5); r(d, 8, 6, 1, 3); r(d, 11, 6, 1, 3); r(w, 5, 9, 5, 2);
	const k = o.walk ? Math.sin(t * 12) > 0 : false;
	r(c, 5 + (k ? 1 : 0), 11, 2, 2); r(c, 9 - (k ? 1 : 0), 11, 2, 2); r(c, 12, 11, 2, 2); r(w, 5 + (k ? 1 : 0), 12, 2); r(w, 12, 12, 2);
	r(c, 0, 2, 9, 6); r(c, 0, 0, 2, 2); r(c, 7, 0, 2, 2); r('#ef9fa8', 1, 1); r('#ef9fa8', 7, 1); r(d, 4, 2, 1, 2); r(w, 2, 5, 5, 3);
	const e = o.eyes ?? 'open';
	if (e !== 'open') { r(INK, 1, 4, 2); r(INK, 6, 4, 2); } else { r(INK, 2, 3, 1, 2); r(INK, 6, 3, 1, 2); }
	r('#ef7f8a', 4, 5); r(INK, 3, 6); r(INK, 5, 6);
}

/* ---------- حاجات بيمسكوها ---------- */
/** لابتوب ضهره لينا، عليه علامة دُفعة (3 عواميد طالعة) */
export function laptop(r: R, x: number, y: number, c = '#2a2a33', mark = '#f0a582') { r('#4a4a58', x, y, 20); r(c, x, y + 1, 20, 10); r('#17171d', x - 1, y + 11, 22, 1); r(mark, x + 7, y + 6, 1, 2); r(mark, x + 9, y + 5, 1, 3); r(mark, x + 11, y + 3, 1, 5); }
export function mug(r: R, x: number, y: number, t: number) { r('#fdf1d8', x, y, 8, 8); r('#dcb98a', x, y + 6, 8, 2); r('#4a2716', x + 1, y + 1, 6, 1); r('#fdf1d8', x + 8, y + 2, 2); r('#fdf1d8', x + 9, y + 3, 1, 2); r('#fdf1d8', x + 8, y + 5, 2); for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; if (p < 0.85) r(`rgba(253,241,216,${1 - p})`, x + 2 + i * 2 + Math.sin(p * 6 + i) * 1.4, y - 2 - p * 9, 2, 2); } }
export function lens(r: R, x: number, y: number) { r('#2b2827', x + 2, y, 6, 10); r('#2b2827', x, y + 2, 10, 6); r('#2b2827', x + 1, y + 1, 8, 8); r('#cfe6ee', x + 2, y + 2, 6, 6); r('#fff', x + 5, y + 3, 2, 1); r('#fff', x + 4, y + 4, 1, 2); r('#5c4433', x + 3, y + 10, 3, 5); }
export function wand(r: R, x: number, y: number, t: number) { for (let i = 0; i < 6; i++) r('#5b3a2e', x + i, y - i * 2, 2, 2); const c = '#ffd45e', k = Math.sin(t * 6); r(c, x + 7, y - 16, 2, 6); r(c, x + 5, y - 14, 6, 2); for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.257, d = 6 + k * 1.5; r(c, x + 7 + Math.cos(a) * d, y - 13 + Math.sin(a) * d, 2, 2); } }
export function chute(r: R, x: number, y: number, c = '#3a5a97', d = '#223f74') { for (let i = 0; i < 13; i++) { const w = Math.round(22 * Math.sqrt(1 - ((12 - i) / 13) ** 2)); r(c, x - w, y + i, w * 2); } r('#fbe7c6', x - 9, y + 2, 18, 2); r('#fbe7c6', x - 12, y + 4, 24, 4); r(d, x - 22, y + 12, 44, 2); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { r('#d8d6de', x + s * (20 - i * 0.9), y + 14 + i, 1, 1); r('#d8d6de', x + s * (9 - i * 0.15), y + 14 + i * 0.7, 1, 1); } }
export function bubble(r: R, x: number, y: number, t: number) { r('#141316', x + 3, y, 14); r('#141316', x + 1, y + 1, 18, 10); r('#141316', x, y + 3, 20, 6); r('#141316', x + 3, y + 11, 14); r('#fff', x + 3, y + 1, 14, 10); r('#fff', x + 1, y + 3, 18, 6); r('#fff', x + 2, y + 2, 16, 8); r('#141316', x + 2, y + 13, 4, 4); r('#fff', x + 3, y + 14, 2, 2); r('#fff', x, y + 18, 2, 2); for (let i = 0; i < 3; i++) r('#e0764f', x + 5 + i * 4, y + 5 - (Math.floor(t * 4) % 3 === i ? 2 : 0), 2, 2); }
