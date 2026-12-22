/* لقطات شيت الإطلاق: دايرة واحدة ثابتة في مكانها وكل نص ثانية بتبقى حاجة تانية من عالم التجارة
   (ساعة امتحان ← جنيه ← رسمة إحصاء ← نيشان تسويق ← ختم قانون ← صوت سَنَد ← شمس الهرم ← قمر)، وبعدها بيبدأ مشهد الزحليقة. */
type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const out = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
export const CUT = 0.46;

function bg(g: C, w: number, h: number, a: string, b: string) {
	const l = g.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, w * 0.75);
	l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, h);
}
const disc = (g: C, r: number, fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); };
const ring = (g: C, r: number, w: number, s: string) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
const line = (g: C, pts: number[]) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); };
function ball(g: C, r: number, stops: string[]) {
	const l = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r);
	stops.forEach((s, i) => l.addColorStop(i / (stops.length - 1), s)); return l;
}
const rnd = (n: number) => { const s = Math.sin(n * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s); };

type Scene = { a: string; b: string; d: (g: C, r: number, p: number, w: number, h: number) => void };
const S: Scene[] = [
	{ a: '#bfe9c4', b: '#3f8f6b', d(g, r, p) { // ساعة الامتحان
		disc(g, r, '#f3f8e6'); ring(g, r, r * 0.07, '#17382c');
		for (let i = 0; i < 60; i++) { g.save(); g.rotate((i * TAU) / 60); g.fillStyle = '#17382c'; const b = i % 5 === 0; g.fillRect(b ? -r * 0.02 : -r * 0.007, -r * 0.9, b ? r * 0.04 : r * 0.014, b ? r * 0.15 : r * 0.07); g.restore(); }
		g.fillStyle = '#17382c'; g.font = `700 ${r * 0.24}px 'Plex Ar', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
		for (const [t, a] of [['12', 0], ['3', 1], ['6', 2], ['9', 3]] as const) g.fillText(t, Math.sin((a * TAU) / 4) * r * 0.6, -Math.cos((a * TAU) / 4) * r * 0.6);
		g.lineCap = 'round'; g.strokeStyle = '#17382c'; g.lineWidth = r * 0.06; line(g, [0, 0, -r * 0.3, -r * 0.24]); g.stroke();
		g.save(); g.rotate(-0.5 + out(p) * 1.4); g.strokeStyle = '#e0573c'; g.lineWidth = r * 0.035; line(g, [0, r * 0.18, 0, -r * 0.78]); g.stroke(); g.restore(); disc(g, r * 0.07, '#e0573c');
	} },
	{ a: '#2c4fb8', b: '#0b1440', d(g, r, p) { // جنيه دهب
		g.save(); g.rotate(p * 0.25);
		for (let i = 0; i < 90; i++) { g.save(); g.rotate((i * TAU) / 90); g.fillStyle = i % 2 ? '#8d5a10' : '#ffd877'; g.fillRect(-r * 0.022, -r * 1.0, r * 0.044, r * 0.09); g.restore(); }
		g.restore();
		disc(g, r * 0.95, ball(g, r, ['#fff3bd', '#f6c445', '#c98a1a', '#8d5a10'])); ring(g, r * 0.8, r * 0.025, '#9a640f'); ring(g, r * 0.77, r * 0.012, '#ffe79c');
		for (let i = 0; i < 44; i++) { g.save(); g.rotate((i * TAU) / 44); disc2(g, 0, -r * 0.87, r * 0.017, '#9a640f'); g.restore(); }
		g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${r * 0.62}px 'Plex Ar', sans-serif`;
		g.fillStyle = '#8d5a10'; g.fillText('جنيه', 0, r * 0.03); g.fillStyle = '#fff0b0'; g.fillText('جنيه', -r * 0.015, 0);
		g.save(); g.beginPath(); g.arc(0, 0, r * 0.95, 0, TAU); g.clip(); g.rotate(0.5); g.fillStyle = 'rgba(255,255,255,.38)'; g.fillRect(-r * 1.6 + p * r * 3, -r * 1.5, r * 0.34, r * 3); g.restore();
	} },
	{ a: '#fff6e2', b: '#e9c894', d(g, r, p, w, h) { // إحصاء
		g.strokeStyle = 'rgba(70,90,160,.2)'; g.lineWidth = 1; for (let x = -w; x < w; x += r / 6) { line(g, [x, -h, x, h]); g.stroke(); line(g, [-w, x, w, x]); g.stroke(); }
		let a = -TAU / 4; const k = out(p * 1.6);
		[[0.38, '#2d4bd6'], [0.24, '#ef6a4a'], [0.2, '#f4b63f'], [0.18, '#2fa08c']].forEach(([f, c], i) => {
			const e = a + (f as number) * TAU * k, m = (a + e) / 2, o = i === 1 ? r * 0.1 * k : 0;
			g.fillStyle = c as string; g.beginPath(); g.moveTo(Math.cos(m) * o, Math.sin(m) * o); g.arc(Math.cos(m) * o, Math.sin(m) * o, r, a, e); g.fill(); a = e;
		});
		disc(g, r * 0.46, '#fff6e2'); g.fillStyle = '#1d2a63'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${r * 0.29}px 'Plex Ar', sans-serif`; g.fillText(Math.round(100 * k) + '%', 0, r * 0.03);
	} },
	{ a: '#ff8a5c', b: '#c2331f', d(g, r, p) { // نيشان
		['#fff5ea', '#d93a26', '#fff5ea', '#d93a26', '#fff5ea', '#d93a26'].forEach((c, i) => disc(g, r * (1 - i * 0.172), c));
		const k = out(p * 2.6), d = (1 - k) * r * 2; g.save(); g.translate(d, -d); g.rotate(-0.78 + Math.sin(p * 40) * 0.05 * (1 - p)); g.lineCap = 'round';
		g.strokeStyle = '#1c2340'; g.lineWidth = r * 0.055; line(g, [0, 0, r * 1.15, 0]); g.stroke(); g.fillStyle = '#ffd45e';
		for (const s of [-1, 1]) { line(g, [r * 0.82, 0, r * 1.02, s * r * 0.17, r * 1.34, s * r * 0.17, r * 1.15, 0]); g.fill(); } g.restore();
	} },
	{ a: '#8a2437', b: '#2d0913', d(g, r, p) { // ختم القانون
		g.save(); const k = 1 + (1 - out(p * 3)) * 0.35; g.scale(k, k);
		g.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, q = r * (1 + 0.035 * Math.sin(a * 7) + 0.025 * Math.sin(a * 11 + 2)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
		g.fillStyle = ball(g, r, ['#ff8d79', '#d5382f', '#9d1c1f', '#6b0e15']); g.fill(); ring(g, r * 0.8, r * 0.05, '#8a1519'); ring(g, r * 0.77, r * 0.015, '#ff9a86');
		for (const [c, o] of [['#6b0e15', r * 0.02], ['#ffc2b0', 0]] as const) { // ميزان
			g.strokeStyle = c; g.lineWidth = r * 0.055; g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); g.translate(o, o);
			line(g, [0, -r * 0.48, 0, r * 0.42]); g.stroke(); line(g, [-r * 0.24, r * 0.44, r * 0.24, r * 0.44]); g.stroke();
			const t = Math.sin(p * 9) * 0.1 * (1 - p); g.save(); g.translate(0, -r * 0.34); g.rotate(t); line(g, [-r * 0.46, 0, r * 0.46, 0]); g.stroke();
			for (const s of [-1, 1]) { g.save(); g.translate(s * r * 0.46, 0); g.rotate(-t); g.lineWidth = r * 0.03; line(g, [-r * 0.17, r * 0.42, 0, 0, r * 0.17, r * 0.42]); g.stroke(); g.lineWidth = r * 0.055; g.beginPath(); g.arc(0, r * 0.42, r * 0.19, 0, Math.PI); g.stroke(); g.restore(); } g.restore(); g.restore();
		}
		g.restore();
	} },
	{ a: '#33180d', b: '#080504', d(g, r, p) { // صوت سَنَد
		g.save(); for (let i = 0; i < 72; i++) { const v = 0.12 + 0.5 * Math.abs(Math.sin(i * 0.9 + p * 9) * Math.sin(i * 0.37 + p * 5)); g.save(); g.rotate((i * TAU) / 72); g.fillStyle = `hsl(${18 + v * 40} 95% ${52 + v * 24}%)`; g.beginPath(); g.roundRect(-r * 0.018, -r * (1.06 + v), r * 0.036, r * v, r * 0.018); g.fill(); g.restore(); } g.restore();
		disc(g, r, ball(g, r, ['#ffe0b8', '#ff9d55', '#e4602b', '#8e2b0e'])); g.fillStyle = '#fff';
		for (let i = -2; i <= 2; i++) { const v = r * (0.22 + 0.5 * Math.abs(Math.sin(p * 11 + i * 1.7))); g.beginPath(); g.roundRect(i * r * 0.2 - r * 0.05, -v / 2, r * 0.1, v, r * 0.05); g.fill(); }
	} },
	{ a: '#ffcf70', b: '#e2622c', d(g, r, p, w, h) { // شمس الهرم
		for (let i = 0; i < 28; i++) { g.save(); g.rotate((i * TAU) / 28 + p * 0.2); g.fillStyle = 'rgba(255,240,190,.2)'; line(g, [0, 0, -r * 0.16, -w, r * 0.16, -w]); g.fill(); g.restore(); }
		disc(g, r, ball(g, r, ['#fffdf0', '#fff0b4', '#ffd257'])); const y = r * 0.95, dx = -p * r * 0.12;
		for (const [x, s] of [[r * 1.15, 0.85], [-r * 0.15, 1.35]]) { const t = r * s; g.fillStyle = '#8a341d'; line(g, [x + dx, y - t, x + dx - t * 1.05, y, x + dx + t * 0.3, y]); g.fill(); g.fillStyle = '#54190f'; line(g, [x + dx, y - t, x + dx + t * 0.3, y, x + dx + t * 1.05, y]); g.fill(); }
		g.fillStyle = '#3a100b'; g.fillRect(-w, y - 1, w * 2, h);
	} },
	{ a: '#2b2a63', b: '#0a0920', d(g, r, p, w, h) { // قمر وتلج
		for (let i = 0; i < 70; i++) { disc2(g, (rnd(i) - 0.5) * w, (rnd(i + 200) - 0.5) * h + p * 40 * rnd(i + 9), 0.8 + rnd(i + 80) * 2.4, `rgba(255,255,255,${0.3 + rnd(i + 5) * 0.7})`); }
		g.shadowColor = '#cfd2ff'; g.shadowBlur = r * 0.5; disc(g, r, ball(g, r, ['#ffffff', '#ebe9ff', '#b7b2e6'])); g.shadowBlur = 0;
		g.save(); g.rotate(p * 0.5); g.strokeStyle = '#6f69b8'; g.lineCap = 'round'; g.lineWidth = r * 0.055;
		for (let i = 0; i < 6; i++) { g.save(); g.rotate((i * TAU) / 6); line(g, [0, 0, 0, -r * 0.72]); g.stroke(); for (const q of [0.34, 0.54]) { line(g, [-r * 0.15, -r * (q + 0.13), 0, -r * q, r * 0.15, -r * (q + 0.13)]); g.stroke(); } g.restore(); } g.restore();
	} }
];
function disc2(g: C, x: number, y: number, r: number, c: string) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

/** بيرسم اللقطة اللي عند الثانية t؛ بيرجّع false لما اللقطات تخلص */
export function drawCuts(g: C, w: number, h: number, t: number): boolean {
	const i = Math.floor(t / CUT); if (i >= S.length) return false;
	const p = (t % CUT) / CUT, s = S[i], z = 1 + 0.07 * (1 - out(p * 1.5));
	g.save(); bg(g, w, h, s.a, s.b);
	g.translate(w / 2, h * 0.54); g.scale(z, z); s.d(g, Math.min(h * 0.33, w * 0.3), p, w, h); g.restore();
	if (p < 0.12 && i) { g.fillStyle = `rgba(255,255,255,${0.35 * (1 - p / 0.12)})`; g.fillRect(0, 0, w, h); }
	return true;
}
export const CUTS_END = S.length * CUT;
