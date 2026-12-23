<!-- غلاف النسخة: اسمها بالإنجليزي بخط كلاسيك فوق غروب، والنيل متدوّر زي كوكب، والعيلة ماشية عليه.
     قبله حيطة شاشات: كل شاشة مشهد شغال، بتتملي واحدة واحدة وبتتقلب. onready لما الغلاف يستقر. -->
<script lang="ts">
	import Stage from './Stage.svelte';
	import { cat, marah, sanad, wanas, type R } from '#lib/px/family.ts';
	import { loop } from '#lib/px/loop.ts';
	import type { SceneId } from '#lib/px/stage.ts';
	import { onMount, untrack } from 'svelte';
	let { name, cuts = false, onready }: { name: string; cuts?: boolean; onready?: () => void } = $props();
	const REEL: SceneId[][] = [['sky', 'wave'], ['kitchen', 'clue'], ['wizard', 'disco'], ['blossom', 'rocket']];
	/* k: كام خطوة عدّت. 0..3 الشاشات بتفتح، 4..7 بتتقلب، وبعدها الغلاف (-1) */
	let k = $state(untrack(() => cuts) ? 0 : -1);
	onMount(() => {
		if (!cuts) { onready?.(); return; }
		let id = 0;
		const step = () => { k++; if (k < 10) id = window.setTimeout(step, k < 4 ? 330 : 420); else { k = -1; id = window.setTimeout(() => onready?.(), 3200); } };
		id = window.setTimeout(step, 420);
		return () => clearTimeout(id);
	});
	const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
	function sea(el: HTMLCanvasElement) {
		const g = el.getContext('2d')!, P = 3, low = document.createElement('canvas'), l = low.getContext('2d')!;
		const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], SKY = ['#e39a74', '#e7a680', '#ebb48f', '#eec19e', '#efccae', '#ead0ba'].map(hex), SEA = ['#163f63', '#1c4f79', '#24608f', '#2f73a3', '#4b8db6'].map(hex);
		let W = 0, H = 0, cx = 0, R0 = 1, top = 0, img: ImageData;
		const hy = (x: number) => top + R0 - Math.sqrt(Math.max(0, R0 * R0 - (x - cx) ** 2));
		const px = (x: number, y: number, c: number[]) => { const i = (y * W + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
		function size() {
			const b = el.parentElement!, w = Math.max(60, Math.round(b.clientWidth / P)), h = Math.max(60, Math.round(b.clientHeight / P)); if (w === W && h === H) return;
			W = w; H = h; el.width = W * 2; el.height = H * 2; low.width = W; low.height = H; cx = W / 2; R0 = Math.max(W, 130) * 1.15; top = Math.round(H * 0.62); img = l.createImageData(W, H);
			const sr = W * 0.12, sx = cx - W * 0.3, sy = hy(sx) - sr * 0.35; // الشمس نازلة في النيل
			for (let y = 0; y < H; y++) { const p = Math.max(0, (1 - y / (H * 0.8)) * 5), i = Math.min(5, Math.floor(p)); for (let x = 0; x < W; x++) px(x, y, (x - sx) ** 2 + (y - sy) ** 2 < sr * sr ? [255, 244, 220] : SKY[Math.min(5, (p - i) * 16 > BAY[(y % 4) * 4 + (x % 4)] ? i + 1 : i)]); }
		}
		const ro = new ResizeObserver(size); size();
		ro.observe(el.parentElement!);
		const stop = loop(el, (t) => {
			for (let x = 0; x < W; x++) { const h = Math.floor(hy(x)); if (h >= 0 && h < H) px(x, h, [226, 238, 238]); for (let y = Math.max(0, h + 1); y < H; y++) { const w = Math.sin(x * 0.16 + y * 0.9 + t * 1.3) + Math.sin(x * 0.07 - y * 1.7 - t * 0.8), v = (1 - (y - h) / (H * 0.42)) * 3.4 + w * 0.42; px(x, y, SEA[Math.max(0, Math.min(4, Math.floor(v + BAY[(y % 4) * 4 + (x % 4)] / 16)))]); } }
			l.putImageData(img, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0);
			/* العيلة ماشية على الأفق، بنص حجمها */
			const walk = (f: (r: R) => void, dx: number) => { const x = cx + dx; const y = hy(x); g.save(); g.translate(Math.round(x), Math.round(y) + 0.5); g.rotate(Math.asin((x - cx) / R0) ); g.scale(0.62, 0.62); g.translate(-13, -32); f((c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(a, b, w, h); }); g.restore(); }, st = t * 1.4;
			walk((r) => sanad(r, { step: st, eyes: 'happy' }), 24); walk((r) => wanas(r, { step: st + 0.3, eyes: 'happy' }), 6); walk((r) => marah(r, { step: st + 0.6, l: 'up', r: 'up', eyes: 'happy' }), -11);
			walk((r) => cat((c, x, y, w = 1, h = 1) => r(c, 22 - x - w, y + 19, w, h), t, { walk: true }), -27);
		}, 12);
		return { destroy: () => { stop(); ro.disconnect(); } };
	}
</script>

<div class="cv">
	{#if k >= 0}<div class="wall">{#each REEL as pair, i (i)}<div>{#if k >= i}{#key k >= 5 + i}<Stage id={pair[k >= 5 + i ? 1 : 0]} line={false} cover />{/key}{/if}</div>{/each}</div>
	{:else}<canvas use:sea aria-hidden="true"></canvas><h1 dir="ltr">{name}</h1>{/if}
</div>

<style>
	@font-face { font-family: 'Instrument Serif'; src: url('/fonts/instrument-serif.woff2') format('woff2'); font-display: swap; }
	.cv { position: absolute; inset: 0; overflow: hidden; background: #0c0b0e; }
	canvas { display: block; width: 100%; height: 100%; image-rendering: pixelated; animation: f 900ms ease-out both; }
	@keyframes f { from { opacity: 0; filter: brightness(2.4); } }
	.wall { position: absolute; inset: 0; display: grid; grid-template-rows: repeat(4, 1fr); gap: 3px; } .wall > div { min-height: 0; overflow: hidden; }
	h1 { position: absolute; inset: 21% 0 auto; margin: 0; text-align: center; font: 400 clamp(46px, 15vw, 74px)/1 'Instrument Serif', 'Times New Roman', serif; letter-spacing: -0.02em; color: #fff; text-shadow: 0 1px 14px rgba(150, 70, 30, 0.5); animation: ti 1500ms 350ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
	@keyframes ti { from { opacity: 0; transform: translateY(12px); filter: blur(12px); } }
	@media (prefers-reduced-motion: reduce) { canvas, h1 { animation: none; } } :global([data-calm]) canvas, :global([data-calm]) h1 { animation: none; }
</style>
