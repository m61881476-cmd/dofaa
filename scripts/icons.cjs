// بيطلّع أيقونات دُفعة (PNG) من نفس شكل اللوجو. التشغيل: node scripts/icons.cjs (محتاج playwright)
const { chromium } = require('playwright');
const { readFileSync, writeFileSync } = require('node:fs');
const src = readFileSync('src/lib/glyphs.ts', 'utf8');
const DAL = JSON.parse(src.match(/DAL = \{ d: (".*?"), box/)[1]);
const box = JSON.parse(src.match(/DAL = \{ d: ".*?", box: (\[.*?\])/)[1]);
const s = 0.68, tx = 500 - (box[0] + box[2] / 2) * s;
const mark = (ink = '#3F4A30', dot = '#F2B694') => `<path d="${DAL}" transform="translate(${tx} 690) scale(${s})" fill="${ink}"/><circle cx="408" cy="250" r="78" fill="${dot}"/>`;
const svg = ({ rx = 0, zoom = 1, bg = '#F1E1D3', ink, dot } = {}) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${bg ? `<rect width="1000" height="1000" rx="${rx}" fill="${bg}"/>` : ''}<g transform="translate(500 500) scale(${zoom}) translate(-500 -500)">${mark(ink, dot)}</g></svg>`;
writeFileSync('static/favicon.svg', svg({ rx: 225 }));
const out = [
	['icon-192.png', 192, svg()],
	['icon-512.png', 512, svg()],
	['maskable-512.png', 512, svg({ zoom: 0.78 })],
	['apple-touch-icon.png', 180, svg()],
	['favicon-32.png', 32, svg({ rx: 225, zoom: 1.12 })],
	['badge-96.png', 96, svg({ bg: '', ink: '#fff', dot: '#fff', zoom: 1.15 })]
];
(async () => {
const b = await chromium.launch();
const p = await b.newPage();
for (const [name, size, s] of out) {
	await p.setViewportSize({ width: size, height: size });
	await p.setContent(`<html><body style="margin:0;background:transparent">${s.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
	await p.screenshot({ path: `static/icons/${name}`, omitBackground: true });
}
await b.close();
console.log('icons ok');
})();
