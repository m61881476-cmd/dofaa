<!-- شاشة البداية: الرسمة بس هي اللي بتترسم (خط برتقالي واحد بيلف لفة صغيرة وبعدين يطلع سهم).
     «دُفعة» بخط رقعة والإمضاء «by Muhammad» ثابتين من الأول. كلها أقل من 3 ثواني، ودوسة في أي حتة بتعدّيها.
     الخطوط والكلام من ملفات جوه التطبيق، فبتشتغل من غير نت. -->
<script lang="ts">
	import { MARK } from '#lib/mark.ts';
	let { done }: { done: () => void } = $props();
	let out = $state(false);
	let ended = false;
	function finish() {
		if (ended) return;
		ended = true;
		out = true;
		setTimeout(() => { document.documentElement.classList.remove('boot'); done(); }, 340);
	}
	/* للمراجعة بس: ?splash=1.2 بيوقّف الشاشة عند الثانية دي عشان نشوف كل لحظة لوحدها */
	const at = typeof location === 'undefined' ? NaN : parseFloat(new URLSearchParams(location.search).get('splash') ?? '');
	const still = Number.isFinite(at);
	$effect(() => {
		if (still) return;
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const t = setTimeout(finish, reduce ? 700 : 2350);
		return () => clearTimeout(t);
	});
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="splash" class:out class:still role="presentation" onclick={still ? undefined : finish} style:--t={still ? at + 's' : null}>
	<svg class="mark" viewBox="0 0 100 100" aria-label="دُفعة">
		<defs>
			<linearGradient id="spg" gradientUnits="userSpaceOnUse" x1="16" y1="68" x2="82" y2="30">
				<stop offset="0" stop-color="#d9653d" /><stop offset="1" stop-color="#f6a173" />
			</linearGradient>
			<filter id="spglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2" /></filter>
		</defs>
		<g class="glow" filter="url(#spglow)">
			{#each MARK as d (d)}<path {d} />{/each}
		</g>
		<path class="ln" pathLength="1" d={MARK[0]} />
		<path class="ln tip" pathLength="1" d={MARK[1]} />
		<path class="ln tip" pathLength="1" d={MARK[2]} />
	</svg>
	<div class="name">دُفعة</div>
	<svg class="sig" viewBox="0 0 300 70" aria-label="by Muhammad">
		<text x="150" y="48" text-anchor="middle">by Muhammad</text>
	</svg>
</div>

<style>
	@font-face { font-family: 'Aref Ruqaa Splash'; src: url('/fonts/aref-ruqaa-ar-700.woff2') format('woff2'); font-weight: 700; font-display: block; }
	@font-face { font-family: 'Great Vibes'; src: url('/fonts/great-vibes.woff2') format('woff2'); font-display: block; }
	.splash { position: fixed; inset: 0; z-index: 100; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(120% 70% at 50% 45%, #1a1715 0, #0b0b0b 70%); cursor: pointer; animation: fadeIn 0.28s calc(0s - var(--t, 0s)) ease-out both; -webkit-tap-highlight-color: transparent; transition: opacity 0.34s ease, transform 0.34s ease; }
	.splash.out { opacity: 0; transform: scale(1.015); }
	.still, .still :global(*) { animation-play-state: paused !important; }
	@keyframes fadeIn { from { opacity: 0; } }
	.mark { width: min(48vw, 210px); overflow: visible; margin-bottom: -6%; }
	/* الخط: بيترسم مرة واحدة. مخفي لحد ما يبدأ عشان مايبانش نقطة في الطرف قبل الرسم */
	.ln { fill: none; stroke: url(#spg); stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 2; stroke-dashoffset: 1; opacity: 0; animation: draw 1.05s calc(0.15s - var(--t, 0s)) cubic-bezier(0.65, 0, 0.35, 1) both; }
	.tip { animation: draw 0.3s calc(1.17s - var(--t, 0s)) cubic-bezier(0.22, 0.61, 0.36, 1) both; }
	@keyframes draw { 0% { stroke-dashoffset: 1; opacity: 0; } 0.01% { opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 1; } }
	/* لمعة خفيفة بعد ما الرسمة تخلص: نسخة مضببة ثابتة بتظهر بالشفافية بس (أخف على الموبايل) */
	.glow path { fill: none; stroke: #e8794f; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
	.glow { opacity: 0; animation: glow 0.7s calc(1.3s - var(--t, 0s)) ease-out both; }
	@keyframes glow { to { opacity: 0.38; } }
	.name { font: 700 40px/1.2 'Aref Ruqaa Splash', 'Plex Ar', serif; color: #f4efe7; margin-top: 18px; }
	.sig { position: absolute; bottom: calc(env(safe-area-inset-bottom, 0px) + 6.5%); width: min(44vw, 200px); }
	.sig text { font-family: 'Great Vibes', cursive; font-size: 40px; fill: #9a938a; }
	@media (prefers-reduced-motion: reduce) {
		.ln, .tip { animation: none; stroke-dashoffset: 0; opacity: 1; }
		.glow { animation: none; opacity: 0.38; }
		.splash { animation: none; }
	}
</style>
