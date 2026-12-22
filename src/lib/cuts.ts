/* لقطات شيت الإطلاق: دايرة واحدة ثابتة في مكانها وكل نص ثانية بتبقى حاجة تانية من عالم التجارة
   (ساعة امتحان ← جنيه ← رسمة إحصاء ← نيشان تسويق ← ختم قانون ← صوت سَنَد ← شمس الهرم ← قمر)، وبعدها بيبدأ مشهد الزحليقة. */
type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const out = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
export const CUT = 0.4;
const HOLD = 1.1; /* آخر لقطة (0.6) بتاخد وقتها */
const spring = (p: number) => 1 - Math.exp(-6 * p) * Math.cos(11 * p);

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
	{ a: '#f7f1e6', b: '#cfc2ae', d(g, r, p) { // ساعة الامتحان
		disc(g, r, '#fffaf0'); ring(g, r, r * 0.07, '#1f1b18');
		for (let i = 0; i < 60; i++) { g.save(); g.rotate((i * TAU) / 60); g.fillStyle = '#1f1b18'; const b = i % 5 === 0; g.fillRect(b ? -r * 0.02 : -r * 0.007, -r * 0.9, b ? r * 0.04 : r * 0.014, b ? r * 0.15 : r * 0.07); g.restore(); }
		g.fillStyle = '#1f1b18'; g.font = `700 ${r * 0.24}px 'Plex Ar', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
		for (const [t, a] of [['12', 0], ['3', 1], ['6', 2], ['9', 3]] as const) g.fillText(t, Math.sin((a * TAU) / 4) * r * 0.6, -Math.cos((a * TAU) / 4) * r * 0.6);
		g.lineCap = 'round'; g.strokeStyle = '#1f1b18'; g.lineWidth = r * 0.06; line(g, [0, 0, -r * 0.3, -r * 0.24]); g.stroke();
		g.save(); g.rotate(-0.5 + out(p) * 1.4); g.strokeStyle = '#d97757'; g.lineWidth = r * 0.035; line(g, [0, r * 0.18, 0, -r * 0.78]); g.stroke(); g.restore(); disc(g, r * 0.07, '#d97757');
	} },
	{ a: '#332d28', b: '#0f0d0c', d(g, r, p) { // جنيه دهب
		g.save(); g.rotate(p * 0.25);
		for (let i = 0; i < 90; i++) { g.save(); g.rotate((i * TAU) / 90); g.fillStyle = i % 2 ? '#6b5f50' : '#f3ead9'; g.fillRect(-r * 0.022, -r * 1.0, r * 0.044, r * 0.09); g.restore(); }
		g.restore();
		disc(g, r * 0.95, ball(g, r, ['#fffaf0', '#e9dcc6', '#b3a48c', '#6b5f50'])); ring(g, r * 0.8, r * 0.025, '#857763'); ring(g, r * 0.77, r * 0.012, '#fffaf0');
		for (let i = 0; i < 44; i++) { g.save(); g.rotate((i * TAU) / 44); disc2(g, 0, -r * 0.87, r * 0.017, '#857763'); g.restore(); }
		g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${r * 0.62}px 'Plex Ar', sans-serif`;
		g.fillStyle = '#6b5f50'; g.fillText('جنيه', 0, r * 0.03); g.fillStyle = '#fffaf0'; g.fillText('جنيه', -r * 0.015, 0);
		g.save(); g.beginPath(); g.arc(0, 0, r * 0.95, 0, TAU); g.clip(); g.rotate(0.5); g.fillStyle = 'rgba(255,255,255,.38)'; g.fillRect(-r * 1.6 + p * r * 3, -r * 1.5, r * 0.34, r * 3); g.restore();
	} },
	{ a: '#f7f1e6', b: '#cfc2ae', d(g, r, p, w, h) { // إحصاء
		g.strokeStyle = 'rgba(60,48,38,.12)'; g.lineWidth = 1; for (let x = -w; x < w; x += r / 6) { line(g, [x, -h, x, h]); g.stroke(); line(g, [-w, x, w, x]); g.stroke(); }
		let a = -TAU / 4; const k = out(p * 1.6);
		[[0.38, '#1f1b18'], [0.24, '#d97757'], [0.2, '#a89880'], [0.18, '#6d6153']].forEach(([f, c], i) => {
			const e = a + (f as number) * TAU * k, m = (a + e) / 2, o = i === 1 ? r * 0.1 * k : 0;
			g.fillStyle = c as string; g.beginPath(); g.moveTo(Math.cos(m) * o, Math.sin(m) * o); g.arc(Math.cos(m) * o, Math.sin(m) * o, r, a, e); g.fill(); a = e;
		});
		disc(g, r * 0.46, '#f7f1e6'); g.fillStyle = '#1f1b18'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${r * 0.29}px 'Plex Ar', sans-serif`; g.fillText(Math.round(100 * k) + '%', 0, r * 0.03);
	} },
	{ a: '#e08a68', b: '#a34a2d', d(g, r, p) { // نيشان
		['#f7f1e6', '#1f1b18', '#f7f1e6', '#1f1b18', '#f7f1e6', '#1f1b18'].forEach((c, i) => disc(g, r * (1 - i * 0.172), c));
		const k = out(p * 2.6), d = (1 - k) * r * 2; g.save(); g.translate(d, -d); g.rotate(-0.78 + Math.sin(p * 40) * 0.05 * (1 - p)); g.lineCap = 'round';
		g.strokeStyle = '#d97757'; g.lineWidth = r * 0.055; line(g, [0, 0, r * 1.15, 0]); g.stroke(); g.fillStyle = '#d97757';
		for (const s of [-1, 1]) { line(g, [r * 0.82, 0, r * 1.02, s * r * 0.17, r * 1.34, s * r * 0.17, r * 1.15, 0]); g.fill(); } g.restore();
	} },
	{ a: '#332d28', b: '#0f0d0c', d(g, r, p) { // ختم القانون
		g.save(); const k = 1 + (1 - out(p * 3)) * 0.35; g.scale(k, k);
		g.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, q = r * (1 + 0.035 * Math.sin(a * 7) + 0.025 * Math.sin(a * 11 + 2)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
		g.fillStyle = ball(g, r, ['#f0a582', '#d97757', '#b35536', '#7c3520']); g.fill(); ring(g, r * 0.8, r * 0.05, '#9a4428'); ring(g, r * 0.77, r * 0.015, '#f6c0a6');
		for (const [c, o] of [['#7c3520', r * 0.02], ['#fff3e6', 0]] as const) { // ميزان
			g.strokeStyle = c; g.lineWidth = r * 0.055; g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); g.translate(o, o);
			line(g, [0, -r * 0.48, 0, r * 0.42]); g.stroke(); line(g, [-r * 0.24, r * 0.44, r * 0.24, r * 0.44]); g.stroke();
			const t = Math.sin(p * 9) * 0.1 * (1 - p); g.save(); g.translate(0, -r * 0.34); g.rotate(t); line(g, [-r * 0.46, 0, r * 0.46, 0]); g.stroke();
			for (const s of [-1, 1]) { g.save(); g.translate(s * r * 0.46, 0); g.rotate(-t); g.lineWidth = r * 0.03; line(g, [-r * 0.17, r * 0.42, 0, 0, r * 0.17, r * 0.42]); g.stroke(); g.lineWidth = r * 0.055; g.beginPath(); g.arc(0, r * 0.42, r * 0.19, 0, Math.PI); g.stroke(); g.restore(); } g.restore(); g.restore();
		}
		g.restore();
	} },
	{ a: '#f7f1e6', b: '#cfc2ae', d(g, r, p) { // صوت سَنَد
		g.save(); for (let i = 0; i < 72; i++) { const v = 0.12 + 0.5 * Math.abs(Math.sin(i * 0.9 + p * 9) * Math.sin(i * 0.37 + p * 5)); g.save(); g.rotate((i * TAU) / 72); g.fillStyle = '#1f1b18'; g.beginPath(); g.roundRect(-r * 0.018, -r * (1.06 + v), r * 0.036, r * v, r * 0.018); g.fill(); g.restore(); } g.restore();
		disc(g, r, ball(g, r, ['#f0a582', '#d97757', '#c4623f', '#8a3d23'])); g.fillStyle = '#fff';
		for (let i = -2; i <= 2; i++) { const v = r * (0.22 + 0.5 * Math.abs(Math.sin(p * 11 + i * 1.7))); g.beginPath(); g.roundRect(i * r * 0.2 - r * 0.05, -v / 2, r * 0.1, v, r * 0.05); g.fill(); }
	} },
	{ a: '#e08a68', b: '#a34a2d', d(g, r, p, w, h) { // شمس الهرم
		for (let i = 0; i < 28; i++) { g.save(); g.rotate((i * TAU) / 28 + p * 0.2); g.fillStyle = 'rgba(255,243,230,.13)'; line(g, [0, 0, -r * 0.16, -w, r * 0.16, -w]); g.fill(); g.restore(); }
		disc(g, r, ball(g, r, ['#fffaf0', '#f7f1e6', '#e6d8c2'])); const y = r * 0.95, dx = -p * r * 0.12;
		for (const [x, s] of [[r * 1.15, 0.85], [-r * 0.15, 1.35]]) { const t = r * s; g.fillStyle = '#3a312a'; line(g, [x + dx, y - t, x + dx - t * 1.05, y, x + dx + t * 0.3, y]); g.fill(); g.fillStyle = '#1f1b18'; line(g, [x + dx, y - t, x + dx + t * 0.3, y, x + dx + t * 1.05, y]); g.fill(); }
		g.fillStyle = '#171412'; g.fillRect(-w, y - 1, w * 2, h);
	} },
	{ a: '#332d28', b: '#0f0d0c', d(g, r, p, w, h) { // قمر وتلج
		for (let i = 0; i < 70; i++) { disc2(g, (rnd(i) - 0.5) * w, (rnd(i + 200) - 0.5) * h + p * 40 * rnd(i + 9), 0.8 + rnd(i + 80) * 2.4, `rgba(255,255,255,${0.3 + rnd(i + 5) * 0.7})`); }
		g.shadowColor = '#e9dcc6'; g.shadowBlur = r * 0.5; disc(g, r, ball(g, r, ['#ffffff', '#f3ead9', '#c4b59e'])); g.shadowBlur = 0;
		g.save(); g.rotate(p * 0.5); g.strokeStyle = '#d97757'; g.lineCap = 'round'; g.lineWidth = r * 0.055;
		for (let i = 0; i < 6; i++) { g.save(); g.rotate((i * TAU) / 6); line(g, [0, 0, 0, -r * 0.72]); g.stroke(); for (const q of [0.34, 0.54]) { line(g, [-r * 0.15, -r * (q + 0.13), 0, -r * q, r * 0.15, -r * (q + 0.13)]); g.stroke(); } g.restore(); } g.restore();
	} },
	{ a: '#e08a68', b: '#a34a2d', d(g, r, p) { // تروس الإنتاج
		const gear = (x: number, y: number, q: number, n: number, a: number, c: string, c2: string) => {
			g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c;
			for (let i = 0; i < n; i++) { g.save(); g.rotate((i * TAU) / n); g.beginPath(); g.roundRect(-q * 0.13, -q * 1.17, q * 0.26, q * 0.4, q * 0.05); g.fill(); g.restore(); }
			disc(g, q, c); ring(g, q * 0.72, q * 0.05, c2); disc(g, q * 0.3, c2); g.restore();
		};
		const a = out(p) * 1.5;
		gear(r * 0.92, -r * 0.86, r * 0.46, 9, -a * 1.75 + 0.2, '#f7f1e6', '#d97757');
		gear(-r * 0.95, r * 0.82, r * 0.4, 8, -a * 2, '#f0c3ab', '#a34a2d');
		gear(0, 0, r * 0.84, 16, a, '#1f1b18', '#f0a582');
	} },
	{ a: '#f7f1e6', b: '#cfc2ae', d(g, r, p) { // ورقة المقالي: السطور بتتكتب والمهم بيتعلّم
		g.save(); g.rotate(-0.05 + 0.05 * out(p)); g.shadowColor = 'rgba(60,40,25,.35)'; g.shadowBlur = r * 0.2; g.fillStyle = '#fffaf0';
		g.beginPath(); g.roundRect(-r * 0.85, -r * 1.1, r * 1.7, r * 2.2, r * 0.1); g.fill(); g.shadowBlur = 0;
		for (let i = 0; i < 6; i++) {
			const y = -r * 0.78 + i * r * 0.31, k = out(p * 3.2 - i * 0.32), len = r * (i === 5 ? 0.7 : 1.35) * k;
			if (i % 2) { g.fillStyle = 'rgba(217,119,87,.38)'; g.fillRect(r * 0.4 - r * 0.62 * out(p * 3.2 - i * 0.32 - 0.4), y - r * 0.09, r * 0.62 * out(p * 3.2 - i * 0.32 - 0.4), r * 0.18); }
			g.fillStyle = '#1f1b18'; g.beginPath(); g.roundRect(r * 0.68 - len, y - r * 0.032, len, r * 0.064, r * 0.03); g.fill();
		}
		g.restore();
	} },
	{ a: '#332d28', b: '#0f0d0c', d(g, r, p) { // علامة الصح بتترسم
		const k = out(p * 2.4); disc(g, r, ball(g, r, ['#f0a582', '#d97757', '#b35536']));
		for (let i = 0; i < 2; i++) ring(g, r * (1 + (0.25 + i * 0.28) * k), r * 0.025 * (1.2 - k) + 1, `rgba(240,165,130,${0.8 - 0.6 * k})`);
		g.strokeStyle = '#fffaf0'; g.lineWidth = r * 0.17; g.lineCap = 'round'; g.lineJoin = 'round';
		const m = Math.min(1, k * 3), n = Math.max(0, (k - 1 / 3) * 1.5);
		line(g, [-r * 0.44, r * 0.04, -r * 0.44 + r * 0.3 * m, r * 0.04 + r * 0.32 * m]); if (n) g.lineTo(-r * 0.14 + r * 0.62 * n, r * 0.36 - r * 0.72 * n); g.stroke();
	} },
	{ a: '#e08a68', b: '#a34a2d', d(g, r, p, w, h) { // 0.6 بتخبط: نجوم بتطير وموجات، وفي الآخر بنعدّي من جواها
		const hit = Math.min(1, p / 0.35), k = spring(hit), go = Math.max(0, (p - 0.82) / 0.18);
		for (let i = 0; i < 36; i++) { g.save(); g.rotate((i * TAU) / 36 + p * 0.12); g.fillStyle = i % 2 ? 'rgba(255,243,230,.16)' : 'rgba(31,27,24,.10)'; line(g, [0, 0, -r * 0.2, -h, r * 0.2, -h]); g.fill(); g.restore(); }
		for (let i = 0; i < 3; i++) ring(g, r * (0.6 + out(p * 1.6 - i * 0.14) * (1.2 + i * 0.7)), 3, `rgba(255,250,240,${0.7 * (1 - out(p * 1.6 - i * 0.14))})`);
		for (let i = 0; i < 46; i++) {
			const a = rnd(i) * TAU, d = r * (0.7 + out(p * 1.3) * (0.7 + rnd(i + 50) * 2.4)), q = r * (0.03 + rnd(i + 90) * 0.05);
			g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d + p * p * r * 0.5); g.rotate(a + p * 6); g.fillStyle = ['#fffaf0', '#1f1b18', '#f6c0a6'][i % 3]; g.fillRect(-q, -q * 0.5, q * 2, q); g.restore();
		}
		g.save(); const z = (2.6 - 1.6 * k) * (1 + go * go * 9); g.scale(z, z); g.rotate(-0.06 * (1 - k)); g.globalAlpha = Math.min(1, hit * 5) * (1 - go * 0.6);
		g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.font = `700 ${r * 1.35}px 'Plex Ar', sans-serif`;
		g.fillStyle = '#7c3520'; g.fillText('0.6', r * 0.045, r * 0.055); g.fillStyle = '#fffaf0'; g.fillText('0.6', 0, 0);
		g.direction = 'rtl'; g.font = `700 ${r * 0.32}px 'Plex Ar', sans-serif`; g.fillStyle = '#1f1b18'; g.fillText('دُفعة', 0, -r * 0.88); g.restore();
		if (go) { g.fillStyle = `rgba(255,250,240,${go * go})`; g.fillRect(-w * 2, -h * 2, w * 4, h * 4); }
	} }
];
/* الترتيب: ساعة، تروس، جنيه، مقالي، نيشان، ختم، صح، إحصاء، صوت، شمس، قمر، 0.6 */
const ORDER = [0, 8, 1, 9, 3, 4, 10, 2, 5, 6, 7, 11];
function disc2(g: C, x: number, y: number, r: number, c: string) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

/** بيرسم اللقطة اللي عند الثانية t؛ بيرجّع false لما اللقطات تخلص */
export function drawCuts(g: C, w: number, h: number, t: number): boolean {
	if (t >= CUTS_END) return false;
	const i = Math.min(ORDER.length - 1, Math.floor(t / CUT)), end = i === ORDER.length - 1;
	const p = (t - i * CUT) / (end ? HOLD : CUT), s = S[ORDER[i]], e = 1 - out(p * 2);
	g.save(); bg(g, w, h, s.a, s.b);
	g.translate(w / 2, h * 0.5);
	/* كل لقطة بتدخل بحركة غير اللي قبلها: زووم، لفّة، من الجنب، من تحت */
	if (!end) {
		const m = i % 4, z = 1 + (m === 0 ? 0.28 : m === 1 ? -0.16 : 0.05) * e + p * 0.05;
		if (m === 1) g.rotate(-0.3 * e); if (m === 2) g.translate(w * 0.22 * e, 0); if (m === 3) g.translate(0, h * 0.1 * e);
		g.scale(z, z);
	}
	s.d(g, Math.min(h * 0.33, w * 0.33), p, w, h); g.restore();
	return true;
}
export const CUTS_END = (ORDER.length - 1) * CUT + HOLD;
