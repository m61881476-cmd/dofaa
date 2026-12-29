/* مشاهد سَنَد ووَنَس الجديدة: تحت الشجرة، الينابيع السخنة، الأغاني، المشوار، لبس البيت، المطبخ، التمرين،
   الرامن، الآيس كريم، القطة، الغفوة، وعلم المراجعة النهائية. كل حاجة دالة في الوقت t، ومن غير صور. */
import { at, blink, hand, limb, line, mug, nod, sanad, wanas, type R } from './family.ts';
import { BW, BH, rnd, bob, shelf, floor, cloud, moon, steam, notes, spark, heart, dips, type Scene, type SceneId, type OLD } from './kit.ts';

const clamp = (x: number) => Math.max(0, Math.min(1, x));
/** من 0 لـ 1 بين وقتين */
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (k: number) => k * k * (3 - 2 * k);
const SK = '#ca794f', WK = '#f4b797';
/** سلك نازل بين نقطتين (سماعة مشتركة أو مكرونة) */
function wire(r: R, x1: number, y1: number, x2: number, y2: number, sag: number, c: string, wave = 0, t = 0) { const n = Math.max(8, Math.abs(x2 - x1) * 2); for (let i = 0; i <= n; i++) { const k = i / n; r(c, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * sag + Math.sin(k * 14 + t * 9) * wave); } }
/** زززز طالعة لفوق */
function zz(r: R, t: number, x: number, y: number) { for (let i = 0; i < 3; i++) { const p = (t * 0.3 + i / 3) % 1, X = x + p * 12, Y = y - p * 20, c = `rgba(210,218,255,${1 - p})`, n = 3 + i; r(c, X, Y, n); r(c, X, Y + n - 1, n); for (let k = 1; k < n - 1; k++) r(c, X + n - 1 - k, Y + k); } }
/** قلوب صغيرة بتطلع */
function hearts(r: R, t: number, x: number, y: number, n = 3) { for (let i = 0; i < n; i++) { const p = (t * 0.5 + i / n) % 1; if (p < 0.85) heart(r, i % 2 ? '#ff8fa8' : '#ff5f85', x + Math.sin(p * 6 + i * 2) * 4 + i * 5 - 6, y - p * 16); } }
/** بيقص أي حاجة تحت سطر y (ميّه أو ترابيزة) */
const cut = (r: R, y: number): R => (c, x, y1, w = 1, h = 1) => { if (y1 < y) r(c, x, y1, w, Math.min(h, y - y1)); };
/** رجلين قاعدين متنيين قدامه */
const knees = (r: R, x: number, y: number, c = '#242328', w = 14) => { r(c, x, y, w, 3); r('#1b1a1e', x + w - 3, y + 1, 3, 2); };
function dumbbell(r: R, x: number, y: number) { r('#8d8a99', x - 3, y, 8, 1); r('#3a3d4c', x - 4, y - 2, 2, 5); r('#3a3d4c', x + 4, y - 2, 2, 5); r('#55596b', x - 4, y - 2, 1, 5); }
/** آيس كريم بعصاية: n طوله (بيقصر مع كل قطمة) */
function pop(r: R, x: number, y: number, c: string, hi: string, n: number) { r('#e7c995', x + 1, y + 8, 2, 4); r(c, x, y + 8 - n, 4, n); r(hi, x + 1, y + 9 - n, 1, Math.max(0, n - 2)); if (n < 8) { r(c, x, y + 8 - n, 1); r(c, x + 3, y + 8 - n, 1); } }
function kitty(r: R, x: number, y: number, t: number) {
	const g = '#a8a2a6', d = '#7e787c', w = '#f1ece6', sw = Math.round(Math.sin(t * 2.2) * 2);
	for (let i = 0; i < 6; i++) r(d, x + 18 + i, y + 6 - Math.round(i * 0.6) + (i > 3 ? sw : 0), 2, 2); // الديل
	r(g, x + 2, y + 2, 17, 8); r(g, x + 1, y + 4, 19, 6); r(d, x + 2, y + 9, 17, 1); r(g, x - 1, y - 2, 11, 8); r(w, x + 1, y + 3, 6, 3);
	r(g, x - 1, y - 4, 3, 2); r(g, x + 7, y - 4, 3, 2); r('#e8a0a8', x, y - 3); r('#e8a0a8', x + 8, y - 3);
	for (const e of [x + 1, x + 6]) { r('#2b2326', e, y + 1, 2); r('#2b2326', e - 1, y + 2); r('#2b2326', e + 2, y + 2); } r('#e07a8a', x + 4, y + 3, 1);
	for (let i = 0; i < 2; i++) { const p = (t * 0.6 + i / 2) % 1; if (p < 0.8) r(`rgba(255,230,240,${1 - p})`, x + 4 + i * 6 + Math.sin(p * 9) * 2, y - 6 - p * 8, 2, 1); }
}

export const MORE: Record<Exclude<SceneId, OLD>, Scene> = {
	/* الخريف: قاعدين تحت شجرة صفرا ووَنَس ساندة راسها على كتفه */
	tree: {
		base: [44, 26, 32], ink: [250, 198, 150],
		bg(s) { for (let j = 0; j < 104; j++) s(0.1 + j / 520, 0, j, BW); for (let x = 0; x < BW; x += 2) { const h = 10 + Math.round(Math.sin(x / 30) * 6 + Math.sin(x / 11) * 2); s(0.26, x, 104 - h, 2, h); } floor(s, 112, 0.5); s(0.36, 0, 108, BW, 4); },
		fx(_s, t, r) {
			const sw = Math.round(Math.sin(t * 0.8));
			r('#5e3135', 24, 16, 6, 42); r('#7a4148', 25, 18, 2, 38); r('#5e3135', 20, 54, 14, 4); line(r, 27, 30, 12, 20, '#5e3135', 2); line(r, 28, 26, 44, 16, '#5e3135', 2); line(r, 27, 22, 22, 8, '#5e3135', 2);
			const blob = (cx: number, cy: number, a: number, b: number) => { for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) { const d = (x / a) ** 2 + (y / b) ** 2; if (d > 1) continue; const n = rnd(x * 7 + y * 13 + cx), k = (y + b) / (2 * b) + (n - 0.5) * 0.5 - (x < 0 ? 0.12 : -0.08); r(k < 0.28 ? '#fbd66a' : k < 0.55 ? '#f6b24a' : k < 0.8 ? '#f08a3c' : '#d9612e', cx + x + (y < 0 ? sw : 0), cy + y, 1, 1); } };
			blob(14, 16, 12, 8); blob(44, 15, 13, 9); blob(27, 9, 18, 9); blob(30, 20, 15, 6);
			for (let x = 0; x < 64; x++) { const h = 1 + Math.round(rnd(x) * 2 * (1 - x / 64)); r(rnd(x + 3) > 0.5 ? '#f08a3c' : '#f6b24a', x, 58 - h, 1, h); }
			for (let i = 0; i < 11; i++) { const p = (t * (0.07 + (i % 3) * 0.02) + rnd(i)) % 1, x = 6 + rnd(i + 5) * 60 + Math.sin(p * 9 + i) * 5 + p * 22, y = 18 + p * 40; r(['#f6b24a', '#f08a3c', '#fbd66a', '#d9612e'][i % 4], x, y, 2, 1); r(['#f6b24a', '#f08a3c', '#fbd66a', '#d9612e'][i % 4], x + (p * 9 > 4 ? 1 : 0), y + 1); }
		},
		/* لقطة واسعة، بعدين بتتاوب وتسند راسها على كتفه، وبعدين لقطة قريبة عليهم */
		cam: (t) => { const T = t % 14; return T > 8 && T < 12.5 ? { x: 66, y: 40 } : null; },
		shade: (t) => dips(t, 14, [8, 12.5]),
		light: [18, 6, 46, 'rgba(255,190,110,.32)'],
		cast(r, t) {
			const T = t % 14, k = ease(seg(T, 4.2, 5.6)), on = k > 0.95;
			knees(r, 54, 55, '#2b2440'); sanad(nod(at(r, 48, 29), on ? 1 : 0, 0, 19), { sit: true, fit: 'coat', wear: ['scarf'], eyes: on ? 'happy' : T < 4 ? blink(t, 0, 'side') : blink(t, 0), blush: on, l: 'front', r: on ? 'none' : 'down' });
			const wx = Math.round(70 - 6 * k);
			knees(r, wx + 6, 55, '#cfb49d', 12); wanas(nod(at(r, wx, 32), -Math.round(4 * k), Math.round(3 * k), 19), { sit: true, fit: 'coat', wear: ['flower'], eyes: on ? 'shut' : T > 3.4 && T < 4.4 ? 'sleepy' : blink(t, 1), blush: on, l: 'front', r: 'front' });
			if (on) { r('#b98a5a', 68, 49, 15, 3); r('#8f6640', 68, 51, 15, 1); r(SK, 82, 48, 3, 3); hearts(r, t, 74, 34, 2); }
			if (T > 3.4 && T < 4.4) r('#fff', wx + 12, 46, 2, 1);
		}
	},
	/* الينابيع السخنة: فوطة على الراس، وبخار، وورقة شجر بتعوم */
	onsen: {
		base: [34, 36, 42], ink: [228, 222, 210], light: [111, 28, 30, 'rgba(255,200,120,.35)'],
		cam: (t) => (t % 14 > 9 ? { x: 60, y: 30 } : null), shade: (t) => dips(t, 14, [9]),
		bg(s) {
			for (let x = 4; x < BW; x += 9) { s(0.16, x, 0, 6, 84); s(0.24, x + 1, 0, 1, 84); for (let y = 12; y < 84; y += 22) s(0.3, x, y, 6, 1); }
			s(0.5, 210, 46, 26, 3); for (let i = 0; i < 6; i++) s(0.34, 214 + i, 40 - i, 18 - i * 2, 1); s(0.3, 214, 49, 18, 20); s(0.95, 218, 52, 10, 12); s(0.3, 222, 69, 2, 14);
			for (let i = 0; i < 14; i++) { const x = i * 20 - 6, w = 18 + Math.floor(rnd(i) * 10), h = 8 + Math.floor(rnd(i + 4) * 5); for (let j = 0; j < h; j++) s(0.24 + (j < 2 ? 0.12 : 0), x + Math.round(Math.abs(j - h / 2) * 0.6), 82 + j, w - Math.round(Math.abs(j - h / 2) * 1.2), 1); }
		},
		fx(s, t, r) {
			for (const x of [40, 120, 196]) steam(s, x + Math.round(Math.sin(t * 0.6 + x) * 4), 90, t + x, 26);
			line(r, 0, 4, 34, 14, '#6b3a2e', 2); line(r, 18, 9, 26, 2, '#6b3a2e', 1);
			for (const [i, [x, y]] of [[10, 9], [22, 5], [30, 15], [16, 15], [34, 8]].entries()) { const c = ['#e0523f', '#f08a3c', '#d9612e', '#f6b24a', '#e0523f'][i], sw = Math.round(Math.sin(t * 1.3 + i)); r(c, x - 2 + sw, y - 1, 5, 3); r(c, x - 1 + sw, y - 3, 3, 7); r(c, x - 3 + sw, y, 1); r(c, x + 3 + sw, y, 1); }
		},
		cast(r, t) {
			sanad(cut(at(r, 36, 20 + bob(t, 0.5)), 47), { wear: ['towel'], eyes: Math.sin(t * 0.6) > -0.5 ? 'happy' : blink(t, 0), blush: true, l: 'down', r: 'down' });
			wanas(cut(at(r, 58, 21 + bob(t + 1, 0.5)), 47), { wear: ['towel'], eyes: Math.sin(t * 0.6 + 1) > -0.5 ? 'happy' : blink(t, 1), mouth: 'smile', blush: true, l: 'down', r: 'down' });
			r('rgba(127,166,182,.94)', 0, 45, 128, 13); r('#b9dbe6', 0, 45, 128, 1); for (let i = 0; i < 9; i++) { const x = ((i * 17 + t * 6) % 140) - 6; r('#a8cbd8', x, 45 + (i % 3) * 4, 6, 1); }
			for (const x of [36, 58]) { const w = Math.round(Math.sin(t * 3 + x) * 1.5); r('#e4f2f6', x + 2 + w, 45, 22, 1); }
			const lx = ((t * 5) % 150) - 12; r('#e0523f', lx, 51, 4, 2); r('#e0523f', lx + 1, 50, 2, 4); r('#6b3a2e', lx + 4, 52, 2, 1);
			for (let x = 0; x < 128; x += 8) { const h = 4 + Math.round(rnd(x) * 4); r('#6d6a66', x, 64 - h, 9, h); r('#857f78', x + 1, 64 - h, 6, 1); }
		}
	},
	/* أغاني على الكنبة: سماعات، ومشغّل أسطوانات بيلف */
	music: {
		base: [26, 20, 36], ink: [214, 184, 228], light: [92, 20, 46, 'rgba(190,140,255,.22)'],
		cam: (t) => (t % 12 > 7 ? { x: 62, y: 36 } : null), shade: (t) => dips(t, 12, [7]),
		bg(s) { s(0.3, 150, 10, 70, 50); s(0.08, 153, 13, 64, 44); for (let i = 0; i < 24; i++) s(0.4 + rnd(i) * 0.5, 156 + Math.floor(rnd(i + 3) * 58), 30 + Math.floor(rnd(i + 8) * 26), 2, 2); s(0.3, 185, 10, 2, 50); shelf(s, 10, 14, 60, 3, 91); floor(s, 116, 0.26); },
		fx(_s, t, r) { notes(r, t, 112, 34); notes(r, t + 1.2, 50, 24); },
		cast(r, t) {
			r('#5a3c68', 16, 34, 96, 12); r('#6b4a7a', 18, 36, 92, 8); r('#7d5a8c', 16, 46, 96, 6); r('#5a3c68', 12, 38, 8, 18); r('#5a3c68', 108, 38, 8, 18); r('#3e2a48', 18, 52, 3, 6); r('#3e2a48', 105, 52, 3, 6);
			const b = (k: number) => (Math.sin(t * 5 + k) > 0.3 ? 1 : 0);
			sanad(at(r, 34, 21 + b(0)), { sit: true, fit: 'varsity', wear: ['phones'], eyes: 'shut', l: 'front', r: 'front' }); r('#1b1a1e', 44, 42 + b(0), 6, 8); r('#7fd6ff', 45, 43 + b(0), 4, 6);
			wanas(nod(at(r, 58, 23 + b(1.6)), -2, 1, 19), { sit: true, fit: 'varsity', wear: ['phones'], eyes: 'happy', blush: true, mouth: 'smile', l: 'front', r: 'front' });
			r('#8a5b3c', 112, 46, 16, 3); r('#6b4229', 114, 49, 2, 9); r('#6b4229', 124, 49, 2, 9); r('#2a2a33', 113, 40, 14, 6); r('#141316', 115, 38, 10, 3); r('#c4574b', 119, 38, 2, 1); r('#6a6a78', 115 + (Math.floor(t * 8) % 9), 38, 1, 1); r('#b9bccb', 124, 36, 1, 3);
		}
	},
	/* مشوار بالليل: كوفيات، وسماعة سلك واحدة بينهم */
	walk: {
		base: [30, 22, 46], ink: [236, 186, 206], light: [20, 10, 30, 'rgba(255,240,210,.18)'],
		cam: (t) => (t % 13 > 8.5 ? { x: 64, y: 38 } : null), shade: (t) => dips(t, 13, [8.5]),
		bg(s) { for (let j = 0; j < 90; j++) s(0.06 + j / 600, 0, j, BW); moon(s, 40, 22, 9); for (let i = 0; i < 30; i++) s(0.3 + rnd(i) * 0.4, Math.floor(rnd(i + 50) * BW), Math.floor(rnd(i + 9) * 50)); },
		fx(s, t, r) {
			for (let i = 0; i < 9; i++) { const w = 22 + Math.floor(rnd(i) * 18), h = 26 + Math.floor(rnd(i + 3) * 40), x = ((i * 34 - t * 8) % 306 + 306) % 306 - 50; s(0.14, x, 110 - h, w, h); for (let a = x + 3; a < x + w - 3; a += 5) for (let b = 114 - h; b < 106; b += 6) if (rnd(a * 7 + b + i) > 0.5) s(0.65, a, b, 2, 3); }
			for (let y = 110; y < BH; y += 2) for (let x = 0; x < BW; x += 2) s(0.2 + 0.16 * +(((x + Math.floor(t * 22) * 2) >> 4) % 2 === 0), x, y);
			for (let i = 0; i < 3; i++) { const x = ((i * 60 - t * 15) % 180 + 180) % 180 - 20; r('#3a3346', x, 18, 2, 38); r('#3a3346', x, 18, 6, 2); r('#ffe9a0', x + 4, 19, 3, 2); r('rgba(255,233,160,.12)', x - 2, 21, 12, 34); }
			for (let i = 0; i < 18; i++) { const p = (t * 0.12 + rnd(i)) % 1; r('rgba(255,255,255,.75)', (rnd(i + 4) * 128 + Math.sin(p * 8 + i) * 3 - t * 3) % 128 + (rnd(i + 4) * 128 - t * 3 < 0 ? 128 : 0), p * 60, 1, 1); }
		},
		cast(r, t) {
			const st = t * 1.5, h = (k: number) => 26 - Math.abs(Math.round(Math.sin((st + k) * Math.PI * 2) * 1.1));
			sanad(at(r, 38, h(0)), { fit: 'coat', wear: ['scarf', 'beanie'], step: st, eyes: blink(t, 0), l: 'down', r: 'down' });
			wanas(at(r, 62, h(0.4)), { fit: 'coat', wear: ['scarf'], step: st + 0.4, eyes: Math.sin(t * 0.8) > 0 ? 'happy' : blink(t, 1), mouth: 'smile', l: 'down', r: 'down' });
			r('#f4f1ea', 67, h(0.4) + 11, 2, 2); wire(r, 61, h(0) + 16, 68, h(0.4) + 13, 14, '#f4f1ea');
			notes(r, t, 64, 24);
		}
	},
	/* لبس البيت: تلج برا، وكوباية دافية، وسَنَد بيطبطب عليها */
	home: {
		base: [46, 36, 38], ink: [252, 234, 216],
		bg(s) {
			s(0.34, 168, 6, 66, 58); s(0.7, 171, 9, 60, 52); s(0.34, 200, 6, 2, 58); s(0.34, 168, 34, 66, 2); s(0.95, 171, 52, 60, 9);
			s(0.36, 8, 26, 70, 3); for (const [x, h] of [[12, 14], [17, 18], [22, 12], [27, 16]]) s(0.5, x, 26 - h, 4, h); s(0.55, 50, 18, 10, 8); for (let i = 0; i < 8; i++) s(0.48, 46 + i * 2, 28 + i * 3, 2, 2);
			s(0.3, 0, 74, 44, 44); s(0.6, 0, 70, 44, 6); s(0.45, 4, 64, 22, 8);
			s(0.38, 216, 84, 30, 34); s(0.5, 214, 82, 34, 3); s(0.85, 224, 62, 14, 10); s(0.4, 230, 72, 2, 10);
			for (let j = 0; j < 8; j++) s(0.62, 60 + j, 118 + j, 140 - j * 2, 1);
		},
		fx(s, t) { for (let i = 0; i < 16; i++) { const p = (t * 0.15 + rnd(i)) % 1; s(1, 173 + Math.floor(rnd(i + 7) * 56 + Math.sin(p * 7 + i) * 2), 10 + Math.floor(p * 40)); } for (let i = 0; i < 30; i++) s(0.2 * (1 - i / 30), 231 - i, 72 + i, i * 2, 1); },
		cam: (t) => { const T = t % 12; return T > 5 && T < 9 ? { x: 60, y: 36 } : null; },
		shade: (t) => dips(t, 12, [5, 9]),
		light: [116, 34, 40, 'rgba(255,214,150,.3)'],
		cast(r, t) {
			const T = t % 12, p = T > 2 && T < 10.5, b = bob(t, 0.6);
			sanad(at(r, 40, 26 + b), { fit: 'sweater', eyes: p ? 'happy' : blink(t, 0), blush: p, l: 'down', r: p ? 'none' : 'down' });
			if (p) limb(r, [[60, 46 + b], [62, 30 + b], [68, 28]], '#efe3cf', '#d6c4a6');
			wanas(nod(at(r, 56, 27), p ? -1 : 0, p ? 1 : 0, 19), { fit: 'sweater', wear: ['muffs'], eyes: p ? 'happy' : blink(t, 1), blush: p, l: 'front', r: 'front' }); mug(r, 65, 45, t);
			if (p) { hand(r, 68, 29, t, true); hearts(r, t, 84, 30, 2); }
		}
	},
	/* وَنَس بتطبخ ومبسوطة، وسَنَد بيجي من وراها يحضنها ويطبطب على راسها */
	cook: {
		base: [30, 26, 44], ink: [236, 218, 206],
		bg(s) { for (let y = 0; y < 76; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < BW; x += 16) s(0.12, x, y, 15, 7); s(0.34, 96, 8, 120, 24); for (let x = 98; x < 216; x += 30) s(0.22, x, 10, 28, 20); s(0.5, 0, 76, BW, 4); s(0.28, 0, 80, BW, 36); for (let x = 10; x < BW; x += 40) s(0.4, x + 14, 90, 8, 2); floor(s, 116, 0.22); },
		fx(s, t) { steam(s, 26, 70, t, 16); steam(s, 34, 72, t + 1.5, 12); },
		cam: (t) => { const T = t % 12; return T > 6.2 && T < 9.6 ? { x: 44, y: 34 } : null; },
		shade: (t) => dips(t, 12, [6.2, 9.6]),
		light: [76, 10, 44, 'rgba(255,220,160,.28)'],
		cast(r, t) {
			r('#3a3d4c', 6, 36, 20, 4); r('#22242f', 8, 30, 14, 6); r('#4b4f63', 8, 30, 14, 1); r('#e0523f', 10, 40, 3, 1); r('#e0523f', 18, 40, 3, 1);
			const T = t % 12, come = seg(T, 3, 5), go = seg(T, 10.4, 12), hug = T > 5 && T < 10.4, sx = Math.round(130 - (130 - 40) * ease(come) + (130 - 40) * ease(go));
			if (T > 3) sanad(at(r, sx, 23), { fit: 'apron', wear: ['chef'], step: hug ? undefined : T * 1.6, eyes: hug ? 'happy' : blink(t, 0), blush: hug, l: hug ? 'none' : 'down', r: hug ? 'none' : 'down' });
			const fl = (t * 0.7) % 1, up = !hug && fl < 0.5;
			if (hug) limb(r, [[46, 44], [45, 32], [42, 28]], '#3b3c28', '#2b2c1d');
			wanas(at(r, 28, 26), { fit: 'apron', wear: ['flower'], eyes: 'happy', mouth: hug ? 'smile' : 'open', blush: hug, l: 'down', r: 'out' });
			r('#3a3d4c', 53, 47, 4, 2); r('#22242f', 57, 46, 12, 3); r('#4b4f63', 57, 46, 12, 1);
			const ey = up ? 44 - Math.sin(fl * 2 * Math.PI) * 10 : 44; r('#fff', 59, ey, 6, 2); r('#fff', 60, ey - 1, 4, 1); r('#ffb03a', 61, ey, 2, 1);
			if (hug) { r('#3b3c28', 33, 46, 14, 3); r('#2b2c1d', 33, 48, 14, 1); r(SK, 31, 46, 3, 3); hand(r, 41, 29, t, T > 6.5); hearts(r, t, 62, 22); }
			else if (T < 3) notes(r, t, 22, 26);
			else for (let i = 0; i < 3; i++) spark(r, '#ffd45e', 64 + i * 5, 34 + (i % 2) * 4, Math.sin(t * 4 + i * 2));
		}
	},
	/* سَنَد بيتمرّن ووَنَس بتشجّعه، وفي الآخر بتنط في حضنه */
	gym: {
		base: [22, 24, 32], ink: [192, 204, 220],
		bg(s) { s(0.22, 70, 6, 116, 74); s(0.1, 73, 9, 110, 68); for (let x = 100; x < 180; x += 28) s(0.16, x, 9, 1, 68); s(0.4, 10, 40, 40, 3); for (let i = 0; i < 4; i++) { s(0.5, 14 + i * 9, 26, 5, 14); s(0.3, 15 + i * 9, 28, 3, 10); } s(0.4, 220, 30, 4, 86); s(0.4, 206, 52, 32, 3); floor(s, 116, 0.3); for (let x = 30; x < 226; x += 2) s(0.42, x, 114, 1, 2); },
		cam: (t) => { const T = t % 11; return T > 7.4 && T < 10.2 ? { x: 50, y: 40 } : null; },
		shade: (t) => dips(t, 11, [7.4, 10.2]),
		cast(r, t) {
			const T = t % 11, run = seg(T, 5, 6.2), jump = seg(T, 6.2, 6.8), held = T >= 6.8, lift = !held, ph = Math.floor(t * 1.4) % 2;
			if (lift) {
				sanad(at(r, 30, 26), { wear: ['band'], eyes: ph ? 'shut' : blink(t, 0), l: ph ? 'up' : 'down', r: ph ? 'down' : 'up' });
				dumbbell(r, ph ? 33 : 34, ph ? 37 : 52); dumbbell(r, ph ? 52 : 52, ph ? 52 : 37);
				if (ph) { const d = (t * 8) % 7; r('#7fd6ff', 53, 31 + d, 1, 2); }
			} else { dumbbell(r, 20, 56); dumbbell(r, 80, 56); sanad(at(r, 30, 26), { wear: ['band'], eyes: 'happy', blush: true, l: 'down', r: 'none' }); }
			const wx = Math.round(84 - 24 * ease(run) - 12 * jump), wy = 26 - Math.round(Math.sin(jump * Math.PI) * 10 + 8 * jump);
			const cheer = Math.sin(t * 6) > 0;
			if (!held) wanas(at(r, wx, wy), { eyes: run > 0 ? 'happy' : 'joy', mouth: 'open', step: run > 0 && run < 1 ? T * 2 : undefined, l: run > 0 || cheer ? 'up' : 'out', r: run > 0 || !cheer ? 'up' : 'out' });
			else { wanas(at(r, 48, 18), { eyes: 'happy', mouth: 'smile', blush: true, l: 'up', r: 'out' }); r('#3b3c28', 49, 45, 14, 3); r(SK, 62, 44, 3, 4); hearts(r, t, 62, 12); }
			if (!held && run === 0) for (let i = 0; i < 3; i++) spark(r, '#ffd45e', 80 + i * 10, 20 + (i % 2) * 5, Math.sin(t * 5 + i * 2));
		}
	},
	/* رامن: بيشفطوا المكرونة، لحد ما مكرونة واحدة تجمعهم، بوسة، ووَنَس تتكسف */
	ramen: {
		base: [44, 26, 24], ink: [248, 208, 164],
		bg(s) { for (let x = 0; x < BW; x += 10) s(0.14, x, 0, 8, 92); s(0.5, 40, 0, 176, 20); for (let x = 40; x < 216; x += 44) s(0.36, x + 42, 0, 2, 20); for (const x of [16, 232]) { s(0.85, x - 7, 26, 14, 20); s(0.6, x - 7, 30, 14, 1); s(0.6, x - 7, 40, 14, 1); s(0.4, x - 1, 20, 2, 6); } s(0.3, 0, 92, BW, 24); floor(s, 116, 0.2); },
		fx(s, t) { steam(s, 128, 78, t, 18); steam(s, 136, 80, t + 1.3, 14); },
		cam: (t) => { const T = t % 11; return T > 6 && T < 9.6 ? { x: 63, y: 32 } : null; },
		shade: (t) => dips(t, 11, [6, 9.6]),
		light: [64, 4, 50, 'rgba(255,200,120,.3)'],
		cast(r, t) {
			const T = t % 11, k = ease(seg(T, 3.4, 6.4)), kiss = T >= 6.4 && T < 7.1, shy = T >= 7.1, close = k > 0;
			const sx = Math.round(30 + 10 * k), wx = Math.round(74 - 10 * k) + (shy ? 2 : 0);
			sanad(cut(nod(at(r, sx, 22), Math.round(3 * k), 0, 19), 47), { sit: true, eyes: kiss ? 'shut' : shy ? 'happy' : blink(t, 0), blush: shy, l: 'front', r: 'front' });
			wanas(cut(nod(at(r, wx, 23), shy ? 0 : -Math.round(3 * k), 0, 19), 47), { sit: true, eyes: kiss ? 'shut' : shy ? 'happy' : 'open', mouth: close && !shy ? 'o' : shy ? 'smile' : 'o', blush: shy, l: 'front', r: 'front' });
			r('#8a5b3c', 8, 46, 112, 3); r('#6b4229', 8, 49, 112, 1); r('#6b4229', 12, 50, 3, 9); r('#6b4229', 113, 50, 3, 9);
			for (let j = 0; j < 6; j++) r('#f4f1ea', 56 + Math.round(Math.abs(j - 1) * 0.6), 40 + j, 16 - Math.round(Math.abs(j - 1) * 1.2), 1); r('#c4574b', 57, 42, 14, 1); r('#d98a4a', 57, 39, 14, 2); r('#fff', 59, 38, 4, 2); r('#ffb03a', 60, 38, 2, 1); r('#2f3b2f', 68, 35, 3, 4); r('#8fc77a', 64, 38, 2, 1);
			const sm = [sx + 12 + Math.round(3 * k), 39], wm = [wx + 13 - (shy ? 0 : Math.round(3 * k)), 39], N = '#f3d58a';
			if (!close) { const who = Math.floor(T / 1.1) % 2, p = (T % 1.1) / 1.1, m = who ? wm : sm; if (p < 0.8) wire(r, 63, 40, m[0], m[1] + (1 - p) * 2, -(1 - p) * 3, N, 0.5, t); }
			else if (!shy) wire(r, sm[0], sm[1], wm[0], wm[1], 3 * (1 - k) + 1, N, (1 - k) * 0.6, t);
			if (kiss || shy) { const g = kiss ? seg(T, 6.4, 6.8) : 1; heart(r, '#ff5f85', 61, Math.round(30 - g * 6)); if (kiss) { heart(r, '#ff8fa8', 52, 22); heart(r, '#ff8fa8', 70, 20); } }
			if (shy) for (let i = 0; i < 3; i++) { const p = (t * 1.2 + i / 3) % 1; r(`rgba(255,255,255,${0.8 - p * 0.8})`, wx + 6 + i * 5, 22 - p * 6, 2, 1); }
		}
	},
	/* آيس كريم: كل واحد بيدوّق التاني من بتاعه */
	icecream: {
		base: [34, 50, 64], ink: [210, 236, 244],
		bg(s) { for (const [x, w] of [[10, 30], [60, 22], [190, 34], [236, 20]]) { for (let j = 0; j < w; j++) s(0.3, x - Math.round(Math.sqrt(w * j - j * j)), 40 + j, Math.round(Math.sqrt(w * j - j * j)) * 2, 1); s(0.16, x - 2, 40 + w, 4, 40); } for (let y = 106; y < BH; y++) s(0.34 + (y % 4 ? 0 : 0.08), 0, y, BW, 1); },
		cam: (t) => { const T = t % 9; return T > 2.6 && T < 6.5 ? { x: 60, y: 32 } : null; },
		shade: (t) => dips(t, 9, [2.6, 6.5]),
		light: [100, 0, 60, 'rgba(255,240,200,.22)'],
		fx(s, t) { for (let i = 0; i < 3; i++) cloud(s, ((i * 100 - t * 4) % 330 + 330) % 330 - 40, 8 + i * 9, 16, 0.6); },
		cast(r, t) {
			r('#8a5b3c', 22, 32, 84, 2); r('#8a5b3c', 22, 36, 84, 2); r('#a06c48', 20, 44, 88, 3); r('#6b4229', 24, 47, 3, 11); r('#6b4229', 101, 47, 3, 11); r('#6b4229', 24, 32, 2, 12); r('#6b4229', 102, 32, 2, 12);
			const T = t % 9, a = ease(seg(T, 2.4, 3.3)) * (1 - ease(seg(T, 3.9, 4.5))), b = ease(seg(T, 4.6, 5.5)) * (1 - ease(seg(T, 6.1, 6.7))), sb = T > 3.4 ? 5 : 8, wb = T > 5.6 ? 5 : 8;
			const lick = (k: number) => Math.round(Math.abs(Math.sin(t * 3 + k)) * 1);
			sanad(at(r, 36, 20), { sit: true, eyes: b > 0.6 ? 'happy' : blink(t, 0), blush: b > 0.6, l: 'front', r: a > 0 ? 'out' : 'front' });
			wanas(at(r, 62, 21), { sit: true, eyes: a > 0.6 ? 'joy' : T > 6.7 ? 'happy' : blink(t, 1), mouth: a > 0.6 ? 'o' : 'smile', blush: a > 0.6, l: b > 0 ? 'out' : 'front', r: 'front' });
			const P = (x0: number, y0: number, x1: number, y1: number, k: number) => [Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k)];
			const [ax, ay] = P(47, 34 + lick(0), 72, 30, a); pop(r, ax, ay, '#f08ab8', '#ffc4dc', sb);
			const [bx, by] = P(75, 35 + lick(1), 48, 29, b); pop(r, bx, by, '#8cc3e6', '#d6ecfa', wb);
			if (T > 6.7) hearts(r, t, 62, 22, 2); else if (a > 0.9 || b > 0.9) spark(r, '#ffd45e', a > 0.9 ? 80 : 40, 24, 1);
		}
	},
	/* قطة ضيفة بينهم ووَنَس بتطبطب عليها */
	cat: {
		base: [42, 32, 36], ink: [244, 220, 210], light: [64, 14, 44, 'rgba(255,220,170,.3)'],
		cam: (t) => (t % 12 > 7.5 ? { x: 74, y: 42 } : null), shade: (t) => dips(t, 12, [7.5]),
		bg(s) { s(0.34, 92, 8, 72, 56); s(0.82, 95, 11, 66, 50); s(0.34, 127, 8, 2, 56); s(0.34, 92, 36, 72, 2); for (let j = -10; j <= 10; j++) { const w = Math.round(100 * Math.sqrt(1 - (j / 10.5) ** 2)); s(0.4 + (Math.abs(j) % 4 === 0 ? 0.1 : 0), 128 - w, 112 + j, w * 2, 1); } s(0.36, 20, 70, 14, 30); for (let i = 0; i < 9; i++) s(0.5, 16 + ((i * 5) % 22), 54 + i * 2, 4, 3); floor(s, 116, 0.3); },
		cast(r, t) {
			knees(r, 30, 55); sanad(at(r, 24, 29), { sit: true, eyes: 'dot', l: 'front', r: 'down' });
			kitty(r, 54, 47, t);
			knees(r, 84, 55, '#ecd8c6', 12); wanas(at(r, 78, 29), { sit: true, eyes: 'dot', mouth: 'smile', blush: true, l: 'out', r: 'front' });
			const px = 64 + Math.round(Math.sin(t * 4) * 3); r(WK, px, 44, 4, 2); r('#2e272a', px + 4, 44, 6, 2);
			if (Math.sin(t * 0.9) > 0.5) heart(r, '#ff8fa8', 58, 34 - Math.round((t * 4) % 6));
		}
	},
	/* غفوة على الكنبة: وَنَس نايمة فوق سَنَد */
	pillow: {
		base: [12, 14, 32], ink: [146, 156, 220],
		bg(s) { s(0.3, 176, 8, 60, 52); s(0.05, 179, 11, 54, 46); moon(s, 214, 28, 9); for (let i = 0; i < 14; i++) s(0.4 + rnd(i) * 0.4, 182 + Math.floor(rnd(i + 3) * 48), 14 + Math.floor(rnd(i + 8) * 40)); floor(s, 116, 0.2); for (let k = 0; k < 40; k++) s(0.12 * (1 - k / 40), 206 - k * 2, 60 + k, 36, 1); },
		cam: (t) => (t % 12 > 7 ? { x: 44, y: 25 } : null),
		shade: (t) => dips(t, 12, [7]),
		light: [107, 14, 34, 'rgba(170,190,255,.22)'],
		fx(s, t) { for (let i = 0; i < 4; i++) if (Math.sin(t * 1.6 + i * 4) > 0.4) s(1, 182 + Math.floor(rnd(i + 3) * 48), 14 + Math.floor(rnd(i + 8) * 40)); },
		cast(r, t) {
			const b = bob(t, 0.45);
			r('#3a3058', 8, 26, 104, 12); r('#4b3f6b', 8, 38, 104, 14); r('#5c4f80', 8, 38, 104, 2); r('#3a3058', 2, 30, 10, 24); r('#3a3058', 108, 30, 10, 24); r('#2a2242', 12, 52, 3, 6); r('#2a2242', 104, 52, 3, 6);
			r('#e9ecff', 18, 20, 26, 10); r('#cfd5f5', 18, 28, 26, 2);
			sanad(cut(at(r, 18, 9 + b), 40), { fit: 'pajama', wear: ['night'], eyes: 'shut' });
			wanas(cut(nod(at(r, 36, 16 - b), -3, 2, 19), 42), { fit: 'pajama', wear: ['night'], eyes: 'shut', blush: true });
			for (let x = 14; x < 104; x++) { const y = 39 + Math.round(Math.sin(x / 9) * 1.2) + (x > 36 && x < 66 ? 3 : 0); r('#5b6fd6', x, y, 1, 52 - y); r('#6d86c9', x, y, 1, 1); if (x % 8 === 0) r('#ffd45e', x, y + 4 + ((x / 8) % 2 ? 2 : 0)); }
			r(SK, 54, 41 - b, 6, 3); r('#4557b5', 60, 41 - b, 4, 3);
			zz(r, t, 70, 14);
		}
	},
	/* المراجعة النهائية: ماسكين علم النهاية سوا */
	flag: {
		base: [20, 30, 28], ink: [196, 236, 206], light: [64, 0, 50, 'rgba(255,240,180,.25)'],
		cam: (t) => (t % 10 > 6 ? { x: 62, y: 34 } : null), shade: (t) => dips(t, 10, [6]),
		bg(s) { for (let i = 0; i < 6; i++) { s(0.3, 8 + i * 42, 8, 30, 18); s(0.12, 10 + i * 42, 10, 26, 14); } for (let y = 108; y < 116; y += 4) for (let x = 0; x < BW; x += 4) if ((x / 4 + y / 4) % 2) s(0.8, x, y, 4, 4); floor(s, 116, 0.3); },
		fx(_s, t, r) { for (let i = 0; i < 24; i++) { const p = (t * 0.3 + rnd(i)) % 1; r(['#ffd45e', '#ff8fa8', '#7fd6ff', '#8fe0a0'][i % 4], rnd(i + 9) * 128 + Math.sin(p * 9 + i) * 3, p * 64, Math.floor(t * 6 + i) % 2 ? 2 : 1, 2); } },
		cast(r, t) {
			const hop = (k: number) => Math.abs(Math.round(Math.sin(t * 4 + k) * 2));
			r('#8d8a99', 61, 10, 2, 44);
			for (let y = 0; y < 12; y++) for (let x = 0; x < 22; x++) { const w = Math.round(Math.sin(x * 0.35 - t * 6) * 1.5 * (x / 22)); r(((x >> 2) + (y >> 2)) % 2 ? '#f4f1ea' : '#1b1a1e', 63 + x, 10 + y + w); }
			sanad(at(r, 40, 26 - hop(0)), { eyes: 'joy', l: 'down', r: 'up' }); r(SK, 60, 36 - hop(0), 4, 3);
			wanas(at(r, 58, 27 - hop(1)), { eyes: 'happy', mouth: 'open', l: 'up', r: 'up' });
		}
	}
};
