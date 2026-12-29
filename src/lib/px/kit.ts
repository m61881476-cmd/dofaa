/* عدّة المشاهد: المقاسات والأقلام والحاجات الصغيرة اللي بتتكرر في كل مشهد */
import type { R } from './family.ts';
/** مقاس الشاشة ببكسل الشخصيات. الخلفية بالضعف (نقطها أدق) */
export const W = 128, H = 64;
export const BW = W * 2, BH = H * 2, FLOOR = 58;
export const rnd = (n: number) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
export const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
/** قلم الخلفية: درجة من 0 (ضلمة) لـ 1 (منوّر) */
export type S = (k: number, x: number, y: number, w?: number, h?: number) => void;
export type OLD = 'tea' | 'read' | 'sleep' | 'kitchen' | 'adventure' | 'wave' | 'disco' | 'suit' | 'ball' | 'focus' | 'hoodie' | 'wallet' | 'sky' | 'blossom' | 'wizard' | 'nap' | 'coffee' | 'clue' | 'rocket' | 'laptop' | 'snow';
export type SceneId = OLD
	| 'tree' | 'onsen' | 'music' | 'walk' | 'home' | 'cook' | 'gym' | 'ramen' | 'icecream' | 'cat' | 'pillow' | 'flag';
/** cam: لقطة قريبة (زووم ×2) حوالين النقطة دي، وnull = اللقطة الواسعة. shade: سواد الانتقال بين اللقطات 0..1.
    light: نور دافي [x, y, نص القطر، لون] بكسل الشخصيات */
export type Shot = { x: number; y: number } | null;
export type Scene = { base: number[]; ink: number[]; bg: (s: S) => void; fx?: (s: S, t: number, r: R) => void; cast: (r: R, t: number) => void; cam?: (t: number) => Shot; shade?: (t: number) => number; light?: [number, number, number, string] };
/** ضلمة قصيرة حوالين كل قطع في اللقطات (cuts بالثواني جوه اللفة اللي طولها len) */
export const dips = (t: number, len: number, cuts: number[], d = 0.28) => { const T = t % len; let k = 0; for (const c of [0, ...cuts, len]) k = Math.max(k, 1 - Math.abs(T - c) / d); return Math.max(0, k); };
export const bob = (t: number, k = 1, a = 1) => Math.round(Math.sin(t * 2.4 * k) * a * 0.6);
export const shelf = (s: S, x: number, y: number, w: number, rows: number, seed: number) => {
	for (let i = 0; i <= rows; i++) s(0.3, x, y + i * 18, w, 2);
	s(0.3, x, y, 2, rows * 18 + 2); s(0.3, x + w - 2, y, 2, rows * 18 + 2);
	for (let i = 0; i < rows; i++) for (let b = x + 4, k = 0; b < x + w - 6; k++) { const n = rnd(seed + i * 13 + k), bw = 2 + Math.floor(n * 3), bh = 8 + Math.floor(n * 7); if (n > 0.14) s(0.18 + rnd(k + i * 7 + seed) * 0.36, b, y + (i + 1) * 18 - bh, bw, bh); b += bw + 1; }
};
export const floor = (s: S, y = FLOOR * 2, k = 0.16) => { for (let j = y, q = 0; j < BH; j += 2, q++) for (let i = q % 2; i < BW; i += 2) s(k * (0.5 + q / 10), i, j); };
export const cloud = (s: S, x: number, y: number, n: number, k = 0.3) => { for (let j = 0; j < 9; j++) { const w = n * (1 - Math.abs(j - 5) / 7); for (let i = -w; i < w; i++) if ((i + j * 3 + 90) % 2 < 1.4 && rnd(i * 3 + j * 17 + n) > 0.18) s(k * (1 - Math.abs(i) / w / 1.6), Math.round(x + i), y + j); } };
export const moon = (s: S, x: number, y: number, R0: number) => { for (let j = -R0; j <= R0; j++) for (let i = -R0; i <= R0; i++) if (i * i + j * j < R0 * R0 && (i + R0 * 0.55) ** 2 + (j + 2) ** 2 > (R0 * 0.86) ** 2) s(0.85, x - i, y + j); };
export const steam = (s: S, x: number, y: number, t: number, n = 14) => { for (let j = 0; j < n; j++) { const a = 1 - j / n; s(0.75 * a, Math.round(x + Math.sin(j * 0.55 - t * 3.2) * (1 + j * 0.16)), y - j); } };
export const glass = (r: R, x: number, y: number) => { r('#dfeef5', x, y, 6, 1); r('#b5471f', x + 1, y + 1, 4, 5); r('#e0764f', x + 1, y + 1, 1, 5); r('#dfeef5', x, y + 1, 1, 6); r('#dfeef5', x + 5, y + 1, 1, 6); r('#dfeef5', x, y + 6, 6, 1); r('#57a05c', x + 3, y - 1, 2, 2); };
export const notes = (r: R, t: number, x: number, y: number) => { for (let i = 0; i < 3; i++) { const p = (t * 0.45 + i / 3) % 1, X = x + Math.sin(p * 6 + i * 2) * 4 + i * 3, c = ['#ffd45e', '#ff8fa8', '#7fd6ff'][i]; if (p < 0.85) { r(c, X, y - p * 18, 2, 2); r(c, X + 2, y - p * 18 - 4, 1, 5); r(c, X + 3, y - p * 18 - 4, 1); } } };
export const spark = (r: R, c: string, x: number, y: number, k: number) => { if (k > 0.55) { r(c, x, y - 2, 1, 5); r(c, x - 2, y, 5); } else if (k > 0.2) r(c, x, y); };
export const heart = (r: R, c: string, x: number, y: number) => { r(c, x, y + 1, 7, 2); r(c, x + 1, y, 2); r(c, x + 4, y, 2); r(c, x + 1, y + 3, 5); r(c, x + 2, y + 4, 3); r(c, x + 3, y + 5); };
export const NIGHT = [15, 16, 22], GREY = [168, 170, 180], NAVY = [14, 19, 42], BLUE = [120, 150, 235];
