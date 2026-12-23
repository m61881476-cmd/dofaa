/* شاشة العرض اللي فوق المحادثة: أوض ومشاهد مرسومة بالنقط (زي شاشة العرض)، والعيلة ملوّنة بتتحرك جواها.
   كل مشهد: خلفية ثابتة بالنقط + حاجات بتتحرك + العيلة، وكله دالة في الوقت t. */
import { at, blink, cat, chute, laptop, lens, marah, mug, pen, sanad, wand, wanas, type Look, type R } from './family.ts';

/** مقاس الشاشة ببكسل العيلة. الخلفية بالضعف (نقطها أدق) */
export const W = 128, H = 64;
const BW = W * 2, BH = H * 2, FLOOR = 58;
const rnd = (n: number) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
/** قلم الخلفية: درجة من 0 (ضلمة) لـ 1 (منوّر) */
type S = (k: number, x: number, y: number, w?: number, h?: number) => void;
export type SceneId = 'tea' | 'read' | 'sleep' | 'kitchen' | 'adventure' | 'wave' | 'disco' | 'suit' | 'ball' | 'focus' | 'hoodie' | 'wallet' | 'sky' | 'blossom' | 'wizard' | 'nap' | 'coffee' | 'clue' | 'rocket' | 'laptop';
type Scene = { base: number[]; ink: number[]; bg: (s: S) => void; fx?: (s: S, t: number, r: R) => void; cast: (r: R, t: number) => void };

const bob = (t: number, k = 1, a = 1) => Math.round(Math.sin(t * 2.4 * k) * a * 0.6);
const shelf = (s: S, x: number, y: number, w: number, rows: number, seed: number) => {
	for (let i = 0; i <= rows; i++) s(0.3, x, y + i * 18, w, 2);
	s(0.3, x, y, 2, rows * 18 + 2); s(0.3, x + w - 2, y, 2, rows * 18 + 2);
	for (let i = 0; i < rows; i++) for (let b = x + 4, k = 0; b < x + w - 6; k++) { const n = rnd(seed + i * 13 + k), bw = 2 + Math.floor(n * 3), bh = 8 + Math.floor(n * 7); if (n > 0.14) s(0.18 + rnd(k + i * 7 + seed) * 0.36, b, y + (i + 1) * 18 - bh, bw, bh); b += bw + 1; }
};
const floor = (s: S, y = FLOOR * 2, k = 0.16) => { for (let j = y, q = 0; j < BH; j += 2, q++) for (let i = q % 2; i < BW; i += 2) s(k * (0.5 + q / 10), i, j); };
const cloud = (s: S, x: number, y: number, n: number, k = 0.3) => { for (let j = 0; j < 9; j++) { const w = n * (1 - Math.abs(j - 5) / 7); for (let i = -w; i < w; i++) if ((i + j * 3 + 90) % 2 < 1.4 && rnd(i * 3 + j * 17 + n) > 0.18) s(k * (1 - Math.abs(i) / w / 1.6), Math.round(x + i), y + j); } };
const moon = (s: S, x: number, y: number, R0: number) => { for (let j = -R0; j <= R0; j++) for (let i = -R0; i <= R0; i++) if (i * i + j * j < R0 * R0 && (i + R0 * 0.55) ** 2 + (j + 2) ** 2 > (R0 * 0.86) ** 2) s(0.85, x - i, y + j); };
const steam = (s: S, x: number, y: number, t: number, n = 14) => { for (let j = 0; j < n; j++) { const a = 1 - j / n; s(0.75 * a, Math.round(x + Math.sin(j * 0.55 - t * 3.2) * (1 + j * 0.16)), y - j); } };
const glass = (r: R, x: number, y: number) => { r('#dfeef5', x, y, 6, 1); r('#b5471f', x + 1, y + 1, 4, 5); r('#e0764f', x + 1, y + 1, 1, 5); r('#dfeef5', x, y + 1, 1, 6); r('#dfeef5', x + 5, y + 1, 1, 6); r('#dfeef5', x, y + 6, 6, 1); r('#57a05c', x + 3, y - 1, 2, 2); };
const notes = (r: R, t: number, x: number, y: number) => { for (let i = 0; i < 3; i++) { const p = (t * 0.45 + i / 3) % 1, X = x + Math.sin(p * 6 + i * 2) * 4 + i * 3, c = ['#ffd45e', '#ff8fa8', '#7fd6ff'][i]; if (p < 0.85) { r(c, X, y - p * 18, 2, 2); r(c, X + 2, y - p * 18 - 4, 1, 5); r(c, X + 3, y - p * 18 - 4, 1); } } };
const spark = (r: R, c: string, x: number, y: number, k: number) => { if (k > 0.55) { r(c, x, y - 2, 1, 5); r(c, x - 2, y, 5); } else if (k > 0.2) r(c, x, y); };
export const heart = (r: R, c: string, x: number, y: number) => { r(c, x, y + 1, 7, 2); r(c, x + 1, y, 2); r(c, x + 4, y, 2); r(c, x + 1, y + 3, 5); r(c, x + 2, y + 4, 3); r(c, x + 3, y + 5); };

const NIGHT = [15, 16, 22], GREY = [168, 170, 180], NAVY = [14, 19, 42], BLUE = [120, 150, 235];

const SCENES: Record<SceneId, Scene> = {
	/* بليل قبل المذاكرة: بلكونة القاهرة والشاي بالنعناع */
	tea: {
		base: [16, 18, 34], ink: [190, 186, 220],
		bg(s) {
			moon(s, 214, 22, 12);
			for (let i = 0; i < 46; i++) s(0.25 + rnd(i) * 0.6, Math.floor(rnd(i + 50) * BW), Math.floor(rnd(i + 99) * 50));
			let x = 0; for (let i = 0; x < BW; i++) { const w = 14 + Math.floor(rnd(i + 7) * 16), h = 18 + Math.floor(rnd(i + 21) * 28); s(0.13, x, 92 - h, w, h + 8); for (let a = x + 3; a < x + w - 3; a += 4) for (let b = 95 - h; b < 90; b += 5) if (rnd(a * 3 + b) > 0.55) s(0.55, a, b, 2, 2); x += w + 1; }
			s(0.2, 176, 34, 6, 60); s(0.26, 173, 34, 12, 5); s(0.2, 178, 24, 2, 10); // البرج
			s(0.42, 0, 94, BW, 3); for (let i = 3; i < BW; i += 9) s(0.3, i, 97, 2, 20); floor(s, 116, 0.22);
		},
		fx(s, t) { steam(s, 131, 78, t); steam(s, 117, 80, t + 1.4, 11); for (let i = 0; i < 6; i++) if (Math.sin(t * 2 + i * 5) > 0.6) s(1, Math.floor(rnd(i + 50) * BW), Math.floor(rnd(i + 99) * 50)); },
		cast(r, t) {
			r('#8a5b3c', 52, 48, 24, 2); r('#6b4229', 52, 50, 24, 1); r('#6b4229', 55, 51, 2, 9); r('#6b4229', 71, 51, 2, 9); glass(r, 62, 41); glass(r, 55, 41); // الترابيزة
			const sip = Math.sin(t * 0.9) > 0.35;
			sanad(at(r, 26, 28 + bob(t)), { eyes: sip ? 'shut' : blink(t, 0), r: 'front' }); if (sip) glass(r, 44, 45 + bob(t)); else glass(r, 48, 48 + bob(t));
			wanas(at(r, 78, 28 + bob(t + 1)), { eyes: blink(t, 1), l: Math.sin(t * 1.3) > 0.5 ? 'up' : 'down', mouth: 'smile' });
			marah(at(r, 100, 28), { eyes: blink(t, 2), mouth: 'smile' }); cat(at(r, 6, 47), t, { eyes: 'shut' });
		}
	},
	/* آخر الليل: نضارة وكتاب جنب المدفأة */
	read: {
		base: [15, 14, 15], ink: GREY,
		bg(s) {
			for (let i = 0; i < 6; i++) { s(0.12, 10, 12 + i * 10, 44, 1); } s(0.35, 8, 8, 48, 2); s(0.35, 8, 60, 48, 2); s(0.35, 8, 8, 2, 54); s(0.35, 54, 8, 2, 54); s(0.3, 31, 8, 2, 54); s(0.3, 8, 34, 48, 2);
			s(0.22, 58, 4, 8, 74); s(0.14, 61, 4, 2, 74);
			s(0.24, 150, 0, 60, 44); for (let y = 0; y < 44; y += 7) for (let x = 150 + ((y / 7) % 2) * 6; x < 208; x += 12) s(0.13, x, y, 11, 6);
			s(0.5, 138, 44, 84, 5); s(0.22, 142, 49, 76, 68); s(0.02, 156, 64, 48, 52); s(0.34, 154, 60, 52, 4); s(0.34, 152, 64, 4, 52); s(0.34, 204, 64, 4, 52);
			for (let i = 0; i < 5; i++) s(0.3 + rnd(i) * 0.3, 144 + i * 4, 32 + Math.floor(rnd(i + 3) * 4), 3, 12); s(0.4, 196, 34, 12, 10); s(0.55, 200, 26, 4, 8);
			floor(s, 116, 0.3);
		},
		fx(s, t, r) {
			for (let x = 0; x < 20; x++) { const h = 7 + 9 * Math.sin((x / 19) * Math.PI) + 3 * Math.sin(t * 9 + x * 1.9) + 2 * Math.sin(t * 14 + x * 4); for (let y = 0; y < h; y++) { const k = y / h; r(k < 0.35 ? '#ffe9a0' : k < 0.65 ? '#ffb03a' : '#e8622a', 80 + x, 57 - y); } }
			r('#5b3520', 80, 56, 20, 2); r('#7a4a2d', 83, 55, 14, 1);
			for (let i = 0; i < 40; i++) { const a = rnd(i) * Math.PI, d = 50 + rnd(i + 9) * 40; s((0.22 + 0.12 * Math.sin(t * 7 + i)) * (1 - d / 110), Math.round(180 + Math.cos(a) * d), Math.round(116 - Math.sin(a) * d * 0.7), 2, 1); }
		},
		cast(r, t) {
			r('#4b4650', 14, 24, 34, 26); r('#5d5763', 16, 22, 30, 3); r('#3a363f', 12, 42, 6, 16); r('#3a363f', 44, 42, 6, 16); r('#5d5763', 11, 40, 8, 4); r('#5d5763', 43, 40, 8, 4); r('#3a363f', 16, 52, 30, 6);
			sanad(at(r, 18, 23 + bob(t, 0.6)), { sit: true, eyes: blink(t, 0), wear: ['glasses'], l: 'front', r: 'front', mouth: 'flat' }); r('#242328', 24, 51, 5, 6); r('#242328', 33, 51, 5, 6);
			wanas(at(r, 101, 26 + bob(t + 1)), { eyes: blink(t, 1), wear: ['glasses'], l: 'front', r: 'front' }); r('#7d4a9c', 108, 49 + bob(t + 1), 12, 7); r('#f7f3ea', 109, 48 + bob(t + 1), 10, 5); r('#c9c2b2', 114, 48 + bob(t + 1), 1, 5);
			const f = (t * 0.35) % 1; r('#3f6fd0', 25, 44, 13, 8); r('#f7f3ea', 26, 43, 11, 6); r('#c9c2b2', 31, 43, 1, 6); if (f > 0.86) r('#fff', 31 - Math.round((f - 0.86) * 40), 40, 3, 6);
			marah(at(r, 50, 28), { sit: true, eyes: 'shut', mouth: 'none' }); r('#3c4a6b', 56, 57, 14, 2); cat(at(r, 0, 46), t * 0.5, { eyes: 'shut' });
			for (let i = 0; i < 2; i++) { const p = (t * 0.4 + i / 2) % 1; r(`rgba(200,205,225,${1 - p})`, 70 + p * 6, 38 - p * 12, 3); r(`rgba(200,205,225,${1 - p})`, 71 + p * 6, 39 - p * 12); r(`rgba(200,205,225,${1 - p})`, 70 + p * 6, 40 - p * 12, 3); }
		}
	},
	/* بعد نص الليل: نوم */
	sleep: {
		base: [11, 13, 28], ink: [140, 150, 215],
		bg(s) { s(0.35, 160, 10, 64, 2); s(0.35, 160, 62, 64, 2); s(0.35, 160, 10, 2, 54); s(0.35, 222, 10, 2, 54); s(0.28, 191, 10, 2, 54); moon(s, 206, 28, 9); for (let i = 0; i < 12; i++) s(0.5 * rnd(i + 2) + 0.2, 164 + Math.floor(rnd(i) * 56), 14 + Math.floor(rnd(i + 40) * 44)); s(0.16, 0, 104, BW, 2); floor(s, 114, 0.2); for (let k = 0; k < 40; k++) s(0.14 * (1 - k / 40), 196 - k * 2, 66 + k, 40, 1); },
		fx(s, t) { for (let i = 0; i < 4; i++) if (Math.sin(t * 1.6 + i * 4) > 0.4) s(1, 164 + Math.floor(rnd(i) * 56), 14 + Math.floor(rnd(i + 40) * 44)); },
		cast(r, t) {
			const b = bob(t, 0.5);
			r('#7a5236', 6, 26, 4, 33); r('#7a5236', 88, 38, 4, 21); r('#5d3d27', 6, 52, 86, 4); r('#e9ecff', 10, 32, 24, 16); r('#cfd5f5', 10, 46, 24, 2); r('#e9ecff', 34, 34, 22, 13);
			const lie = (f: typeof sanad, x: number, y: number, o: Look) => f(at((c, a, y0, w = 1, h = 1) => { if (y0 < y + 21) r(c, a, y0, w, Math.min(h, y + 21 - y0)); }, x, y), o);
			lie(sanad, 9, 27 + b, { eyes: 'shut', mouth: 'none', wear: ['cap'], fit: 'pajama' }); lie(wanas, 35, 27 - b, { eyes: 'shut', mouth: 'none', wear: ['cap'], fit: 'pajama' }); lie(marah, 60, 26 + b, { eyes: 'shut', mouth: 'o', wear: ['cap'], fit: 'pajama' });
			r('#4557b5', 8, 46 + b, 80, 9 - b); r('#5b6fd6', 8, 45 + b, 80, 3); for (let x = 12; x < 86; x += 9) r('#ffd45e', x, 50 + ((x / 9) % 2 ? 2 : 0));
			cat(at(r, 98, 46), t * 0.4, { eyes: 'shut' });
			for (let i = 0; i < 3; i++) { const p = (t * 0.3 + i / 3) % 1, X = 92 + p * 12, y = 30 - p * 20, c = `rgba(210,218,255,${1 - p})`, n = 3 + i; r(c, X, y, n); r(c, X, y + n - 1, n); for (let k = 1; k < n - 1; k++) r(c, X + n - 1 - k, y + k); }
		}
	},
	/* وقت الغدا: مطبخ */
	kitchen: {
		base: NAVY, ink: BLUE,
		bg(s) {
			for (const x of [4, 40, 76]) { s(0.36, x, 2, 34, 38); s(0.26, x + 3, 5, 28, 32); s(0.7, x + 28, 22, 2, 5); }
			s(0.4, 124, 4, 46, 44); s(0.08, 127, 7, 40, 38); s(0.4, 146, 4, 2, 44); s(0.4, 124, 24, 46, 2); s(0.36, 180, 2, 34, 38); s(0.26, 183, 5, 28, 32); s(0.36, 218, 2, 34, 38); s(0.26, 221, 5, 28, 32);
			for (const [x, h] of [[8, 14], [16, 18], [24, 12]]) { s(0.5, x, 46, 1, h); s(0.55, x - 2, 46 + h, 5, 4); }
			s(0.56, 0, 78, 74, 4); s(0.34, 0, 82, 74, 34); s(0.12, 8, 92, 40, 20); for (let i = 0; i < 4; i++) s(0.7, 8 + i * 11, 85, 4, 3);
			s(0.56, 168, 78, 88, 4); s(0.34, 168, 82, 88, 34); s(0.24, 174, 88, 34, 24); s(0.24, 214, 88, 34, 24); s(0.6, 232, 70, 18, 8); s(0.6, 204, 58, 2, 20); s(0.6, 204, 58, 10, 2);
			for (let y = 116; y < BH; y += 1) for (let x = 0; x < BW; x++) if (((x >> 4) + (y >> 2)) % 2) s(0.2, x, y);
		},
		fx(s, t) { steam(s, 18, 72, t, 16); steam(s, 30, 70, t + 2, 12); },
		cast(r, t) {
			r('#9aa3c7', 6, 35, 12, 4); r('#c4cbe6', 6, 34, 12, 1);
			const p = (t * 0.55) % 1, up = p < 0.6, k = Math.min(1, p / 0.6);
			sanad(at(r, 40, 26 + bob(t)), { fit: 'apron', wear: ['chef'], r: 'out', eyes: up ? 'open' : 'happy', mouth: up ? 'o' : 'open' });
			const py = 46 + bob(t) - (p > 0.95 || p < 0.08 ? 2 : 0); r('#3a3d4c', 68, py, 6, 2); r('#22242f', 74, py - 1, 14, 4); r('#4b4f63', 74, py - 1, 14, 1);
			const fy = up ? py - 4 - Math.sin(k * Math.PI) * 26 : py - 3; for (const [i, c] of ['#ffd45e', '#e0523f', '#57a05c', '#ffd45e'].entries()) r(c, 76 + i * 3 + Math.sin(k * 6 + i) * 2 * (up ? 1 : 0), fy - (i % 2) * 3 * (up ? 1 : 0), 2, 2);
			wanas(at(r, 88, 26 + bob(t + 2)), { fit: 'apron', wear: ['chef'], eyes: blink(t, 1), l: Math.sin(t * 5) > 0 ? 'up' : 'out', mouth: 'open' }); marah(at(r, 14, 26), { eyes: 'wide', mouth: 'o', l: 'up', r: 'up' }); cat(at(r, 113, 47), t);
		}
	},
	/* الصبح: مغامرة. الدنيا بتمشي وهم ماشيين */
	adventure: {
		base: [18, 22, 27], ink: [186, 200, 205],
		bg(s) { for (let i = 0; i < 26; i++) for (let j = -i; j <= i; j++) if ((i + j) % 2) s(0.8 - i / 40, 204 + j, 8 + i + Math.abs(j) / 3); },
		fx(s, t) {
			for (let i = 0; i < 4; i++) cloud(s, ((i * 86 - t * 5) % 344 + 344) % 344 - 40, 12 + (i % 3) * 11, 15 + (i % 2) * 7, 0.42);
			for (let i = 0; i < 4; i++) { const x = ((i * 100 - t * 9) % 400 + 400) % 400 - 70, h = 34 + (i % 2) * 16; for (let y = 0; y < h; y++) { const w = y * 1.05; for (let k = -w; k < w; k += 1) if (k < 0 || (Math.floor(k) + y) % 2) s(k < 0 ? 0.3 : 0.17, Math.round(x + k), 112 - h + y); } } // أهرامات
			for (let y = 112; y < BH; y += 2) for (let x = 0; x < BW; x += 2) s(0.14 + 0.3 * +(rnd(Math.floor((x + t * 34) / 2) * 7 + y) > 0.8), x, y);
		},
		cast(r, t) {
			const st = t * 1.6, h = (k: number) => 28 - Math.abs(Math.round(Math.sin((st + k) * Math.PI * 2) * 1.2));
			sanad(at(r, 76, h(0)), { wear: ['pack', 'straw'], step: st, r: 'front', l: 'front', eyes: blink(t, 0) });
			r('#f2dfb8', 81, h(0) + 21, 17, 10); r('#b8cf9a', 83, h(0) + 23, 5, 4); r('#b8cf9a', 91, h(0) + 25, 5, 4); r('#e0523f', 88, h(0) + 23, 2, 3); r('#d9c295', 89, h(0) + 21, 1, 10);
			wanas(at(r, 45, h(0.3)), { wear: ['pack', 'straw'], step: st + 0.3, eyes: blink(t, 1), r: Math.sin(t * 1.1) > 0.4 ? 'up' : 'down' }); marah(at(r, 22, h(0.6)), { wear: ['pack'], step: st + 0.6, eyes: 'open', l: 'up' }); cat((c, x, y, w = 1, hh = 1) => r(c, 20 - x - w, 47 + y, w, hh), t, { walk: true });
			for (let i = 0; i < 3; i++) spark(r, '#ffd45e', 104 + i * 6, 24 + i * 6, Math.sin(t * 3 + i * 2));
		}
	},
	/* آخر النهار: ركوب موجة الأرقام على المسطرة */
	wave: {
		base: [8, 14, 38], ink: [150, 175, 240],
		bg(s) { cloud(s, 210, 14, 14, 0.4); cloud(s, 40, 20, 10, 0.3); },
		fx(s, t, r) {
			const C = ['#4f7dff', '#46c9c0', '#ff8f6b', '#c08bff', '#ffd45e', '#5b8cff'];
			/* الموجة خطوط بتلف: طالعة من اليمين، تعلى على الشمال، وتنكسر فوق */
			for (let l = 0; l < 13; l++) {
				const q = l / 12, a = l > 7 ? '66' : 'cc'; let lx = -9, ly = -9;
				for (let p = 0; p < 1; p += 0.006) {
					const u = p < 0.5 ? p * 2 : 1, v = p < 0.5 ? 0 : (p - 0.5) * 2, an = Math.PI * (0.5 + v * 1.25), R0 = 27 - q * 19;
					const x = Math.round(p < 0.5 ? 132 - u * 92 : 40 + Math.cos(an) * R0 * 1.35), y = Math.round(p < 0.5 ? 60 - q * 19 - (1 - u) * (1 - u) * 5 + Math.sin(u * 7 + t * 2) : 33 + Math.sin(an) * R0);
					if (Math.abs(x - lx) + Math.abs(y - ly) < 1) continue; lx = x; ly = y;
					const d = p * (15 + l) - t * 2.2, n = Math.floor(d); if (d - n > 0.72) continue;
					r(C[((n * 7 + l * 3) % 6 + 6) % 6] + a, x, y);
				}
			}
			for (let y = 0; y < 5; y++) for (let i = 0; i < 12; i++) if (rnd(y * 31 + i) > 0.3) r(C[Math.floor(rnd(y + i * 5) * 6)] + '88', ((i * 11.4 - t * (10 + y * 2)) % 136 + 136) % 136 - 6, 53 + y * 2, 6, 1);
			for (let i = 0; i < 14; i++) { const p = (t * 0.7 + rnd(i)) % 1; s(0.9 * (1 - p), Math.round(60 + i * 5 + p * 30), Math.round(22 + rnd(i + 5) * 14 + p * 22), 2, 2); }
		},
		cast(r, t) {
			const go = (x: number, k: number, f: (q: R) => void, c: string, dk: string) => { const y = Math.round(Math.sin(t * 1.5 + k) * 2.4); r(c, x - 3, 47 + y, 32, 3); r(dk, x - 3, 50 + y, 32, 1); for (let i = 0; i < 9; i++) r('#6b4210', x - 1 + i * 3, 47 + y, 1, i % 2 ? 1 : 2); f(at(r, x, 15 + y)); };
			go(28, 0, (q) => sanad(q, { l: 'out', r: 'out', eyes: 'happy', mouth: 'open' }), '#ffd45e', '#c98a1f'); go(72, 1.3, (q) => wanas(q, { l: 'out', r: 'out', eyes: 'happy', mouth: 'open' }), '#ffd45e', '#c98a1f');
			const m = Math.round(Math.sin(t * 1.5 + 2.4) * 2.4); marah(at(r, 101, 20 + m), { l: 'out', r: 'up', eyes: 'open' }); r('#7fd6ff', 101, 52 + m, 26, 2);
		}
	},
	/* بعد الامتحان: كرة ديسكو وسماعات */
	disco: {
		base: [16, 14, 20], ink: [178, 172, 190],
		bg(s) { shelf(s, 4, 12, 52, 5, 3); s(0.3, 66, 8, 22, 16); s(0.12, 68, 10, 18, 12); shelf(s, 206, 30, 46, 4, 31); s(0.3, 160, 12, 30, 22); s(0.1, 162, 14, 26, 18); floor(s, 114, 0.26); },
		fx(s, t, r) {
			for (let k = 0; k < 7; k++) { const a = t * 0.7 + (k * Math.PI) / 3.5; for (let d = 18; d < 120; d += 4) s(0.42 * (1 - d / 130), Math.round(124 + Math.cos(a) * d * 1.3), Math.round(24 + Math.abs(Math.sin(a)) * d), 2, 1); }
			r('#8d8a99', 61, 0, 1, 5); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y < 52) { const v = (Math.floor((x + t * 5) / 2) + Math.floor((y + 7) / 2)) % 2; r(v ? '#e9e6f7' : ['#7f78a6', '#ff8fa8', '#7fd6ff', '#ffd45e'][Math.floor(rnd(Math.floor(t * 4) + x * 3 + y * 7) * 4)], 61 + x, 12 + y); }
		},
		cast(r, t) {
			const b = Math.abs(Math.round(Math.sin(t * 6) * 2)), a = Math.sin(t * 3) > 0;
			sanad(at(r, 30 + (a ? 1 : 0), 27 - b), { wear: ['phones'], eyes: 'shut', mouth: 'smile', l: a ? 'up' : 'down', r: a ? 'down' : 'up' }); wanas(at(r, 74 - (a ? 1 : 0), 27 - (2 - b)), { wear: ['phones'], eyes: 'shut', l: a ? 'down' : 'up', r: a ? 'up' : 'down' });
			marah(at(r, 53, 28 - b), { wear: ['cat'], eyes: a ? 'happy' : 'open', l: 'up', r: 'up' }); notes(r, t, 22, 28); notes(r, t + 1, 102, 30);
			for (let i = 0; i < 16; i++) { const p = (t * 0.25 + rnd(i)) % 1; r(['#ffd45e', '#ff8fa8', '#7fd6ff', '#8fe0a0'][i % 4], rnd(i + 9) * W + Math.sin(p * 9 + i) * 3, p * 62, 1, 2); }
		}
	},
	/* صباح الامتحان: بدلة وكرافتة قدام باب الكلية */
	suit: {
		base: [20, 20, 24], ink: [190, 184, 175],
		bg(s) { for (let y = 0; y < 22; y++) s(0.24, 128 - y * 4, 8 + y, y * 8, 1); s(0.4, 36, 30, 184, 4); for (let i = 0; i < 8; i++) { s(0.3, 42 + i * 24, 34, 9, 74); s(0.42, 42 + i * 24, 34, 2, 74); s(0.4, 40 + i * 24, 34, 13, 3); } s(0.3, 26, 108, 204, 4); s(0.24, 16, 112, 224, 4); floor(s, 116, 0.24); },
		fx(s, t) { for (let i = 0; i < 9; i++) { const a = -t * 0.12 + i * 0.7; for (let d = 26; d < 52; d += 3) s(0.3, Math.round(128 + Math.cos(a) * d * 1.6), Math.round(20 - Math.abs(Math.sin(a)) * d * 0.5)); } },
		cast(r, t) {
			const p = (t * 0.8) % 2, j = p < 0.5 ? Math.round(Math.sin(p * 2 * Math.PI) * 6) : 0;
			sanad(at(r, 34, 28 - Math.max(0, j)), { fit: 'suit', eyes: j > 0 ? 'joy' : blink(t, 0), mouth: j > 0 ? 'open' : 'smile', l: j > 0 ? 'up' : 'down', r: 'up' });
			wanas(at(r, 66, 28 + bob(t)), { fit: 'suit', eyes: Math.sin(t) > 0.3 ? 'happy' : blink(t, 1), l: 'front', r: 'front' }); if (Math.sin(t * 8) > 0) { r('#ffd45e', 78, 45); r('#ffd45e', 74, 46); r('#ffd45e', 82, 46); }
			const f = Math.round(Math.sin(t * 7)); marah(at(r, 92, 28), { fit: 'suit', r: 'up', eyes: 'open' }); r('#c9b28a', 115, 24, 1, 20); r('#57a05c', 116, 24 + (f > 0 ? 1 : 0), 9, 6); r('#fff', 118, 25 + (f > 0 ? 1 : 0), 1, 3); r('#fff', 119, 27 + (f > 0 ? 1 : 0)); r('#fff', 120, 26 + (f > 0 ? 1 : 0)); r('#fff', 121, 25 + (f > 0 ? 1 : 0)); cat(at(r, 14, 47), t);
		}
	},
	/* الجمعة: ماتش على الأسفلت */
	ball: {
		base: [17, 17, 18], ink: GREY,
		bg(s) { cloud(s, 60, 16, 22, 0.34); cloud(s, 188, 28, 28, 0.36); cloud(s, 122, 6, 14, 0.24); for (let y = 106; y < BH; y += 2) for (let x = 0; x < BW; x += 2) s(0.36, x, y); s(0.5, 6, 66, 2, 40); s(0.5, 6, 66, 30, 2); s(0.5, 34, 66, 2, 40); for (let y = 70; y < 106; y += 4) for (let x = 10; x < 34; x += 4) s(0.2, x, y); },
		cast(r, t) {
			const p = (t * 0.42) % 1, back = p > 0.5, k = back ? (p - 0.5) * 2 : p * 2, x0 = 50, x1 = 88, bx = back ? x1 - (x1 - x0) * k : x0 + (x1 - x0) * k, by = 52 - Math.sin(k * Math.PI) * 24;
			sanad(at(r, 24, 24), { step: p < 0.12 || p > 0.88 ? 0.25 : undefined, eyes: blink(t, 0), l: 'out', r: p < 0.12 ? 'up' : 'down' }); wanas(at(r, 84, 24), { eyes: back && k < 0.3 ? 'happy' : blink(t, 1), l: 'down', r: back && k < 0.3 ? 'up' : 'down', mouth: 'open' });
			marah(at(r, -1, 24), { l: 'up', r: 'up', eyes: 'wide', mouth: 'open' });
			const s = Math.floor(t * 8) % 4; r('#f4f1ea', bx - 1, by - 2, 4, 6); r('#f4f1ea', bx - 2, by - 1, 6, 4); r('#1b1a1d', bx + [0, 1, 1, 0][s], by + [0, 0, 1, 1][s], 2, 2); r('rgba(0,0,0,.5)', bx - 1, 57, 5);
			cat(at(r, 111 - Math.round(Math.sin(t * 0.5) * 1.5), 43), t, { walk: true });
		}
	},
	/* النهار: تركيز وسماعات قدام المكتبة */
	focus: {
		base: [14, 16, 20], ink: [165, 176, 192],
		bg(s) { shelf(s, 6, 6, 76, 6, 11); shelf(s, 90, 6, 76, 6, 47); s(0.3, 176, 10, 70, 46); s(0.12, 178, 12, 66, 42); floor(s, 116, 0.24); },
		fx(s, t) { for (let i = 0; i < 7; i++) s(0.62, 183 + i * 8, 50 - Math.round(6 + 26 * Math.abs(Math.sin(t * (0.6 + i * 0.13) + i))), 5, Math.round(6 + 26 * Math.abs(Math.sin(t * (0.6 + i * 0.13) + i)))); },
		cast(r, t) {
			sanad(at(r, 30, 22 + bob(t)), { wear: ['phones'], eyes: 'shut', sit: true, l: 'front', r: 'front' }); wanas(at(r, 66, 21 + bob(t + 1)), { sit: true, wear: ['phones'], eyes: 'shut', l: 'front', r: 'front' });
			r('#8a5b3c', 20, 47, 84, 3); r('#6b4229', 20, 50, 84, 1); r('#6b4229', 24, 51, 3, 8); r('#6b4229', 97, 51, 3, 8);
			r('#f7f3ea', 36, 44, 14, 3); r('#c9c2b2', 43, 44, 1, 3); const w = Math.floor(t * 6) % 8; r('#ffd45e', 40 + (w < 4 ? w : 8 - w), 40, 1, 4); r('#e0523f', 74, 43, 11, 4); r('#f7f3ea', 74, 44, 11, 2); r('#3f6fd0', 73, 40, 12, 3); r('#ffe9a0', 58, 36, 6, 3); r('#b9bccb', 60, 39, 1, 8); r('rgba(255,233,160,.14)', 54, 39, 14, 8);
			marah(at(r, 102, 27), { eyes: blink(t, 2), mouth: 'smile' }); r('#57a05c', 108, 53, 14, 3); cat(at(r, 4, 46), t, { eyes: 'shut' }); notes(r, t, 24, 22);
		}
	},
	/* غبت يومين؟ */
	hoodie: {
		base: [22, 18, 21], ink: [182, 166, 176],
		bg(s) { s(0.3, 90, 8, 76, 58); s(0.1, 93, 11, 70, 52); s(0.3, 127, 8, 2, 58); s(0.3, 90, 36, 76, 2); shelf(s, 8, 24, 48, 4, 71); floor(s, 116, 0.24); s(0.34, 200, 60, 40, 4); s(0.24, 204, 64, 3, 52); s(0.24, 233, 64, 3, 52); },
		fx(s, t) { for (let i = 0; i < 26; i++) { const p = (t * 0.9 + rnd(i)) % 1; s(0.45, 94 + Math.floor(rnd(i + 30) * 68), 12 + Math.floor(p * 46), 1, 4); } },
		cast(r, t) {
			const l = Math.sin(t * 0.9) > -0.3; sanad(at(r, 38, 28), { fit: 'hoodie', eyes: l ? 'side' : 'shut', mouth: 'smirk', l: 'front', r: 'front' }); wanas(at(r, 65, 28), { fit: 'hoodie', eyes: l ? 'side' : 'open', mouth: 'flat', l: 'front', r: Math.sin(t * 6) > 0.5 ? 'front' : 'down' });
			marah(at(r, 92, 28), { eyes: 'happy', l: 'up', r: 'up', mouth: 'open' }); cat(at(r, 18, 47), t);
		}
	},
	/* الاشتراك: محفظة وفلوس بتلمع */
	wallet: {
		base: [20, 20, 21], ink: GREY,
		bg(s) { floor(s, 116, 0.2); for (let i = 0; i < 60; i++) s(0.1 + rnd(i) * 0.16, Math.floor(rnd(i + 5) * BW), Math.floor(rnd(i + 77) * 110)); },
		cast(r, t) {
			const y = bob(t, 1, 2);
			sanad(at(r, 28, 26), { r: 'out', eyes: blink(t, 0), mouth: 'smile' }); r('#8fcf8a', 59, 36 + y, 9, 5); r('#4f8f52', 59, 36 + y, 9, 1); r('#4f8f52', 62, 38 + y, 3, 2); r('#7a4a34', 57, 39 + y, 13, 9); r('#5d3626', 57, 46 + y, 13, 2); r('#96604a', 57, 39 + y, 13, 1); r('#ffd45e', 67, 42 + y, 2, 2);
			for (const [i, [a, b]] of [[75, 32], [78, 40], [55, 32]].entries()) spark(r, '#ffd45e', a, b, Math.sin(t * 3 + i * 2)); wanas(at(r, 82, 26 + bob(t + 1)), { eyes: 'happy', mouth: 'open', l: 'front', r: 'front' }); marah(at(r, 2, 26), { eyes: 'wide', mouth: 'o' });
		}
	},
	/* أول مرة تدخل: نازلين عليك بالباراشوت */
	sky: {
		base: [30, 48, 84], ink: [205, 222, 245],
		bg(s) { for (let i = 0; i < 40; i++) s(0.12, Math.floor(rnd(i) * BW), Math.floor(rnd(i + 60) * BH), 2, 1); },
		fx(s, t) { for (let i = 0; i < 7; i++) cloud(s, Math.floor(rnd(i + 3) * BW), Math.round(((rnd(i) * 160 - t * (9 + i)) % 160 + 160) % 160 - 16), 16 + (i % 3) * 8, 0.6); },
		cast(r, t) {
			const go = (f: typeof sanad, x: number, k: number, y0: number, o: Look) => { const x1 = Math.round(x + Math.sin(t * 1.1 + k) * 2), y = Math.round(y0 + Math.sin(t * 1.7 + k) * 1.6); chute(r, x1 + 13, y - 18); f(at(r, x1, y), { l: 'up', r: 'up', mouth: 'open', step: t * 0.7 + k, ...o }); };
			go(marah, 100, 2.2, 30, { eyes: 'wide' }); go(wanas, 56, 1, 26, { eyes: 'happy' }); go(sanad, 12, 0, 24, { eyes: blink(t, 0) });
		}
	},
	/* المغرب: قعدة هادية تحت الشجرة باللابتوب */
	blossom: {
		base: [44, 34, 88], ink: [150, 128, 205],
		bg(s) { for (let i = 0; i < 26; i++) s(0.4, Math.floor(rnd(i) * BW), Math.floor(rnd(i + 60) * 70)); for (const [x, w, h] of [[176, 26, 26], [204, 18, 40], [224, 32, 30]]) { s(0.02, x, 104 - h, w, h + 6); for (let a = x + 4; a < x + w - 3; a += 6) for (let b = 108 - h; b < 100; b += 7) if (rnd(a + b * 3) > 0.5) s(0.9, a, b, 2, 2); } for (let j = 0; j < 22; j++) s(0.22 + j / 90, 0, 106 + j, BW); },
		fx(_s, t, r) {
			for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (i * i + j * j < 38 && (i + 3) ** 2 + (j + 1) ** 2 > 30) r('#fbe3b0', 112 + i, 10 + j);
			for (let i = 0; i < 40; i++) r(i % 5 ? '#6b3f4e' : '#8c5562', 4 + Math.sin(i / 13) * 5 - (i > 30 ? (i - 30) * 0.5 : 0), 14 + i * 1.1, 8 + (i > 30 ? i - 30 : 0), 2); for (let i = 0; i < 18; i++) r('#6b3f4e', 12 + i, 20 - i * 0.6, 2, 3);
			const P = ['#f08ab8', '#f7a8cb', '#e2709f', '#ffc4dc'], sw = Math.round(Math.sin(t * 0.8)); for (let i = 0; i < 34; i++) { const x = rnd(i) * 46 - 6, y = rnd(i + 40) * 17 - 3, w = 6 + Math.floor(rnd(i + 80) * 6); r(P[i % 4], x + sw, y, w, w - 2); r(P[i % 4], x - 1 + sw, y + 1, w + 2, w - 4); }
			for (const [x, y] of [[8, 5], [30, 9], [20, 15]]) { r('#fff0f6', x + sw, y + 1, 5, 3); r('#fff0f6', x + 1 + sw, y, 3, 5); r('#f08ab8', x + 2 + sw, y + 2); }
		},
		cast(r, t) {
			sanad(at(r, 34, 28 + bob(t)), { fit: 'jacket', eyes: blink(t, 0), l: 'front', r: 'front', wear: [] }); wanas(at(r, 74, 28 + bob(t + 1)), { fit: 'jacket', eyes: blink(t, 1), l: 'front', r: 'front' }); laptop(r, 38, 48, '#4b2f66', '#ffb27a'); laptop(r, 78, 48, '#4b2f66', '#ffb27a');
			marah(at(r, 101, 28), { eyes: 'happy', fit: 'jacket', mouth: 'smile' }); cat(at(r, 17, 47), t, { eyes: 'shut' });
			for (let i = 0; i < 12; i++) { const p = (t * 0.13 + rnd(i)) % 1; r(i % 2 ? '#ffb3d1' : '#f08ab8', rnd(i + 9) * 120 + Math.sin(p * 9 + i) * 5 + p * 10, p * 62, 2, 1); }
		}
	},
	/* ليلة الامتحان: طاقية الساحر */
	wizard: {
		base: [20, 16, 40], ink: [168, 150, 230],
		bg(s) { shelf(s, 4, 14, 60, 5, 17); shelf(s, 196, 14, 56, 5, 83); s(0.3, 104, 6, 48, 46); s(0.04, 107, 9, 42, 40); s(0.3, 127, 6, 2, 46); for (let i = 0; i < 9; i++) s(0.8, 109 + Math.floor(rnd(i) * 38), 11 + Math.floor(rnd(i + 5) * 34)); floor(s, 116, 0.3); },
		fx(_s, t, r) { for (let i = 0; i < 26; i++) { const a = t * (0.5 + (i % 3) * 0.2) + i, d = 8 + (i % 7) * 3; r(['#ffd45e', '#c08bff', '#7fd6ff'][i % 3], 64 + Math.cos(a) * d * 1.5, 42 + Math.sin(a) * d * 0.5 - (i % 4) * 4, 1, 1); } },
		cast(r, t) {
			r('#2b2833', 55, 48, 18, 10); r('#403b4c', 53, 47, 22, 2); r('#5bd08a', 55, 46, 18, 1); for (let i = 0; i < 4; i++) { const p = (t * 0.8 + i / 4) % 1; r('#8ff0b2', 57 + i * 4, 45 - p * 12, 2, 2); }
			const z = Math.sin(t * 1.4) > 0; sanad(at(r, 22, 26 + bob(t)), { wear: ['wizard'], r: 'up', eyes: z ? 'wink' : 'open' }); wand(r, 46, 36 + bob(t), t);
			wanas(at(r, 80, 26 + bob(t + 1)), { wear: ['wizard'], l: 'up', eyes: z ? 'happy' : blink(t, 1), mouth: 'open' }); wand((c, x, y, w = 1, h = 1) => r(c, 82 - (x - 82) - w, y, w, h), 82, 37 + bob(t + 1), t + 2);
			marah(at(r, 102, 28), { eyes: 'wide', mouth: 'o' }); cat(at(r, 6, 47), t);
		}
	},
	/* بعد 12 بالليل: نمت على الكتاب */
	nap: {
		base: [17, 15, 20], ink: [176, 166, 170],
		bg(s) { shelf(s, 6, 8, 70, 5, 29); s(0.3, 176, 10, 60, 50); s(0.03, 179, 13, 54, 44); s(0.3, 205, 10, 2, 50); moon(s, 192, 26, 7); floor(s, 116, 0.24); for (let y = 0; y < 60; y++) for (let x = -y / 2; x < y / 2; x += 2) s(0.13, Math.round(128 + x), 44 + y); s(0.6, 118, 36, 20, 8); s(0.3, 127, 0, 2, 36); },
		cast(r, t) {
			const b = bob(t, 0.5); sanad(at(r, 24, 24 + b), { wear: ['book'], eyes: 'shut', mouth: 'none', sit: true, l: 'front', r: 'front' }); wanas(at(r, 58, 24 - b), { wear: ['book'], eyes: 'shut', mouth: 'none', sit: true, l: 'front', r: 'front' }); marah(at(r, 88, 24 + b), { wear: ['cat'], eyes: 'shut', mouth: 'o', sit: true });
			r('#8a5b3c', 16, 47, 100, 3); r('#6b4229', 16, 50, 100, 1); r('#6b4229', 20, 51, 3, 8); r('#6b4229', 109, 51, 3, 8); r('#f7f3ea', 30, 45, 13, 2); r('#f7f3ea', 65, 45, 13, 2);
			for (let i = 0; i < 3; i++) { const p = (t * 0.3 + i / 3) % 1, X = 50 + p * 6, y = 22 - p * 16, c = `rgba(190,196,240,${1 - p})`, n = 3 + i; r(c, X, y, n); r(c, X, y + n - 1, n); for (let k = 1; k < n - 1; k++) r(c, X + n - 1 - k, y + k); }
		}
	},
	/* الصبح بدري: قهوة ولابتوب */
	coffee: {
		base: [34, 26, 22], ink: [214, 186, 156],
		bg(s) { s(0.34, 88, 8, 80, 56); s(0.16, 91, 11, 74, 50); for (let j = 0; j < 14; j++) for (let i = -j; i < j; i++) if ((i + j) % 2) s(0.7, 128 + i, 47 + j); s(0.34, 127, 8, 2, 56); s(0.3, 10, 30, 56, 3); for (let i = 0; i < 5; i++) s(0.44, 14 + i * 10, 20, 6, 10); s(0.3, 190, 30, 56, 3); s(0.44, 196, 16, 10, 14); s(0.5, 214, 22, 14, 8); s(0.36, 234, 14, 6, 16); floor(s, 116, 0.24); },
		cast(r, t) {
			sanad(at(r, 26, 22 + bob(t)), { eyes: 'happy', sit: true, l: 'front', r: 'front' }); wanas(at(r, 74, 21 + bob(t + 1)), { eyes: 'happy', sit: true, l: 'front', r: 'front' }); r('#8a5b3c', 12, 48, 104, 3); r('#6b4229', 12, 51, 104, 1); r('#6b4229', 16, 52, 3, 7); r('#6b4229', 109, 52, 3, 7);
			laptop(r, 30, 36); laptop(r, 78, 36); mug(r, 17, 40, t); mug(r, 101, 40, t + 1.3); marah(at(r, 50, 27), { eyes: blink(t, 2), mouth: 'smile' }); r('#8a5b3c', 52, 48, 24, 3); r('#6b4229', 52, 51, 24, 1);
		}
	},
	/* مراجعة الغلطات: محققين بعدسة */
	clue: {
		base: [22, 21, 24], ink: [182, 178, 172],
		bg(s) { s(0.3, 70, 6, 116, 60); s(0.12, 73, 9, 110, 54); const P = [[82, 16], [112, 34], [140, 14], [160, 40], [90, 44]]; for (const [x, y] of P) { s(0.6, x, y, 16, 12); s(0.3, x + 3, y + 4, 10); s(0.3, x + 3, y + 7, 7); } for (let i = 0; i < 4; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; for (let k = 0; k < 30; k++) s(0.44, Math.round(a + 8 + ((c - a) * k) / 30), Math.round(b + ((d - b) * k) / 30)); } floor(s, 116, 0.24); s(0.24, 214, 30, 30, 84); s(0.12, 217, 33, 24, 78); s(0.7, 220, 74, 3, 3); },
		cast(r, t) {
			const x = Math.round(Math.sin(t * 0.9) * 4); sanad(at(r, 30 + x, 27), { wear: ['deer'], eyes: 'wink', r: 'out', mouth: 'smirk', step: t * 0.8 }); lens(r, 55 + x, 41); wanas(at(r, 76 + x, 27), { wear: ['deer'], eyes: 'wink', r: 'out', step: t * 0.8 + 0.4 }); lens(r, 100 + x, 42);
			for (let i = 0; i < 5; i++) r(i / 5 < (t * 0.3) % 1.4 ? '#f0a582' : 'rgba(0,0,0,0)', 8 + i * 5, 60 + (i % 2) * 2, 2, 1); cat(at(r, 8, 47), t);
		}
	},
	/* مادة جديدة بدأت: 3، 2، 1، انطلاق */
	rocket: {
		base: [12, 16, 34], ink: [170, 184, 220],
		bg(s) { for (let i = 0; i < 70; i++) s(0.2 + rnd(i) * 0.6, Math.floor(rnd(i + 50) * BW), Math.floor(rnd(i + 99) * 104)); floor(s, 116, 0.34); s(0.3, 172, 108, 48, 8); },
		fx(s, t) { const p = (t * 0.24) % 1; if (p > 0.35) for (let i = 0; i < 40; i++) { const k = (p - 0.35) * 1.5, d = rnd(i) * 80 * Math.min(1, k * 3); s(0.6 * (1 - k), Math.round(196 + (i % 2 ? d : -d)), 114 - Math.floor(rnd(i + 3) * 10), 3, 2); } },
		cast(r, t) {
			const p = (t * 0.24) % 1, go = p > 0.35, y = go ? -(((p - 0.35) * 1.55) ** 2) * 78 : Math.round(Math.sin(t * 40) * (p > 0.2 ? 0.6 : 0)), q = at(r, 88, 16 + y);
			for (let i = 0; i < 9; i++) q('#3a5a97', 10 - i * 0.8, i - 2, 2 + i * 1.6); q('#f1f3f8', 3, 7, 16, 22); q('#c9cfdd', 3, 7, 4, 22); q('#22407a', 7, 11, 8, 8); q('#8fc4f0', 8, 12, 6, 6); q('#d7eeff', 9, 13, 2, 2); q('#3a5a97', -1, 20, 4, 12); q('#3a5a97', 19, 20, 4, 12); q('#2a2a33', 6, 29, 10, 3); if (p > 0.18) for (let i = 0; i < 9; i++) q(i < 4 ? '#ffe06b' : '#ff9a2f', 7 + i * 0.4 + Math.sin(t * 30 + i) * 0.7, 32 + i, 8 - i * 0.8, 1);
			for (const [f, x, o] of [[sanad, 32, 0], [wanas, 58, 1]] as const) { f(at(r, x, 26 - (go ? Math.abs(Math.round(Math.sin(t * 9 + o) * 3)) : 0)), { l: 'up', r: 'front', eyes: go ? 'happy' : blink(t, o), mouth: go ? 'open' : 'smile' }); }
			r('#2a2a33', 47, 50, 9, 5); r('#4a4a58', 47, 50, 9, 1); r('#e0523f', 50, go ? 49 : 48, 3, 2); marah(at(r, 6, 26), { l: 'up', r: 'up', eyes: go ? 'wide' : 'open' });
		}
	},
	/* المادة لسه بتتجهز: شغالين عليها */
	laptop: {
		base: [15, 17, 20], ink: [160, 182, 176],
		bg(s) { for (let y = 8; y < 100; y += 7) { let x = 10 + Math.floor(rnd(y) * 4) * 8; for (let k = 0; k < 5; k++) { const w = 8 + Math.floor(rnd(y * 3 + k) * 26); s(0.12 + rnd(y + k * 9) * 0.2, x, y, w, 3); x += w + 5; } } floor(s, 116, 0.24); },
		fx(s, t) { const n = Math.floor(t * 7) % 60; for (let i = 0; i < n; i++) s(0.7, 60 + (i % 30) * 4, 20 + Math.floor(i / 30) * 7, 3, 3); if (Math.floor(t * 3) % 2) s(1, 60 + (n % 30) * 4, 20 + Math.floor(n / 30) * 7, 3, 3); },
		cast(r, t) {
			const a = Math.floor(t * 9) % 2; sanad(at(r, 28, 22), { sit: true, eyes: blink(t, 0), mouth: 'flat', l: 'front', r: 'front' }); wanas(at(r, 72, 21), { sit: true, eyes: blink(t, 1), l: 'front', r: 'front' }); r('#8a5b3c', 14, 48, 100, 3); r('#6b4229', 14, 51, 100, 1); r('#6b4229', 18, 52, 3, 7); r('#6b4229', 107, 52, 3, 7); laptop(r, 31, 36); laptop(r, 75, 36); r('#ca794f', 27, 45 - a, 4, 3); r('#ca794f', 52, 44 + a, 4, 3); r('#f4b797', 71, 44 + a, 4, 3); r('#f4b797', 96, 45 - a, 4, 3);
			mug(r, 104, 40, t); cat(at(r, 0, 46), t, { eyes: 'shut' });
		}
	}
};
export const SCENE_IDS = Object.keys(SCENES) as SceneId[];

/** لوحة العرض: k بكسل حقيقي لكل بكسل عيلة (لازم زوجي) */
export class Stage {
	private bg = document.createElement('canvas'); private fx = document.createElement('canvas'); private fg = document.createElement('canvas');
	private mask: HTMLCanvasElement; private id: SceneId | '' = '';
	constructor(private el: HTMLCanvasElement, private k = 6) {
		el.width = W * k; el.height = H * k;
		for (const c of [this.bg, this.fx]) { c.width = BW; c.height = BH; }
		this.fg.width = W; this.fg.height = H;
		/* شبكة النقط: كل خانة فيها نقطة مدوّرة وحواليها ضلمة */
		const n = k / 2; this.mask = document.createElement('canvas'); this.mask.width = n; this.mask.height = n;
		const m = this.mask.getContext('2d')!; m.fillStyle = '#000'; m.fillRect(0, 0, n - 1, n - 1);
	}
	draw(id: SceneId, t: number) {
		const sc = SCENES[id], g = this.el.getContext('2d')!, col = (k: number) => mix(sc.base, sc.ink, Math.max(0, Math.min(1, k * 1.45)));
		const s = (c: CanvasRenderingContext2D): S => (k, x, y, w = 1, h = 1) => { c.fillStyle = col(k); c.fillRect(x, y, w, h); };
		if (this.id !== id) { this.id = id; const b = this.bg.getContext('2d')!; b.fillStyle = col(0); b.fillRect(0, 0, BW, BH); sc.bg(s(b)); }
		const f = this.fg.getContext('2d')!, x = this.fx.getContext('2d')!; f.clearRect(0, 0, W, H); x.drawImage(this.bg, 0, 0);
		const r = pen(f); sc.fx?.(s(x), t, r); sc.cast(r, t);
		g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
		g.clearRect(0, 0, this.el.width, this.el.height); g.drawImage(this.fx, 0, 0, this.el.width, this.el.height);
		g.globalCompositeOperation = 'destination-in'; g.fillStyle = g.createPattern(this.mask, 'repeat')!; g.fillRect(0, 0, this.el.width, this.el.height);
		g.globalCompositeOperation = 'destination-over'; g.fillStyle = mix(sc.base, [0, 0, 0], 0.35); g.fillRect(0, 0, this.el.width, this.el.height);
		g.globalCompositeOperation = 'source-over'; g.drawImage(this.fg, 0, 0, this.el.width, this.el.height);
	}
}
