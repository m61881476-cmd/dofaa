/* ستيكرز دُفعة: بكسل مرسوم بالكود وحواليه حد أبيض زي الستيكر الحقيقي. 52×52، وكل حاجة دالة في الوقت t. */
import { at, bubble, chibi, hand, lens, limb, nod, pen, sanad, wanas, type Look, type R } from './family.ts';

export type StickerId = 'cat' | 'pow' | 'fire' | 'heart' | 'tea' | 'cash' | 'apple' | 'clue' | 'news' | 'watch' | 'flag' | 'banana' | 'hug' | 'pat' | 'five' | 'boba' | 'study' | 'sleepy' | 'rain' | 'comfort' | 'wow';
/** القطة صورة جاهزة (static/img/laugh.webp)، والباقي مرسوم بالكود */
export type Drawn = Exclude<StickerId, 'cat'>;
export const N = 52;
export const STICKER: Record<StickerId, string> = { cat: 'قطة بتضحك', pow: 'POW! خد بالك', fire: 'سَنَد وسط النار', heart: 'وَنَس بتعمل قلب', tea: 'كوباية شاي سخنة', cash: 'فلوس بجناحات', apple: 'التفاحة الدهبي', clue: 'سَنَد ووَنَس بالعدسة', news: 'قهوة وجرنال الصبح', watch: 'ساعة جيب شغالة', flag: 'سَنَد ووَنَس ماسكين علم النهاية', banana: 'سَنَد ووَنَس لابسين موزة', hug: 'حضن شيبي', pat: 'سَنَد بيطبطب على وَنَس', five: 'كفّك!', boba: 'بوبا واحدة وشفاطتين', study: 'بنذاكر سوا', sleepy: 'نعسانين', rain: 'شمسية واحدة', comfort: 'وَنَس بتطبطب على سَنَد', wow: 'عيون نجوم' };
const INK = '#1b1418';
const rnd = (n: number) => { const s = Math.sin(n * 57.3 + 9.1) * 43758.5; return s - Math.floor(s); };
const disc = (r: R, c: string, cx: number, cy: number, a: number, b = a) => { for (let y = -b; y <= b; y++) { const w = Math.round(a * Math.sqrt(1 - (y / b) ** 2)); if (w) r(c, cx - w, cy + y, w * 2, 1); } };

/* شيبي: راس كبيرة وجسم صغير. x,y مكان المربع (26×32) زي العادي */
const cs = (r: R, x: number, y: number, o: Look = {}, dx = 0) => sanad(chibi(nod(at(r, x, y), dx, Math.abs(dx) ? 1 : 0, 19), 19, 0.62), o);
const cw = (r: R, x: number, y: number, o: Look = {}, dx = 0) => wanas(chibi(nod(at(r, x, y), dx, Math.abs(dx) ? 1 : 0, 19), 19, 0.62), o);
const sway = (t: number, k = 1) => Math.round(Math.sin(t * 3 * k) * 0.8);
const pops = (r: R, t: number, x: number, y: number, n = 3) => { for (let i = 0; i < n; i++) { const p = (t * 0.6 + i / n) % 1; if (p > 0.85) continue; const X = x + i * 7 - 7 + Math.sin(p * 7 + i) * 2, Y = y - p * 14; r('#ff5f85', X, Y + 1, 5, 2); r('#ff5f85', X + 1, Y, 1); r('#ff5f85', X + 3, Y, 1); r('#ff5f85', X + 1, Y + 3, 3); r('#ff5f85', X + 2, Y + 4); r('#ffc4d2', X + 1, Y + 1); } };
const twinkle = (r: R, t: number, pts: number[][], c = '#ffd45e') => pts.forEach(([x, y], i) => { const k = Math.sin(t * 5 + i * 2.1); if (k > 0.5) { r(c, x, y - 2, 1, 5); r(c, x - 2, y, 5, 1); } else if (k > -0.2) r(c, x, y); });

const ART: Record<Drawn, (r: R, t: number) => void> = {
	/* حضن شيبي، والقلوب بتطلع */
	hug(r, t) {
		const s = sway(t), q = at(r, 0, -4);
		cs(q, 5 + s, 18, { eyes: 'happy', blush: true, l: 'down', r: 'none' }, 2); cw(q, 21 + s, 18, { eyes: 'happy', blush: true, l: 'none', r: 'down' }, -2);
		q('#ca794f', 33 + s, 40, 3, 3); q('#f4b797', 20 + s, 40, 3, 3);
		pops(r, t, 26, 12);
	},
	/* سَنَد بيطبطب على راسها وهي مبسوطة */
	pat(r0, t) {
		const r = at(r0, 0, -4); cs(r, 2, 18, { eyes: 'happy', l: 'down', r: 'none' });
		limb(r, [[23, 40], [24, 28], [31, 25]], '#3b3c28', '#2b2c1d');
		cw(r, 22, 18 + (Math.sin(t * 6) > 0.6 ? 1 : 0), { eyes: 'happy', blush: true, wear: ['flower'], l: 'front', r: 'front' }); hand(r, 32, 26, t, true);
		twinkle(r, t, [[46, 20], [44, 34], [5, 12]], '#ff8fa8');
	},
	/* كفّك! والدنيا بتنور عند الإيدين */
	five(r0, t) {
		const r = at(r0, 0, -4), k = (t * 1.2) % 1, hit = k > 0.35 && k < 0.6, d = hit ? 0 : Math.round(Math.sin(k * Math.PI * 2) * 2);
		cs(r, 1 - d, 19, { eyes: 'joy', l: 'down', r: 'up' }); cw(r, 25 + d, 19, { eyes: 'joy', l: 'up', r: 'down' });
		if (hit) { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; r('#ffd45e', 25 + Math.cos(a) * 8, 33 + Math.sin(a) * 7, 2, 2); } r('#fff', 24, 32, 3, 3); }
		twinkle(r, t, [[6, 10], [46, 12]]);
	},
	/* بوبا واحدة وشفاطتين، وعيون قلوب */
	boba(r, t) {
		const sip = Math.sin(t * 3) > 0, lv = 30 + Math.floor((t * 1.5) % 6);
		cs(r, -2, 19, { eyes: sip ? 'heart' : 'happy', blush: true, l: 'down', r: 'front' }); cw(r, 28, 19, { eyes: sip ? 'happy' : 'heart', blush: true, l: 'front', r: 'down' });
		r('#fff6ea', 19, 28, 14, 18); r('#e8d3b8', 20, 29, 12, 1); r('#c99a6e', 20, lv, 12, 46 - lv); r('#5a3a2a', 21, 40, 2, 2); r('#5a3a2a', 25, 42, 2, 2); r('#5a3a2a', 28, 39, 2, 2); r('#5a3a2a', 23, 43, 2, 2);
		r('#ffffff', 20, 30, 1, 14); r('#f08ab8', 18, 27, 16, 2);
		for (let i = 0; i < 9; i++) { r('#ff6f9a', 22 - i, 26 - Math.round(i * 0.9), 1, 1); r('#7fd6ff', 30 + i, 26 - Math.round(i * 0.9), 1, 1); }
	},
	/* بنذاكر سوا: كتاب وقلم ولمبة */
	study(r, t) {
		const pg = Math.floor(t * 0.8) % 2;
		cs(r, 1, 17, { eyes: Math.sin(t * 2) > 0 ? 'side' : 'open', l: 'down', r: 'front' }); cw(r, 25, 17, { eyes: 'open', wear: ['glasses'], l: 'front', r: 'down' });
		r('#7a4a14', 10, 40, 32, 3); r('#fdf1d8', 11, 36, 14, 5); r('#fdf1d8', 27, 36, 14, 5); r('#e2c79a', 25, 36, 2, 5); for (const y of [37, 39]) { r('#c9b28a', 13, y, 10, 1); r('#c9b28a', 29, y, 10, 1); }
		if (pg) r('#fffaf0', 25, 34, 8, 6);
		r('#ffd45e', 44, 6, 6, 4); r('#fff2b0', 45, 7, 4, 2); r('#8d8a99', 46, 10, 2, 6); if (Math.sin(t * 4) > 0) r('#fff8d0', 42, 4, 1, 1);
	},
	/* نعسانين: راسها على كتفه، وبطانية، وززز */
	sleepy(r, t) {
		const b = Math.round(Math.sin(t * 1.4) * 0.6);
		cs(r, 3, 17 + b, { eyes: 'shut', wear: ['night'], fit: 'pajama' }); cw(nod(at(r, 0, 0), -3, 2, 41), 22, 17 - b, { eyes: 'shut', blush: true, fit: 'pajama', wear: ['night'] });
		for (let x = 2; x < 50; x++) { const y = 40 + Math.round(Math.sin(x / 6) * 1); r('#7d8fe6', x, y, 1, 50 - y); r('#9aaaf2', x, y, 1, 1); if (x % 6 === 0) r('#ffd45e', x, y + 4); }
		for (let i = 0; i < 3; i++) { const p = (t * 0.35 + i / 3) % 1, X = 34 + p * 12, Y = 14 - p * 12, n = 2 + i, c = `rgba(150,170,255,${1 - p})`; r(c, X, Y, n); r(c, X, Y + n - 1, n); for (let k = 1; k < n - 1; k++) r(c, X + n - 1 - k, Y + k); }
	},
	/* شمسية واحدة ومطر */
	rain(r, t) {
		for (let i = 0; i < 12; i++) { const p = (t * 1.6 + rnd(i)) % 1, x = 2 + rnd(i + 3) * 48; if (p < 0.35 || x < 6 || x > 46) r('#8fd3ff', x, p * 52, 1, 3); }
		for (let i = 0; i < 9; i++) { const w = Math.round(22 * Math.sqrt(1 - ((8 - i) / 9) ** 2)); r(i % 3 ? '#e0523f' : '#ff7a6b', 26 - w, 4 + i, w * 2, 1); } r('#a8352c', 4, 13, 44, 1); r('#3a3346', 25, 2, 2, 3);
		r('#3a3346', 25, 13, 2, 22); r('#3a3346', 23, 34, 3, 2);
		cs(r, 1, 19, { eyes: 'happy', fit: 'coat', l: 'down', r: 'front' }); cw(r, 25, 19, { eyes: 'happy', fit: 'coat', blush: true, l: 'front', r: 'down' });
	},
	/* سَنَد زعلان ووَنَس بتطبطب عليه */
	comfort(r0, t) {
		const r = at(r0, 0, -3); cs(r, 1, 18, { eyes: 'cry', l: 'front', r: 'down' });
		limb(r, [[28, 38], [24, 28], [18, 23]], '#2e272a', '#1b1719');
		cw(r, 25, 19, { eyes: 'happy', blush: true, l: 'none', r: 'down' }); hand(r, 17, 24, t, true, '#f4b797');
		const p = (t * 0.5) % 1; if (p < 0.8) { r('#ff8fa8', 40, 14 - p * 8, 5, 2); r('#ff8fa8', 41, 16 - p * 8, 3, 1); r('#ff8fa8', 42, 17 - p * 8); }
	},
	/* عيون نجوم: «جااامد» */
	wow(r0, t) {
		const r = at(r0, 0, -4), j = Math.abs(Math.round(Math.sin(t * 5) * 1.5));
		cs(r, 1, 19 - j, { eyes: 'star', l: 'up', r: 'down' }); cw(r, 25, 19 - (1 - j), { eyes: 'star', blush: true, wear: ['flower'], l: 'down', r: 'up' });
		twinkle(r, t, [[24, 6], [4, 14], [47, 10], [26, 22], [44, 30]]);
	},
	/* انفجار كوميكس. الحروف مرسومة بإيدينا */
	pow(r, t) {
		const a0 = Math.sin(t * 2.2) * 0.05, z = 1 + 0.05 * Math.max(0, Math.sin(t * 6)), pt = (k: number, i: number) => { const a = a0 + (i / 22) * Math.PI * 2, R0 = (i % 2 ? 15 + (i % 4) : 24 - ((i * 7) % 5)) * k * z; return [25.5 + Math.cos(a) * R0 * 1.02, 25.5 + Math.sin(a) * R0 * 0.94]; };
		const poly = (c: string, k: number, dx = 0, dy = 0, dot = '') => { const P = Array.from({ length: 22 }, (_, i) => pt(k, i)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let ins = false; for (let i = 0, j = 21; i < 22; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if (ay > y - dy !== by > y - dy && x - dx < ((bx - ax) * (y - dy - ay)) / (by - ay) + ax) ins = !ins; } if (ins) r(dot && (x + y) % 4 === 0 && (x - y + 80) % 4 === 0 ? dot : c, x, y); } };
		poly('#3a0f14', 1, 1, 2); poly('#d9252f', 1, 0, 0, '#a8141f'); poly('#ffce3a', 0.76, 0, 0, '#ffb01f');
		const L = [['#####.', '##..##', '##..##', '##..##', '#####.', '##....', '##....', '##....'], ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'], ['##...##', '##...##', '##...##', '##.#.##', '##.#.##', '#######', '###.###', '##...##'], ['##', '##', '##', '##', '##', '..', '##', '##']];
		for (const [c, dx, dy, grow] of [[INK, 0, 0, 1], ['#fff', 0, 0, 0]] as const) { let X = 13; L.forEach((g, li) => { const Y = 21 + [1, 0, -1, -2][li]; g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') r(c, X + x - grow + dx, Y + y - grow + dy, 1 + grow * 2, 1 + grow * 2 + (grow ? 1 : 0)); })); X += g[0].length + 1; }); }
	},
	/* سَنَد والدنيا ولعت */
	fire(r, t) {
		const T = Math.floor(t * 12) / 12;
		const flame = (n: number, base: number, amp: number, cols: string[]) => { for (let x = 2; x < 50; x++) { const e = Math.sin(((x - 2) / 48) * Math.PI), h = (base + amp * Math.sin(x * 0.55 + T * 7 + n) + amp * 0.7 * Math.sin(x * 1.3 - T * 11 + n * 2)) * (0.45 + 0.55 * e); r(cols[0], x, 50 - h, 1, h); r(cols[1], x, 50 - h * 0.72, 1, h * 0.72); } };
		flame(0, 36, 6, ['#e2381f', '#ff7a1f']);
		const sh = Math.round(Math.sin(t * 30)); sanad(at(r, 13 + sh, 14 + Math.round(Math.sin(t * 13))), { eyes: 'wide', mouth: 'none', l: 'up', r: 'up' });
		const m = at(r, 13 + sh, 14 + Math.round(Math.sin(t * 13))); m('#5b1015', 9, 15, 6, 3); m('#e0705f', 10, 17, 4); m('#fff', 10, 15, 4);
		flame(3, 11, 4, ['#ff9a1f', '#ffe06b']);
		for (let i = 0; i < 7; i++) { const p = (t * 0.9 + rnd(i)) % 1; r(p > 0.6 ? '#e2381f' : '#ffb03a', 5 + rnd(i + 4) * 42 + Math.sin(p * 9) * 2, 26 - p * 24, 2, 2); }
	},
	/* وَنَس بتعمل قلب بدراعاتها */
	heart(r, t) {
		const b = 1 + 0.05 * Math.sin(t * 5), hit = (x: number, y: number, k: number) => { const X = (x - 25.5) / (15.5 * k * b), Y = -(y - 16) / (13.5 * k * b); return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 * 1.15 < 0; };
		for (let y = 0; y < 36; y++) for (let x = 0; x < N; x++) if (hit(x, y, 1.12)) r(hit(x, y, 0.84) ? (x + y < 28 ? '#ff9db3' : '#ff5f85') : x < 25 ? '#3a3135' : '#2e272a', x, y);
		r('#f4b797', 21, 6, 9, 4); r('#f4b797', 23, 9, 5, 2); r('#cf8f70', 25, 6, 1, 5); // الإيدين بيتقابلوا
		wanas(at(r, 13, 19 + Math.round(Math.sin(t * 5) * 0.6)), { eyes: 'happy', mouth: 'smile', l: 'up', r: 'up' });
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
	/* قهوة الصبح والجرنال على ترابيزة خشب */
	news(r, t) {
		for (let y = 36; y < 50; y++) r(y < 38 ? '#b07a4c' : y % 4 ? '#8a5b3c' : '#7a4c30', 1, y, 50, 1);
		const f = Math.round(Math.sin(t * 1.5));
		for (let y = 0; y < 20; y++) r(y < 2 ? '#d9d2c2' : '#f1ece0', 3 + Math.round(y * 0.15), 18 + y, 26, 1);
		r(INK, 6, 21, 15, 3); r('#f1ece0', 7, 22, 2, 1); r('#f1ece0', 11, 22, 2, 1); r('#f1ece0', 16, 22, 2, 1);
		for (let i = 0; i < 4; i++) r('#9a948a', 7 + Math.round(i * 0.15), 27 + i * 2, 10, 1); r('#c9c2b4', 20, 27, 7, 6); r('#7a7468', 21, 28, 5, 1);
		for (let i = 0; i < 3; i++) r('#9a948a', 20 + Math.round(i * 0.2), 35 + i * 2 - 1, 7, 1);
		r('#d9d2c2', 14 + f, 16, 16, 3); r('#f1ece0', 15 + f, 16, 14, 1); // طرف الجرنال بيرفرف
		r('#e8e2d6', 30, 42, 18, 3); r('#cfc7b8', 31, 44, 16, 1);
		r('#f4f1ea', 32, 28, 13, 14); r('#d9d2c2', 32, 40, 13, 2); r('#f4f1ea', 44, 31, 4, 2); r('#f4f1ea', 46, 33, 2, 4); r('#f4f1ea', 44, 36, 4, 2);
		r('#6b3d22', 33, 28, 11, 2); r('#c9905f', 35, 28, 7, 1); r('#e7c995', 37, 28, 3, 1);
		for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; r(`rgba(255,255,255,${0.9 - p})`, 35 + i * 3 + Math.round(Math.sin(p * 7 + i) * 2), 24 - p * 18, 2, 3); }
	},
	/* ساعة جيب، العقرب بيلف والسلسلة بتتهز */
	watch(r, t) {
		const sw = Math.sin(t * 2.4) * 0.12, cx = 26 + Math.round(Math.sin(sw) * 6), cy = 30;
		for (let i = 0; i < 9; i++) { const k = i / 9; r(i % 2 ? '#b8862c' : '#e8bd52', 26 + Math.round((cx - 26) * k), 3 + Math.round(9 * k), 2, 2); }
		r('#b8862c', cx - 3, 10, 6, 4); r('#e8bd52', cx - 2, 10, 4, 1); r('#e8bd52', cx - 2, 14, 4, 3);
		disc(r, '#8a6420', cx, cy, 16); disc(r, '#e8bd52', cx, cy, 15); disc(r, '#b8862c', cx, cy, 13); disc(r, '#fbf6ea', cx, cy, 12); disc(r, '#efe6d2', cx + 2, cy + 2, 10);
		for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = i % 3 ? 10 : 9; r(INK, cx + Math.round(Math.sin(a) * d), cy - Math.round(Math.cos(a) * d), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
		const hand = (a: number, L: number, c: string, w: number) => { for (let d = 0; d <= L; d++) r(c, cx + Math.round(Math.sin(a) * d), cy - Math.round(Math.cos(a) * d), w, w); };
		hand(t * 0.15, 5, INK, 2); hand(t * 1.2, 8, INK, 1); hand(Math.floor(t * 2) * (Math.PI / 30) * 4, 9, '#d9252f', 1);
		r('#d9252f', cx, cy, 2, 2); r('#fff', cx - 8, cy - 9, 3, 2); r('#fff', cx - 10, cy - 7, 2, 2);
	},
	/* علم النهاية: سَنَد ووَنَس ماسكينه سوا ومبسوطين */
	flag(r, t) {
		const h = (k: number) => Math.abs(Math.round(Math.sin(t * 4 + k) * 1.5));
		r('#8d8a99', 25, 2, 2, 30); r('#ffd45e', 24, 1, 4, 2);
		for (let y = 0; y < 12; y++) for (let x = 0; x < 20; x++) { const w = Math.round(Math.sin(x * 0.4 - t * 6) * 1.5 * (x / 20)); r(((x >> 2) + (y >> 2)) % 2 ? '#f4f1ea' : INK, 27 + x, 3 + y + w); }
		sanad(at(r, 2, 20 - h(0)), { eyes: 'joy', l: 'down', r: 'up' });
		wanas(at(r, 26, 20 - h(1.4)), { eyes: 'happy', mouth: 'open', l: 'up', r: 'up' });
		for (let i = 0; i < 6; i++) { const p = (t * 0.5 + rnd(i)) % 1; r(['#ffd45e', '#ff8fa8', '#7fd6ff'][i % 3], 4 + rnd(i + 3) * 44, p * 24, 2, 1); }
	},
	/* بدلة الموزة: لما تغلط في حاجة سهلة */
	banana(r, t) {
		const k = Math.sin(t * 5), h = Math.round(Math.abs(k));
		sanad(at(r, 0, 19 - h), { fit: 'banana', eyes: 'happy', l: 'down', r: k > 0 ? 'up' : 'out' });
		wanas(at(r, 25, 19 - (1 - h)), { fit: 'banana', eyes: 'joy', mouth: 'open', l: k > 0 ? 'out' : 'up', r: 'down' });
		const p = (t * 0.8) % 1; if (p < 0.7) { r('#f6d34a', 20 + p * 10, 48 - Math.sin(p * 4.4) * 10, 6, 2); r('#a86a24', 25 + p * 10, 47 - Math.sin(p * 4.4) * 10, 1, 1); }
		for (const [i, x] of [[0, 3], [1, 46]]) if (Math.sin(t * 6 + i * 3) > 0.2) { r(INK, x, 8, 1, 4); r(INK, x - 1, 13, 3, 1); }
	},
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
	draw(id: Drawn, t: number) {
		const a = this.art.getContext('2d')!, s = this.sil.getContext('2d')!, g = this.el.getContext('2d')!, k = this.k, S = N * k;
		a.clearRect(0, 0, N, N); ART[id](pen(a), t);
		s.globalCompositeOperation = 'copy'; s.drawImage(this.art, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, N, N);
		g.imageSmoothingEnabled = false; g.clearRect(0, 0, this.el.width, this.el.height);
		for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (Math.abs(x) + Math.abs(y) < 4 && (x || y)) g.drawImage(this.sil, (3 + x) * k, (3 + y) * k, S, S);
		g.drawImage(this.art, 3 * k, 3 * k, S, S);
	}
}
